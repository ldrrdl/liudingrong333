/**
 * 去哪儿旅行网页仿制项目 - 后台管理路由（MVC - Route 层）
 * 作者：刘丁荣  学号：24002120516  时间：2026-12-11
 * 映射 controllers/adminController.js 的后台接口（需 Bearer token 登录）：
 *   GET    /api/admin/overview          仪表盘统计
 *   GET    /api/admin/:entity           分页列表（page/size/kw）
 *   POST   /api/admin/:entity           新增
 *   PUT    /api/admin/:entity/:id       修改
 *   DELETE /api/admin/:entity/:id       删除
 * 实体：notes（笔记）、users（用户）、flights/hotels/tickets/trains（商品四类）、orders（订单）
 */
'use strict';

const express = require('express');

module.exports = function (admin) {
  const router = express.Router();

  /* 控制器内部完成鉴权（未登录 401）、实体匹配与 CRUD，未匹配时放行至 404 处理 */
  router.use(function (req, res, next) {
    const url = new URL(req.originalUrl, 'http://localhost');
    Promise.resolve(admin.handleAdminApi(req, res, url.pathname, req.method, url)).then(function (handled) {
      if (!handled && !res.writableEnded) next();
    }).catch(next);
  });

  return router;
};
