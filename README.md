# 电商运营数字员工

基于大语言模型的电商运营AI助手平台，帮助运营团队自动化处理日常高频工作，大幅提升人效比。

## 功能特性

### 🤖 智能客服助手
- 自动回复买家常见咨询（物流、退换货、尺码推荐等）
- 基于商品知识库的精准问答
- 多轮对话，支持上下文理解
- 敏感问题自动转人工提醒

### ✍️ 商品文案生成
- 输入商品基本信息，AI自动生成标题和详情页文案
- 支持淘宝/天猫、京东、拼多多、抖音电商四大平台
- SEO关键词优化
- A/B测试多版本文案

### 📣 营销内容创作
- 促销活动文案（双11、618等大促）
- 社交媒体种草（小红书、抖音风格）
- 短信/Push推送文案
- 直播带货话术脚本

### 📊 客户评价分析
- 批量评价情感分析
- 高频关键词和用户痛点提取
- 好评亮点与差评预警
- 自动生成差评回复建议

### 📈 运营数据看板
- GMV、转化率、客单价、UV/PV等核心指标
- ECharts图表可视化（趋势图、饼图、柱状图）
- AI智能数据分析洞察
- 异常指标自动预警

## 技术栈

### 前端
- React 18 + TypeScript
- Vite 构建工具
- Ant Design 5 组件库
- TailwindCSS 样式方案
- ECharts 数据可视化
- SSE 流式数据接收

### 后端
- Python 3.11+
- FastAPI 异步框架
- SQLAlchemy 2.0 + SQLite
- OpenAI SDK（兼容多种LLM提供商）
- SSE-Starlette 流式输出

## 快速开始

### 环境要求
- Node.js 18+
- Python 3.11+
- npm 或 yarn

### 后端启动

```bash
# 进入后端目录
cd backend

# 安装依赖
pip install -r requirements.txt

# 配置环境变量
cp .env.example .env
# 编辑 .env 文件，填入你的 API Key 和配置

# 启动服务
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 前端启动

```bash
# 进入前端目录
cd frontend

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

### 访问系统

开发模式下访问 http://localhost:5173

## 环境变量配置

在 `backend/.env` 中配置：

| 变量名 | 说明 | 默认值 |
|--------|------|--------|
| OPENAI_API_KEY | LLM API密钥 | - |
| OPENAI_BASE_URL | API地址（支持第三方兼容接口） | https://api.openai.com/v1 |
| OPENAI_MODEL | 使用的模型 | gpt-3.5-turbo |
| DATABASE_URL | 数据库连接 | sqlite+aiosqlite:///./yunying.db |
| DEBUG | 调试模式 | true |

### 支持的LLM提供商

通过修改 `OPENAI_BASE_URL` 可对接：
- OpenAI (GPT-3.5/GPT-4)
- DeepSeek
- 通义千问（DashScope兼容模式）
- 月之暗面 (Moonshot/Kimi)
- 智谱AI (GLM)
- 其他 OpenAI 兼容 API

## 项目结构

```
yunying/
├── frontend/                # 前端项目
│   ├── src/
│   │   ├── components/      # 通用组件（ChatPanel/StreamText/MarkdownRender等）
│   │   ├── pages/           # 页面模块
│   │   ├── services/        # API服务层
│   │   └── types/           # TypeScript类型定义
│   └── ...
├── backend/                 # 后端项目
│   ├── app/
│   │   ├── api/             # API路由（chat/copywriting/marketing/reviews/dashboard）
│   │   ├── core/            # 核心（config/llm/response）
│   │   ├── models/          # 数据模型
│   │   └── prompts/         # Prompt模板
│   └── ...
└── README.md
```

## 开发说明

- 所有AI生成接口采用SSE（Server-Sent Events）流式输出，实现打字机效果
- Prompt模板独立管理于 `backend/app/prompts/` 目录，便于迭代优化
- 数据库使用SQLite零配置方案，适合快速部署
- 前端API代理配置在 `vite.config.ts`，开发时自动转发至后端

## License

MIT
