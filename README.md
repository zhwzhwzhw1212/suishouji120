# 随手记 · 记账网站

姓名：张瀚文　　学号：24002120120　　课程：高级网页设计I 三级项目

一个仿「随手记」App 的记账网站，包含前台 11 个页面与后台 5 个页面，前端为原生 HTML/CSS/JavaScript（零框架、零 CDN），后端为 Node.js + Express + MySQL。

## 技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML5、CSS3、JavaScript（ES6），移动端优先的响应式布局 |
| 后端 | Node.js + Express 4，RESTful + MVC 分层 |
| 数据库 | MySQL 8.0（utf8mb4），5 张业务表 |
| 鉴权 | JWT（jsonwebtoken）+ 图形验证码（后端本地生成 SVG） |
| 其他 | cors、dotenv、mysql2 |

## 目录结构

```
高级网页设计三级项目/
├─ AGENTS.md                  # 项目开发规范
├─ zhanghanwen_prompt.md      # AI 开发指令记录（追加写入）
├─ frontend/                  # 前端静态资源（express.static 托管）
│  ├─ index.html              # 账本首页（本月收支统计、每日支出折线图、今天/本周/本年）
│  ├─ books.html              # 我的账本（账本列表、搜索、分类页签、新建账本）
│  ├─ templates.html          # 账本模板（实用TOP6 宫格、人生百态、分类筛选）
│  ├─ list.html               # 账单列表（分页、类型/分类/月份筛选）
│  ├─ detail.html             # 账单详情（同分类推荐、收藏）
│  ├─ add.html                # 记一笔
│  ├─ search.html             # 账目搜索
│  ├─ stat.html               # 统计（分类占比、趋势、预算）
│  ├─ profile.html            # 我的（资料、预算、收藏、退出）
│  ├─ login.html              # 登录（含图形验证码）
│  ├─ register.html           # 注册
│  ├─ about.html              # 关于我们 / 功能手册
│  ├─ ai.html                 # 智能助手「小随」
│  ├─ admin/                  # 后台管理
│  │  ├─ login.html           # 后台登录
│  │  ├─ index.html           # 仪表盘
│  │  ├─ records.html         # 账目管理
│  │  ├─ categories.html      # 分类管理
│  │  └─ users.html           # 用户管理
│  ├─ css/zhanghanwen.css     # 全站唯一样式表（基础样式 + 还原页样式）
│  ├─ js/                     # 各页面脚本（common.js 为公共请求与工具）
│  ├─ images/icons/           # 自绘 SVG 图标
│  └─ fonts/                  # 预留 iconfont 目录
└─ backend/                   # 后端服务
   ├─ app.js                  # Express 入口（端口 8120）
   ├─ config/zhw_db.js        # MySQL 连接池
   ├─ routes/                 # 路由层
   ├─ controllers/            # 控制器层
   ├─ models/                 # 数据模型层
   ├─ middlewares/zhw_auth.js # JWT 鉴权中间件
   ├─ utils/                  # 响应封装、加密、验证码、token
   ├─ sql/zhw_schema.sql      # 一键重建数据库脚本（含测试数据）
   ├─ zhw_interface.md        # 接口文档（追加写入）
   ├─ zhw_database.md         # 数据库脚本记录（追加写入）
   └─ .env                    # 环境变量（已加入 .gitignore）
```

## 前台页面清单（共 13 页，后台管理页单独计算）

| 序号 | 页面文件 | 页面名称 | 层级 | 是否必选 | 主要功能 |
| --- | --- | --- | --- | --- | --- |
| 1 | index.html | 账本首页 | 一级 | 必选 | 快捷入口、本月收支卡、今天/本周/本年汇总、每日支出折线图 |
| 2 | list.html | 账单列表页 | 二级 | 必选 | 类型/分类/月份筛选、卡片列表、分页 |
| 3 | detail.html | 账单详情页 | 三级 | 必选 | URL 传参按 id 加载、明细字段、同分类推荐、收藏 |
| 4 | login.html | 登录页 | — | 必选 | 表单校验、图形验证码、token 保持登录态 |
| 5 | register.html | 注册页 | — | 必选 | 用户名/密码/手机号正则校验、注册接口 |
| 6 | profile.html | 个人中心（我的） | — | 必选 | 用户信息、本月预算、我的收藏、设置、退出登录 |
| 7 | search.html | 搜索结果页 | — | 自选 | 关键词搜索、结果过滤 |
| 8 | about.html | 关于/功能手册 | — | 自选 | 静态内容、页面导航入口 |
| 9 | add.html | 记一笔 | — | 自选 | 账目表单录入、分类选择、提交接口 |
| 10 | stat.html | 统计报表 | — | 自选 | 分类占比、月度趋势、预算进度（接口数据驱动） |
| 11 | ai.html | 智能助手「小随」 | — | 自选 | LLM 问答调用（阶段 5 能力项） |
| 12 | books.html | 我的账本 | 二级 | 自选 | 账本列表、搜索、创建/参与页签、新建账本 |
| 13 | templates.html | 账本模板 | 二级 | 自选 | 模板宫格、分类筛选、添加模板 |

后台管理页（单独计算，不计入 13 页）：`admin/login.html`、`admin/index.html`（仪表盘）、`admin/records.html`（账目管理）、`admin/categories.html`（分类管理）、`admin/users.html`（用户管理）。

## 运行步骤

### 1. 准备数据库

```bash
mysql -u root -p < backend/sql/zhw_schema.sql
```

该脚本会创建数据库 `zhw_suishouji`、5 张表并写入测试数据（用户 10、分类 16、账目 48、预算 9、收藏 8）。
仅凭 `backend/zhw_database.md` 也能完整重建同样的数据库。

### 2. 配置环境变量

在 `backend/` 下新建 `.env`（不要提交到仓库），变量名如下：

```
DB_HOST=数据库地址
DB_USER=数据库用户名
DB_PASSWORD=数据库密码
DB_NAME=zhw_suishouji
PORT=8120
JWT_SECRET=自定义签名密钥
LLM_API_URL=大模型接口地址（可选）
LLM_MODEL=大模型名称（可选）
LLM_API_KEY=大模型密钥（可选）
```

未配置 `LLM_API_KEY` 时，智能助手自动使用后端内置的本地规则回复，功能不受影响。

### 3. 安装依赖并启动

```bash
npm config set registry https://registry.npmmirror.com
cd backend
npm i
node app.js
```

启动后终端输出 `随手记服务已启动：http://localhost:8120`。

### 4. 访问

- 前台首页：<http://localhost:8120/index.html>
- 后台登录：<http://localhost:8120/admin/login.html>

## 测试账号

| 角色 | 账号 | 密码 |
| --- | --- | --- |
| 普通用户 | `zhw_zhanghanwen` | `123456` |
| 管理员 | `admin` | `admin123` |

密码在数据库中存储为 `sha256(明文 + salt)`，salt 为 `zhw2026`。

## 功能清单

**前台**

- 首页：本月收支大卡（可隐藏金额）、今天/本周/本月收支汇总、近 30 天每日支出折线图、最近流水、轮播图
- 账单：按类型、分类、月份筛选，分页浏览，进入详情
- 详情：账目完整信息、同分类推荐、收藏/取消收藏、修改与删除
- 记一笔：选择分类、填写金额/备注/账户/标签/时间
- 搜索：按标题、备注、分类名关键词检索
- 统计：本月分类占比、近 7/30 天趋势、预算进度与设置
- 我的：个人资料、会员横幅、本月统计、预算设置、收藏列表、退出登录
- 智能助手：基于本月账单数据回答问题并给出省钱建议（支持大模型，无密钥时本地规则回复）
- 登录/注册：图形验证码、表单校验、JWT 持久登录

**后台**

- 仪表盘：全站账目数、收支总额、用户数、分类数、近 7 天趋势与分类占比图表
- 账目管理：分页、关键词搜索、新增、修改、删除
- 分类管理：分页、搜索、新增、修改、启停、删除
- 用户管理：分页、搜索、新增、修改角色与状态、删除（管理员账号受保护）

**接口**

- 全部接口以 `/api/` 为前缀，统一返回 `{ code, msg, data }`，`code=0` 表示成功
- 详细参数与示例见 [backend/zhw_interface.md](backend/zhw_interface.md)

## 开发规范

详见 [AGENTS.md](AGENTS.md)。要点：命名统一 `zhw_` 前缀、文件头注释块、三份记录文件追加写入、前端数据与错误统一输出到控制台。

## 说明

- 首页配图与轮播图为占位块，后续替换 `frontend/images/` 下的真实图片即可。
- 本项目为课程作业，`cors` 已全量开放跨域。
