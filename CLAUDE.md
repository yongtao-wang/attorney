# CLAUDE.md - AI 开发助手说明文件

## 项目概述

项目名称：Attorney
项目类型：AI 驱动的律师匹配平台
目标用户：有法律需求的个人或企业
核心价值：通过 AI 智能问诊，帮用户精准匹配合适的律师，降低法律服务信息不对称

## 技术栈

- 前端：React + TypeScript + Vite
- 后端：Python（FastAPI），前后端分离架构
- 数据库：Supabase（PostgreSQL + pgvector）
- AI 集成：多模型支持（通过 LiteLLM 或类似统一接口），不绑定特定 provider
- 向量数据库：pgvector（Supabase 原生支持，用于律师 profile embedding）
- 样式：Tailwind CSS + shadcn/ui
- 国际化：i18next 或类似方案（中文 + 英文）
- 邮件：SMTP / SendGrid / Resend（向律师发送咨询通知邮件）
- 部署：待定

## 项目结构

```
attorney/
├── CLAUDE.md          # 本文件 - AI 助手上下文
├── PRD.md             # 产品需求文档
├── ARCHITECTURE.md    # 架构设计文档
├── TODO.md            # 开发任务追踪
├── frontend/          # 前端项目（React + Vite）
├── backend/           # 后端项目（Python + FastAPI）
└── ...
```

## 核心业务逻辑

### AI 匹配流程
1. 用户自由描述法律问题
2. AI 分析并可能追问 1-3 个关键问题
3. AI 识别案件类型、地区、紧急程度等
4. 从律师库匹配，按匹配度排序返回推荐列表
5. **进入分屏模式**：左侧显示律师推荐列表，右侧保持对话
6. 用户可在对话中继续与 AI 交互：询问律师背景、要求重新筛选、对比律师
7. **AI 不回答法律问题，不替代律师，只做匹配和律师信息问答**

### 匹配策略（分阶段）
- **MVP（结构化匹配）**：AI 提取案件特征 → SQL 筛选律师 → AI 排序打分
- **后续（RAG 匹配）**：律师 profile embedding 存入 pgvector → 用户描述 embedding → 向量检索 + AI 重排序

### 律师联系方式
- MVP 阶段：用户确认匹配后，平台自动向律师发送邮件（含案情摘要）
- 后续迭代：站内消息、预约系统等更多交互方式

### 认证策略
- 匿名可使用 AI 问诊和浏览律师信息
- 联系律师时才要求登录
- 登录后可保存历史咨询记录

### 多地区法律体系
- 支持中国和美国法律体系
- 律师按执业地区（jurisdiction）和律师资格（bar admission）分类
- 设计上可扩展至更多国家

## 开发规范

### 前端代码风格
- 使用 TypeScript，启用 strict 模式
- 组件使用函数式组件 + Hooks
- 文件命名：组件用 PascalCase，工具函数用 camelCase
- 所有用户可见文本使用 i18n key，不硬编码文案

### 后端代码风格
- Python 3.11+
- 使用 type hints
- 异步优先（async/await）
- Pydantic 做数据校验

### Git 提交规范
- feat: 新功能
- fix: 修复
- docs: 文档
- refactor: 重构
- style: 样式调整
- chore: 杂项

### AI 相关开发规范
- API Key 通过环境变量管理，绝不硬编码
- 模型配置可灵活切换，不绑定特定 provider
- AI 调用需做好错误处理和超时控制
- 流式响应（SSE）优先，提升用户体验
- AI 的角色严格限定为"匹配助手"，不提供法律建议

## 当前开发阶段

- [ ] 项目初始化与技术栈搭建
- [ ] 基础页面搭建
- [ ] AI 问诊与匹配功能
- [ ] 邮件通知律师
- [ ] 多语言支持
- [ ] 测试与优化
- [ ] 部署上线

## 重要上下文

- MVP 阶段律师数据使用 Mock 数据
- 收费信息暂不展示（敏感）
- 律师端功能（入驻、管理）为后续迭代
- 目标市场：中国 + 美国，设计上可扩展
- AI 模型不绑定 Claude，需支持灵活切换
- MVP 阶段通过邮件联系律师，不做预约系统
