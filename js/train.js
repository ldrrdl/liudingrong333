/** 火车票频道：车次类型切换、关键词查询与排序
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const esc = window.LiuCommon.escapeHtml;
  const state = { all: [], type: '全部', sort: 'depart', keyword: '' };

  function renderTrains() {
    const list = state.all.filter(function (item) {
      const matchType = state.type === '全部' || item.type === state.type;
      const matchKeyword = !state.keyword || item.code.toLowerCase().indexOf(state.keyword.toLowerCase()) >= 0 || item.from.indexOf(state.keyword) >= 0 || item.to.indexOf(state.keyword) >= 0;
      return matchType && matchKeyword;
    });
    list.sort(function (a, b) {
      if (state.sort === 'price') return a.price - b.price;
      return a.depart.localeCompare(b.depart);
    });
    document.getElementById('liu_result_count').textContent = '共 ' + list.length + ' 趟车次';
    const box = document.getElementById('liu_results');
    if (!list.length) {
      box.innerHTML = '<div class="liu_empty">暂无符合条件的车次</div>';
      return;
    }
    box.innerHTML = list.map(function (item) {
      return '<div class="liu_list_item">' +
        '<div><div class="liu_time">' + esc(item.depart) + '</div><div class="liu_airline">' + esc(item.from) + '</div></div>' +
        '<div><div class="liu_time">' + esc(item.arrive) + '</div><div class="liu_airline">' + esc(item.to) + '</div><div class="liu_route">历时 ' + esc(item.duration) + '</div></div>' +
        '<div><span class="liu_tag">' + esc(item.type) + '</span><div class="liu_text_muted">车次 ' + esc(item.code) + ' · 余票 ' + item.seats + ' 张</div></div>' +
        '<div style="text-align:right"><div class="liu_price">¥ ' + item.price + '</div>' +
        '<a class="liu_btn liu_btn_small" href="order.html?type=火车票&id=' + esc(item.id) + '&title=' + encodeURIComponent(item.code + ' ' + item.from + ' - ' + item.to) + '&price=' + item.price + '">购票</a></div></div>';
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('#liu_train_tabs [data-type]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('#liu_train_tabs [data-type]').forEach(function (item) { item.classList.remove('liu_active'); });
        tab.classList.add('liu_active');
        state.type = tab.dataset.type;
        renderTrains();
      });
    });
    document.querySelectorAll('.liu_sort [data-sort]').forEach(function (button) {
      button.addEventListener('click', function () {
        button.parentNode.querySelectorAll('[data-sort]').forEach(function (item) { item.classList.remove('liu_active'); });
        button.classList.add('liu_active');
        state.sort = button.dataset.sort;
        renderTrains();
      });
    });
    document.getElementById('liu_swap_train').addEventListener('click', function () {
      const form = document.getElementById('liu_train_form');
      const temp = form.elements.from.value;
      form.elements.from.value = form.elements.to.value;
      form.elements.to.value = temp;
    });
    document.getElementById('liu_train_form').addEventListener('submit', function (event) {
      event.preventDefault();
      const keyword = this.elements.to.value.trim();
      state.keyword = keyword.indexOf('北京') >= 0 || keyword.indexOf('上海') >= 0 ? '' : keyword;
      renderTrains();
      window.LiuCommon.toast('已更新车次列表');
    });
    const params = new URLSearchParams(location.search);
    if (params.get('to')) document.getElementById('liu_train_form').elements.to.value = params.get('to');
    window.LiuAPI.getTrains().then(function (data) {
      state.all = data || [];
      renderTrains();
    });
  });
})();
