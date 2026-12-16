/**
 * 去哪儿旅行网页仿制项目 - 前台内容路由（MVC - Route 层）
 * 作者：刘丁荣  学号：24002120516  时间：2026-12-11
 * 挂载于 /api 前缀，映射 controllers/contentController.js 的全部通用接口。
 */
'use strict';

const express = require('express');
const ctrl = require('../controllers/contentController');

const router = express.Router();

/* 本组接口需要解析 JSON 请求体（订单/用户资料写入） */
router.use(express.json({ limit: '1mb' }));

/* 列表与详情 */
router.get('/home', ctrl.getHome);
router.get('/flights', ctrl.listFlights);
router.get('/hotels', ctrl.listHotels);
router.get('/trains', ctrl.listTrains);
router.get('/tickets', ctrl.listTickets);
router.get('/detail', ctrl.getDetail);
router.post('/detail/like', ctrl.likeNote);   // 笔记点赞（可点赞/取消点赞）
router.get('/site', ctrl.getSite);

/* 全站搜索 */
router.get('/search', ctrl.search);

/* 订单 CRUD */
router.get('/orders', ctrl.listOrders);
router.post('/orders', ctrl.createOrder);
router.patch('/orders/:id', ctrl.updateOrder);
router.delete('/orders/:id', ctrl.deleteOrder);

/* 用户资料 */
router.get('/user', ctrl.getUser);
router.patch('/user', ctrl.updateUser);

module.exports = router;
