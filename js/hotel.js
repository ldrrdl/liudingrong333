/** 酒店频道：城市/星级/价格筛选、排序、收藏与详情跳转
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const common = window.LiuCommon;
  const esc = common.escapeHtml;
  const state = { all: [], city: '', stars: [], maxPrice: 1500, sort: 'recommend', keyword: '' };

  function filteredHotels() {
    const list = state.all.filter(function (item) {
      const matchCity = !state.city || item.city === state.city;
      const matchStar = !state.stars.length || state.stars.indexOf(String(item.star)) >= 0;
      const matchPrice = item.price <= state.maxPrice;
      const matchKeyword = !state.keyword || item.name.indexOf(state.keyword) >= 0 || item.tags.join('').indexOf(state.keyword) >= 0;
      return matchCity && matchStar && matchPrice && matchKeyword;
    });
    list.sort(function (a, b) {
      if (state.sort === 'price') return a.price - b.price;
      if (state.sort === 'score') return b.score - a.score;
      return b.comments - a.comments;
    });
    return list;
  }

  function renderHotels() {
    const list = filteredHotels();
    document.getElementById('liu_result_count').textContent = '共 ' + list.length + ' 家酒店' + (state.city ? ' · ' + state.city : '');
    const box = document.getElementById('liu_results');
    if (!list.length) {
      box.innerHTML = '<div class="liu_empty">没有符合条件的酒店，试试放宽筛选条件</div>';
      return;
    }
    box.innerHTML = list.map(function (item) {
      const liked = common.isFavorite(item.id);
      return '<div class="liu_hotel_item">' +
        '<img src="' + esc(item.image) + '" alt="' + esc(item.name) + '">' +
        '<div><div class="liu_row"><span class="liu_stars">' + '★'.repeat(item.star) + '</span><span class="liu_tag">' + esc(item.city) + '</span></div>' +
        '<h3>' + esc(item.name) + '</h3><p class="liu_card_desc">' + esc(item.desc) + '</p>' +
        '<div class="liu_row" style="margin-top:8px">' + item.tags.map(function (tag) { return '<span class="liu_tag">' + esc(tag) + '</span>'; }).join('') + '</div>' +
        '<div class="liu_text_muted" style="margin-top:8px">📍 ' + esc(item.address) + ' · ' + item.comments.toLocaleString() + ' 条真实点评</div></div>' +
        '<div style="text-align:right"><div class="liu_score">' + item.score + ' 分</div><div class="liu_price">¥ ' + item.price + '<small> /晚</small></div>' +
        '<button class="liu_heart ' + (liked ? 'liu_on' : '') + '" data-fav="' + esc(item.id) + '">' + (liked ? '♥ 已收藏' : '♡ 收藏') + '</button> ' +
        '<a class="liu_btn liu_btn_small" href="order.html?type=hotel&id=' + esc(item.id) + '&title=' + encodeURIComponent(item.name) + '&price=' + item.price + '">预订</a>' +
        '<div style="margin-top:8px"><a class="liu_text_primary" href="detail.html?type=hotel&id=' + esc(item.id) + '">查看详情 ›</a></div></div></div>';
    }).join('');
    box.querySelectorAll('[data-fav]').forEach(function (button) {
      button.addEventListener('click', function () {
        const added = common.toggleFavorite(button.dataset.fav);
        common.toast(added ? '已加入收藏夹' : '已取消收藏');
        renderHotels();
      });
    });
  }

  function initEvents() {
    document.querySelectorAll('.liu_sort [data-sort]').forEach(function (button) {
      button.addEventListener('click', function () {
        button.parentNode.querySelectorAll('[data-sort]').forEach(function (item) { item.classList.remove('liu_active'); });
        button.classList.add('liu_active');
        state.sort = button.dataset.sort;
        renderHotels();
      });
    });
    document.getElementById('liu_city_filter').addEventListener('change', function () {
      state.city = this.value;
      renderHotels();
    });
    document.querySelectorAll('#liu_star_filters input').forEach(function (input) {
      input.addEventListener('change', function () {
        state.stars = Array.from(document.querySelectorAll('#liu_star_filters input:checked')).map(function (item) { return item.value; });
        renderHotels();
      });
    });
    const range = document.getElementById('liu_price_range');
    range.addEventListener('input', function () {
      state.maxPrice = Number(range.value);
      document.getElementById('liu_price_label').textContent = range.value;
      renderHotels();
    });
    document.getElementById('liu_reset_filter').addEventListener('click', function () {
      state.city = '';
      state.stars = [];
      state.maxPrice = 1500;
      state.keyword = '';
      document.getElementById('liu_city_filter').value = '';
      document.querySelectorAll('#liu_star_filters input').forEach(function (input) { input.checked = false; });
      range.value = '1500';
      document.getElementById('liu_price_label').textContent = '1500';
      document.getElementById('liu_hotel_form').elements.city.value = '';
      renderHotels();
    });
    document.getElementById('liu_hotel_form').addEventListener('submit', function (event) {
      event.preventDefault();
      const city = this.elements.city.value.trim();
      state.city = city;
      state.keyword = '';
      document.getElementById('liu_city_filter').value = Array.from(document.getElementById('liu_city_filter').options).some(function (option) { return option.value === city; }) ? city : '';
      renderHotels();
      common.toast('已为您搜索 ' + city + ' 的酒店');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initEvents();
    const params = new URLSearchParams(location.search);
    if (params.get('city')) document.getElementById('liu_hotel_form').elements.city.value = params.get('city');
    window.LiuAPI.getHotels().then(function (data) {
      state.all = data || [];
      renderHotels();
    });
  });
})();
