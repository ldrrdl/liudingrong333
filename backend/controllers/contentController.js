/**
 * 去哪儿旅行网页仿制项目 - 内容与订单控制器（MVC - Controller 层）
 * 作者：刘丁荣  学号：24002120516  时间：2026-12-11
 *
 * 提供前台通用 RESTful 接口（Express 路由由 backend/routes/content.js 挂载）：
 *   GET    /api/home                 首页聚合数据
 *   GET    /api/flights              机票列表
 *   GET    /api/hotels               酒店列表
 *   GET    /api/trains               火车票列表
 *   GET    /api/tickets              门票玩乐列表
 *   GET    /api/detail?id=&type=     内容详情    POST /api/detail/like 笔记点赞/取消点赞
 *   GET    /api/site                 站点页面配置（宫格/节日横幅/看世界灵感卡）
 *   GET    /api/search?kw=           全站搜索
 *   GET    /api/orders               订单列表        POST /api/orders 新增订单
 *   PATCH  /api/orders/:id           修改订单状态    DELETE /api/orders/:id 删除订单
 *   GET    /api/user                 用户资料        PATCH /api/user 更新用户资料
 *
 * 响应统一为 { code, msg, data }；数据读写统一经 models/db.js（SQLite + JSON 文件）。
 */
'use strict';

const store = require('../models/db');

/* 统一 JSON 响应（与原有 sendJson 行为一致） */
function sendJson(res, status, body) {
  res.status(status).json(body);
}

/* ----------------------------- 列表类接口 ----------------------------- */

exports.getHome = function (req, res) {
  sendJson(res, 200, { code: 0, msg: 'ok', data: store.readJson('home.json') });
};

exports.listFlights = function (req, res) {
  sendJson(res, 200, { code: 0, msg: 'ok', data: store.readJson('flights.json') });
};

exports.listHotels = function (req, res) {
  sendJson(res, 200, { code: 0, msg: 'ok', data: store.readJson('hotels.json') });
};

exports.listTrains = function (req, res) {
  sendJson(res, 200, { code: 0, msg: 'ok', data: store.readJson('trains.json') });
};

exports.listTickets = function (req, res) {
  sendJson(res, 200, { code: 0, msg: 'ok', data: store.readJson('tickets.json') });
};

/* ----------------------------- 详情接口 ----------------------------- */

exports.getDetail = function (req, res) {
  const details = store.readJson('detail.json');
  const id = req.query.id;
  const type = req.query.type;
  if (id && details[id]) return sendJson(res, 200, { code: 0, msg: 'ok', data: details[id] });
  if (id) return sendJson(res, 404, { code: 1, msg: '未找到对应的内容详情', data: null });
  if (type) return sendJson(res, 200, { code: 0, msg: 'ok', data: Object.values(details).filter((item) => item.type === type) });
  return sendJson(res, 200, { code: 0, msg: 'ok', data: details });
};

/* 笔记点赞接口：POST /api/detail/like，body { id, action: 'like'|'unlike' }（action 可省略，默认点赞）
   点赞数写回 detail.json，与后台笔记管理展示的 likeCount 同源，前端有据可查 */
exports.likeNote = function (req, res) {
  const body = req.body || {};
  const id = String(body.id || '');
  const action = body.action === 'unlike' ? 'unlike' : 'like';
  const details = store.readJson('detail.json');
  if (!id || !details[id]) return sendJson(res, 404, { code: 1, msg: '未找到对应的笔记', data: null });
  const note = details[id];
  note.likeCount = Number(note.likeCount) || 0;
  note.likeCount = action === 'unlike' ? Math.max(0, note.likeCount - 1) : note.likeCount + 1;
  store.writeJson('detail.json', details);
  sendJson(res, 200, { code: 0, msg: action === 'unlike' ? '已取消点赞' : '点赞成功', data: { likeCount: note.likeCount } });
};

/* ----------------------------- 全站搜索 ----------------------------- */

exports.search = function (req, res) {
  const kw = (req.query.kw || '').trim();
  if (!kw) return sendJson(res, 200, { code: 1, msg: '请输入搜索关键词', data: null });
  // 各实体的可搜索字段：名称/城市/标签/航司航班号/车站等
  const hit = (item, fields) => fields.some((f) => String(item[f] || '').includes(kw));
  const flights = store.readJson('flights.json').filter((i) => hit(i, ['airline', 'code', 'from', 'to', 'plane', 'tag']));
  const hotels = store.readJson('hotels.json').filter((i) => hit(i, ['name', 'city', 'tags', 'address', 'desc']));
  const tickets = store.readJson('tickets.json').filter((i) => hit(i, ['name', 'city', 'category', 'tag']));
  const trains = store.readJson('trains.json').filter((i) => hit(i, ['code', 'type', 'from', 'to']));
  // 看世界灵感卡（页面配置中的 title/desc）纳入全站搜索范围
  const site = store.readJson('site.json');
  const world = ((site && site.worldCards) || [])
    .filter((i) => hit(i, ['title', 'desc']))
    .map((i) => ({ title: i.title, desc: i.desc }));
  return sendJson(res, 200, {
    code: 0, msg: 'ok',
    data: { kw: kw, flights: flights, hotels: hotels, tickets: tickets, trains: trains, world: world,
      total: flights.length + hotels.length + tickets.length + trains.length + world.length }
  });
};

/* ----------------------------- 订单接口 ----------------------------- */

exports.listOrders = function (req, res) {
  sendJson(res, 200, { code: 0, msg: 'ok', data: store.readJson('orders.json') });
};

exports.createOrder = function (req, res) {
  const body = req.body || {};
  const orders = store.readJson('orders.json');
  const order = {
    id: 'Q' + Date.now().toString().slice(-11),
    type: body.type || '机票',
    title: body.title || '旅行订单',
    date: body.date || new Date().toISOString().slice(0, 10),
    count: Number(body.count) || 1,
    price: Number(body.price) || 0,
    status: '待出行',
    contact: body.contact || '刘丁荣',
    phone: body.phone || ''
  };
  orders.unshift(order);
  store.writeJson('orders.json', orders);
  sendJson(res, 201, { code: 0, msg: 'ok', data: order });
};

exports.updateOrder = function (req, res) {
  const id = req.params.id;
  const orders = store.readJson('orders.json');
  const index = orders.findIndex((item) => item.id === id);
  if (index < 0) return sendJson(res, 404, { code: 1, msg: '订单不存在', data: null });
  orders[index] = Object.assign({}, orders[index], req.body || {});
  store.writeJson('orders.json', orders);
  sendJson(res, 200, { code: 0, msg: 'ok', data: orders[index] });
};

exports.deleteOrder = function (req, res) {
  const id = req.params.id;
  const orders = store.readJson('orders.json');
  const index = orders.findIndex((item) => item.id === id);
  if (index < 0) return sendJson(res, 404, { code: 1, msg: '订单不存在', data: null });
  const removed = orders.splice(index, 1)[0];
  store.writeJson('orders.json', orders);
  sendJson(res, 200, { code: 0, msg: 'ok', data: removed });
};

/* ----------------------------- 站点页面配置（公开读） ----------------------------- */

/* 前台页面可变内容：宫格入口文字 / 节日优惠横幅 / 看世界灵感卡，后台「页面配置」维护 */
exports.getSite = function (req, res) {
  sendJson(res, 200, { code: 0, msg: 'ok', data: store.readJson('site.json') });
};

/* ----------------------------- 用户资料接口 ----------------------------- */

exports.getUser = function (req, res) {
  sendJson(res, 200, { code: 0, msg: 'ok', data: store.readJson('user.json') });
};

exports.updateUser = function (req, res) {
  const user = store.readJson('user.json');
  const updated = Object.assign({}, user, req.body || {});
  store.writeJson('user.json', updated);
  sendJson(res, 200, { code: 0, msg: 'ok', data: updated });
};
