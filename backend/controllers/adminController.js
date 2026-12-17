/**
 * 去哪儿旅行网页仿制项目 - 后台管理模块（账号认证 + 七实体后台 CRUD）
 * 作者：刘丁荣  学号：24002120516  时间：2026-12-17
 *
 * 提供：
 *   1. 账号体系：POST /api/login 与 /api/user/login（登录返回 token，别名同效）
 *              POST /api/register 与 /api/user/register（注册，需图形验证码，注册即登录）
 *              GET  /api/captcha（获取 SVG 图形验证码，一次性校验，5 分钟有效）
 *              POST /api/user/logout（退出）、GET /api/user/me（登录态校验）
 *   2. 后台接口（全部需要 Authorization: Bearer <token>，未登录返回 401）：
 *              GET    /api/admin/overview            仪表盘统计数据
 *              GET    /api/admin/site                页面配置读取（宫格/节日横幅/灵感卡）
 *              PUT    /api/admin/site                页面配置全量保存
 *              POST   /api/admin/upload              页面配置图片上传（multipart，保存至 images/uploads/）
 *              GET    /api/admin/:entity             分页列表（page/size/kw 搜索）
 *              POST   /api/admin/:entity             新增
 *              PUT    /api/admin/:entity/:id         修改
 *              DELETE /api/admin/:entity/:id         删除
 *   3. 实体：notes（旅行笔记）、users（注册账号）、flights/hotels/tickets/trains（商品四类，list 页四页签）、
 *      orders（我的行程订单，trip 页展示），全部支持增删改查 + 搜索 + 分页，后台改动前台立即显示；
 *      notes 存于 detail.json（对象型，按 type 过滤），其余实体为数组型（商品/订单经 SQLite db.js 托管）
 *
 * 响应统一为 { code, msg, data }；密码使用 sha256 加盐加密存储；token 持久化于 data/tokens.json。
 */
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const liuStore = require('../models/db'); // SQLite 数据层：订单/商品库存等业务数据经 db.js 托管

/* 页面配置图片上传：保存目录（静态托管根目录下的 images/uploads/，前台可直接访问） */
const UPLOAD_IMG_DIR = path.join(__dirname, '..', '..', 'images', 'uploads');
const IMG_EXT_WHITELIST = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp'];
const IMG_MAX_SIZE = 5 * 1024 * 1024; // 5MB

/* multipart 解析：提取第一个带 filename 的文件分部（与知识库上传解析同思路，仅用于单图上传） */
function parseMultipartImage(buffer, contentType) {
  const m = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType);
  if (!m) return null;
  const boundary = Buffer.from('--' + (m[1] || m[2]));
  let pos = buffer.indexOf(boundary);
  while (pos >= 0) {
    const start = pos + boundary.length;
    if (buffer.slice(start, start + 2).toString() === '--') break; // 结束边界
    const headEnd = buffer.indexOf('\r\n\r\n', start);
    if (headEnd < 0) break;
    const next = buffer.indexOf(boundary, headEnd);
    if (next < 0) break;
    const headers = buffer.slice(start, headEnd).toString('utf8');
    const disposition = /content-disposition:\s*([^\r\n]+)/i.exec(headers);
    const fileMatch = disposition && /filename="([^"]*)"/i.exec(disposition[1]);
    if (fileMatch) {
      return { filename: decodeURIComponent(fileMatch[1]), data: buffer.slice(headEnd + 4, next - 2) };
    }
    pos = next;
  }
  return null;
}

/* 原始请求体收集（Buffer 版，二进制上传不能走字符串拼接的 readBody） */
function collectRawBuffer(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(new Error('请求体过大')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const SALT = 'liu_salt_2026';                    // 密码加盐
const TOKEN_TTL = 7 * 24 * 60 * 60 * 1000;       // token 有效期：7 天

/* 三实体的字段配置：搜索字段、可写字段白名单、数值字段、主键前缀 */
const ENTITIES = {
  // 笔记：trip.html 旅行灵感列表（/api/detail?type=note 消费），存于 detail.json（对象型，按 type 过滤）
  notes: {
    file: 'detail.json',
    objectType: 'note',
    idPrefix: 'n',
    searchFields: ['title', 'subtitle', 'author'],
    fields: ['title', 'subtitle', 'image', 'author', 'likeCount', 'paragraphs', 'tags'],
    numberFields: ['likeCount'],
    arrayFields: { paragraphs: '\n', tags: ',' }   // paragraphs 每行一段，tags 逗号分隔
  },
  // users：注册账号列表（users.json 数组型），登录认证与前台「我的」页数据源
  users: {
    file: 'users.json',
    idPrefix: 'u',
    searchFields: ['username', 'name', 'phone', 'role'],
    fields: ['username', 'name', 'phone', 'role', 'createdAt'],   // 密码不走白名单，由下方专用逻辑加密处理；createdAt 允许后台补录
    numberFields: [],
    protectedUsername: 'liu',                        // 内置管理员账号禁止删除
    requiredField: 'username',
    requiredLabel: '用户名'
  },
  // 商品四实体（SQLite 数组型）：前台 list 页四页签与 detail 页机票/火车票信息卡的数据源，后台改动前台立即显示
  flights: {
    file: 'flights.json',
    idPrefix: 'f',
    searchFields: ['airline', 'code', 'from', 'to', 'plane'],
    fields: ['airline', 'code', 'from', 'to', 'depart', 'arrive', 'duration', 'price', 'original', 'plane', 'tag', 'seats'],
    numberFields: ['price', 'original', 'seats'],
    requiredField: 'code',
    requiredLabel: '航班号'
  },
  hotels: {
    file: 'hotels.json',
    idPrefix: 'h',
    searchFields: ['name', 'city', 'address', 'tags'],
    fields: ['name', 'city', 'image', 'star', 'price', 'score', 'comments', 'tags', 'address', 'desc'],
    numberFields: ['star', 'price', 'score', 'comments'],
    arrayFields: { tags: ',' },                      // 标签逗号分隔存为数组
    requiredField: 'name',
    requiredLabel: '酒店名称'
  },
  tickets: {
    file: 'tickets.json',
    idPrefix: 'p',
    searchFields: ['name', 'city', 'category', 'tag'],
    fields: ['name', 'city', 'category', 'image', 'price', 'score', 'sales', 'tag'],
    numberFields: ['price', 'score', 'sales'],
    requiredField: 'name',
    requiredLabel: '景点名称'
  },
  trains: {
    file: 'trains.json',
    idPrefix: 't',
    searchFields: ['code', 'type', 'from', 'to'],
    fields: ['code', 'type', 'from', 'to', 'depart', 'arrive', 'duration', 'price', 'seats'],
    numberFields: ['price', 'seats'],
    requiredField: 'code',
    requiredLabel: '车次'
  },
  // orders：我的行程订单（orders.json 数组型），前台 trip 页「我的行程/全部订单」数据源
  orders: {
    file: 'orders.json',
    idPrefix: 'Q',
    searchFields: ['title', 'type', 'contact', 'phone', 'status'],
    fields: ['type', 'title', 'date', 'count', 'price', 'status', 'contact', 'phone'],
    numberFields: ['count', 'price'],
    requiredField: 'title',
    requiredLabel: '订单标题'
  }
};

/* 读取实体数据：数组型文件（orders.json）直接返回；对象型文件（detail.json）按 type 过滤并把键并入 id */
function loadEntity(config) {
  const raw = deps.readJson(config.file);
  if (!config.objectType) return raw;
  return Object.entries(raw)
    .filter((entry) => entry[1] && entry[1].type === config.objectType)
    .map((entry) => Object.assign({ id: entry[0] }, entry[1]));
}

let deps = null; // 由 server.js 注入 readJson / writeJson / sendJson / readBody

function hashPassword(password) {
  return crypto.createHash('sha256').update(SALT + String(password)).digest('hex');
}

/* 首次启动时初始化管理员账号（用户名 liu / 密码 123456，密码加密存储） */
function ensureSeed() {
  try {
    deps.readJson('users.json');
  } catch (error) {
    deps.writeJson('users.json', [{
      id: 'u1',
      username: 'liu',
      password: hashPassword('123456'),
      name: '刘丁荣',
      role: 'admin',
      createdAt: '2026-11-01'
    }]);
    console.log('已初始化后台管理员账号：liu / 123456');
  }
}

function loadUsers() {
  return deps.readJson('users.json');
}

function loadTokens() {
  try { return deps.readJson('tokens.json'); } catch (error) { return {}; }
}

function saveTokens(tokens) {
  const now = Date.now();
  Object.keys(tokens).forEach((token) => {
    if (!tokens[token] || tokens[token].expires < now) delete tokens[token];
  });
  deps.writeJson('tokens.json', tokens);
}

/* 从请求头 Authorization: Bearer xxx 或查询参数 ?token= 中解析 token */
function parseToken(req, url) {
  const header = req.headers['authorization'] || '';
  if (header.indexOf('Bearer ') === 0) return header.slice(7).trim();
  return url.searchParams.get('token') || '';
}

/* 根据 token 取当前登录用户；无效/过期返回 null */
function getUserByToken(token) {
  if (!token) return null;
  const tokens = loadTokens();
  const record = tokens[token];
  if (!record || record.expires < Date.now()) return null;
  const user = loadUsers().find((item) => item.username === record.username);
  return user || null;
}

/* 统一响应封装（始终返回 Promise，避免调用链上出现 undefined） */
function reply(res, status, code, msg, data) {
  deps.sendJson(res, status, { code: code, msg: msg, data: data === undefined ? null : data });
  return Promise.resolve(true);
}

function publicUser(user) {
  return { username: user.username, name: user.name, role: user.role || 'user' };
}

/* ---------------- 图形验证码（高阶功能：后端生成 SVG + 一次性校验） ---------------- */
const captchaStore = new Map(); // captchaId -> { code, expires }
const CAPTCHA_TTL = 5 * 60 * 1000; // 有效期 5 分钟

function issueCaptcha() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  const id = crypto.randomBytes(12).toString('hex');
  captchaStore.set(id, { code: code, expires: Date.now() + CAPTCHA_TTL });
  // 清理过期验证码，防止内存膨胀
  captchaStore.forEach((record, key) => { if (record.expires < Date.now()) captchaStore.delete(key); });
  return { id: id, code: code };
}

function svgCaptcha(code) {
  // 生成带干扰线的 SVG 验证码图片，字符随机旋转与配色
  const colors = ['#1677ff', '#18b566', '#ff9a2e', '#7b5cff', '#e0533d'];
  let texts = '';
  code.split('').forEach((char, index) => {
    const rotate = Math.floor(Math.random() * 44) - 22;
    const color = colors[Math.floor(Math.random() * colors.length)];
    texts += '<text x="' + (16 + index * 26) + '" y="30" font-size="26" font-weight="700" fill="' + color +
      '" font-family="Georgia, serif" text-anchor="middle" transform="rotate(' + rotate + ' ' + (16 + index * 26) + ' 26)">' +
      char + '</text>';
  });
  let lines = '';
  for (let i = 0; i < 3; i++) {
    const color = colors[Math.floor(Math.random() * colors.length)];
    lines += '<path d="M0 ' + (8 + Math.random() * 28) + ' Q 40 ' + (Math.random() * 40) + ' 120 ' + (6 + Math.random() * 32) +
      '" stroke="' + color + '" stroke-width="1" fill="none" opacity="0.45"/>';
  }
  let dots = '';
  for (let i = 0; i < 24; i++) {
    dots += '<circle cx="' + (Math.random() * 120).toFixed(1) + '" cy="' + (Math.random() * 44).toFixed(1) +
      '" r="1" fill="#8a97ad" opacity="0.5"/>';
  }
  return '<svg xmlns="http://www.w3.org/2000/svg" width="120" height="44" viewBox="0 0 120 44">' +
    '<rect width="120" height="44" rx="6" fill="#f6f8fb"/>' + lines + dots + texts + '</svg>';
}

function verifyCaptcha(id, input) {
  const record = captchaStore.get(String(id || ''));
  captchaStore.delete(String(id || '')); // 验证码一次性使用
  return Boolean(record && record.expires > Date.now() &&
    String(input || '').trim().toUpperCase() === record.code);
}

/* ---------------- 认证接口 ---------------- */
/* 注册处理（/api/register 与 /api/user/register 共用）：需图形验证码，注册成功即返回 token */
function registerHandler(req, res) {
  return deps.readBody(req).then((body) => {
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const name = String(body.name || '').trim() || username;
    const phone = String(body.phone || '').trim();
    if (!verifyCaptcha(body.captchaId, body.captchaCode || body.captcha)) {
      return reply(res, 200, 1, '图形验证码错误或已过期，请点击图片刷新后重试');
    }
    if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return reply(res, 200, 1, '用户名需为 3-20 位字母、数字或下划线');
    if (password.length < 6) return reply(res, 200, 1, '密码长度不能少于 6 位');
    if (phone && !/^1\d{10}$/.test(phone)) return reply(res, 200, 1, '手机号格式不正确');
    const users = loadUsers();
    if (users.some((item) => item.username === username)) return reply(res, 200, 1, '用户名已存在，请直接登录');
    const user = {
      id: 'u' + Date.now().toString().slice(-8),
      username: username,
      password: hashPassword(password),   // 密码加密存储，不保存明文
      name: name,
      phone: phone,
      role: 'user',
      createdAt: new Date().toISOString().slice(0, 10)
    };
    users.push(user);
    deps.writeJson('users.json', users);
    // 注册即登录：直接签发 token，保持登录态
    const token = crypto.randomBytes(24).toString('hex');
    const tokens = loadTokens();
    tokens[token] = { username: username, expires: Date.now() + TOKEN_TTL };
    saveTokens(tokens);
    return reply(res, 200, 0, '注册成功', { token: token, user: publicUser(user) });
  });
}

/* 登录处理（/api/login 与 /api/user/login 共用） */
function loginHandler(req, res) {
  return deps.readBody(req).then((body) => {
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const user = loadUsers().find((item) => item.username === username);
    if (!user || user.password !== hashPassword(password)) return reply(res, 200, 1, '用户名或密码错误');
    const token = crypto.randomBytes(24).toString('hex');
    const tokens = loadTokens();
    tokens[token] = { username: username, expires: Date.now() + TOKEN_TTL };
    saveTokens(tokens);
    return reply(res, 200, 0, 'ok', { token: token, user: publicUser(user) });
  });
}

function handleAuthApi(req, res, pathname, method, url) {
  // 图形验证码获取：返回验证码 id 与 SVG 图片（前端点击可刷新）
  if (pathname === '/api/captcha' && method === 'GET') {
    const captcha = issueCaptcha();
    return Promise.resolve(deps.sendJson(res, 200, {
      code: 0, msg: 'ok',
      data: { captchaId: captcha.id, svg: svgCaptcha(captcha.code) }
    }));
  }

  // 路由别名：/api/login、/api/register（同时保留 /api/user/login、/api/user/register）
  if ((pathname === '/api/register' || pathname === '/api/user/register') && method === 'POST') {
    return registerHandler(req, res);
  }
  if ((pathname === '/api/login' || pathname === '/api/user/login') && method === 'POST') {
    return loginHandler(req, res);
  }

  if (pathname === '/api/user/logout' && method === 'POST') {
    const token = parseToken(req, url);
    const tokens = loadTokens();
    if (tokens[token]) { delete tokens[token]; saveTokens(tokens); }
    return reply(res, 200, 0, '已退出登录');
  }

  if (pathname === '/api/user/me' && method === 'GET') {
    const user = getUserByToken(parseToken(req, url));
    if (!user) return reply(res, 401, 401, '未登录或登录已过期');
    return reply(res, 200, 0, 'ok', publicUser(user));
  }

  return Promise.resolve(false);
}

/* ---------------- 后台管理接口（需登录） ---------------- */
function checkAdminAuth(req, res, url) {
  const user = getUserByToken(parseToken(req, url));
  if (!user) {
    reply(res, 401, 401, '未登录或登录已过期，请先登录');
    return null;
  }
  // 角色校验：普通用户不能进入后台管理（接口层拦截，前端页面同步限制）
  if (user.role !== 'admin') {
    reply(res, 403, 403, '仅管理员可访问后台管理接口');
    return null;
  }
  return user;
}

/* 数值字段转换 */
function normalize(entityName, body) {
  const config = ENTITIES[entityName];
  const item = {};
  config.fields.forEach((field) => {
    if (body[field] === undefined || body[field] === null || body[field] === '') return;
    if (config.numberFields.indexOf(field) >= 0) {
      item[field] = Number(body[field]) || 0;
    } else if (config.arrayFields && config.arrayFields[field]) {
      // 数组字段：tags 按逗号分隔，paragraphs/highlights/features 按换行分段，统一存为数组
      if (Array.isArray(body[field])) { item[field] = body[field]; return; }
      const separator = config.arrayFields[field] === '\n' ? /\r?\n/ : /[,，、/\s]+/;
      item[field] = String(body[field]).split(separator).map((part) => part.trim()).filter(Boolean);
    } else {
      item[field] = String(body[field]).trim();
    }
  });
  return item;
}

function handleAdminApi(req, res, pathname, method, url) {
  // 仪表盘统计数据（真实数据驱动：统计卡片 + 三张图表的数据）
  if (pathname === '/api/admin/overview' && method === 'GET') {
    if (!checkAdminAuth(req, res, url)) return Promise.resolve(true);
    const notes = loadEntity(ENTITIES.notes);
    const users = deps.readJson('users.json');
    let kb = { files: [] };
    try { kb = deps.readJson('kb.json'); } catch (e) { /* 知识库为空时忽略 */ }
    const kbFiles = kb.files || [];

    // 统计卡：全部对齐后台实际管理的内容（笔记 / 用户 / 知识库 / 订单 / 商品）
    const admins = users.filter((item) => item.role === 'admin').length;
    const kbChunks = kbFiles.reduce((sum, file) => sum + ((file.chunksData || []).length), 0);

    // 图表一：用户角色分布（环形饼图）
    const roleStats = [
      { name: '管理员', value: admins },
      { name: '普通用户', value: users.length - admins }
    ];

    // 图表二：用户注册月度分布（柱状，按注册日期月份聚合，对齐前台登录注册内容）
    const regMap = {};
    users.forEach((item) => {
      const month = String(item.createdAt || '').slice(0, 7) || '未知';
      regMap[month] = (regMap[month] || 0) + 1;
    });
    const regStats = Object.keys(regMap).sort().map((month) => ({ name: month, value: regMap[month] }));

    // 图表三：我的行程订单状态分布（环形饼图，恢复订单维度——trip 页订单数据）
    const orders = liuStore.readJson('orders.json');
    const orderMap = {};
    orders.forEach((item) => {
      const status = String(item.status || '待出行');
      orderMap[status] = (orderMap[status] || 0) + 1;
    });
    const orderStats = Object.keys(orderMap).map((status) => ({ name: status, value: orderMap[status] }));

    // 图表四：在售商品库存（柱状——list 页四页签商品：机票/酒店/门票/火车票）
    const productStats = [
      { name: '机票', value: (liuStore.readJson('flights.json') || []).length },
      { name: '酒店', value: (liuStore.readJson('hotels.json') || []).length },
      { name: '门票', value: (liuStore.readJson('tickets.json') || []).length },
      { name: '火车票', value: (liuStore.readJson('trains.json') || []).length }
    ];

    // 图表五：旅行笔记点赞数（柱状，点赞数展示在前台 trip 页每条灵感卡片上，前端有据可查）
    const noteLikes = notes.slice(0, 8).map((note) => ({
      name: String(note.title || '未命名').slice(0, 8),
      value: Number(note.likeCount) || 0
    }));

    return Promise.resolve(deps.sendJson(res, 200, {
      code: 0, msg: 'ok',
      data: {
        notes: notes.length,
        users: users.length,
        admins: admins,
        kbFiles: kbFiles.length,
        kbChunks: kbChunks,
        ordersTotal: orders.length,                                  // 我的行程订单总数（trip 页）
        productsTotal: productStats.reduce((sum, item) => sum + item.value, 0),  // 在售商品总数（list 页四页签）
        roleStats: roleStats,
        regStats: regStats,
        orderStats: orderStats,
        productStats: productStats,
        noteLikes: noteLikes
      }
    }));
  }

  // /api/admin/upload 页面配置图片上传（multipart/form-data，字段名 file，需管理员登录）
  if (pathname === '/api/admin/upload' && method === 'POST') {
    if (!checkAdminAuth(req, res, url)) return Promise.resolve(true);
    return collectRawBuffer(req, IMG_MAX_SIZE + 64 * 1024).then((buffer) => {
      const filePart = parseMultipartImage(buffer, req.headers['content-type'] || '');
      if (!filePart || !filePart.filename) return reply(res, 200, 1, '未接收到上传的图片');
      const ext = path.extname(filePart.filename).toLowerCase();
      if (IMG_EXT_WHITELIST.indexOf(ext) < 0) return reply(res, 200, 1, '仅支持 PNG/JPG/GIF/SVG/WEBP 格式图片');
      if (filePart.data.length > IMG_MAX_SIZE) return reply(res, 200, 1, '图片大小不能超过 5MB');
      fs.mkdirSync(UPLOAD_IMG_DIR, { recursive: true });
      // 文件名用前缀 + 时间戳，避免同名覆盖
      const fileName = 'site_' + Date.now().toString(36) + Math.floor(Math.random() * 1000) + ext;
      fs.writeFileSync(path.join(UPLOAD_IMG_DIR, fileName), filePart.data);
      return reply(res, 200, 0, '上传成功', { path: '/images/uploads/' + fileName });
    }).catch(() => reply(res, 200, 1, '上传失败，请重试'));
  }

  // /api/admin/site 页面配置：宫格文字 / 节日优惠横幅 / 看世界灵感卡（GET 读取，PUT 全量保存）
  if (pathname === '/api/admin/site' && (method === 'GET' || method === 'PUT')) {
    if (!checkAdminAuth(req, res, url)) return Promise.resolve(true);
    if (method === 'GET') {
      return Promise.resolve(deps.sendJson(res, 200, { code: 0, msg: 'ok', data: deps.readJson('site.json') }));
    }
    return deps.readBody(req).then((body) => {
      const site = body || {};
      // 基础结构校验：宫格与灵感卡为数组，横幅为对象；文字字段统一为字符串
      if (!Array.isArray(site.grid) || !Array.isArray(site.worldCards) || typeof site.promo !== 'object') {
        return Promise.resolve(reply(res, 200, 1, '配置结构不正确：grid 与 worldCards 需为数组，promo 需为对象'));
      }
      site.grid = site.grid.slice(0, 12).map((item) => ({
        name: String(item.name || '').trim() || '入口',
        sub: String(item.sub || '').trim(),
        badge: String(item.badge || '').trim(),
        cls: String(item.cls || '').trim(),
        art: String(item.art || '').trim()
      }));
      site.promo = {
        name: String(site.promo.name || '').trim() || '节日大促',
        text: String(site.promo.text || '').trim(),
        image: String(site.promo.image || '').trim() || 'images/home-promo.svg',
        alt: String(site.promo.alt || '').trim() || '节日大促活动插画'
      };
      site.worldCards = site.worldCards.slice(0, 8).map((item) => ({
        title: String(item.title || '').trim() || '推荐',
        desc: String(item.desc || '').trim(),
        image: String(item.image || '').trim(),
        big: Boolean(item.big)
      }));
      deps.writeJson('site.json', site);
      return Promise.resolve(reply(res, 200, 0, '保存成功', site));
    });
  }

  // /api/admin/:entity 及 /api/admin/:entity/:id
  const match = pathname.match(/^\/api\/admin\/(notes|users|flights|hotels|tickets|trains|orders)(?:\/([^/]+))?$/);
  if (!match) return Promise.resolve(false);
  if (!checkAdminAuth(req, res, url)) return Promise.resolve(true);

  const entityName = match[1];
  const config = ENTITIES[entityName];
  const targetId = match[2] ? decodeURIComponent(match[2]) : '';

  // 后台列表：分页 + 关键词搜索
  if (method === 'GET') {
    const all = loadEntity(config);
    const kw = (url.searchParams.get('kw') || '').trim().toLowerCase();
    const page = Math.max(1, parseInt(url.searchParams.get('page'), 10) || 1);
    const size = Math.min(50, Math.max(1, parseInt(url.searchParams.get('size'), 10) || 8));
    const filtered = kw
      ? all.filter((item) => config.searchFields.some((field) => String(item[field] || '').toLowerCase().indexOf(kw) >= 0))
      : all;
    // 订单按时间排序：出行日期新的在前（无日期的排最后，再按订单号倒序稳定排序）
    if (entityName === 'orders') {
      filtered.sort((a, b) => {
        const da = String(a.date || '');
        const db = String(b.date || '');
        if (da !== db) return db.localeCompare(da);   // 日期字符串 ISO 格式可直接比较
        return String(b.id || '').localeCompare(String(a.id || ''));
      });
    }
    const total = filtered.length;
    const pages = Math.max(1, Math.ceil(total / size));
    const start = (page - 1) * size;
    // 用户列表不返回密码摘要，其余实体原样返回
    const pageList = filtered.slice(start, start + size).map((item) => {
      if (entityName === 'users') {
        const safe = Object.assign({}, item);
        delete safe.password;
        return safe;
      }
      return item;
    });
    return Promise.resolve(deps.sendJson(res, 200, {
      code: 0, msg: 'ok',
      data: { list: pageList, total: total, page: page, size: size, pages: pages }
    }));
  }

  // 新增
  if (method === 'POST') {
    return deps.readBody(req).then((body) => {
      const item = normalize(entityName, body);
      // 用户实体：校验用户名唯一，密码加密存储（未填默认 123456）
      if (entityName === 'users') {
        const username = String(body.username || '').trim();
        if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) return reply(res, 200, 1, '用户名需为 3-20 位字母、数字或下划线');
        if (loadEntity(config).some((exist) => exist.username === username)) return reply(res, 200, 1, '用户名已存在');
        item.username = username;
        item.password = hashPassword(String(body.password || '').trim() || '123456');
        if (!item.name) item.name = username;
        if (!item.role) item.role = 'user';
        if (!item.createdAt) item.createdAt = new Date().toISOString().slice(0, 10);
      } else if (!item[config.requiredField || 'title']) {
        // 各实体必填字段校验（notes 标题 / 机票航班号 / 酒店与门票名称 / 火车车次 / 订单标题）
        return reply(res, 200, 1, (config.requiredLabel || '标题') + '不能为空');
      }
      item.id = config.idPrefix + Date.now().toString().slice(-9);
      if (config.objectType) {
        // 对象型存储（detail.json）：直接以 id 为键写入
        item.type = config.objectType;
        const raw = deps.readJson(config.file);
        raw[item.id] = item;
        deps.writeJson(config.file, raw);
      } else {
        // 数组型存储（users.json）：头插保持最新在前
        const all = deps.readJson(config.file);
        all.unshift(item);
        deps.writeJson(config.file, all);
      }
      return reply(res, 200, 0, '新增成功', item);
    });
  }

  // 修改 / 删除（对象型按 id 键定位，数组型按下标定位）
  const all = loadEntity(config);
  const index = all.findIndex((item) => String(item.id) === targetId);
  if (index < 0) return Promise.resolve(reply(res, 200, 1, '数据不存在：' + targetId));

  if (method === 'PUT') {
    return deps.readBody(req).then((body) => {
      const changes = normalize(entityName, body);
      // 用户修改：用户名不可变更；填写了新密码才更新（加密存储），留空保持原密码
      if (entityName === 'users') {
        delete changes.username;
        const pwd = String(body.password || '').trim();
        if (pwd) changes.password = hashPassword(pwd);
      }
      const updated = Object.assign({}, all[index], changes);
      if (config.objectType) {
        const raw = deps.readJson(config.file);
        raw[targetId] = updated;
        deps.writeJson(config.file, raw);
      } else {
        all[index] = updated;
        deps.writeJson(config.file, all);
      }
      return reply(res, 200, 0, '修改成功', updated);
    });
  }
  if (method === 'DELETE') {
    // 内置管理员账号保护，防止误删后无法登录后台
    if (entityName === 'users' && all[index].username === config.protectedUsername) {
      return Promise.resolve(reply(res, 200, 1, '内置管理员账号不允许删除'));
    }
    const removed = all[index];
    if (config.objectType) {
      const raw = deps.readJson(config.file);
      delete raw[targetId];
      deps.writeJson(config.file, raw);
    } else {
      all.splice(index, 1);
      deps.writeJson(config.file, all);
    }
    return reply(res, 200, 0, '删除成功', removed);
  }

  return Promise.resolve(false);
}

/* 模块入口：由 server.js 注入依赖 */
module.exports = function initAdminModule(helpers) {
  deps = helpers;
  ensureSeed();
  return {
    handleAuthApi: handleAuthApi,
    handleAdminApi: handleAdminApi
  };
};
