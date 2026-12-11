/**
 * 搜索结果页逻辑（search.html）
 * 作者：刘丁荣 24002120516　时间：2026-12-09
 * 功能：读取 URL ?kw= 参数 → 调用统一搜索接口 /api/search → 按类型分组渲染结果；
 *       搜索历史写入 localStorage；点击结果跳转详情页 detail.html?id=xx&type=xx（URL 传参）。
 * 命名规范：函数与变量以姓名拼音 liu 开头。
 */
(function () {
  'use strict';
  var common = window.LiuCommon;
  var esc = common.escapeHtml;
  var liuInput = document.getElementById('liu_search_input');
  var liuBtn = document.getElementById('liu_search_btn');
  var liuBody = document.getElementById('liu_search_body');
  var liuEmpty = document.getElementById('liu_search_empty');
  var liuSummary = document.getElementById('liu_search_summary');
  var liuGroups = document.getElementById('liu_search_groups');
  var liuHistoryBox = document.getElementById('liu_search_history');
  var liuHistoryTags = document.getElementById('liu_history_tags');
  var liuHistoryClear = document.getElementById('liu_history_clear');
  var LIU_HISTORY_KEY = 'liu_search_history';

  /* 搜索历史读写（最多保留 8 条） */
  function liuGetHistory() {
    try { return JSON.parse(localStorage.getItem(LIU_HISTORY_KEY) || '[]'); }
    catch (error) { return []; }
  }
  function liuSaveHistory(kw) {
    var list = liuGetHistory().filter(function (item) { return item !== kw; });
    list.unshift(kw);
    list = list.slice(0, 8);
    try { localStorage.setItem(LIU_HISTORY_KEY, JSON.stringify(list)); } catch (error) { /* 隐私模式忽略 */ }
    liuRenderHistory();
  }
  function liuRenderHistory() {
    var list = liuGetHistory();
    liuHistoryBox.hidden = list.length === 0;
    liuHistoryTags.innerHTML = list.map(function (kw) {
      return '<button type="button" class="liu_history_tag" data-kw="' + esc(kw) + '">' + esc(kw) + '</button>';
    }).join('');
    Array.prototype.forEach.call(liuHistoryTags.querySelectorAll('.liu_history_tag'), function (tag) {
      tag.addEventListener('click', function () { liuDoSearch(tag.dataset.kw); });
    });
  }
  if (liuHistoryClear) {
    liuHistoryClear.addEventListener('click', function () {
      localStorage.removeItem(LIU_HISTORY_KEY);
      liuRenderHistory();
    });
  }

  /* 跳转详情页：通过 URL 传参（?id= &type=） */
  function liuGoDetail(id, type) {
    window.location.href = 'detail.html?id=' + encodeURIComponent(id) + '&type=' + encodeURIComponent(type);
  }

  /* 分组配置：标题 / 主标题字段 / 副标题字段 / 价格字段 */
  var LIU_GROUPS = [
    { key: 'hotels', label: '酒店住宿', type: '酒店', title: 'name', sub: 'city', price: 'price', unit: '起/晚', extra: 'score' },
    { key: 'flights', label: '机票航班', type: '机票', title: 'airline', sub: 'code', price: 'price', unit: '元起', extra: 'from' },
    { key: 'tickets', label: '门票玩乐', type: '门票', title: 'name', sub: 'city', price: 'price', unit: '元起', extra: 'tag' },
    { key: 'trains', label: '火车票', type: '火车票', title: 'code', sub: 'from', price: 'price', unit: '元起', extra: 'type' }
  ];

  function liuSubText(item, group) {
    if (group.key === 'flights') return item.from + ' → ' + item.to + '　' + item.depart + ' 起飞';
    if (group.key === 'trains') return item.from + ' → ' + item.to + '　' + item.depart + ' 发车';
    return item[group.sub] || '';
  }

  function liuRenderGroups(data) {
    var html = '';
    LIU_GROUPS.forEach(function (group) {
      var list = data[group.key] || [];
      if (!list.length) return;
      html += '<div class="liu_search_group"><h3>' + group.label + '（' + list.length + '）</h3>';
      list.forEach(function (item) {
        var extra = group.key === 'hotels' ? item.score + ' 分 · ' + (item.comments || 0) + ' 条评论'
          : (item[group.extra] ? item[group.extra] : '');
        html += '<button type="button" class="liu_search_item" data-id="' + esc(item.id) + '" data-type="' + group.type + '">' +
          '<span class="liu_item_main"><b>' + esc(item[group.title] || '') + '</b>' +
          '<small>' + esc(liuSubText(item, group)) + (extra ? '　' + esc(extra) : '') + '</small></span>' +
          '<span class="liu_item_price">¥' + item[group.price] + '<i>' + group.unit + '</i></span></button>';
      });
      html += '</div>';
    });
    liuGroups.innerHTML = html;
    Array.prototype.forEach.call(liuGroups.querySelectorAll('.liu_search_item'), function (card) {
      card.addEventListener('click', function () { liuGoDetail(card.dataset.id, card.dataset.type); });
    });
  }

  /* 执行搜索：更新 URL 参数并请求接口 */
  function liuDoSearch(kw) {
    kw = (kw || '').trim();
    if (!kw) { common.toast('请输入想搜索的目的地或商品'); return; }
    liuInput.value = kw;
    liuSaveHistory(kw);
    history.replaceState(null, '', 'search.html?kw=' + encodeURIComponent(kw));
    fetch('/api/search?kw=' + encodeURIComponent(kw))
      .then(function (response) { return response.json(); })
      .then(function (result) {
        if (result.code !== 0 || !result.data) { common.toast(result.msg || '搜索失败'); return; }
        var data = result.data;
        liuHistoryBox.hidden = true;
        liuBody.hidden = false;
        liuEmpty.hidden = data.total > 0;
        liuSummary.textContent = '找到 ' + data.total + ' 条与「' + data.kw + '」相关的内容';
        liuRenderGroups(data);
        common.toast('搜索完成，共 ' + data.total + ' 条结果');
      })
      .catch(function () {
        common.toast('连接不上搜索服务，请先启动 node backend/server.js');
      });
  }

  /* 事件绑定与初始化 */
  if (liuBtn) liuBtn.addEventListener('click', function () { liuDoSearch(liuInput.value); });
  if (liuInput) {
    liuInput.addEventListener('keydown', function (event) {
      if (event.key === 'Enter') liuDoSearch(liuInput.value);
    });
  }
  liuRenderHistory();
  var liuInitKw = new URLSearchParams(location.search).get('kw');
  if (liuInitKw) liuDoSearch(liuInitKw);   // 支持 ?kw= 直达搜索结果（URL 传参加载）
})();
