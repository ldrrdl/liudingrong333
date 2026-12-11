/**
 * 去哪儿旅行网页仿制项目 - 本地 Mock 数据服务
 * 作者：刘丁荣　学号：24002120516　时间：2026-12-11
 * 仅使用 Node.js 内置模块，无需安装第三方依赖。
 * 启动：node server.js   然后访问 http://localhost:8080
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const ai = require('./ai');
const initAdminModule = require('./admin');
// 路径 A：业务数据存 SQLite（data/qunar.db），静态内容仍为 JSON 文件
const liuStore = require('./db');

const ROOT = __dirname;
const PORT = Number(process.env.PORT) || 8080;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

function readJson(name) {
  // 数据层统一走 db.js：业务数据读 SQLite，静态内容读 JSON 文件
  return liuStore.readJson(name);
}

function writeJson(name, value) {
  return liuStore.writeJson(name, value);
}

function sendJson(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let chunks = '';
    req.on('data', (chunk) => { chunks += chunk; });
    req.on('end', () => {
      try { resolve(chunks ? JSON.parse(chunks) : {}); }
      catch (error) { resolve({}); }
    });
  });
}

/* 后台管理模块（登录认证 + 三实体 CRUD），注入公共读写工具 */
const admin = initAdminModule({ readJson: readJson, writeJson: writeJson, sendJson: sendJson, readBody: readBody });

function handleApi(req, res, url) {
  const pathname = url.pathname;
  const method = req.method;

  if (method === 'OPTIONS') return sendJson(res, 200, { ok: true });

  // 后台认证接口：/api/user/login、/api/user/register、/api/user/logout、/api/user/me
  admin.handleAuthApi(req, res, pathname, method, url).then(function (handled) {
    if (handled) return;
    // 后台管理接口：/api/admin/*（三实体 CRUD + 统计，需登录）
    return admin.handleAdminApi(req, res, pathname, method, url).then(function (handled2) {
      if (handled2) return;
      // AI 模块接口：/api/ai/chat、/api/kb/*（异步处理，返回 null 表示非本模块接口）
      return ai.handleAiApi(req, res, pathname, method).then(function (handled3) {
        if (handled3) return;
        if (res.writableEnded) return;

  // 以下旧接口统一响应格式：{code:0, msg:'ok', data:...}（与搜索/认证/后台/AI 接口一致）
  // 接口一：首页聚合数据
  if (pathname === '/api/home' && method === 'GET') {
    return sendJson(res, 200, { code: 0, msg: 'ok', data: readJson('home.json') });
  }
  // 接口二：机票列表
  if (pathname === '/api/flights' && method === 'GET') {
    return sendJson(res, 200, { code: 0, msg: 'ok', data: readJson('flights.json') });
  }
  // 接口三：酒店列表
  if (pathname === '/api/hotels' && method === 'GET') {
    return sendJson(res, 200, { code: 0, msg: 'ok', data: readJson('hotels.json') });
  }
  // 接口四：火车票列表
  if (pathname === '/api/trains' && method === 'GET') {
    return sendJson(res, 200, { code: 0, msg: 'ok', data: readJson('trains.json') });
  }
  // 接口五：门票玩乐列表
  if (pathname === '/api/tickets' && method === 'GET') {
    return sendJson(res, 200, { code: 0, msg: 'ok', data: readJson('tickets.json') });
  }
  // 接口六：内容详情，支持 ?id= 与 ?type=
  if (pathname === '/api/detail' && method === 'GET') {
    const details = readJson('detail.json');
    const id = url.searchParams.get('id');
    const type = url.searchParams.get('type');
    if (id && details[id]) return sendJson(res, 200, { code: 0, msg: 'ok', data: details[id] });
    if (id) return sendJson(res, 404, { code: 1, msg: '未找到对应的内容详情', data: null });
    if (type) return sendJson(res, 200, { code: 0, msg: 'ok', data: Object.values(details).filter((item) => item.type === type) });
    return sendJson(res, 200, { code: 0, msg: 'ok', data: details });
  }
  // 接口十：全站搜索（跨机票/酒店/门票/火车票的统一模糊检索）
  // 用法：GET /api/search?kw=三亚 ；关键词为空时返回 code=1
  if (pathname === '/api/search' && method === 'GET') {
    const kw = (url.searchParams.get('kw') || '').trim();
    if (!kw) return sendJson(res, 200, { code: 1, msg: '请输入搜索关键词', data: null });
    // 各实体的可搜索字段：名称/城市/标签/航司航班号/车站等
    const hit = (item, fields) => fields.some((f) => String(item[f] || '').includes(kw));
    const flights = readJson('flights.json').filter((i) => hit(i, ['airline', 'code', 'from', 'to', 'plane', 'tag']));
    const hotels = readJson('hotels.json').filter((i) => hit(i, ['name', 'city', 'tags', 'address', 'desc']));
    const tickets = readJson('tickets.json').filter((i) => hit(i, ['name', 'city', 'category', 'tag']));
    const trains = readJson('trains.json').filter((i) => hit(i, ['code', 'type', 'from', 'to']));
    return sendJson(res, 200, {
      code: 0, msg: 'ok',
      data: { kw: kw, flights: flights, hotels: hotels, tickets: tickets, trains: trains,
        total: flights.length + hotels.length + tickets.length + trains.length }
    });
  }
  // 接口七：订单列表 / 新增订单
  if (pathname === '/api/orders') {
    const orders = readJson('orders.json');
    if (method === 'GET') return sendJson(res, 200, { code: 0, msg: 'ok', data: orders });
    if (method === 'POST') {
      return readBody(req).then((body) => {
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
        writeJson('orders.json', orders);
        return sendJson(res, 201, { code: 0, msg: 'ok', data: order });
      });
    }
  }
  // 接口八：单条订单状态修改 / 删除
  if (pathname.startsWith('/api/orders/')) {
    const id = decodeURIComponent(pathname.replace('/api/orders/', ''));
    const orders = readJson('orders.json');
    const index = orders.findIndex((item) => item.id === id);
    if (index < 0) return sendJson(res, 404, { code: 1, msg: '订单不存在', data: null });
    if (method === 'PATCH') {
      return readBody(req).then((body) => {
        orders[index] = Object.assign({}, orders[index], body);
        writeJson('orders.json', orders);
        return sendJson(res, 200, { code: 0, msg: 'ok', data: orders[index] });
      });
    }
    if (method === 'DELETE') {
      const removed = orders.splice(index, 1)[0];
      writeJson('orders.json', orders);
      return sendJson(res, 200, { code: 0, msg: 'ok', data: removed });
    }
  }
  // 接口九：用户资料读取 / 更新
  if (pathname === '/api/user') {
    const user = readJson('user.json');
    if (method === 'GET') return sendJson(res, 200, { code: 0, msg: 'ok', data: user });
    if (method === 'PATCH') {
      return readBody(req).then((body) => {
        const updated = Object.assign({}, user, body);
        writeJson('user.json', updated);
        return sendJson(res, 200, { code: 0, msg: 'ok', data: updated });
      });
    }
  }
  return sendJson(res, 404, { code: 1, msg: '接口不存在：' + pathname, data: null });
        });
      });
  });
}

function serveStatic(req, res, url) {
  let pathname = decodeURIComponent(url.pathname);
  if (pathname === '/' || pathname === '/index.html') pathname = '/index.html';
  const filePath = path.join(ROOT, pathname);
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }
  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<h1>404 - 页面未找到</h1><p><a href="/">返回首页</a></p>');
    }
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache'
    });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost:' + PORT);
  if (url.pathname.startsWith('/api/')) return handleApi(req, res, url);
  return serveStatic(req, res, url);
});

server.listen(PORT, () => {
  console.log('去哪儿旅行网页已启动：http://localhost:' + PORT);
  console.log('本地 Mock 接口地址：http://localhost:' + PORT + '/api/home');
});
