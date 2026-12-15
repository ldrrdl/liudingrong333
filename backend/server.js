/**
 * 去哪儿旅行网页仿制项目 - 后端服务入口（Node.js + Express，RESTful + MVC）
 * 作者：刘丁荣  学号：24002120516  时间：2026-12-11
 *
 * 目录结构（MVC）：
 *   backend/models/       数据层（SQLite + JSON 文件读写）
 *   backend/controllers/  控制器（内容/认证后台/AI 知识库）
 *   backend/routes/       路由（/api 前缀映射）
 *   backend/middleware/   中间件（请求日志 / 404 兜底）
 *
 * 启动：node backend/server.js   然后访问 http://localhost:8516
 * 所有接口以 /api/ 为前缀，响应统一为 { code, msg, data }；
 * 同时由 Express 静态托管项目根目录下的前端页面（前后端同源部署）。
 */
'use strict';

const path = require('path');
const express = require('express');

const store = require('./models/db');                                    // 数据层（M）
const contentRoutes = require('./routes/content');                       // 路由层（R）
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const aiRoutes = require('./routes/ai');
const requestLogger = require('./middleware/logger');
const notFound = require('./middleware/notFound');

/* 控制器层（C）：内容控制器直接 require；认证/后台控制器为依赖注入式初始化 */
const adminController = require('./controllers/adminController')({
  readJson: (name) => store.readJson(name),
  writeJson: (name, value) => store.writeJson(name, value),
  sendJson: (res, status, body) => res.status(status).json(body),
  readBody: (req) => new Promise((resolve) => {
    let chunks = '';
    req.on('data', (chunk) => { chunks += chunk; });
    req.on('end', () => {
      try { resolve(chunks ? JSON.parse(chunks.replace(/^\uFEFF/, '')) : {}); }  // 兼容 UTF-8 BOM
      catch (error) { resolve({}); }
    });
  })
});
const aiController = require('./controllers/aiController');

const ROOT = path.join(__dirname, '..');   // 项目根目录（前端页面所在位置）
const PORT = 8516;

const app = express();

/* 禁用框架默认的 x-powered-by 响应头 */
app.disable('x-powered-by');

/* 请求日志 */
app.use(requestLogger);

/* API 统一响应头：JSON 类型 + CORS + OPTIONS 预检 */
app.use('/api', function (req, res, next) {
  if (req.method === 'OPTIONS') return res.status(200).json({ ok: true });
  res.set({
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  next();
});

/* API 路由挂载（顺序：AI/后台/认证需读取原始请求体，置于 express.json 解析之前） */
app.use('/api/ai', aiRoutes(aiController));
app.use('/api/kb', aiRoutes(aiController));
app.use('/api/admin', adminRoutes(adminController));
app.use('/api', authRoutes(adminController));
app.use('/api', contentRoutes);

/* 静态托管前端页面（同源部署：fetch('/api/...') 无需跨域配置） */
app.use(express.static(ROOT, { index: 'index.html', maxAge: 0 }));

/* 404 兜底 */
app.use(notFound);

/* 统一错误处理：避免异常请求导致进程崩溃 */
app.use(function (error, req, res, next) { // eslint-disable-line no-unused-vars
  console.error('[error]', req.method, req.originalUrl, error.stack || error.message);
  if (res.writableEnded) return;
  res.status(500).json({ code: 1, msg: '服务器内部错误：' + error.message, data: null });
});

app.listen(PORT, () => {
  console.log('去哪儿旅行网页已启动：http://localhost:' + PORT);
  console.log('API 接口地址：http://localhost:' + PORT + '/api/home');
});
