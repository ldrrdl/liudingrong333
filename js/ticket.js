/** 门票玩乐频道：关键词搜索、城市筛选与分类切换
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const esc = window.LiuCommon.escapeHtml;
  const state = { all: [], keyword: '', city: '', category: '全部' };

  function renderTickets() {
    const list = state.all.filter(function (item) {
      const matchKeyword = !state.keyword || item.name.indexOf(state.keyword) >= 0 || item.city.indexOf(state.keyword) >= 0;
      const matchCity = !state.city || item.city === state.city;
      const matchCategory = state.category === '全部' || item.category === state.category;
      return matchKeyword && matchCity && matchCategory;
    });
    document.getElementById('liu_result_count').textContent = '当前显示 ' + list.length + ' 个玩乐项目';
    const box = document.getElementById('liu_results');
    if (!list.length) {
      box.innerHTML = '<div class="liu_empty" style="grid-column:1/-1">没有找到相关项目，换个关键词试试</div>';
      return;
    }
    box.innerHTML = list.map(function (item) {
      return '<a class="liu_card liu_ticket_card" href="detail.html?type=ticket&id=' + esc(item.id) + '">' +
        '<img class="liu_card_image" src="' + esc(item.image) + '" alt="' + esc(item.name) + '">' +
        '<div class="liu_card_body"><div class="liu_row"><span class="liu_tag">' + esc(item.category) + '</span><span class="liu_tag liu_tag_orange">' + esc(item.tag) + '</span></div>' +
        '<h3 class="liu_card_title" style="margin-top:8px">' + esc(item.name) + '</h3>' +
        '<p class="liu_card_desc">' + esc(item.city) + ' · ' + item.sales.toLocaleString() + ' 人已购买 · 评分 ' + item.score + '</p>' +
        '<div class="liu_card_foot"><span class="liu_price">¥ ' + item.price + '<small> 起</small></span><span class="liu_text_primary">查看详情 ›</span></div></div></a>';
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('liu_search_btn').addEventListener('click', function () {
      state.keyword = document.getElementById('liu_keyword').value.trim();
      state.city = document.getElementById('liu_city_filter').value;
      renderTickets();
      window.LiuCommon.toast('搜索完成');
    });
    document.getElementById('liu_city_filter').addEventListener('change', function () {
      state.city = this.value;
      renderTickets();
    });
    document.querySelectorAll('#liu_category_tabs [data-category]').forEach(function (button) {
      button.addEventListener('click', function () {
        document.querySelectorAll('#liu_category_tabs [data-category]').forEach(function (item) { item.classList.remove('liu_active'); });
        button.classList.add('liu_active');
        state.category = button.dataset.category;
        renderTickets();
      });
    });
    const params = new URLSearchParams(location.search);
    if (params.get('city')) document.getElementById('liu_keyword').value = params.get('city');
    window.LiuAPI.getTickets().then(function (data) {
      state.all = data || [];
      renderTickets();
    });
  });
})();
