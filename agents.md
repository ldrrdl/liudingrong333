# agents.md — 项目协作规范（AI 助手与开发者必读）

> 项目：去哪儿旅行移动端仿制网页 + RAG 知识库智能客服（三级项目）
> 作者：刘丁荣　学号：24002120516
> 更新日期：2026-12-11
> 本文件用于约束任何人（含 AI 编程助手）在本项目中生成代码的方式。修改代码前请先阅读本文件。

## 一、项目概述

在"去哪儿旅行"APP 移动端仿制网页基础上，实现 LLM 应用设计的知识库管理（RAG）方向：
本地文件上传解析 → 切分入库 → 关键词检索 → 大模型生成回答，以可拖动的卡通地球悬浮球"kk"作为问答入口；另含后台管理系统（登录鉴权、笔记/注册用户增删改查、页面配置实时修改前台宫格/节日横幅/灵感卡——笔记管理并入页面配置视图、AI 知识库管理、ECharts 仪表盘）。

- 运行方式：`node backend/server.js`，访问 `http://localhost:8516`（不要双击 HTML 文件打开）
- 后台演示账号：`liu / 123456`（管理员，登录后只能停留在后台管理页面 admin.html，不能进入前台页面）；前台演示账号：`user1 / 123456`（普通用户，不能进入后台页面；后端 /api/admin/* 返回 403、/api/kb/* 返回 401，前端页面双重校验）
- 技术栈：前端原生 HTML/CSS/JavaScript（无前端框架）；后端 Node.js + Express（RESTful + MVC，所有接口以 `/api/` 为前缀，端口固定 8516）

## 二、目录结构

```
├── *.html                 页面（10+ 个，均含页头/主体/页脚结构）
├── css/liudingrong.css    全站唯一外部样式表（姓名全拼命名；基础样式+移动端页面+后台管理合并，所有页面仅引用这一个文件）
├── js/fallback-data.js    离线兜底数据
├── js/api.js              接口封装
├── js/common.js           公共交互（导航高亮、登录态显示、返回顶部等）
├── js/app.js              首页等页面逻辑
├── js/forms.js            表单页逻辑（登录/注册/定制/投诉/发笔记）
├── js/app.js              首页等页面逻辑
├── js/kk.js               AI 悬浮球客服组件
├── js/admin.js            后台管理前端逻辑
├── js/echarts.min.js      ECharts 本地库（禁止 CDN）
├── js/iconfont.js         iconfont 自定义图标 Symbol 脚本（本地文件，禁止在线引用）
├── backend/               后端（Node.js + Express，RESTful + MVC）
│   ├── server.js          后端入口（挂载 /api 路由 + 静态托管前端页面，端口 8516）
│   ├── routes/            路由层：content.js / auth.js / admin.js / ai.js（/api 前缀映射）
│   ├── controllers/       控制器层：contentController.js / adminController.js / aiController.js
│   ├── models/db.js       数据层（SQLite + JSON 文件统一读写）
│   └── middleware/        中间件：logger.js（请求日志）/ notFound.js（404 兜底）
├── data/*.json            JSON 数据存储（users/tokens/orders/kb 等；detail.json 为笔记与目的地内容源）
├── uploads/               知识库上传文件（gitignore）
├── images/                全部图片资源（本地化，禁止外链）
└── 24002120516-刘丁荣-*.md/.sql   过程文档（提示词/接口/数据库）
```

## 三、代码规范（评分依据，必须遵守）

1. **文件头注释**：每个源文件首行注释注明 `姓名：刘丁荣　学号：24002120516　时间：YYYY-MM-DD`，新文件必带，改动旧文件时更新时间。
2. **命名前缀**：函数、变量、CSS 类、DOM id 一律以姓名拼音 `liu` 开头（如 `liuToggleFavorite`、`liu_acc_login`、`.liu_ad_card`）；AI 生成代码时若发现无前缀命名必须改正。
3. **注释语言**：中文注释，复杂逻辑（multipart 解析、分词检索、PDF 兜底提取）必须有实现说明注释。
4. **CSS**：所有页面引用**同一个**外部 CSS 文件 `css/liudingrong.css`（姓名全拼命名），禁止新建第二个全局样式表、禁止内联样式块和 `style` 属性堆砌（动态定位等必要场景除外）。
5. **禁止事项**：
   - 禁止任何 CDN / 外链资源（JS 库、字体、图片全部本地化；iconfont 图标用本地 `js/iconfont.js` Symbol 方式引入，`<use href="#icon-xxx">` 引用，底部导航 5 个图标已是 iconfont 自定义图标）；
   - 禁止在前端代码出现 API Key（密钥只在服务端 `.env`，已 gitignore）；
   - 后端仅允许 `express` 与 `pdf-parse` 两个依赖包（见 package.json）；前端保持原生实现，禁止引入前端框架。

## 四、接口与响应格式

- 所有接口统一返回 `{ "code": 0, "msg": "ok", "data": ... }`；错误时 code 非 0 并给中文 msg；未登录返回 HTTP 401。
- 新增接口必须：
  1. 在 [24002120516-刘丁荣-interface.md](24002120516-刘丁荣-interface.md) 补充文档；
  2. 服务端打印请求日志（实验取证）；
  3. 需要鉴权的接口走 `checkAdminAuth()` / `getUserByToken()`。
- 敏感操作（注册）必须校验图形验证码（一次性、5 分钟过期）。

## 五、数据存储约定（路径 A：Node + SQLite）

- 业务数据（用户/凭证/机票/酒店/门票/火车票/订单/知识库）存 SQLite：`data/qunar.db`，由 [backend/models/db.js](backend/models/db.js) 统一管理（Node 24 内置 node:sqlite，零第三方依赖）；上层通过 `readJson(name)/writeJson(name, value)` 读写，**不要**绕过 db.js 直接 fs 写业务数据。
- `data/qunar.db*` 已 gitignore（二进制运行时产物）；数据库导出以 `24002120516-刘丁荣-database.sql`（SQLite 语法）为准，改表结构时必须同步更新它与 [24002120516-刘丁荣-database.md](24002120516-刘丁荣-database.md)。
- 页面静态内容（`home.json / detail.json / user.json`）仍为 JSON 文件，由 db.js 兜底读写。
- `users` 表密码字段只存 `sha256(盐+明文)` 摘要；`tokens` 表为运行时凭证（已 gitignore）。

## 六、前端交互约定

- 统一响应格式请求封装在 `js/api.js`；统一 toast 提示组件复用 `forms.js` 中的实现。
- 登录态：token 存 `localStorage.liu_token`，用户信息存 `liu_user`，登录态 UI 由 `common.js` 统一渲染，退出登录必须清除全部登录相关键。
- 悬浮球 kk：拖动边界为居中页面画布（左右 ±4px），向下止于底部导航上方；聊天记录保留最近 6 条。
- 动画优先使用 CSS transition/keyframes；图表必须用本地 `js/echarts.min.js`。

## 七、Git 工作流

- 提交信息格式：`feat|fix|docs|chore: 中文描述`，每完成一个功能提交一次（指导书要求提交粒度与功能对应）。
- 远程仓库：`github`（https://github.com/ldrrdl/liudingrong333.git，master，项目位于仓库根目录，index.html 为入口）、`gitee`（https://gitee.com/neusoft_wangyao_jsj/webproject.git，master，课程仓库，本项目以 `24002120516+刘丁荣/去哪儿旅行网页/` 子目录 subtree 合并）。
- 提交前必须确认暂存区不含：`.env`、`data/tokens.json`、`node_modules/`、`uploads/`、`.uploads/`。
- 禁止 force push；Gitee master 是课程作业仓库，只能 subtree 合并，不能覆盖。

## 八、测试与验收要求

- 新增/修改后端接口：用 curl 实测（正常 + 异常 + 未登录三种场景）并核对响应格式。
- 涉及 UI 的改动：用浏览器实测（渲染、交互、控制台无报错）。
- 实验取证：服务端日志、浏览器控制台输出保留截图，用于项目报告。
