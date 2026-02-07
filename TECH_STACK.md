# MyApp 项目技术栈选型

## 项目概述

| 项目 | 说明 |
|------|------|
| 项目类型 | 旅游签证/证件处理服务 |
| 预期规模 | 小型项目（日活 < 1000） |
| 成本目标 | 年成本 200-300元 |
| 服务器配置 | 1核2GB |

---

## 前端技术栈

| 技术 | 版本 | 说明 |
|------|------|------|
| 框架 | Next.js 16 | 支持静态导出，无需 Node 运行时 |
| UI 库 | React 19 | 最新稳定版 |
| 语言 | TypeScript 5 | 类型安全 |
| 样式 | TailwindCSS 4 | 移动端优先，体积小 |
| 状态管理 | Zustand | 轻量级（~1KB） |
| 表单验证 | React Hook Form + Zod | 高性能 + 类型安全 |
| UI 组件 | shadcn/ui + Radix UI | 按需引入 |
| 图标 | Lucide React | tree-shakable |

**部署方式**: 静态导出，Nginx 直接托管（无运行时内存占用）

---

## 后端技术栈

| 技术 | 版本 | 说明 |
|------|------|------|
| 框架 | NestJS 11 | 企业级架构，模块化 |
| 语言 | TypeScript 5.7 | 类型安全 |
| ORM | Prisma 6 | 类型安全，自动迁移 |
| 数据库 | MySQL 8.0 | 轻量，内存占用低 |
| 验证 | Zod 4 | 运行时验证 |
| API 文档 | Swagger/OpenAPI | 自动生成 API 文档 |
| 进程管理 | PM2 | 守护进程 |
| 文件存储 | 对象存储 SDK | OSS 兼容服务 |

---

## 文件存储方案

| 选型 | 说明 |
|------|------|
| 对象存储服务 | 阿里云 OSS / 腾讯云 COS / AWS S3 等 |
| 后端 SDK | @aws-sdk/client-s3（通用 S3 协议） |
| 前端上传 | multipart/form-data → 后端中转 |

### 服务商选择建议

| 服务商 | 适合场景 |
|--------|----------|
| 阿里云 OSS | 国内访问快，价格适中 |
| 腾讯云 COS | 国内访问快，与微信生态集成好 |
| AWS S3 | 国际业务，全球分发 |

### 上传流程

```
┌─────────────────────────────────────────────┐
│  前端 (Next.js)                              │
│  用户选择文件 → multipart/form-data          │
│  → POST /api/upload                          │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│  后端 (NestJS)                               │
│  FileInterceptor 接收文件                    │
│  → S3 SDK 上传到对象存储                     │
│  → 返回文件 URL                              │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│  存储 (OSS / COS / S3)                       │
│  持久化存储，CDN 加速                         │
└─────────────────────────────────────────────┘
```

### 安全措施

- 文件类型白名单验证（仅允许图片、PDF）
- 文件大小限制（单文件 ≤ 5MB）
- 私有读 + 签名 URL（保护敏感证件信息）

---

## 类型控制方案

### 方案：OpenAPI 自动生成类型

| 工具 | 用途 |
|------|------|
| @nestjs/swagger | 后端生成 OpenAPI 文档 |
| openapi-typescript | 前端从 OpenAPI 生成类型 |
| openapi-fetch | 类型安全的 API 调用客户端 |

### 工作流程

```
┌─────────────────────────────────────────────┐
│  后端 (NestJS)                              │
│  定义 DTO + Swagger 装饰器                   │
│  → 生成 OpenAPI 文档 (http://api:3001/api-json) │
└─────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────┐
│  前端 (Next.js)                             │
│  npx openapi-typescript http://api:3001/api-json │
│  → 生成 api-types.ts                        │
│  → 使用 openapi-fetch 类型安全调用           │
└─────────────────────────────────────────────┘
```

### 代码示例

**后端定义**:
```typescript
import { ApiProperty } from '@nestjs/swagger'

export class CreateUserDto {
  @ApiProperty()
  name: string

  @ApiProperty()
  email: string
}
```

**前端生成类型**:
```bash
npx openapi-typescript http://localhost:3001/api-json -o src/types/api.ts
```

**前端使用**:
```typescript
import createClient from 'openapi-fetch'
import type { paths } from './types/api'

const client = createClient<paths>({ baseUrl: '/api' })

// 完全类型安全
const { data, error } = await client.POST('/users', {
  body: {
    name: 'test',
    email: 'test@example.com'
  }
})
```

---

## 数据库技术栈

| 选型 | 版本 | 说明 |
|------|------|------|
| 数据库 | MySQL 8.0 | 关系型数据库 |
| 内存占用 | ~150MB | 适合 1核2GB 服务器 |
| 连接池 | 5-10 | Prisma 管理 |

---

## 基础设施

| 组件 | 选型 | 内存占用 |
|------|------|----------|
| 反向代理 | Nginx | ~20MB |
| 后端运行时 | Node.js (PM2) | ~300MB |
| 数据库 | MySQL 8.0 | ~150MB |
| 前端 | 静态文件 | 0MB |

**总计**: ~470MB / 2GB

---

## 部署架构

```
用户浏览器
    ↓ HTTPS
┌─────────────────────────────────┐
│  Nginx (反向代理)                │
│  ├─ / → 前端静态文件             │
│  └─ /api → 后端服务              │
└─────────────────────────────────┘
            ↓           ↓
    静态文件(0MB)   NestJS + MySQL
```

---

## 服务器配置建议

| 配置 | 推荐云服务商 | 月成本 | 年成本 |
|------|--------------|--------|--------|
| 1核2GB | 腾讯云轻量/阿里云轻量 | ~24元 | ~288元 |

---

## 开发环境要求

- Node.js >= 20
- pnpm（推荐）
- MySQL 8.0（本地开发）
