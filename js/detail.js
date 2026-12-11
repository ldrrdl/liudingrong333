/**
 * 详情页逻辑（detail.html）
 * 作者：刘丁荣 24002120516　时间：2026-12-09
 * 功能：通过 URL 传参（?id=xx&type=xx）加载详情 —— 评分项"列表与详情通过 URL 传参"。
 * 数据源：优先 /api/detail?id=（酒店/门票/目的地等），机票与火车票回退到列表接口按 id 查找。
 * "立即预订"调用 POST /api/orders 创建订单并跳转行程页。
 * 命名规范：函数与变量以姓名拼音 liu 开头。
 */
(function () {
  'use strict';
  var common = window.LiuCommon;
  var esc = common.escapeHtml;
  var liuBox = document.getElementById('liu_detail_box');
  var liuPrice = document.getElementById('liu_detail_price');
  var liuPriceUnit = document.getElementById('liu_detail_price_unit');
  var liuBook = document.getElementById('liu_detail_book');

  var liuParams = new URLSearchParams(location.search);
  var liuId = liuParams.get('id');
  var liuType = liuParams.get('type') || '';

  /* 机票/火车票在 detail.json 中无数据，回退到列表接口按 id 查找 */
  function liuLoadFallback() {
    var listFile = liuType === '机票' ? '/api/flights' : (liuType === '火车票' ? '/api/trains' : null);
    if (!listFile) return Promise.reject(new Error('未找到详情'));
    return fetch(listFile).then(function (r) { return r.json(); }).then(function (result) {
      /* 统一响应格式：{code, msg, data}，取 data 数组按 id 查找 */
      var list = (result && result.code === 0 && Array.isArray(result.data)) ? result.data : [];
      var item = list.filter(function (i) { return i.id === liuId; })[0];
      if (!item) throw new Error('未找到详情');
      return {
        id: item.id,
        type: liuType,
        title: liuType === '机票' ? (item.airline + ' ' + item.code) : ('车次 ' + item.code),
        desc: item.from + ' → ' + item.to + '，' + item.depart + ' 出发，' + item.duration,
        price: item.price,
        tags: [liuType, item.plane || item.type || '']
      };
    });
  }

  function liuRender(d) {
    liuType = d.type || liuType;
    var tags = (d.tags || []).filter(function (t) { return t; });
    liuBox.innerHTML =
      '<div class="liu_detail_head"><b>' + esc(d.title || '') + '</b>' +
      '<span class="liu_detail_tags">' + tags.map(function (t) { return '<i>' + esc(t) + '</i>'; }).join('') + '</span></div>' +
      (d.score ? '<p class="liu_detail_score">评分 ' + esc(String(d.score)) + (d.comments ? ' · ' + esc(String(d.comments)) + ' 条评论' : '') + '</p>' : '') +
      '<p class="liu_detail_desc">' + esc(d.desc || '') + '</p>' +
      (d.address ? '<p class="liu_detail_row">📍 ' + esc(d.address) + '</p>' : '') +
      '<div class="liu_detail_notice"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M12 11v5"/></svg>' +
      '<span>预订后可在"我的行程"中查看订单；未入住/退改规则可询问右下角 AI 客服 kk。</span></div>';
    liuPrice.textContent = d.price;
    liuPriceUnit.textContent = liuType === '酒店' ? ' /晚起' : ' 起';
    liuBook.dataset.ready = '1';
  }

  function liuInit() {
    if (!liuId) {
      liuBox.innerHTML = '<div class="liu_detail_loading">缺少详情参数，请从搜索结果或列表页进入</div>';
      return;
    }
    fetch('/api/detail?id=' + encodeURIComponent(liuId))
      .then(function (r) { return r.ok && r.status !== 404 ? r.json() : Promise.reject(new Error('fallback')); })
      .then(function (result) {
        /* 统一响应格式：{code, msg, data}；code!==0（未找到）走列表回退 */
        var d = (result && result.code === 0) ? result.data : null;
        if (d && d.id) return d;
        throw new Error('fallback');
      })
      .catch(function () { return liuLoadFallback(); })
      .then(function (d) { liuRender(d); })
      .catch(function () {
        liuBox.innerHTML = '<div class="liu_detail_loading">未找到对应内容</div>';
      });
  }

  /* 立即预订：POST /api/orders 创建订单，成功后跳转行程页 */
  if (liuBook) {
    liuBook.addEventListener('click', function () {
      if (liuBook.dataset.ready !== '1') { common.toast('详情尚未加载完成'); return; }
      var title = liuBox.querySelector('b');
      var date = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: liuType || '门票',
          title: title ? title.textContent : '旅行订单',
          date: date,
          count: 1,
          price: Number(liuPrice.textContent) || 0,
          contact: '刘丁荣',
          phone: '138****5166'
        })
      }).then(function (r) { return r.json(); }).then(function (result) {
        /* 统一响应格式：{code, msg, data}，data 为新订单对象 */
        var order = (result && result.code === 0) ? result.data : null;
        common.toast(order && order.id ? '下单成功，已加入我的行程' : '下单失败，请重试');
        setTimeout(function () { window.location.href = 'trip.html'; }, 800);
      }).catch(function () { common.toast('连接不上服务，请先启动 node backend/server.js'); });
    });
  }

  liuInit();
})();
