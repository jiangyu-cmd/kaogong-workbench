# 考公 · 秋招工作台 — 部署指南

## 技术栈

- 前端：Next.js 14 + React 18 + TypeScript + Tailwind CSS
- 后端：Next.js API Routes + NextAuth.js
- 数据库：PostgreSQL + Prisma ORM
- 部署：Vercel

## 1. 准备数据库

### 选项 A：Vercel Postgres（推荐，与 Vercel 集成最简单）

1. 登录 [Vercel Dashboard](https://vercel.com/dashboard)
2. 进入项目 → Storage → Create Database → 选择 Postgres
3. 创建后进入数据库详情 → `.env.local` 标签页
4. 复制 `DATABASE_URL` 备用

### 选项 B：其他 PostgreSQL 服务商

- [Neon](https://neon.tech)
- [Supabase](https://supabase.com)
- [Railway](https://railway.app)
- 自建 PostgreSQL

获取形如以下的连接串：

```
postgresql://用户名:密码@主机:端口/数据库名?schema=public
```

## 2. 配置环境变量

在项目根目录创建 `.env` 文件（本地开发）或在 Vercel 中添加环境变量（生产）：

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_URL="https://你的域名.vercel.app"
NEXTAUTH_SECRET="任意随机字符串，至少32位"
```

生成随机 `NEXTAUTH_SECRET`：

```bash
openssl rand -base64 32
```

本地开发时 `NEXTAUTH_URL` 使用：

```env
NEXTAUTH_URL="http://localhost:3000"
```

## 3. 初始化数据库表结构

```bash
npm install
npx prisma generate
npx prisma db push
```

`prisma db push` 会根据 `prisma/schema.prisma` 自动创建所有表。

## 4. 本地运行

```bash
npm run dev
```

打开 http://localhost:3000，注册账号后即可使用。

## 5. 部署到 Vercel

### 从 GitHub 部署（推荐）

1. 将代码推送到 GitHub 仓库
2. 在 Vercel 中 Import Git Repository
3. 选择项目后，Vercel 会自动识别 Next.js
4. 在 Environment Variables 中添加：
   - `DATABASE_URL`
   - `NEXTAUTH_URL`
   - `NEXTAUTH_SECRET`
5. 点击 Deploy

### Vercel CLI

```bash
npm i -g vercel
vercel --prod
```

部署时会提示输入环境变量，或提前通过 `vercel env add` 添加。

## 6. 部署后检查

1. 访问部署地址
2. 进入 `/register` 注册账号
3. 注册后自动初始化默认模块和示例数据
4. 登录后查看工作台首页

## 7. 常见问题

### 数据库连接失败

- 确认 `DATABASE_URL` 格式正确
- 确认数据库允许 Vercel 的 IP 访问（部分云数据库需要配置访问白名单）
- Vercel Postgres 默认已允许访问

### 静态资源或 API 404

- 确认 `next.config.js` 没有禁用 API Routes
- 本项目使用 App Router，API 位于 `app/api/*`

### Prisma Client 未生成

Vercel 部署时应在 Build Command 中执行：

```bash
prisma generate && next build
```

或在 `package.json` 的 `build` 脚本中已包含此步骤。

## 默认账号

系统不预置账号，首次使用请通过 `/register` 自行注册。
