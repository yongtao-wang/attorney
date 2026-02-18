# 架构设计文档

## 系统架构概览

前后端分离架构：

```
┌──────────────┐         ┌──────────────┐         ┌─────────────────┐
│   Frontend   │  REST   │   Backend    │         │    Supabase     │
│  React SPA   │────────▶│   FastAPI    │────────▶│  PostgreSQL     │
│  (Vite+TS)   │  /SSE   │  (Python)    │         │  + pgvector     │
└──────────────┘         └──┬────────┬──┘         └─────────────────┘
                            │        │
                   ┌────────▼──┐  ┌──▼──────────┐
                   │ LLM 统一层 │  │ Email 服务  │
                   │ (LiteLLM) │  │ (SMTP/API)  │
                   └────────┬──┘  └─────────────┘
                            │
              ┌─────────────┼─────────────┐
              ▼             ▼             ▼
        ┌──────────┐ ┌──────────┐ ┌──────────┐
        │  Claude  │ │  OpenAI  │ │  其他 LLM │
        └──────────┘ └──────────┘ └──────────┘
```

## 前端架构

### 目录结构
```
frontend/
├── src/
│   ├── pages/             # 页面组件
│   │   ├── Home.tsx       # 首页
│   │   ├── Consult.tsx    # AI 咨询页（两阶段：全屏对话 → 分屏模式）
│   │   ├── LawyerDetail.tsx # 律师详情
│   │   ├── Search.tsx     # 搜索/浏览
│   │   ├── Auth.tsx       # 登录/注册
│   │   └── Dashboard.tsx  # 个人中心
│   ├── components/
│   │   ├── ui/            # 基础 UI 组件 (shadcn/ui)
│   │   ├── layout/        # Header, Footer, Layout
│   │   ├── chat/          # AI 对话相关组件
│   │   │   ├── ChatPanel.tsx       # 对话面板（可复用于全屏和分屏）
│   │   │   ├── ChatMessage.tsx     # 单条消息组件
│   │   │   └── ChatInput.tsx       # 输入框组件
│   │   └── lawyer/        # 律师卡片、列表等
│   │       ├── LawyerCard.tsx      # 律师卡片（含匹配分数）
│   │       ├── LawyerList.tsx      # 律师列表面板（分屏左侧）
│   │       └── LawyerMiniProfile.tsx # 律师简要信息（对话内引用）
│   ├── lib/
│   │   ├── api.ts         # 后端 API 封装
│   │   ├── auth.ts        # 认证工具
│   │   └── utils.ts       # 通用工具
│   ├── hooks/             # 自定义 Hooks
│   │   └── useConsultation.ts  # 咨询状态管理（阶段切换、匹配结果）
│   ├── i18n/              # 国际化
│   │   ├── en.json
│   │   └── zh.json
│   ├── types/             # TypeScript 类型
│   └── styles/            # 全局样式
├── public/
└── package.json
```

### 咨询页面交互架构

AI 咨询页面 (`/consult`) 采用两阶段交互模式：

#### 阶段一：全屏对话模式
- 页面为全屏聊天界面，用户自由描述法律问题
- AI 通过多轮对话收集案件信息
- 当 AI 判断信息充分时，触发律师匹配

#### 阶段二：分屏模式（匹配结果）
```
┌─────────────────────────────────────────────────┐
│                    Header                        │
├──────────────────┬──────────────────────────────┤
│                  │                              │
│   律师推荐列表    │        对话面板               │
│                  │                              │
│  ┌────────────┐  │  ┌──────────────────────┐    │
│  │ 律师卡片 1  │  │  │ AI: 已为您匹配律师… │    │
│  │ 匹配度 95%  │  │  │                      │    │
│  └────────────┘  │  │ 用户: 第2位律师擅长   │    │
│                  │  │      什么类型案件？    │    │
│  ┌────────────┐  │  │                      │    │
│  │ 律师卡片 2  │  │  │ AI: 张律师擅长…     │    │
│  │ 匹配度 88%  │  │  │                      │    │
│  └────────────┘  │  └──────────────────────┘    │
│                  │                              │
│  ┌────────────┐  │  ┌──────────────────────┐    │
│  │ 律师卡片 3  │  │  │  [输入框]    [发送]  │    │
│  │ 匹配度 82%  │  │  └──────────────────────┘    │
│  └────────────┘  │                              │
│                  │                              │
├──────────────────┴──────────────────────────────┤
│                    Footer                        │
└─────────────────────────────────────────────────┘
```

- **左侧面板**（约 35%-40% 宽度）：
  - 律师推荐列表，按匹配度排序
  - 每张卡片展示：姓名、律所、专长、匹配度、推荐理由摘要
  - 点击卡片可展开详情或跳转律师详情页
  - 支持滚动浏览更多律师
  - 可收起/展开（收起后回到全屏对话）

- **右侧面板**（约 60%-65% 宽度）：
  - 保持原有对话上下文，无缝衔接
  - 用户可继续与 AI 对话：询问律师背景、要求重新筛选、对比律师
  - AI 在此阶段的角色转变为"律师推荐顾问"，可结合匹配结果回答

- **面板联动**：
  - 点击左侧律师卡片时，右侧对话可自动插入该律师的上下文
  - AI 回复中提到的律师名称可高亮，点击跳转左侧对应卡片
  - 用户在对话中要求筛选时，左侧列表实时更新

- **移动端适配**：
  - 小屏幕采用 Tab 切换模式（"律师列表" / "对话"两个标签页）
  - 或采用上下布局（上方可折叠的律师列表 + 下方对话）

### 状态管理
- 轻量方案：React Context + useReducer（认证状态、语言偏好）
- 服务端状态：React Query / SWR（API 数据缓存）

### 路由设计
| 路径 | 页面 | 认证要求 |
|------|------|----------|
| `/` | 首页 | 无 |
| `/consult` | AI 咨询（全屏对话 → 分屏模式） | 无 |
| `/lawyer/:id` | 律师详情 | 无（联系方式需登录） |
| `/search` | 搜索浏览 | 无 |
| `/auth` | 登录注册 | 无 |
| `/dashboard` | 个人中心 | 需登录 |

## 后端架构（Python + FastAPI）

### 目录结构
```
backend/
├── app/
│   ├── main.py            # FastAPI 入口
│   ├── config.py          # 配置管理（含 LLM 配置）
│   ├── api/
│   │   ├── auth.py        # 认证路由
│   │   ├── consult.py     # AI 问诊路由
│   │   ├── lawyers.py     # 律师路由
│   │   └── contact.py     # 联系律师（发邮件）路由
│   ├── services/
│   │   ├── llm.py         # LLM 统一调用层（多模型支持）
│   │   ├── matching.py    # 律师匹配逻辑
│   │   ├── email.py       # 邮件发送服务
│   │   └── embedding.py   # 向量 embedding 服务（后续）
│   ├── models/            # Pydantic 模型 / ORM 模型
│   ├── db/                # 数据库连接和操作
│   └── middleware/        # 认证中间件、CORS 等
├── mock_data/             # Mock 律师数据
├── requirements.txt
└── .env
```

### API 设计

#### 认证
| 方法 | 路径 | 描述 | 认证 |
|------|------|------|------|
| POST | `/api/auth/register` | 用户注册 | 否 |
| POST | `/api/auth/login` | 用户登录 | 否 |
| POST | `/api/auth/logout` | 登出 | 是 |
| GET | `/api/auth/me` | 获取当前用户信息 | 是 |

#### AI 问诊
| 方法 | 路径 | 描述 | 认证 |
|------|------|------|------|
| POST | `/api/consult` | 发送消息，SSE 流式返回 AI 回复 | 否 |
| POST | `/api/consult/match` | 触发律师匹配，返回结构化结果 | 否 |
| POST | `/api/consult/refine` | 根据对话上下文重新筛选/排序匹配结果 | 否 |
| GET | `/api/consult/:id` | 获取咨询记录 | 是 |
| GET | `/api/consult/history` | 获取历史咨询列表 | 是 |

#### 律师
| 方法 | 路径 | 描述 | 认证 |
|------|------|------|------|
| GET | `/api/lawyers` | 律师列表（支持筛选、分页） | 否 |
| GET | `/api/lawyers/:id` | 律师详情 | 否 |
| GET | `/api/lawyers/:id/contact` | 获取律师联系方式 | 是 |

#### 联系律师
| 方法 | 路径 | 描述 | 认证 |
|------|------|------|------|
| POST | `/api/contact` | 向律师发送咨询邮件 | 是 |
| GET | `/api/contact/history` | 我的联系记录 | 是 |

### LLM 统一调用层

通过 LiteLLM 或自建抽象层，统一不同 LLM provider 的调用接口：

```python
# config.py 中的 LLM 配置示例
LLM_CONFIG = {
    "provider": "anthropic",       # anthropic / openai / azure / ...
    "model": "claude-sonnet-4-5-20250929",
    "api_key": "${LLM_API_KEY}",
    "max_tokens": 4096,
    "temperature": 0.7,
}
```

- 支持通过环境变量或配置文件切换 provider 和 model
- 统一的请求/响应格式封装
- 统一的流式输出接口（SSE）
- 统一的错误处理和重试机制

### AI 集成层
- **请求格式**：用户消息 + 对话历史 + 律师库摘要（结构化）
- **响应格式**：SSE 流式返回 AI 文本；匹配结果作为结构化 JSON 返回
- **System Prompt 策略**：
  - 角色：法律需求分析助手（不是律师）
  - 任务：理解用户问题 → 分类案件 → 匹配律师
  - 约束：不提供法律建议，只做信息收集和匹配
- **错误处理**：超时重试、降级提示、模型回退
- **速率限制**：按 IP / 用户限制请求频率

### 邮件服务

用户确认匹配后，自动向律师发送邮件：

- **邮件内容**：AI 生成的案情摘要 + 用户联系方式 + 平台链接
- **技术方案**：SMTP 或 SendGrid/Resend API
- **防滥用**：同一律师 24h 内限制发送次数；需登录才能触发
- **邮件模板**：支持中英文（根据律师语言偏好）

### 匹配策略

#### MVP：结构化匹配
```
用户描述 → AI 提取特征（案件类型、地区、语言等）
    → SQL 查询律师（WHERE specialties, jurisdiction...）
    → AI 对候选律师打分排序
    → 返回 Top N 推荐
```

#### 后续：RAG 匹配
```
律师 profile → embedding → 存入 pgvector
用户描述 → embedding → pgvector 相似度检索
    → AI 重排序
    → 返回 Top N 推荐
```

## 数据库设计

使用 Supabase（PostgreSQL + pgvector 扩展）。

参见 PRD.md 第 7 节数据模型。

额外表：

### 联系记录 (ContactLog)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | uuid | 主键 |
| user_id | uuid | 发起用户 |
| lawyer_id | uuid | 目标律师 |
| consultation_id | uuid | 关联咨询 |
| case_summary | text | AI 生成的案情摘要 |
| email_status | enum | sent/failed/bounced |
| created_at | timestamp | 发送时间 |

### 后续：向量表 (LawyerEmbedding)
| 字段 | 类型 | 说明 |
|------|------|------|
| id | uuid | 主键 |
| lawyer_id | uuid | 关联律师 |
| embedding | vector(1536) | profile embedding |
| content | text | embedding 来源文本 |

## 认证与授权

- JWT Token 方案（access token + refresh token）
- Supabase Auth 或自建（视集成难度）
- OAuth 2.0 集成（Google、微信）
- 中间件级别的权限校验
- 匿名用户分配临时 session ID 用于对话追踪

## 环境变量

```env
# LLM（灵活配置，不绑定 provider）
LLM_PROVIDER=anthropic
LLM_MODEL=claude-sonnet-4-5-20250929
LLM_API_KEY=your_api_key_here
LLM_BASE_URL=              # 可选，用于自定义 endpoint

# Database (Supabase)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_KEY=
DATABASE_URL=postgresql://...

# Auth
JWT_SECRET=
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Email
EMAIL_PROVIDER=smtp          # smtp / sendgrid / resend
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
SENDGRID_API_KEY=            # 如用 SendGrid

# App
FRONTEND_URL=http://localhost:5173
BACKEND_PORT=8000
```

## 部署架构

- 前端：Vercel / Cloudflare Pages
- 后端：Railway / Render / Fly.io
- 数据库：Supabase (Managed PostgreSQL + pgvector)
