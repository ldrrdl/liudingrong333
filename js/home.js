/** 首页脚本：轮播图、公告滚动、搜索选项卡与首页数据渲染
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const esc = window.LiuCommon.escapeHtml;
  let bannerIndex = 0;
  let bannerTimer = null;

  function renderBanners(banners) {
    const banner = document.getElementById('liu_banner');
    const dotsBox = document.getElementById('liu_banner_dots');
    if (!banner || !banners.length) return;
    banners.forEach(function (item, index) {
      const slide = document.createElement('a');
      slide.className = 'liu_banner_slide' + (index === 0 ? ' liu_active' : '');
      slide.href = item.link;
      slide.innerHTML =
        '<img src="' + esc(item.image) + '" alt="' + esc(item.title) + '">' +
        '<div class="liu_banner_mask"></div>' +
        '<div class="liu_banner_text"><h2>' + esc(item.title) + '</h2><p>' + esc(item.subtitle) + '</p><span class="liu_btn liu_btn_orange">立即查看</span></div>';
      banner.insertBefore(slide, banner.firstChild);
      const dot = document.createElement('button');
      dot.className = 'liu_banner_dot' + (index === 0 ? ' liu_active' : '');
      dot.setAttribute('aria-label', '切换到第 ' + (index + 1) + ' 张');
      dot.addEventListener('click', function () { showBanner(index); });
      dotsBox.appendChild(dot);
    });
    banner.querySelectorAll('.liu_banner_arrow').forEach(function (arrow) {
      arrow.addEventListener('click', function () {
        const step = Number(arrow.dataset.dir) || 1;
        showBanner((bannerIndex + step + banners.length) % banners.length);
      });
    });
    banner.addEventListener('mouseenter', stopBanner);
    banner.addEventListener('mouseleave', startBanner);
    startBanner();
  }

  function showBanner(index) {
    const slides = document.querySelectorAll('#liu_banner .liu_banner_slide');
    const dots = document.querySelectorAll('#liu_banner_dots .liu_banner_dot');
    if (!slides.length) return;
    bannerIndex = index;
    slides.forEach(function (slide, i) { slide.classList.toggle('liu_active', i === index); });
    dots.forEach(function (dot, i) { dot.classList.toggle('liu_active', i === index); });
  }

  function startBanner() {
    stopBanner();
    bannerTimer = setInterval(function () {
      const count = document.querySelectorAll('#liu_banner .liu_banner_slide').length;
      if (count) showBanner((bannerIndex + 1) % count);
    }, 4200);
  }

  function stopBanner() { clearInterval(bannerTimer); }

  function renderDestinations(items) {
    document.getElementById('liu_dest_grid').innerHTML = items.map(function (item) {
      return '<a class="liu_card liu_dest_card" href="detail.html?type=destination&id=' + esc(item.id) + '">' +
        '<img class="liu_card_image" src="' + esc(item.image) + '" alt="' + esc(item.city) + '">' +
        '<div class="liu_card_body"><div class="liu_row"><h3 class="liu_card_title liu_grow">' + esc(item.city) + '</h3><span class="liu_tag">' + esc(item.tag) + '</span></div>' +
        '<p class="liu_card_desc">' + esc(item.desc) + '</p>' +
        '<div class="liu_card_foot"><span class="liu_price">¥ ' + item.price + '<small> 起</small></span><span class="liu_text_primary">查看详情 ›</span></div></div></a>';
    }).join('');
  }

  function renderDeals(flights) {
    const deals = flights.slice().sort(function (a, b) { return a.price - b.price; }).slice(0, 4);
    document.getElementById('liu_deals').innerHTML = deals.map(function (item) {
      return '<div class="liu_list_item"><div><div class="liu_time">' + esc(item.depart) + ' <span class="liu_text_muted" style="font-size:14px">' + esc(item.from) + '</span></div><div class="liu_text_muted">' + esc(item.code) + '</div></div>' +
        '<div><div class="liu_time">' + esc(item.arrive) + ' <span class="liu_text_muted" style="font-size:14px">' + esc(item.to) + '</span></div><div class="liu_route">' + esc(item.duration) + ' · ' + esc(item.airline) + '</div></div>' +
        '<div><span class="liu_tag liu_tag_orange">' + esc(item.tag) + '</span><div class="liu_text_muted">仅剩 ' + item.seats + ' 张</div></div>' +
        '<div style="text-align:right"><div class="liu_price">¥ ' + item.price + '</div><a class="liu_btn liu_btn_small" href="order.html?type=flight&id=' + esc(item.id) + '&title=' + encodeURIComponent(item.code + ' ' + item.from + ' - ' + item.to) + '&price=' + item.price + '">预订</a></div></div>';
    }).join('');
  }

  function renderHotels(hotels) {
    document.getElementById('liu_hotel_grid').innerHTML = hotels.slice(0, 4).map(function (item) {
      return '<a class="liu_card liu_hotel_card" href="detail.html?type=hotel&id=' + esc(item.id) + '">' +
        '<img class="liu_card_image" src="' + esc(item.image) + '" alt="' + esc(item.name) + '">' +
        '<div class="liu_card_body"><h3 class="liu_card_title">' + esc(item.name) + '</h3>' +
        '<div class="liu_row"><span class="liu_stars">' + '★'.repeat(item.star) + '</span><span class="liu_score">' + item.score + ' 分</span></div>' +
        '<p class="liu_card_desc">' + esc(item.address) + '</p>' +
        '<div class="liu_card_foot"><span class="liu_price">¥ ' + item.price + '<small> /晚</small></span><span class="liu_tag">' + esc(item.tags[0]) + '</span></div></div></a>';
    }).join('');
  }

  function renderGuides(guides) {
    document.getElementById('liu_guide_grid').innerHTML = guides.map(function (item) {
      return '<a class="liu_card liu_guide_card" href="detail.html?type=guide&id=' + esc(item.id) + '">' +
        '<img class="liu_card_image" src="' + esc(item.image) + '" alt="' + esc(item.title) + '">' +
        '<div class="liu_card_body"><h3 class="liu_card_title">' + esc(item.title) + '</h3>' +
        '<p class="liu_card_desc">' + esc(item.author) + ' · ' + esc(item.date) + ' 发布</p>' +
        '<div class="liu_card_foot"><span class="liu_tag">' + item.views.toLocaleString() + ' 次阅读</span><span class="liu_text_primary">阅读全文 ›</span></div></div></a>';
    }).join('');
  }

  function startNotices(notices) {
    const node = document.getElementById('liu_notice_text');
    if (!node || !notices.length) return;
    let index = 0;
    node.textContent = notices[0];
    setInterval(function () { index = (index + 1) % notices.length; node.textContent = notices[index]; }, 3600);
  }

  function initSearch() {
    const tabs = document.querySelectorAll('#liu_search_tabs .liu_search_tab');
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (item) { item.classList.remove('liu_active'); });
        tab.classList.add('liu_active');
        ['flight', 'hotel', 'train', 'ticket'].forEach(function (type) {
          document.getElementById('liu_form_' + type).classList.toggle('liu_hidden', type !== tab.dataset.type);
        });
      });
    });

    const swap = document.getElementById('liu_swap_home');
    swap.addEventListener('click', function () {
      const form = document.getElementById('liu_form_flight');
      const from = form.elements.from;
      const to = form.elements.to;
      const temp = from.value;
      from.value = to.value;
      to.value = temp;
    });

    const targets = { flight: 'flight.html', hotel: 'hotel.html', train: 'train.html', ticket: 'ticket.html' };
    Object.keys(targets).forEach(function (type) {
      document.getElementById('liu_form_' + type).addEventListener('submit', function (event) {
        event.preventDefault();
        const params = new URLSearchParams();
        Array.from(this.elements).forEach(function (field) {
          if (field.name) params.set(field.name, field.value);
        });
        location.href = targets[type] + '?' + params.toString();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initSearch();
    Promise.all([window.LiuAPI.getHome(), window.LiuAPI.getFlights(), window.LiuAPI.getHotels()])
      .then(function (results) {
        renderBanners(results[0].banners || []);
        renderDestinations(results[0].destinations || []);
        renderGuides(results[0].guides || []);
        startNotices(results[0].notices || []);
        renderDeals(results[1] || []);
        renderHotels(results[2] || []);
        window.LiuCommon.observeReveals();
      });
  });
})();
