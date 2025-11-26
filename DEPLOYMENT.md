# Vercel 部署完全指南

本指南将帮助您将教室排课系统部署到 Vercel 平台。

## 📋 前置准备

- [x] Vercel 账号（https://vercel.com/signup）
- [x] GitHub 账号（可选，推荐用于 CI/CD）
- [x] Node.js 18+ 已安装
- [x] 项目代码已准备

## 🚀 方式一：Vercel CLI 部署（推荐用于测试）

### 1. 安装 Vercel CLI

```bash
npm install -g vercel
```

### 2. 登录 Vercel

```bash
vercel login
```

选择登录方式（GitHub、GitLab、Bitbucket 或 Email）

### 3. 初始化项目

在项目根目录运行：

```bash
cd classroom-scheduler-web
vercel
```

CLI 会询问一系列问题：

```
? Set up and deploy "classroom-scheduler-web"? [Y/n] Y
? Which scope do you want to deploy to? [your-username]
? Link to existing project? [y/N] N
? What's your project's name? classroom-scheduler
? In which directory is your code located? ./
? Want to override the settings? [y/N] N
```

### 4. 配置 Postgres 数据库

部署完成后：

1. 访问 Vercel 仪表板：https://vercel.com/dashboard
2. 选择您的项目
3. 点击 "Storage" 标签
4. 点击 "Create Database" → 选择 "Postgres"
5. 输入数据库名称（例如：`classroom-db`）
6. 选择区域（推荐：Hong Kong 或 Singapore）
7. 点击 "Create"

数据库创建后，环境变量会自动添加到项目中。

### 5. 初始化数据库表

**方法 A：使用本地脚本**

1. 将 Vercel 的数据库环境变量复制到本地 `.env.local`
2. 运行：
```bash
npm run db:create
```

**方法 B：创建初始化 API**

创建 `app/api/init-db/route.ts`：

```typescript
import { NextResponse } from 'next/server';
import { createTables, migrateFromJSON } from '@/lib/init-db';

export async function POST(request: Request) {
  try {
    await createTables();
    return NextResponse.json({ success: true, message: 'Database initialized' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
```

然后访问：`https://your-project.vercel.app/api/init-db` （使用 POST 请求）

### 6. 迁移数据（可选）

如果需要从原系统迁移数据：

```bash
npm run db:migrate ../data
```

### 7. 部署到生产环境

```bash
vercel --prod
```

## 🔗 方式二：GitHub 集成部署（推荐用于生产）

### 1. 推送代码到 GitHub

```bash
# 初始化 Git（如果还未初始化）
git init

# 添加所有文件
git add .

# 提交
git commit -m "Initial commit: Classroom Scheduler Web"

# 添加远程仓库
git remote add origin https://github.com/your-username/classroom-scheduler.git

# 推送到 GitHub
git push -u origin main
```

### 2. 在 Vercel 中导入项目

1. 访问 https://vercel.com/new
2. 点击 "Import Git Repository"
3. 选择您的 GitHub 仓库
4. 配置项目：
   - **Framework Preset**: Next.js
   - **Root Directory**: `./` (或如果在子目录则指定)
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`
5. 点击 "Deploy"

### 3. 配置环境变量（如果需要）

在项目设置中添加自定义环境变量（Postgres 会自动配置）

### 4. 启用自动部署

GitHub 集成后，每次推送到 `main` 分支都会自动部署。

#### 配置生产/预览分支

在 Vercel 项目设置 → Git → Production Branch：
- Production: `main`
- Preview: 所有其他分支

## 🔧 环境变量配置

### Vercel 自动配置的变量（Postgres）

创建 Postgres 数据库后，以下变量会自动添加：

```env
POSTGRES_URL
POSTGRES_PRISMA_URL
POSTGRES_URL_NO_SSL
POSTGRES_URL_NON_POOLING
POSTGRES_USER
POSTGRES_HOST
POSTGRES_PASSWORD
POSTGRES_DATABASE
```

### 自定义环境变量

如需添加其他变量：

1. 进入项目设置 → Environment Variables
2. 添加变量：
   - Name: 变量名
   - Value: 变量值
   - Environment: Production / Preview / Development
3. 点击 "Save"
4. 重新部署以应用更改

## 📊 数据迁移到生产环境

### 方法 1：通过 API 端点

创建 `app/api/migrate/route.ts`：

```typescript
import { NextResponse } from 'next/server';
import { migrateFromJSON } from '@/lib/init-db';

export async function POST(request: Request) {
  try {
    // 安全检查：仅允许特定密钥访问
    const { secret } = await request.json();
    if (secret !== process.env.MIGRATION_SECRET) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await migrateFromJSON('/path/to/data');
    return NextResponse.json({ success: true, message: 'Migration complete' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
```

### 方法 2：使用 Vercel CLI + 本地数据

```bash
# 1. 连接到生产环境
vercel env pull .env.production

# 2. 使用生产环境变量
export $(cat .env.production | xargs)

# 3. 运行迁移
npm run db:migrate ../data
```

### 方法 3：手动导入

1. 本地运行系统
2. 通过 UI 上传 Excel 文件导入数据
3. 或使用 POST API 批量插入

## ✅ 部署后验证

### 1. 访问网站

```
https://your-project.vercel.app
```

### 2. 检查功能

- [ ] 首页加载正常
- [ ] 导航栏链接工作
- [ ] 课程管理页面可访问
- [ ] 教室管理页面可访问
- [ ] 班级管理页面可访问
- [ ] 排课页面可访问

### 3. 测试 API

使用 Postman 或 curl 测试：

```bash
# 获取课程列表
curl https://your-project.vercel.app/api/courses

# 上传文件（使用 form-data）
curl -X POST https://your-project.vercel.app/api/upload \
  -F "file=@course_schedule.xlsx"

# 自动排课
curl -X POST https://your-project.vercel.app/api/schedule/auto \
  -H "Content-Type: application/json" \
  -d '{"options": {"preferFavoriteClassroom": true}}'
```

### 4. 检查数据库

在 Vercel 仪表板 → Storage → Postgres → Data：

```sql
SELECT COUNT(*) FROM courses;
SELECT COUNT(*) FROM classrooms;
SELECT COUNT(*) FROM classes;
SELECT COUNT(*) FROM schedules;
```

## 🔐 安全建议

### 1. 添加认证（未来）

推荐使用 NextAuth.js：

```bash
npm install next-auth
```

### 2. API 速率限制

考虑使用 Vercel 的 Edge Middleware 添加速率限制。

### 3. 环境变量保护

- 不要在代码中硬编码敏感信息
- 使用 `.env.local`（已在 `.gitignore` 中）
- 生产环境变量仅在 Vercel 仪表板配置

### 4. CORS 配置

如需允许外部访问 API，在 `next.config.ts` 中配置：

```typescript
async headers() {
  return [
    {
      source: '/api/:path*',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: '*' },
        { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE' },
      ],
    },
  ];
}
```

## 📈 性能优化

### 1. 启用边缘缓存

对于静态数据 API，添加缓存头：

```typescript
export const revalidate = 3600; // 1小时
```

### 2. 图片优化

使用 Next.js Image 组件（如有图片）：

```tsx
import Image from 'next/image';
```

### 3. 监控性能

在 Vercel 仪表板查看：
- Web Vitals
- Function Duration
- Bandwidth Usage

## 🐛 故障排查

### 问题 1：部署失败

**错误**：Build failed

**解决**：
1. 检查 Vercel 构建日志
2. 本地运行 `npm run build` 测试
3. 检查依赖是否正确安装

### 问题 2：API 500 错误

**错误**：Internal Server Error

**解决**：
1. 查看 Vercel Functions 日志
2. 检查环境变量是否配置
3. 验证数据库连接

### 问题 3：数据库连接超时

**错误**：Connection timeout

**解决**：
1. 使用 `POSTGRES_URL_NON_POOLING` 用于一次性连接
2. 检查数据库区域设置
3. 考虑使用连接池

## 📞 获取帮助

- Vercel 文档：https://vercel.com/docs
- Next.js 文档：https://nextjs.org/docs
- Vercel 支持：https://vercel.com/support

---

**更新时间**: 2025-11-25
