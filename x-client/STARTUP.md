# X Client - 启动指南

## 项目状态
✅ **前端**: React + TypeScript + Tailwind，所有页面已实现
✅ **后端**: Flask API，连接 X GraphQL API
✅ **Electron**: 桌面应用壳已配置
✅ **认证**: .env 已配置 auth_token 和 ct0
✅ **构建**: TypeScript 编译通过，Vite 构建成功

## 启动步骤

### 方法 1: 使用 Electron（推荐）

```bash
cd /Users/bugu/code/x-client

# 先启动后端
cd server && python3 server_new.py &

# 再启动前端
cd .. && npx vite --host 127.0.0.1 &

# 最后启动 Electron
npx electron . --dev
```

### 方法 2: 仅浏览器访问

```bash
# Terminal 1 - 后端 (端口 8005)
cd /Users/bugu/code/x-client/server
python3 server_new.py

# Terminal 2 - 前端 (端口 5174)  
cd /Users/bugu/code/x-client
npx vite --host 127.0.0.1

# 打开浏览器访问 http://localhost:5174
```

### 方法 3: 一键启动脚本

```bash
cd /Users/bugu/code/x-client
./start.sh
```

## 登录方式

1. 打开浏览器访问 `http://localhost:5174`
2. 点击 **"Import session cookies"**
3. 从浏览器复制 X 的 cookies:
   - 打开 x.com 并登录
   - 按 F12 打开开发者工具
   - 进入 Application → Cookies → https://x.com
   - 复制 `auth_token` 和 `ct0` 的值
4. 粘贴到客户端并点击 **"Import & Sign In"**

## 端口说明

- **前端**: 5174 (原 5173，避免僵尸进程冲突)
- **后端**: 8005 (原 8000，避免僵尸进程冲突)
- **Electron**: 开发模式连接 5174，生产模式使用 dist/

## 功能清单

- ✅ 首页时间线 (For you / Following)
- ✅ 搜索推文和用户
- ✅ 个人主页
- ✅ 通知中心
- ✅ 私信 (DM)
- ✅ 书签
- ✅ 发推 (Compose)
- ✅ 点赞/转发/收藏
- ✅ 主题切换
- ✅ Cookie 导入登录
