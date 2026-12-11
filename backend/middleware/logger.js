/**
 * 去哪儿旅行网页仿制项目 - 请求日志中间件（MVC - Middleware 层）
 * 作者：刘丁荣  学号：24002120516  时间：2026-12-11
 * 记录每个 API 请求的方法与路径，便于演示与排查。
 */
'use strict';

module.exports = function requestLogger(req, res, next) {
  if (req.path.startsWith('/api/')) {
    console.log('[api]', req.method, req.originalUrl);
  }
  next();
};
