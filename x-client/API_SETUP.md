# X Client - 真实 API 对接指南

## 架构

```
React Frontend (5173) → Node Proxy (3001) → Flask API (8000) → X GraphQL API
```

## 安装步骤

### 1. 获取 X 认证信息

从你的 X 浏览器中获取 cookies：

1. 登录 x.com
2. 打开开发者工具 (F12)
3. 进入 Application → Cookies → https://x.com
4. 找到以下两个值：
   - `auth_token`
   - `ct0`

### 2. 配置环境变量

创建 `.env` 文件：

```bash
cd server
cp .env.example .env
```

编辑 `server/.env`：
```
X_AUTH_TOKEN=你的auth_token值
X_CT0=你的ct0值
```

### 3. 安装依赖

```bash
# Node.js dependencies
cd server
npm install

# Python dependencies (Python 3.11+)
export PATH="/Users/bugu/.local/share/uv/python/cpython-3.11.15-macos-x86_64-none/bin:$PATH"
pip3 install flask flask-cors httpx
```

### 4. 启动服务

```bash
# 方式1: 手动启动三个终端
# 终端1 - Python Flask
cd server && python3 server.py

# 终端2 - Node Proxy
cd server && node index.js

# 终端3 - Vite Frontend
cd .. && npx vite

# 方式2: 使用启动脚本
./server/start.sh
```

## API 端点

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/auth/status` | 检查登录状态 |
| GET | `/api/timeline` | 获取首页时间线 |
| POST | `/api/tweet` | 发布推文 `{text: "..."}` |
| GET | `/api/search?q=query` | 搜索推文 |
| GET | `/api/user/:username` | 获取用户信息 |
| GET | `/api/user/:username/tweets` | 获取用户推文 |
| POST | `/api/tweet/:id/like` | 点赞 |
| POST | `/api/tweet/:id/retweet` | 转发 |

## 故障排除

### Python 版本问题
Twikit 需要 Python 3.11+。如果 `python3` 版本不够：
```bash
export PATH="/Users/bugu/.local/share/uv/python/cpython-3.11.15-macos-x86_64-none/bin:$PATH"
```

### 端口被占用
```bash
lsof -i :8000  # 查看占用
kill -9 <PID>   # 终止进程
```

### 认证失败
- 确保 auth_token 和 ct0 是正确的
- 这些 cookies 会过期，需要定期更新
- 不要在公共电脑保存 cookies

### X API 变更
X 经常更改 GraphQL API，如果接口不工作：
- 检查 X 前端的新 GraphQL 操作 ID
- 更新 `QUERY_IDS` 常量

## 开发模式

修改代码后需要重启对应服务：
- Python: Ctrl+C 然后 `python3 server.py`
- Node: Ctrl+C 然后 `node index.js`
- React: Vite 自动热重载
