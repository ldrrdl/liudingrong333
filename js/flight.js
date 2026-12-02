/** 机票频道：多条件筛选、三种排序、收藏与预订跳转
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const common = window.LiuCommon;
  const esc = common.escapeHtml;
  const state = { all: [], sort: 'price', airline: '', maxPrice: 1500, from: '', to: '' };

  function minutes(text) {
    const match = String(text).match(/(\d+)小时(\d+)分/);
    return match ? Number(match[1]) * 60 + Number(match[2]) : 999;
  }

  function filteredFlights() {
    const query = state.from.trim();
    const target = state.to.trim();
    const list = state.all.filter(function (item) {
      const matchFrom = !query || item.from.indexOf(query) >= 0 || query.indexOf(item.from.slice(0, 2)) >= 0;
      const matchTo = !target || item.to.indexOf(target) >= 0 || target.indexOf(item.to.slice(0, 2)) >= 0;
      return matchFrom && matchTo && (!state.airline || item.airline === state.airline) && item.price <= state.maxPrice;
    });
    list.sort(function (a, b) {
      if (state.sort === 'time') return a.depart.localeCompare(b.depart);
      if (state.sort === 'duration') return minutes(a.duration) - minutes(b.duration);
      return a.price - b.price;
    });
    return list;
  }

  function renderFlights() {
    const list = filteredFlights();
    document.getElementById('liu_result_count').textContent = '共 ' + list.length + ' 个航班' + (state.from || state.to ? '（' + state.from + ' → ' + state.to + '）' : '');
    const box = document.getElementById('liu_results');
    if (!list.length) {
      box.innerHTML = '<div class="liu_empty">没有符合条件的航班，试试放宽筛选条件</div>';
      return;
    }
    box.innerHTML = list.map(function (item) {
      const liked = common.isFavorite(item.id);
      return '<div class="liu_list_item">' +
        '<div><div class="liu_time">' + esc(item.depart) + '</div><div class="liu_airline">' + esc(item.from) + '</div><div class="liu_text_muted">' + esc(item.code) + '</div></div>' +
        '<div><div class="liu_time">' + esc(item.arrive) + '</div><div class="liu_airline">' + esc(item.to) + '</div><div class="liu_route">' + esc(item.duration) + ' · ' + esc(item.airline) + '</div></div>' +
        '<div><span class="liu_tag ' + (item.price < 600 ? 'liu_tag_orange' : '') + '">' + esc(item.tag) + '</span><div class="liu_text_muted">' + esc(item.plane) + ' · 余 ' + item.seats + ' 张</div><div class="liu_text_muted">原价 ¥' + item.original + '</div></div>' +
        '<div style="text-align:right"><div class="liu_price">¥ ' + item.price + '</div>' +
        '<button class="liu_heart ' + (liked ? 'liu_on' : '') + '" data-fav="' + esc(item.id) + '">' + (liked ? '♥ 已收藏' : '♡ 收藏') + '</button> ' +
        '<a class="liu_btn liu_btn_small" href="order.html?type=flight&id=' + esc(item.id) + '&title=' + encodeURIComponent(item.code + ' ' + item.from + ' - ' + item.to) + '&price=' + item.price + '">预订</a></div></div>';
    }).join('');
    box.querySelectorAll('[data-fav]').forEach(function (button) {
      button.addEventListener('click', function () {
        const added = common.toggleFavorite(button.dataset.fav);
        common.toast(added ? '已加入收藏夹' : '已取消收藏');
        renderFlights();
      });
    });
  }

  function renderFilters() {
    const airlines = Array.from(new Set(state.all.map(function (item) { return item.airline; })));
    document.getElementById('liu_airline_filters').innerHTML =
      '<label class="liu_check"><input type="radio" name="liu_airline" value="" checked> 全部航空公司</label>' +
      airlines.map(function (airline) {
        return '<label class="liu_check"><input type="radio" name="liu_airline" value="' + esc(airline) + '"> ' + esc(airline) + '</label>';
      }).join('');
    document.querySelectorAll('input[name="liu_airline"]').forEach(function (input) {
      input.addEventListener('change', function () { state.airline = input.value; renderFlights(); });
    });

    const routes = Array.from(new Set(state.all.map(function (item) { return item.from.slice(0, 2) + ' → ' + item.to.slice(0, 2); }))).slice(0, 6);
    document.getElementById('liu_hot_lines').innerHTML = routes.map(function (route) {
      const parts = route.split(' → ');
      return '<li data-from="' + esc(parts[0]) + '" data-to="' + esc(parts[1]) + '"><span>' + esc(route) + '</span><span class="liu_text_primary">查看 ›</span></li>';
    }).join('');
    document.querySelectorAll('#liu_hot_lines li').forEach(function (li) {
      li.addEventListener('click', function () {
        state.from = li.dataset.from;
        state.to = li.dataset.to;
        renderFlights();
      });
    });
  }

  function initEvents() {
    document.querySelectorAll('#liu_results_head, .liu_sort').forEach(function (node) {
      node.querySelectorAll('[data-sort]').forEach(function (button) {
        button.addEventListener('click', function () {
          button.parentNode.querySelectorAll('[data-sort]').forEach(function (item) { item.classList.remove('liu_active'); });
          button.classList.add('liu_active');
          state.sort = button.dataset.sort;
          renderFlights();
        });
      });
    });

    const range = document.getElementById('liu_price_range');
    range.addEventListener('input', function () {
      state.maxPrice = Number(range.value);
      document.getElementById('liu_price_label').textContent = range.value;
      renderFlights();
    });
    document.getElementById('liu_reset_filter').addEventListener('click', function () {
      state.airline = '';
      state.maxPrice = 1500;
      state.from = '';
      state.to = '';
      range.value = '1500';
      document.getElementById('liu_price_label').textContent = '1500';
      const first = document.querySelector('input[name="liu_airline"][value=""]');
      if (first) first.checked = true;
      renderFlights();
    });

    const swap = document.getElementById('liu_swap_flight');
    swap.addEventListener('click', function () {
      const form = document.getElementById('liu_flight_form');
      const temp = form.elements.from.value;
      form.elements.from.value = form.elements.to.value;
      form.elements.to.value = temp;
    });

    document.getElementById('liu_flight_form').addEventListener('submit', function (event) {
      event.preventDefault();
      state.from = this.elements.from.value.trim();
      state.to = this.elements.to.value.trim();
      state.airline = this.elements.airline.value === '全部航司' ? '' : this.elements.airline.value;
      renderFlights();
      common.toast('已为你找到相关航班');
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initEvents();
    const params = new URLSearchParams(location.search);
    state.from = params.get('from') || '';
    state.to = params.get('to') || '';
    const form = document.getElementById('liu_flight_form');
    if (state.from) form.elements.from.value = state.from;
    if (state.to) form.elements.to.value = state.to;
    window.LiuAPI.getFlights().then(function (data) {
      state.all = data || [];
      renderFilters();
      renderFlights();
    });
  });
})();
