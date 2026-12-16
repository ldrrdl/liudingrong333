/**
 * AI 模块：LLM 知识库问答（RAG）+ 知识库文件管理
 * 作者：刘丁荣　学号：24002120516　时间：2026-12-11
 * 方向二：知识库管理（RAG）——基于本地文件（TXT/MD/PDF）的上传与解析，
 * 检索增强生成，为全站悬浮客服「kk」提供专属问答能力。
 *
 * 数据流：浏览器 -> /api/ai/chat -> Express 式中间层（本模块）->
 *         检索知识库 Top-K 片段 -> 拼装提示词 -> 七牛云大模型 API -> 统一响应
 *
 * 统一响应格式：{ "code": 0, "msg": "提示信息", "data": { } }
 */
'use strict';

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ROOT = path.join(__dirname, '..', '..');   // 项目根目录（.env 与 uploads/ 位于根目录下）
// 路径 A：知识库文档等业务数据存 SQLite（data/qunar.db）
const liuStore = require('../models/db');
const UPLOAD_DIR = path.join(ROOT, 'uploads');
const SUPPORTED_EXT = ['.txt', '.md', '.pdf'];
const MAX_UPLOAD_SIZE = 10 * 1024 * 1024; // 10MB

// 读取 .env（Node 24 内置 process.loadEnvFile，密钥仅保存在服务端）
try { process.loadEnvFile(path.join(ROOT, '.env')); } catch (e) { /* 无 .env 时忽略 */ }

const LLM_BASE_URL = process.env.LLM_BASE_URL || 'https://api.qnaigc.com/v1';
const LLM_MODEL = process.env.LLM_MODEL || 'deepseek/deepseek-v4-flash';

/* ----------------------------- 通用工具 ----------------------------- */

function ok(res, data, msg) {
  return res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
    .end(JSON.stringify({ code: 0, msg: msg || 'ok', data: data === undefined ? {} : data }));
}

function fail(res, code, msg) {
  return res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' })
    .end(JSON.stringify({ code: code, msg: msg, data: null }));
}

function readKb() {
  // 知识库文档存 SQLite（db.js 托管 kb.json 的读写）
  return liuStore.readJson('kb.json');
}

function writeKb(kb) {
  liuStore.writeJson('kb.json', kb);
}

/* --------------------------- 文本提取与切分 --------------------------- */

// TXT/MD 解码：优先 UTF-8，乱码比例过高时回退 GBK（Node 24 自带完整 ICU）
function decodeText(buffer) {
  const utf8 = buffer.toString('utf8');
  let bad = 0;
  for (let i = 0; i < utf8.length; i++) if (utf8.charCodeAt(i) === 0xfffd) bad++;
  if (bad / Math.max(utf8.length, 1) > 0.02) {
    try { return new TextDecoder('gbk').decode(buffer); } catch (e) { return utf8; }
  }
  return utf8;
}

// 内置简易 PDF 提取（无依赖时的兜底方案）：解压流内容后提取 Tj/TJ 文本操作符
function extractPdfTextFallback(buffer) {
  const raw = buffer.toString('latin1');
  let text = '';
  const streamRe = /stream\r?\n?/g;
  let match;
  while ((match = streamRe.exec(raw)) !== null) {
    const start = match.index + match[0].length;
    const end = raw.indexOf('endstream', start);
    if (end < 0) break;
    streamRe.lastIndex = end;
    const slice = buffer.slice(start, end);
    let content = null;
    try { content = zlib.inflateSync(slice); } catch (e) { /* 未压缩或加密流，直接按原文提取 */ }
    const s = (content || slice).toString('latin1');
    const re = /\((?:\\.|[^\\()])*\)|<[0-9A-Fa-f\s]+>/g;
    let m;
    while ((m = re.exec(s)) !== null) {
      const token = m[0];
      let piece = '';
      if (token[0] === '(') {
        piece = token.slice(1, -1).replace(/\\([nrtbf()\\])/g, function (_, c) {
          return { n: '\n', r: '', t: '', b: '', f: '', '(': '(', ')': ')', '\\': '\\' }[c] || c;
        }).replace(/\\([0-7]{1,3})/g, function (_, oct) { return String.fromCharCode(parseInt(oct, 8)); });
      } else {
        const hex = token.slice(1, -1).replace(/\s/g, '');
        for (let i = 0; i + 1 < hex.length; i += 2) {
          const code = parseInt(hex.substr(i, 2), 16);
          if (code >= 0x20) piece += String.fromCharCode(code);
        }
      }
      if (piece) text += piece + ' ';
    }
    text += '\n';
  }
  return text;
}

// PDF 解析：优先 pdf-parse（基于 pdf.js，支持中文字体），失败时回退内置提取
function extractPdfText(buffer) {
  let pdfParse = null;
  try { pdfParse = require('pdf-parse'); } catch (e) { /* 未安装依赖时忽略 */ }
  if (pdfParse) {
    return pdfParse(buffer).then(function (data) {
      console.log('[PDF] pdf-parse 提取字数：', data && data.text ? data.text.length : 0);
      if (data && data.text && data.text.trim().length > 20) return data.text;
      return extractPdfTextFallback(buffer);
    }).catch(function (error) {
      console.error('[PDF] pdf-parse 失败，回退内置提取：', error.message);
      return extractPdfTextFallback(buffer);
    });
  }
  console.warn('[PDF] 未安装 pdf-parse，使用内置提取');
  return Promise.resolve(extractPdfTextFallback(buffer));
}

// 按长度切分，保留少量重叠，避免语义被硬切断
function chunkText(text) {
  const cleaned = text.replace(/\r/g, '\n').replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n').trim();
  const SIZE = 300;
  const OVERLAP = 60;
  const chunks = [];
  let start = 0;
  while (start < cleaned.length && chunks.length < 200) {
    let end = Math.min(start + SIZE, cleaned.length);
    if (end < cleaned.length) {
      const breakPos = cleaned.lastIndexOf('\n', end);
      const dotPos = Math.max(cleaned.lastIndexOf('。', end), cleaned.lastIndexOf('.', end));
      const best = Math.max(breakPos, dotPos);
      if (best > start + SIZE * 0.5) end = best + 1;
    }
    const piece = cleaned.slice(start, end).trim();
    if (piece.length >= 12) chunks.push(piece);
    if (end >= cleaned.length) break;
    start = Math.max(end - OVERLAP, start + 1);
  }
  return chunks;
}

/* ----------------------------- 关键词检索 ----------------------------- */

// 中文双字组 + 英文单词的轻量分词，适合短文档知识库的 Top-K 检索
function tokenize(text) {
  const terms = {};
  const ascii = text.toLowerCase().match(/[a-z0-9]{2,}/g) || [];
  ascii.forEach(function (w) { terms[w] = (terms[w] || 0) + 1; });
  const cjk = text.replace(/[^\u4e00-\u9fa5]/g, '');
  for (let i = 0; i + 1 < cjk.length; i++) {
    const gram = cjk.substr(i, 2);
    terms[gram] = (terms[gram] || 0) + 1;
  }
  return terms;
}

function searchChunks(kb, question, topK) {
  const queryTerms = tokenize(question);
  const keys = Object.keys(queryTerms);
  if (!keys.length) return [];
  const scored = [];
  kb.files.forEach(function (file) {
    (file.chunksData || []).forEach(function (text, index) {
      let score = 0;
      keys.forEach(function (term) {
        const weight = term.length >= 2 && /[\u4e00-\u9fa5]{2}/.test(term) ? 1 : 2;
        const pos = text.indexOf(term);
        if (pos >= 0) score += weight * Math.min(text.split(term).length - 1, 6);
      });
      if (question && text.indexOf(question.replace(/\s+/g, '')) >= 0) score += 8;
      if (score > 0) scored.push({ file: file, index: index, chunk: { text: text }, score: score });
    });
  });
  scored.sort(function (a, b) { return b.score - a.score; });
  return scored.slice(0, topK || 4);
}

/* ----------------------------- 提示词组装 ----------------------------- */

const SYSTEM_PROMPT = [
  '你是「kk」，去哪儿旅行网站的智能客服小助手，形象是一颗会说话的卡通地球，语气友好、活泼、专业。',
  '你的职责是解答用户关于旅行产品（机票、酒店、火车票、门票、租车、接送机等）、订单、退改签政策、行李规定、投诉流程等问题。',
  '回答规则：',
  '1. 必须优先依据【知识库资料】回答；若资料中没有相关内容，请诚实说明"知识库中暂无此内容"，再给出一般性建议，不要编造政策细节。',
  '2. 引用了知识库时，在回答末尾单独一行用【来源：文件名】标注。',
  '3. 回答使用简体中文，控制在 300 字以内，必要时分点说明。',
  '4. 与旅行业务无关的问题，礼貌引导用户回到旅行咨询。'
].join('\n');

function buildMessages(question, history, sources) {
  const messages = [{ role: 'system', content: SYSTEM_PROMPT }];
  if (sources.length) {
    const context = sources.map(function (s, i) {
      return '[' + (i + 1) + '] 来源文件：' + s.file.name + '\n' + s.chunk.text;
    }).join('\n\n---\n\n');
    messages.push({
      role: 'system',
      content: '【知识库资料】\n' + context + '\n\n请优先依据以上资料回答用户问题。'
    });
  }
  // 携带最近几轮历史，超出部分截断，控制 Token 预算
  (history || []).slice(-8).forEach(function (m) {
    if (m && m.role && m.content && m.role !== 'system') {
      messages.push({ role: m.role, content: String(m.content).slice(0, 800) });
    }
  });
  messages.push({ role: 'user', content: question });
  return messages;
}

/* --------------------------- 调用七牛云大模型 --------------------------- */

async function callLlm(messages) {
  const controller = new AbortController();
  const timer = setTimeout(function () { controller.abort(); }, 60000);
  try {
    const resp = await fetch(LLM_BASE_URL + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + (process.env.LLM_API_KEY || '')
      },
      body: JSON.stringify({ model: LLM_MODEL, messages: messages, stream: false, temperature: 0.4 }),
      signal: controller.signal
    });
    const raw = await resp.text();
    let data;
    try { data = JSON.parse(raw); } catch (e) {
      throw new Error('HTTP ' + resp.status + '，接口返回非 JSON：' + raw.slice(0, 120));
    }
    if (!resp.ok || data.error) {
      const msg = data.error && data.error.message ? data.error.message : raw.slice(0, 120);
      throw new Error('HTTP ' + resp.status + ' ' + msg);
    }
    return (data.choices && data.choices[0] && data.choices[0].message.content || '').trim();
  } finally {
    clearTimeout(timer);
  }
}

/* --------------------------- multipart 解析 --------------------------- */

function parseMultipart(buffer, contentType) {
  const m = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType);
  if (!m) return null;
  const boundary = Buffer.from('--' + (m[1] || m[2]));
  const parts = [];
  let pos = buffer.indexOf(boundary);
  while (pos >= 0) {
    const start = pos + boundary.length;
    if (buffer.slice(start, start + 2).toString() === '--') break; // 结束边界
    const headEnd = buffer.indexOf('\r\n\r\n', start);
    if (headEnd < 0) break;
    const next = buffer.indexOf(boundary, headEnd);
    if (next < 0) break;
    const headers = buffer.slice(start, headEnd).toString('utf8');
    const body = buffer.slice(headEnd + 4, next - 2); // 去掉尾部 \r\n
    const disposition = /content-disposition:\s*([^\r\n]+)/i.exec(headers);
    const nameMatch = disposition && /name="([^"]*)"/i.exec(disposition[1]);
    const fileMatch = disposition && /filename="([^"]*)"/i.exec(disposition[1]);
    parts.push({
      name: nameMatch ? nameMatch[1] : '',
      filename: fileMatch ? decodeURIComponent(fileMatch[1]) : ''
    });
    if (fileMatch) parts[parts.length - 1].data = body;
    pos = next;
  }
  return parts;
}

function readRawBody(req, limit) {
  return new Promise(function (resolve, reject) {
    const chunks = [];
    let size = 0;
    req.on('data', function (c) {
      size += c.length;
      if (size > limit) { reject(new Error('请求体过大')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', function () { resolve(Buffer.concat(chunks)); });
    req.on('error', reject);
  });
}

/* ------------------------------ 示例文档 ------------------------------ */

const SAMPLE_TEXT = [
  '去哪儿旅行平台服务政策（示例知识库文档）',
  '',
  '一、机票退改签政策',
  '国内机票：起飞前 2 小时以上申请退票，收取票面价格 10% 的手续费；起飞前 2 小时以内，收取 30% 手续费；起飞后不予退票。',
  '改签规则：同一航空公司可免费改签一次，第二次改签收取票面价格 5% 的手续费。特价机票（3 折及以下）不支持退改签。',
  '',
  '二、酒店预订政策',
  '预订后未入住（No-Show）：不退还房费。入住当天 18 点前取消：免费取消；18 点后取消：收取首晚房费的 50%。',
  '部分"不可取消"特价房型在下单时会有明确提示，请仔细阅读订单确认页。',
  '',
  '三、行李规定',
  '国内航班经济舱免费托运行李额为 20 公斤，公务舱 30 公斤，头等舱 40 公斤；随身行李不超过 5 公斤，尺寸不超过 20×40×55 厘米。',
  '充电宝必须随身携带，额定能量不超过 100Wh；100Wh-160Wh 需经航空公司批准，每人最多携带 2 块。',
  '',
  '四、火车票规定',
  '火车票开车前 8 天以上退票免手续费；48 小时以上 8 天以内收取 5%；24-48 小时收取 10%；不足 24 小时收取 20%。',
  '改签：开车前可改签一次，改签后的车票不能再改签，只能退票。',
  '',
  '五、投诉与售后',
  '如对服务不满意，可在网站"投诉建议"页面提交工单，客服将在 24 小时内回复，48 小时内给出处理方案。',
  '订单问题请在出行后 30 天内提出，超期将无法受理退款申请。'
].join('\n');

/* --------------------------- 管理员鉴权（知识库管理接口） --------------------------- */

/* 从请求头解析 token 并校验管理员角色；无效/过期/非管理员返回 null */
function getAdminFromReq(req) {
  const header = req.headers['authorization'] || '';
  const token = header.indexOf('Bearer ') === 0 ? header.slice(7).trim() : '';
  if (!token) return null;
  try {
    const record = liuStore.readJson('tokens.json')[token];
    if (!record || record.expires < Date.now()) return null;
    const user = liuStore.readJson('users.json').find(function (item) { return item.username === record.username; });
    return user && user.role === 'admin' ? user : null;
  } catch (error) { return null; }
}

/* 知识库管理接口的 401 响应（与后台管理接口保持一致的未授权语义） */
function denyKb(res) {
  return res.writeHead(401, { 'Content-Type': 'application/json; charset=utf-8' })
    .end(JSON.stringify({ code: 401, msg: '仅管理员可访问知识库管理接口', data: null }));
}

/* ------------------------------ 路由入口 ------------------------------ */

async function handleAiApi(req, res, pathname, method) {
  try {
    // 权限控制：知识库管理接口（上传/列表/示例/删除）仅管理员可用；AI 问答 /api/ai/chat 对所有用户公开
    if (pathname.indexOf('/api/kb') === 0) {
      if (!getAdminFromReq(req)) return denyKb(res);
    }

    // 接口一：AI 问答（RAG 检索增强）
    if (pathname === '/api/ai/chat' && method === 'POST') {
      const body = JSON.parse((await readRawBody(req, 1024 * 1024)).toString('utf8') || '{}');
      const question = String(body.question || '').trim();
      const history = Array.isArray(body.messages) ? body.messages : [];
      if (!question) return fail(res, 4001, '问题内容不能为空');
      if (question.length > 1000) return fail(res, 4002, '问题内容过长，请控制在 1000 字以内');

      const kb = readKb();
      const sources = searchChunks(kb, question, 4);
      const messages = buildMessages(question, history, sources);

      console.log('[AI] 请求体：', JSON.stringify({ question: question, 历史轮数: history.length, 命中片段: sources.length }));
      const answer = await callLlm(messages);
      console.log('[AI] 模型返回：', answer);

      return ok(res, {
        answer: answer,
        sources: sources.map(function (s) {
          return { fileId: s.file.id, fileName: s.file.name, snippet: s.chunk.text.slice(0, 80) + '…' };
        }),
        model: LLM_MODEL
      });
    }

    // 接口二：知识库文件列表（支持 ?kw= 文件名模糊搜索 + ?page=&size= 分页；不带 page 时兼容旧调用返回全量数组）
    if (pathname === '/api/kb/files' && method === 'GET') {
      const kb = readKb();
      const query = new URLSearchParams(req.url.split('?')[1] || '');
      const kw = String(query.get('kw') || '').trim();
      let files = kb.files;
      if (kw) files = files.filter(function (f) { return f.name.toLowerCase().indexOf(kw.toLowerCase()) >= 0; });
      const toVo = function (f) {
        return {
          id: f.id, name: f.name, ext: f.ext, size: f.size,
          chars: f.chars, chunks: (f.chunksData || []).length, uploadedAt: f.uploadedAt
        };
      };
      if (query.get('page')) {
        const page = Math.max(1, parseInt(query.get('page'), 10) || 1);
        const size = Math.min(50, Math.max(1, parseInt(query.get('size'), 10) || 5));
        const total = files.length;
        const pages = Math.max(1, Math.ceil(total / size));
        return ok(res, { list: files.slice((page - 1) * size, page * size).map(toVo), total: total, page: page, size: size, pages: pages });
      }
      return ok(res, files.map(toVo));
    }

    // 接口三：知识库文件上传（multipart/form-data，字段名 file）
    if (pathname === '/api/kb/upload' && method === 'POST') {
      const raw = await readRawBody(req, MAX_UPLOAD_SIZE + 1024 * 512);
      const parts = parseMultipart(raw, req.headers['content-type'] || '');
      const filePart = parts && parts.find(function (p) { return p.data; });
      if (!filePart || !filePart.filename) return fail(res, 4101, '未接收到上传的文件');
      const ext = path.extname(filePart.filename).toLowerCase();
      if (SUPPORTED_EXT.indexOf(ext) < 0) return fail(res, 4102, '仅支持 ' + SUPPORTED_EXT.join(' / ') + ' 格式文件');
      if (filePart.data.length > MAX_UPLOAD_SIZE) return fail(res, 4103, '文件大小不能超过 10MB');

      const text = ext === '.pdf' ? await extractPdfText(filePart.data) : decodeText(filePart.data);
      const chunks = chunkText(text);
      if (!chunks.length) return fail(res, 4104, '文件解析失败：未提取到有效文本内容');

      const kb = readKb();
      const file = {
        id: 'F' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
        name: filePart.filename,
        ext: ext,
        size: filePart.data.length,
        chars: text.length,
        chunksData: chunks,
        uploadedAt: new Date().toISOString().replace('T', ' ').slice(0, 19)
      };
      kb.files.push(file);
      writeKb(kb);

      // 原始文件留存到 uploads/ 目录，便于取证与排查（目录已在 .gitignore 中排除）
      fs.mkdirSync(UPLOAD_DIR, { recursive: true });
      fs.writeFileSync(path.join(UPLOAD_DIR, file.id + '-' + file.name.replace(/[\\/:*?"<>|]/g, '_')), filePart.data);

      console.log('[KB] 文件上传：', file.name, '解析字数', file.chars, '切分片段', chunks.length);
      return ok(res, { id: file.id, name: file.name, chars: file.chars, chunks: chunks.length }, '上传并解析成功');
    }

    // 接口四：添加示例知识库文档
    if (pathname === '/api/kb/sample' && method === 'POST') {
      const kb = readKb();
      if (kb.files.some(function (f) { return f.name === '平台服务政策示例.txt'; })) {
        return ok(res, { existed: true }, '示例文档已存在');
      }
      const chunks = chunkText(SAMPLE_TEXT);
      kb.files.push({
        id: 'F' + Date.now().toString(36),
        name: '平台服务政策示例.txt',
        ext: '.txt',
        size: Buffer.byteLength(SAMPLE_TEXT),
        chars: SAMPLE_TEXT.length,
        chunksData: chunks,
        uploadedAt: new Date().toISOString().replace('T', ' ').slice(0, 19)
      });
      writeKb(kb);
      return ok(res, { existed: false, chunks: chunks.length }, '示例文档已添加');
    }

    // 接口六：重命名知识库文件 PUT /api/kb/files/:id（编辑功能，仅改显示名，不影响已解析片段）
    if (pathname.startsWith('/api/kb/files/') && method === 'PUT') {
      const id = decodeURIComponent(pathname.replace('/api/kb/files/', ''));
      const body = JSON.parse((await readRawBody(req, 64 * 1024)).toString('utf8') || '{}');
      const name = String(body.name || '').trim();
      if (!name) return fail(res, 4106, '文件名不能为空');
      if (name.length > 60) return fail(res, 4107, '文件名过长，请控制在 60 字以内');
      const kb = readKb();
      const file = kb.files.find(function (f) { return f.id === id; });
      if (!file) return fail(res, 4105, '知识库文件不存在');
      file.name = name;
      writeKb(kb);
      return ok(res, { id: id, name: name }, '重命名成功');
    }

    // 接口五：删除知识库文件 /api/kb/files/:id
    if (pathname.startsWith('/api/kb/files/') && method === 'DELETE') {
      const id = decodeURIComponent(pathname.replace('/api/kb/files/', ''));
      const kb = readKb();
      const index = kb.files.findIndex(function (f) { return f.id === id; });
      if (index < 0) return fail(res, 4105, '知识库文件不存在');
      const removed = kb.files.splice(index, 1)[0];
      writeKb(kb);
      return ok(res, { id: removed.id, name: removed.name }, '删除成功');
    }

    return null; // 不是本模块的接口
  } catch (error) {
    console.error('[AI] 接口异常：', error.stack || error.message);
    return fail(res, 5001, 'AI 服务调用失败：' + error.message);
  }
}

module.exports = { handleAiApi: handleAiApi };
