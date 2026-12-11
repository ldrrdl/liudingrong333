/**
 * 去哪儿旅行网页仿制项目 - 认证路由（MVC - Route 层）
 * 作者：刘丁荣  学号：24002120516  时间：2026-12-11
 * 映射 controllers/adminController.js 的认证接口：
 *   GET  /api/captcha          获取 SVG 图形验证码
 *   POST /api/login            登录（别名，同 /api/user/login）
 *   POST /api/register         注册（别名，同 /api/user/register）
 *   POST /api/user/login       登录
 *   POST /api/user/register    注册
 *   POST /api/user/logout      退出登录
 *   GET  /api/user/me          登录态校验
 */
'use strict';

const express = require('express');

/* 工厂函数：注入已初始化的 adminController（依赖由 backend/server.js 装配） */
module.exports = function (admin) {
  const router = express.Router();

  /* 将 Express 请求委托给认证控制器（控制器内部按原始 pathname/method 分发，
     并自行读取原始请求体，因此本路由不使用 express.json 预解析） */
  function delegate(handler) {
    return function (req, res, next) {
      const url = new URL(req.originalUrl, 'http://localhost');
      Promise.resolve(handler(req, res, url.pathname, req.method, url)).then(function (handled) {
        if (!handled && !res.writableEnded) next();
      }).catch(next);
    };
  }

  router.get('/captcha', delegate(admin.handleAuthApi));
  router.post('/login', delegate(admin.handleAuthApi));
  router.post('/register', delegate(admin.handleAuthApi));
  router.post('/user/login', delegate(admin.handleAuthApi));
  router.post('/user/register', delegate(admin.handleAuthApi));
  router.post('/user/logout', delegate(admin.handleAuthApi));
  router.get('/user/me', delegate(admin.handleAuthApi));

  return router;
};
