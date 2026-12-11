/**
 * SQLite 数据层（路径 A：Node + SQLite 数据库）
 * 作者：刘丁荣 24002120516　时间：2026-12-09
 * 使用 Node 24 内置的 node:sqlite（无第三方依赖），数据库文件：data/qunar.db。
 * 首次启动时自动建表，并把 data/*.json 中的种子数据导入数据库（一次迁移）。
 * 对外提供与原 JSON 读写一致的 readJson / writeJson 接口，
 * 业务数据（用户/凭证/机票/酒店/门票/火车票/订单/知识库）全部走数据库；
 * 页面静态内容（home.json / detail.json / user.json）仍保留 JSON 文件。
 * 列名与 JSON 字段名一致（保留字 from/to/desc 用双引号包裹），
 * 数组/对象字段以 JSON 文本存储，读出时还原，保证上层代码零改动。
 */
const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const ROOT = path.join(__dirname, '..', '..');   // 项目根目录（data/ 位于根目录下）
const DB_FILE = path.join(ROOT, 'data', 'qunar.db');
const DATA_DIR = path.join(ROOT, 'data');

/* 数据库托管的业务数据：文件名 -> 表配置 */
const TABLES = {
  'users.json': {
    table: 'users',
    columns: [
      ['id', 'TEXT PRIMARY KEY'], ['username', 'TEXT UNIQUE'], ['password', 'TEXT'],
      ['name', 'TEXT'], ['phone', 'TEXT'], ['role', 'TEXT'], ['createdAt', 'TEXT']
    ],
    jsonCols: []
  },
  'flights.json': {
    table: 'flights',
    columns: [
      ['id', 'TEXT PRIMARY KEY'], ['airline', 'TEXT'], ['code', 'TEXT'],
      ['from', 'TEXT'], ['to', 'TEXT'], ['depart', 'TEXT'], ['arrive', 'TEXT'],
      ['duration', 'TEXT'], ['price', 'INTEGER'], ['original', 'INTEGER'],
      ['plane', 'TEXT'], ['tag', 'TEXT'], ['seats', 'INTEGER']
    ],
    jsonCols: []
  },
  'hotels.json': {
    table: 'hotels',
    columns: [
      ['id', 'TEXT PRIMARY KEY'], ['name', 'TEXT'], ['city', 'TEXT'], ['image', 'TEXT'],
      ['star', 'INTEGER'], ['price', 'INTEGER'], ['score', 'REAL'], ['comments', 'INTEGER'],
      ['tags', 'TEXT'], ['address', 'TEXT'], ['desc', 'TEXT']
    ],
    jsonCols: ['tags']
  },
  'tickets.json': {
    table: 'tickets',
    columns: [
      ['id', 'TEXT PRIMARY KEY'], ['name', 'TEXT'], ['city', 'TEXT'], ['category', 'TEXT'],
      ['image', 'TEXT'], ['price', 'INTEGER'], ['score', 'REAL'], ['sales', 'INTEGER'], ['tag', 'TEXT']
    ],
    jsonCols: []
  },
  'trains.json': {
    table: 'trains',
    columns: [
      ['id', 'TEXT PRIMARY KEY'], ['code', 'TEXT'], ['type', 'TEXT'],
      ['from', 'TEXT'], ['to', 'TEXT'], ['depart', 'TEXT'], ['arrive', 'TEXT'],
      ['duration', 'TEXT'], ['price', 'INTEGER'], ['seats', 'INTEGER']
    ],
    jsonCols: []
  },
  'orders.json': {
    table: 'orders',
    columns: [
      ['id', 'TEXT PRIMARY KEY'], ['type', 'TEXT'], ['title', 'TEXT'], ['date', 'TEXT'],
      ['count', 'INTEGER'], ['price', 'INTEGER'], ['status', 'TEXT'],
      ['contact', 'TEXT'], ['phone', 'TEXT'], ['userId', 'TEXT']
    ],
    jsonCols: []
  },
  'kb.json': {
    table: 'kb_docs',           // kb.json 的实际结构是 { files: [...] }，见下方映射
    columns: [
      ['id', 'TEXT PRIMARY KEY'], ['name', 'TEXT'], ['ext', 'TEXT'], ['size', 'INTEGER'],
      ['chars', 'INTEGER'], ['chunksData', 'TEXT'], ['uploadedAt', 'TEXT']
    ],
    jsonCols: ['chunksData'],
    rootKey: 'files'
  }
};

/* tokens.json 是"token -> { username, expires }"的映射对象，单独建表 */
const TOKENS = { table: 'tokens', columns: [['token', 'TEXT PRIMARY KEY'], ['username', 'TEXT'], ['expires', 'NUMERIC']] };

const liuDb = new DatabaseSync(DB_FILE);
liuDb.exec('PRAGMA journal_mode = WAL;');

const q = (name) => '"' + name + '"';   // 标识符统一加引号（兼容 from/to/desc 等保留字）

/* 建表（幂等） */
function liuEnsureTable(conf) {
  liuDb.exec('CREATE TABLE IF NOT EXISTS ' + q(conf.table) + ' (' +
    conf.columns.map(([col, type]) => q(col) + ' ' + type).join(', ') + ');');
}

function liuEnsureTokens() {
  liuDb.exec('CREATE TABLE IF NOT EXISTS ' + q(TOKENS.table) + ' (' +
    TOKENS.columns.map(([col, type]) => q(col) + ' ' + type).join(', ') + ');');
}

/* 值序列化：数组/对象 -> JSON 文本 */
function liuEncode(value, conf, col) {
  if (conf.jsonCols.includes(col)) return JSON.stringify(value);
  return value;
}
function liuDecode(row, conf) {
  const out = {};
  conf.columns.forEach(([col]) => {
    let v = row[col];
    if (conf.jsonCols.includes(col) && typeof v === 'string' && v.length) v = JSON.parse(v);
    if (v === null || v === undefined) return;   // 空列不出现在对象里，保持原 JSON 形状
    out[col] = v;
  });
  return out;
}

/* 从种子 JSON 文件导入（仅当表为空时执行一次） */
function liuSeed(name, conf) {
  const seedPath = path.join(DATA_DIR, name);
  const row = liuDb.prepare('SELECT COUNT(*) AS n FROM ' + q(conf.table) + ' LIMIT 1').get();
  if (row && row.n > 0) return 0;
  let seed;
  try { seed = JSON.parse(fs.readFileSync(seedPath, 'utf8')); } catch (e) { return 0; }
  const list = conf.rootKey ? (seed[conf.rootKey] || []) : (Array.isArray(seed) ? seed : []);
  let count = 0;
  for (const item of list) {
    liuInsertRow(conf, item);
    count++;
  }
  return count;
}

function liuInsertRow(conf, item) {
  const cols = conf.columns.map(([col]) => col).filter((col) => item[col] !== undefined && item[col] !== null);
  if (!cols.length) return;
  const sql = 'INSERT OR REPLACE INTO ' + q(conf.table) + ' (' + cols.map(q).join(', ') + ') VALUES (' + cols.map(() => '?').join(', ') + ')';
  liuDb.prepare(sql).run(...cols.map((col) => liuEncode(item[col], conf, col)));
}

/* 读：返回与原 JSON 文件完全一致的数据形状 */
function liuRead(name) {
  if (name === 'tokens.json') {
    const rows = liuDb.prepare('SELECT token, username, expires FROM ' + q(TOKENS.table) + ' LIMIT 5000').all();
    const map = {};
    rows.forEach((r) => { map[r.token] = { username: r.username, expires: r.expires }; });
    return map;
  }
  const conf = TABLES[name];
  const rows = liuDb.prepare('SELECT ' + conf.columns.map(([col]) => q(col)).join(', ') + ' FROM ' + q(conf.table)).all();
  const list = rows.map((r) => liuDecode(r, conf));
  return conf.rootKey ? { [conf.rootKey]: list } : list;
}

/* 写：全量替换（与原 writeJson 语义一致） */
function liuWrite(name, value) {
  if (name === 'tokens.json') {
    liuDb.exec('DELETE FROM ' + q(TOKENS.table) + ';');
    for (const [token, record] of Object.entries(value || {})) {
      liuDb.prepare('INSERT OR REPLACE INTO ' + q(TOKENS.table) + ' (token, username, expires) VALUES (?, ?, ?)')
        .run(token, record.username, record.expires);
    }
    return;
  }
  const conf = TABLES[name];
  const list = conf.rootKey ? (value[conf.rootKey] || []) : value;
  liuDb.exec('DELETE FROM ' + q(conf.table) + ';');
  for (const item of list) liuInsertRow(conf, item);
}

/* 兼容旧文件名集合 */
const DB_FILES = Object.keys(TABLES).concat(['tokens.json']);

/* 初始化：建表 + 种子迁移 */
function liuInit() {
  Object.values(TABLES).forEach(liuEnsureTable);
  liuEnsureTokens();
  let migrated = 0;
  DB_FILES.forEach((name) => { migrated += liuSeed(name, name === 'tokens.json' ? TOKENS : TABLES[name]); });
  if (migrated > 0) console.log('[db] 已完成 JSON -> SQLite 数据迁移：共导入 ' + migrated + ' 行到 data/qunar.db');
}

liuInit();

/* 对外接口：与 server.js 原 readJson/writeJson 同名同语义 */
module.exports = {
  readJson(name) {
    if (DB_FILES.includes(name)) return liuRead(name);
    return JSON.parse(fs.readFileSync(path.join(DATA_DIR, name), 'utf8'));   // 静态内容仍读文件
  },
  writeJson(name, value) {
    if (DB_FILES.includes(name)) return liuWrite(name, value);
    fs.writeFileSync(path.join(DATA_DIR, name), JSON.stringify(value, null, 2), 'utf8');  // 静态内容仍写文件
  },
  db: liuDb
};
