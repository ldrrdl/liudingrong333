/**
 * kk 悬浮球 - 去哪儿旅行 AI 智能客服（RAG 知识库问答）
 * 作者：刘丁荣　学号：24002120516　时间：2026-12-11
 * 卡通地球形象「kk」，支持全页面任意拖动，点击展开聊天面板。
 * 问答经由后端 /api/ai/chat 检索增强后调用七牛云大模型，前端不接触 API Key。
 * 用法：在页面 </body> 前引入 <script src="js/kk.js"></script> 即可。
 */
(function () {
  'use strict';

  var POS_KEY = 'kk_ball_pos_v2';

  /* ----------------------- 页面内边界约束工具 ----------------------- */
  // 悬浮球只允许出现在页面画布（.liu_app 容器）范围内，不能拖出页面
  function pageBounds() {
    var el = document.querySelector('.liu_app');
    if (el && el.getBoundingClientRect) {
      var r = el.getBoundingClientRect();
      if (r.width > 0) return r;
    }
    return { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight, width: window.innerWidth };
  }

  function clampPos(left, top) {
    var size = ball.offsetWidth || 62;
    var b = pageBounds();
    var tab = document.querySelector('.liu_tabbar');
    var bottomReserve = tab ? tab.offsetHeight + 8 : 8; // 避免压住底部导航
    var minL = b.left + 4;
    var maxL = Math.max(minL, b.right - size - 4);
    var minT = 4;
    var maxT = Math.max(minT, window.innerHeight - size - bottomReserve);
    return {
      left: Math.min(Math.max(minL, left), maxL),
      top: Math.min(Math.max(minT, top), maxT)
    };
  }

  function setBallPos(left, top) {
    var p = clampPos(left, top);
    ball.style.left = p.left + 'px';
    ball.style.top = p.top + 'px';
    ball.style.right = 'auto';
    ball.style.bottom = 'auto';
  }

  // 初始定位：页面画布右下角（避开底部导航），而非整个窗口右下角
  function placeBallDefault() {
    var b = pageBounds();
    var size = ball.offsetWidth || 62;
    setBallPos(b.right - size - 14, window.innerHeight - size - 92);
  }

  /* ------------------------------ 样式注入 ------------------------------ */
  var css = [
    '.kk_ball{position:fixed;z-index:9999;width:62px;height:62px;cursor:grab;user-select:none;-webkit-user-select:none;touch-action:none;',
    'filter:drop-shadow(0 6px 14px rgba(30,120,255,.35));transition:transform .15s ease;right:18px;bottom:92px;}',
    '.kk_ball:hover{transform:scale(1.08);}',
    '.kk_ball:active{cursor:grabbing;}',
    '.kk_ball svg{width:100%;height:100%;display:block;}',
    '.kk_bob{animation:kkBob 2.6s ease-in-out infinite;}',
    '@keyframes kkBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}',
    '.kk_ball.kk_dragging{animation:none;}',
    '.kk_ball_tag{position:absolute;left:50%;bottom:-16px;transform:translateX(-50%);background:linear-gradient(90deg,#2f8bff,#5bb0ff);',
    'color:#fff;font-size:10px;line-height:1;padding:3px 7px;border-radius:8px;white-space:nowrap;font-weight:700;letter-spacing:1px;}',
    '.kk_panel{position:fixed;z-index:10000;width:330px;max-width:calc(100vw - 24px);height:440px;max-height:calc(100vh - 130px);',
    'background:#f4f7fb;border-radius:18px;box-shadow:0 12px 40px rgba(20,60,120,.28);display:none;flex-direction:column;overflow:hidden;',
    'opacity:0;transform:translateY(12px);transition:opacity .18s ease,transform .18s ease;}',
    '.kk_panel.kk_open{display:flex;opacity:1;transform:translateY(0);}',
    '.kk_panel_head{display:flex;align-items:center;gap:10px;padding:12px 14px;background:linear-gradient(120deg,#2f8bff,#67b8ff);color:#fff;flex-shrink:0;}',
    '.kk_panel_head svg{width:34px;height:34px;flex-shrink:0;}',
    '.kk_panel_head_info{flex:1;min-width:0;}',
    '.kk_panel_head_info b{display:block;font-size:15px;}',
    '.kk_panel_head_info small{font-size:11px;opacity:.85;}',
    '.kk_panel_close{background:rgba(255,255,255,.22);border:none;color:#fff;width:26px;height:26px;border-radius:50%;cursor:pointer;',
    'font-size:14px;line-height:26px;text-align:center;flex-shrink:0;}',
    '.kk_panel_close:hover{background:rgba(255,255,255,.36);}',
    '.kk_msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px;}',
    '.kk_msg{max-width:82%;padding:9px 12px;border-radius:14px;font-size:13px;line-height:1.65;word-break:break-word;white-space:pre-wrap;}',
    '.kk_msg.kk_ai{align-self:flex-start;background:#fff;color:#333;border-top-left-radius:4px;box-shadow:0 1px 4px rgba(0,0,0,.06);}',
    '.kk_msg.kk_user{align-self:flex-end;background:linear-gradient(120deg,#ff9146,#ffb066);color:#fff;border-top-right-radius:4px;}',
    '.kk_msg.kk_loading span{display:inline-block;width:6px;height:6px;margin-right:4px;border-radius:50%;background:#9db8d4;',
    'animation:kkDot 1s ease-in-out infinite;}',
    '.kk_msg.kk_loading span:nth-child(2){animation-delay:.15s}.kk_msg.kk_loading span:nth-child(3){animation-delay:.3s}',
    '@keyframes kkDot{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-3px)}}',
    '.kk_srcs{align-self:flex-start;max-width:88%;display:flex;flex-wrap:wrap;gap:5px;}',
    '.kk_src{font-size:10px;color:#2f8bff;background:#e6f1ff;border:1px solid #c6ddff;border-radius:6px;padding:2px 7px;}',
    '.kk_srcs_title{font-size:10px;color:#8aa3c0;width:100%;}',
    '.kk_chips{display:flex;flex-wrap:wrap;gap:6px;align-self:flex-start;max-width:90%;}',
    '.kk_chip{font-size:11px;color:#2f8bff;background:#fff;border:1px solid #bcd7ff;border-radius:12px;padding:4px 10px;cursor:pointer;transition:all .15s;}',
    '.kk_chip:hover{background:#e6f1ff;}',
    '.kk_input_row{display:flex;gap:8px;padding:10px;background:#fff;border-top:1px solid #e6ecf4;flex-shrink:0;align-items:flex-end;}',
    '.kk_input{flex:1;border:1px solid #d9e4f2;border-radius:12px;padding:8px 10px;font-size:13px;resize:none;max-height:72px;',
    'font-family:inherit;outline:none;line-height:1.5;}',
    '.kk_input:focus{border-color:#2f8bff;}',
    '.kk_send{border:none;background:linear-gradient(120deg,#2f8bff,#5bb0ff);color:#fff;width:40px;height:36px;border-radius:12px;',
    'cursor:pointer;font-size:16px;flex-shrink:0;}',
    '.kk_send:disabled{opacity:.55;cursor:not-allowed;}',
    '.kk_panel_foot{text-align:center;font-size:10px;color:#9fb2c9;padding:0 0 6px;background:#fff;flex-shrink:0;}',
    '@media (max-width:420px){.kk_panel{width:calc(100vw - 20px);height:min(62vh,440px);}}'
  ].join('');

  /* --------------------------- 卡通地球 SVG --------------------------- */
  var EARTH_SVG =
    '<svg viewBox="0 0 100 100" aria-hidden="true">' +
    '<defs><radialGradient id="kkSea" cx="38%" cy="32%" r="75%">' +
    '<stop offset="0%" stop-color="#8fd0ff"/><stop offset="55%" stop-color="#3f9bff"/><stop offset="100%" stop-color="#1e6fe0"/>' +
    '</radialGradient></defs>' +
    '<circle cx="50" cy="50" r="44" fill="url(#kkSea)"/>' +
    '<path d="M28 26c6-8 20-9 26-3 5 5 1 10-6 11-6 1-8 6-14 4-7-2-11-7-6-12Z" fill="#5fd07a"/>' +
    '<path d="M56 48c9-3 19 1 21 8 2 6-3 12-10 12-8 0-9-5-13-8-4-3-6-9 2-12Z" fill="#5fd07a"/>' +
    '<path d="M22 56c4-2 10 0 11 5 1 5-4 9-9 8-6-1-8-11-2-13Z" fill="#69d986"/>' +
    '<path d="M30 82c8 5 22 6 32-1" stroke="#bfe6ff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".8"/>' +
    '<circle cx="36" cy="42" r="5.6" fill="#fff"/><circle cx="63" cy="42" r="5.6" fill="#fff"/>' +
    '<circle cx="37.5" cy="43" r="3" fill="#233a55"/><circle cx="61.5" cy="43" r="3" fill="#233a55"/>' +
    '<circle cx="38.8" cy="41.6" r="1" fill="#fff"/><circle cx="62.8" cy="41.6" r="1" fill="#fff"/>' +
    '<path d="M42 55c5 5 11 5 16 0" stroke="#233a55" stroke-width="2.6" fill="none" stroke-linecap="round"/>' +
    '<circle cx="30" cy="52" r="3.4" fill="#ff9db0" opacity=".55"/><circle cx="70" cy="52" r="3.4" fill="#ff9db0" opacity=".55"/>' +
    '<ellipse cx="34" cy="18" rx="12" ry="6" fill="#fff" opacity=".35" transform="rotate(-18 34 18)"/>' +
    '</svg>';

  /* ------------------------------ DOM 构建 ------------------------------ */
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var ball = document.createElement('div');
  ball.className = 'kk_ball kk_bob';
  ball.title = '我是 kk，点我咨询～';
  ball.innerHTML = EARTH_SVG + '<span class="kk_ball_tag">kk</span>';
  document.body.appendChild(ball);

  var panel = document.createElement('div');
  panel.className = 'kk_panel';
  panel.innerHTML =
    '<div class="kk_panel_head">' +
      '<span style="display:flex">' + EARTH_SVG + '</span>' +
      '<div class="kk_panel_head_info"><b>kk · 旅行小助手</b><small>基于知识库的智能客服（RAG）</small></div>' +
      '<button type="button" class="kk_panel_close" title="收起">✕</button>' +
    '</div>' +
    '<div class="kk_msgs"></div>' +
    '<div class="kk_input_row">' +
      '<textarea class="kk_input" rows="1" placeholder="输入旅行问题，Enter 发送…"></textarea>' +
      '<button type="button" class="kk_send" title="发送">➤</button>' +
    '</div>' +
    '<div class="kk_panel_foot">去哪儿旅行 · kk 为 AI 生成，请以实际政策为准</div>';
  document.body.appendChild(panel);

  var msgs = panel.querySelector('.kk_msgs');
  var input = panel.querySelector('.kk_input');
  var sendBtn = panel.querySelector('.kk_send');

  /* ------------------------------ 对话状态 ------------------------------ */
  var history = []; // 多轮上下文：[{role:'user'|'assistant', content}]
  var sending = false;

  function scrollBottom() { msgs.scrollTop = msgs.scrollHeight; }

  function addMsg(role, text) {
    var div = document.createElement('div');
    div.className = 'kk_msg ' + (role === 'user' ? 'kk_user' : 'kk_ai');
    div.textContent = text;
    msgs.appendChild(div);
    scrollBottom();
    return div;
  }

  function addSources(sources) {
    if (!sources || !sources.length) return;
    var box = document.createElement('div');
    box.className = 'kk_srcs';
    box.innerHTML = '<span class="kk_srcs_title">📚 引用知识库来源：</span>';
    sources.forEach(function (s) {
      var chip = document.createElement('span');
      chip.className = 'kk_src';
      chip.title = s.snippet || '';
      chip.textContent = s.fileName;
      box.appendChild(chip);
    });
    msgs.appendChild(box);
    scrollBottom();
  }

  function addChips() {
    var box = document.createElement('div');
    box.className = 'kk_chips';
    ['机票退改签政策', '行李托运规定', '酒店取消规则', '投诉处理流程'].forEach(function (q) {
      var chip = document.createElement('span');
      chip.className = 'kk_chip';
      chip.textContent = q;
      chip.addEventListener('click', function () { input.value = q; send(); });
      box.appendChild(chip);
    });
    msgs.appendChild(box);
  }

  addMsg('ai', '你好呀，我是 kk 🌏 去哪儿的智能客服小地球！\n关于机票退改、行李规定、酒店政策、投诉流程，尽管问我～');
  addChips();

  /* ------------------------------ 问答请求 ------------------------------ */

  function send() {
    var question = input.value.trim();
    if (!question || sending) return;
    input.value = '';
    input.style.height = 'auto';
    addMsg('user', question);

    sending = true;
    sendBtn.disabled = true;
    var loading = document.createElement('div');
    loading.className = 'kk_msg kk_ai kk_loading';
    loading.innerHTML = '<span></span><span></span><span></span>';
    msgs.appendChild(loading);
    scrollBottom();

    var body = { question: question, messages: history.slice(-8) };
    console.log('[kk] 发送给后端的请求体：', JSON.parse(JSON.stringify(body)));

    fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    }).then(function (resp) { return resp.json(); }).then(function (result) {
      console.log('[kk] 后端返回：', result);
      loading.remove();
      if (result && result.code === 0 && result.data && result.data.answer) {
        addMsg('ai', result.data.answer);
        addSources(result.data.sources);
        history.push({ role: 'user', content: question });
        history.push({ role: 'assistant', content: result.data.answer });
        if (history.length > 16) history = history.slice(-16);
      } else {
        addMsg('ai', '哎呀，我遇到了点小故障：' + ((result && result.msg) || '未知错误') + '\n请稍后再试一次～');
      }
    }).catch(function (error) {
      console.error('[kk] 请求异常：', error);
      loading.remove();
      if (location.protocol === 'file:') {
        addMsg('ai', '检测到你是双击打开的本地文件（地址栏以 file:// 开头），这种方式无法连接后端服务。\n请在项目目录执行 node backend/server.js 启动服务，然后通过 http://localhost:8516 访问页面再找我聊天～');
      } else {
        addMsg('ai', '哎呀，连接不上服务啦（' + (error.message || '网络错误') + '）。\n请确认已在项目目录执行 node backend/server.js，并用 http://localhost:8516 访问页面，然后再试一次～');
      }
    }).then(function () {
      sending = false;
      sendBtn.disabled = false;
    });
  }

  sendBtn.addEventListener('click', send);
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });
  input.addEventListener('input', function () {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 72) + 'px';
  });

  /* ---------------------------- 面板开合与定位 ---------------------------- */

  function placePanel() {
    var r = ball.getBoundingClientRect();
    var pw = panel.offsetWidth || 330;
    var ph = panel.offsetHeight || 440;
    var b = pageBounds();
    var left = Math.min(Math.max(b.left + 6, r.left + r.width / 2 - pw / 2), b.right - pw - 6);
    var top = r.top - ph - 12;
    if (top < 10) top = Math.min(r.bottom + 12, window.innerHeight - ph - 10);
    panel.style.left = Math.max(6, left) + 'px';
    panel.style.top = top + 'px';
  }

  function togglePanel() {
    var open = panel.classList.toggle('kk_open');
    if (open) { placePanel(); input.focus(); }
  }

  panel.querySelector('.kk_panel_close').addEventListener('click', function () {
    panel.classList.remove('kk_open');
  });

  /* ------------------------------ 拖拽逻辑 ------------------------------ */

  var dragging = false, moved = false;
  var startX = 0, startY = 0, origLeft = 0, origTop = 0;

  ball.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    ball.setPointerCapture(e.pointerId);
    dragging = true; moved = false;
    startX = e.clientX; startY = e.clientY;
    var r = ball.getBoundingClientRect();
    setBallPos(r.left, r.top); // 拖动前换算为像素坐标（并纳入页面边界）
    origLeft = parseFloat(ball.style.left);
    origTop = parseFloat(ball.style.top);
    ball.classList.add('kk_dragging');
    ball.classList.remove('kk_bob');
  });

  ball.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var dx = e.clientX - startX, dy = e.clientY - startY;
    if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
    if (!moved) return;
    setBallPos(origLeft + dx, origTop + dy);
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    ball.classList.remove('kk_dragging');
    ball.classList.add('kk_bob');
    try {
      localStorage.setItem(POS_KEY, JSON.stringify({
        left: parseFloat(ball.style.left) || null, top: parseFloat(ball.style.top) || null
      }));
    } catch (err) { /* 忽略本地存储异常 */ }
    if (!moved) togglePanel(); // 未发生位移视为点击
  }
  ball.addEventListener('pointerup', endDrag);
  ball.addEventListener('pointercancel', endDrag);

  window.addEventListener('resize', function () {
    // 窗口尺寸变化后重新约束在页面画布内
    var r = ball.getBoundingClientRect();
    setBallPos(r.left, r.top);
    if (panel.classList.contains('kk_open')) placePanel();
  });

  // 恢复上次拖动的位置（仍会经过页面边界校验）
  try {
    var saved = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
    if (saved && typeof saved.left === 'number' && typeof saved.top === 'number') {
      setBallPos(saved.left, saved.top);
    } else {
      placeBallDefault();
    }
  } catch (err) { placeBallDefault(); }
})();
