"""Agnes AI image generation (agnes-image-2.1-flash).

OpenAI-compatible API at https://apihub.agnes-ai.com/v1
Free unlimited text-to-image and image-to-image generation.
"""

from __future__ import annotations

import os
import time
from pathlib import Path
from typing import Any

from tools.base_tool import (
    BaseTool,
    Determinism,
    ExecutionMode,
    ResourceProfile,
    RetryPolicy,
    ToolResult,
    ToolRuntime,
    ToolStability,
    ToolStatus,
    ToolTier,
)

AGNES_API_BASE = "https://apihub.agnes-ai.com/v1"


class AgnesImage(BaseTool):
    name = "agnes_image"
    version = "0.1.0"
    tier = ToolTier.GENERATE
    capability = "image_generation"
    provider = "agnes"
    stability = ToolStability.EXPERIMENTAL
    execution_mode = ExecutionMode.SYNC
    determinism = Determinism.STOCHASTIC
    runtime = ToolRuntime.API

    dependencies = []
    install_instructions = (
        "Set AGNES_API_KEY to your Agnes AI API key.\n"
        "  Get one for free at https://platform.agnes-ai.com"
    )
    agent_skills = ["flux-best-practices"]

    capabilities = ["generate_image", "text_to_image", "image_to_image"]
    supports = {
        "text_to_image": True,
        "image_to_image": True,
        "free": True,
    }
    best_for = [
        "free image generation with no usage limits",
        "quick prototyping and iteration",
        "character reference images and keyframes",
    ]
    not_good_for = [
        "production-grade photorealistic output",
    ]
    fallback_tools = ["flux_image", "openai_image", "pexels_image"]

    input_schema = {
        "type": "object",
        "required": ["prompt"],
        "properties": {
            "prompt": {"type": "string"},
            "model": {
                "type": "string",
                "enum": ["agnes-image-2.1-flash", "agnes-image-2.0-flash"],
                "default": "agnes-image-2.1-flash",
            },
            "size": {
                "type": "string",
                "enum": [
                    "1024x1024", "1792x1024", "1024x1792",
                    "768x768", "768x1024", "1024x768",
                    "512x512", "512x768", "768x512",
                ],
                "default": "1024x1024",
            },
            "image_url": {
                "type": "string",
                "description": "Reference image URL for image-to-image (img2img)",
            },
            "image_path": {
                "type": "string",
                "description": "Local reference image path for image-to-image (img2img)",
            },
            "output_format": {
                "type": "string",
                "enum": ["png", "jpeg", "webp"],
                "default": "png",
            },
            "output_path": {"type": "string"},
        },
    }

    resource_profile = ResourceProfile(
        cpu_cores=1, ram_mb=512, vram_mb=0, disk_mb=100, network_required=True
    )
    retry_policy = RetryPolicy(max_retries=2, retryable_errors=["rate_limit", "timeout"])
    idempotency_key_fields = ["prompt", "model", "size"]
    side_effects = ["writes image file to output_path", "calls Agnes AI API"]
    user_visible_verification = ["Inspect generated image for relevance and quality"]

    def get_status(self) -> ToolStatus:
        if os.environ.get("AGNES_API_KEY"):
            return ToolStatus.AVAILABLE
        return ToolStatus.UNAVAILABLE

    def estimate_cost(self, inputs: dict[str, Any]) -> float:
        return 0.0

    def execute(self, inputs: dict[str, Any]) -> ToolResult:
        api_key = os.environ.get("AGNES_API_KEY")
        if not api_key:
            return ToolResult(
                success=False,
                error="AGNES_API_KEY not set. " + self.install_instructions,
            )

        import base64
        import requests

        start = time.time()
        model = inputs.get("model", "agnes-image-2.1-flash")
        prompt = inputs["prompt"]
        size = inputs.get("size", "1024x1024")

        image_url = inputs.get("image_url")
        image_path = inputs.get("image_path")

        try:
            payload: dict[str, Any] = {
                "model": model,
                "prompt": prompt,
                "size": size,
                "n": 1,
            }

            if image_path:
                with open(image_path, "rb") as f:
                    encoded = base64.b64encode(f.read()).decode("ascii")
                payload["image"] = f"data:image/png;base64,{encoded}"
            elif image_url:
                payload["image"] = image_url

            response = requests.post(
                f"{AGNES_API_BASE}/images/generations",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
                timeout=120,
            )
            response.raise_for_status()
            data = response.json()

            image_urls = []
            for item in data.get("data", []):
                url = item.get("url")
                if url:
                    image_urls.append(url)

            if not image_urls:
                return ToolResult(
                    success=False,
                    error=f"No images returned by Agnes API: {data}",
                )

            img_resp = requests.get(image_urls[0], timeout=60)
            img_resp.raise_for_status()

            ext = inputs.get("output_format", "png")
            output_path = Path(inputs.get("output_path", f"agnes_image.{ext}"))
            output_path.parent.mkdir(parents=True, exist_ok=True)
            output_path.write_bytes(img_resp.content)

        except Exception as e:
            return ToolResult(success=False, error=f"Agnes image generation failed: {e}")

        return ToolResult(
            success=True,
            data={
                "provider": "agnes",
                "model": model,
                "prompt": prompt,
                "size": size,
                "output": str(output_path),
            },
            artifacts=[str(output_path)],
            cost_usd=0.0,
            duration_seconds=round(time.time() - start, 2),
            model=model,
        )
