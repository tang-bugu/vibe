"""Agnes AI video generation (agnes-video-v2.0).

OpenAI-compatible API at https://apihub.agnes-ai.com/v1
Free unlimited text-to-video and image-to-video generation.
Async API with task polling.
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
from tools.video._shared import probe_output

AGNES_API_BASE = "https://apihub.agnes-ai.com/v1"


class AgnesVideo(BaseTool):
    name = "agnes_video"
    version = "0.1.0"
    tier = ToolTier.GENERATE
    capability = "video_generation"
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
    agent_skills = ["ai-video-gen"]

    capabilities = ["text_to_video", "image_to_video"]
    supports = {
        "text_to_video": True,
        "image_to_video": True,
        "native_audio": True,
        "free": True,
    }
    best_for = [
        "free video generation with no usage limits",
        "fast prototyping of video concepts",
        "short clips with synchronized audio",
    ]
    not_good_for = [
        "long-form cinematic production",
        "production-grade output",
    ]
    fallback_tools = ["kling_video", "minimax_video", "pexels_video"]

    input_schema = {
        "type": "object",
        "required": ["prompt"],
        "properties": {
            "prompt": {"type": "string"},
            "model": {
                "type": "string",
                "enum": ["agnes-video-v2.0"],
                "default": "agnes-video-v2.0",
            },
            "operation": {
                "type": "string",
                "enum": ["text_to_video", "image_to_video"],
                "default": "text_to_video",
            },
            "num_frames": {
                "type": "integer",
                "description": "Total frames, must satisfy 8n+1 and be <= 441",
            },
            "fps": {
                "type": "number",
                "default": 24,
                "description": "Target FPS (1-60)",
            },
            "aspect_ratio": {
                "type": "string",
                "enum": ["16:9", "9:16", "1:1"],
                "default": "16:9",
            },
            "image_url": {
                "type": "string",
                "description": "Reference image URL for image_to_video",
            },
            "image_path": {
                "type": "string",
                "description": "Local reference image path for image_to_video",
            },
            "output_path": {"type": "string"},
            "poll_interval_seconds": {"type": "integer", "minimum": 2, "default": 5},
            "timeout_seconds": {"type": "integer", "minimum": 30, "default": 600},
        },
    }

    resource_profile = ResourceProfile(
        cpu_cores=1, ram_mb=512, vram_mb=0, disk_mb=500, network_required=True
    )
    retry_policy = RetryPolicy(max_retries=2, retryable_errors=["rate_limit", "timeout"])
    idempotency_key_fields = ["prompt", "model", "operation", "num_frames", "fps"]
    side_effects = ["writes video file to output_path", "calls Agnes AI API"]
    user_visible_verification = ["Watch generated clip for motion quality and prompt fidelity"]

    def get_status(self) -> ToolStatus:
        if os.environ.get("AGNES_API_KEY"):
            return ToolStatus.AVAILABLE
        return ToolStatus.UNAVAILABLE

    def estimate_cost(self, inputs: dict[str, Any]) -> float:
        return 0.0

    def estimate_runtime(self, inputs: dict[str, Any]) -> float:
        return 120.0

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
        model = inputs.get("model", "agnes-video-v2.0")
        prompt = inputs["prompt"]
        operation = inputs.get("operation", "text_to_video")

        try:
            payload: dict[str, Any] = {
                "model": model,
                "prompt": prompt,
            }

            if inputs.get("num_frames") is not None:
                payload["num_frames"] = inputs["num_frames"]
            if inputs.get("fps") is not None:
                payload["fps"] = inputs["fps"]
            if inputs.get("aspect_ratio"):
                payload["aspect_ratio"] = inputs["aspect_ratio"]

            if operation == "image_to_video":
                image_url = inputs.get("image_url")
                image_path = inputs.get("image_path")
                if image_path:
                    with open(image_path, "rb") as f:
                        encoded = base64.b64encode(f.read()).decode("ascii")
                    payload["image"] = f"data:image/png;base64,{encoded}"
                elif image_url:
                    payload["image"] = image_url

            create_resp = requests.post(
                f"{AGNES_API_BASE}/videos",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json=payload,
                timeout=30,
            )
            create_resp.raise_for_status()
            task_data = create_resp.json()
            task_id = task_data.get("task_id") or task_data.get("id")
            if not task_id:
                return ToolResult(
                    success=False,
                    error=f"No task_id in Agnes response: {task_data}",
                )

            timeout_seconds = int(inputs.get("timeout_seconds", 600))
            poll_interval = int(inputs.get("poll_interval_seconds", 5))
            deadline = time.time() + timeout_seconds

            result: dict[str, Any] | None = None
            while time.time() < deadline:
                poll_resp = requests.get(
                    f"{AGNES_API_BASE}/videos/{task_id}",
                    headers={"Authorization": f"Bearer {api_key}"},
                    timeout=30,
                )
                poll_resp.raise_for_status()
                result = poll_resp.json()
                status = result.get("status", "").lower()

                if status in ("completed", "done", "succeeded"):
                    break
                if status in ("failed", "error"):
                    error_msg = result.get("error") or result.get("message") or status
                    return ToolResult(
                        success=False,
                        error=f"Agnes video generation failed: {error_msg}",
                    )

                time.sleep(poll_interval)

            if not result:
                return ToolResult(
                    success=False,
                    error="Agnes video generation timed out",
                )

            video_url = (
                result.get("video", {}).get("url")
                or result.get("url")
                or result.get("output", {}).get("url")
            )
            if not video_url:
                return ToolResult(
                    success=False,
                    error=f"No video URL in Agnes response: {result}",
                )

            download = requests.get(video_url, timeout=300)
            download.raise_for_status()
            output_path = Path(inputs.get("output_path", "agnes_video_output.mp4"))
            output_path.parent.mkdir(parents=True, exist_ok=True)
            output_path.write_bytes(download.content)

        except Exception as e:
            return ToolResult(success=False, error=f"Agnes video generation failed: {e}")

        probed = probe_output(output_path)
        return ToolResult(
            success=True,
            data={
                "provider": "agnes",
                "model": model,
                "prompt": prompt,
                "operation": operation,
                "task_id": task_id,
                "output": str(output_path),
                "output_path": str(output_path),
                "format": "mp4",
                "cost_usd": 0.0,
                **probed,
            },
            artifacts=[str(output_path)],
            cost_usd=0.0,
            duration_seconds=round(time.time() - start, 2),
            model=model,
        )
