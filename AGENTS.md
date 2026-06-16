# AGENTS.md

## 追踪者 (Tracker)

新闻/事件追踪工具，支持列表管理、进展记录、图文混合内容。

### 技术栈

- **前端**: Vite + Vue 3 + JS + Element Plus
- **后端**: Koa + PostgreSQL
- **富文本**: wangeditor (支持图片粘贴)

### 开发命令

```bash
# 启动开发服务器（前端 + 后端）
npm run dev

# 仅启动后端
npm run dev:server

# 仅启动前端
npm run dev:client

# 构建前端
npm run build
```

### 项目结构

```
client/     # Vue3 前端
server/     # Koa 后端
```

### 数据库

PostgreSQL 数据库名: `tracker`
建表语句: `server/src/db/schema.sql`
首次启动自动建表。

### 环境变量

复制 `server/.env.example` 为 `server/.env` 并填写数据库连接信息。

### 暗色主题

全局样式定义在 `client/src/styles/dark.css`，使用 CSS 变量。
