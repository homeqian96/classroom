# 教室排课系统 Web 版

上海大学 MBA 中心教室排课管理系统 - 基于 Next.js 14 + Vercel Postgres

## 🎯 功能特性

- ✅ **课程管理** - 维护课程基本信息（中英文名称、缩写、学分）
- ✅ **教室管理** - 管理教室资源（容量、优先级、楼栋）
- ✅ **班级管理** - 管理班级信息和首选教室设置
- ✅ **Excel 导入** - 上传课程表 Excel 文件，自动解析
- ✅ **自动排课** - 智能分配教室，避免冲突，优化利用率
- ✅ **数据导出** - 导出完整课表和教室使用情况
- ✅ **数据迁移** - 从原系统 JSON 数据完整迁移

## 🚀 快速开始

### 本地开发

1. **安装依赖**
```bash
npm install
```

2. **配置环境变量**

创建 `.env.local` 文件（参考 `env.example.txt`）：

```env
# Vercel Postgres 数据库连接（从 Vercel 仪表板获取）
POSTGRES_URL="postgres://..."
POSTGRES_PRISMA_URL="postgres://..."
POSTGRES_URL_NO_SSL="postgres://..."
POSTGRES_URL_NON_POOLING="postgres://..."
POSTGRES_USER="default"
POSTGRES_HOST="..."
POSTGRES_PASSWORD="..."
POSTGRES_DATABASE="verceldb"

# Vercel Blob 存储（可选）
BLOB_READ_WRITE_TOKEN="..."
```

3. **初始化数据库**

```bash
# 创建数据库表结构
npm run db:create

# 从原系统迁移数据（可选）
npm run db:migrate ../data
```

4. **启动开发服务器**

```bash
npm run dev
```

访问 http://localhost:3000

### Vercel 部署

#### 方式一：通过 Vercel CLI（推荐）

1. **安装 Vercel CLI**
```bash
npm i -g vercel
```

2. **登录 Vercel**
```bash
vercel login
```

3. **部署项目**
```bash
# 首次部署
vercel

# 部署到生产环境
vercel --prod
```

4. **配置数据库**
   - 在 Vercel 仪表板中，进入项目设置
   - 点击 "Storage" → 创建 "Postgres Database"
   - 环境变量会自动注入到项目中

5. **初始化数据库**
   - 部署完成后，在 Vercel 仪表板的 "Functions" 标签页
   - 找到 `api/init-db` 端点并手动调用（或使用代码）

#### 方式二：通过 GitHub 集成

1. 将代码推送到 GitHub
2. 在 Vercel 中导入 GitHub 仓库
3. Vercel 会自动检测 Next.js 项目并部署
4. 在项目设置中配置环境变量
5. 创建 Postgres 数据库
6. 重新部署以应用更改

## 📊 数据库设计

系统使用 Vercel Postgres，包含以下表：

- `courses` - 课程信息
- `classrooms` - 教室信息
- `classes` - 班级信息
- `schedules` - 排课记录
- `scheduled_results` - 排课结果

详细 schema 见 `lib/init-db.ts`

## 🔧 核心技术栈

| 技术 | 用途 |
|------|------|
| Next.js 14 | React 框架（App Router） |
| TypeScript | 类型安全 |
| Tailwind CSS | 样式框架 |
| Vercel Postgres | 数据库 |
| SheetJS (xlsx) | Excel 文件处理 |
| Lucide React | 图标库 |

## 📁 项目结构

```
classroom-scheduler-web/
├── app/                      # Next.js App Router
│   ├── api/                 # API 路由
│   │   ├── courses/        # 课程 API
│   │   ├── classrooms/     # 教室 API
│   │   ├── classes/        # 班级 API
│   │   ├── schedules/      # 排课记录 API
│   │   ├── schedule/auto/  # 自动排课 API
│   │   ├── upload/         # 文件上传 API
│   │   └── export/         # 导出 API
│   ├── courses/            # 课程管理页面
│   ├── classrooms/         # 教室管理页面
│   ├── classes/            # 班级管理页面
│   ├── schedule/           # 排课页面
│   ├── layout.tsx          # 根布局
│   └── page.tsx            # 首页
├── lib/                     # 业务逻辑库
│   ├── db.ts               # 数据库服务层
│   ├── scheduler.ts        # 自动排课算法
│   ├── excel.ts            # Excel 处理
│   ├── init-db.ts          # 数据库初始化
│   └── utils.ts            # 工具函数
├── next.config.ts          # Next.js 配置
├── tailwind.config.ts      # Tailwind 配置
└── package.json            # 依赖管理
```

## 🧮 排课算法

自动排课算法实现以下逻辑：

1. **特殊处理**
   - 线上课程 → 分配到"线上"虚拟教室
   - TBC 时间待定 → 暂不分配
   - 郑州教学点 → 分配到"郑州"

2. **优先级匹配**
   - 首先尝试班级的首选教室
   - 检查容量是否足够
   - 检查时间是否冲突

3. **智能分配**
   - 按教室优先级排序
   - 优化容量利用率（优先选择容量刚好够用的教室）
   - 避免大教室浪费

4. **冲突检测**
   - 同一教室同一时间不能有多个课程
   - 记录冲突原因

## 📤 Excel 文件格式

### 上传格式要求

Excel 文件应包含以下列（列名可灵活匹配）：

| 列名 | 必填 | 说明 | 示例 |
|------|------|------|------|
| 日期 / Date | ✅ | 上课日期 | 2025-09-20 |
| 课程 / Course | ✅ | 课程名称 | ME_F1A |
| 班级 / Class | ✅ | 班级编号 | 25GC&GIFT1 |
| 人数 / Student Count | ✅ | 学生人数 | 36 |
| 时间段 / Time Slot | ✅ | 上课时段 | 上午9:00-12:00 |
| 教室 / Classroom | ❌ | 原教室（可选） | 三教310室 |

### 导出格式

系统导出两种 Excel 文件：

1. **完整课表** (`scheduled_courses.xlsx`)
   - 包含所有课程及分配的教室

2. **教室使用情况** (`classroom_usage.xlsx`)
   - 按教室分组，每个教室一个 sheet

## 🔄 数据迁移

从原 Windows 版本迁移数据：

```bash
# 1. 确保原系统的 data 文件夹可访问
# 2. 运行迁移命令
npm run db:migrate ../data

# 迁移内容：
# - courses.json → courses 表
# - classrooms.json → classrooms 表
# - classes.json → classes 表
# - schedules.json → schedules 表
```

迁移脚本会自动：
- 去重处理
- 数据验证
- 跳过无效记录
- 显示迁移进度

## 🐛 常见问题

### 1. 数据库连接失败

**问题**：`Error: Failed to connect to database`

**解决**：
- 检查 `.env.local` 文件中的数据库连接字符串
- 确保 Vercel Postgres 数据库已创建
- 验证网络连接

### 2. Excel 上传失败

**问题**：文件解析错误

**解决**：
- 检查 Excel 文件格式（必须是 .xlsx 或 .xls）
- 确保包含必填列（日期、课程、班级、人数、时间段）
- 查看具体错误提示

### 3. 排课冲突

**问题**：出现教室或时间冲突

**解决**：
- 检查是否有重复的排课记录
- 确认教室容量是否足够
- 查看冲突详情，手动调整

### 4. 部署到 Vercel 后 API 报错

**问题**：500 Internal Server Error

**解决**：
- 在 Vercel 仪表板检查环境变量是否正确配置
- 查看 Vercel 函数日志
- 确保数据库已初始化

## 📝 开发计划

- [ ] 添加用户认证（管理员/教务员）
- [ ] 实现拖拽式手动调整排课
- [ ] 增加日历视图展示
- [ ] 支持多学期管理
- [ ] 导出 PDF 格式课表
- [ ] 移动端响应式优化
- [ ] 教室使用率可视化图表
- [ ] 导入导出模板下载

## 📄 License

Copyright © 2025 上海大学 MBA 中心

---

**技术支持**: GitHub Issues  
**构建日期**: 2025-11-25
