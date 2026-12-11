/**
 * 去哪儿旅行网页仿制项目 - 404 兜底中间件（MVC - Middleware 层）
 * 作者：刘丁荣  学号：24002120516  时间：2026-12-11
 * API 路径返回统一格式的 JSON 404；页面路径返回 HTML 404 页。
 */
'use strict';

module.exports = function notFound(req, res) {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ code: 1, msg: '接口不存在：' + req.path, data: null });
  }
  res.status(404).type('html').send('<h1>404 - 页面未找到</h1><p><a href="/">返回首页</a></p>');
};
