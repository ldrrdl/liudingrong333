/** 内容详情页：图库切换、选项卡、收藏与预订计算
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const common = window.LiuCommon;
  const esc = common.escapeHtml;
  let currentItem = null;

  function renderDetail(item) {
    currentItem = item;
    document.getElementById('liu_crumb_current').textContent =
      { destination: '目的地', hotel: '酒店', guide: '旅行攻略', ticket: '门票玩乐' }[item.type] || '内容详情';
    document.getElementById('liu_crumb_title').textContent = item.title;

    document.getElementById('liu_detail_info').innerHTML =
      '<h1 class="liu_detail_title">' + esc(item.title) + '</h1>' +
      '<p class="liu_detail_sub">' + esc(item.subtitle) + '</p>' +
      '<div class="liu_row"><span class="liu_tag">' + esc(item.city) + '</span><span class="liu_tag liu_tag_orange">' + esc(item.type) + '</span></div>' +
      '<div class="liu_highlights">' + item.highlights.map(function (text) { return '<span class="liu_tag">' + esc(text) + '</span>'; }).join('') + '</div>' +
      '<p class="liu_text_muted">' + esc(item.intro) + '</p>';

    const main = document.getElementById('liu_gallery_main');
    main.src = item.gallery[0];
    main.alt = item.title;
    document.getElementById('liu_gallery_thumbs').innerHTML = item.gallery.map(function (image, index) {
      return '<img class="' + (index === 0 ? 'liu_active' : '') + '" src="' + esc(image) + '" alt="图片 ' + (index + 1) + '" data-index="' + index + '">';
    }).join('');
    document.querySelectorAll('#liu_gallery_thumbs img').forEach(function (thumb) {
      thumb.addEventListener('click', function () {
        main.src = thumb.src;
        document.querySelectorAll('#liu_gallery_thumbs img').forEach(function (image) { image.classList.remove('liu_active'); });
        thumb.classList.add('liu_active');
      });
    });

    const liked = common.isFavorite(item.id);
    const isFree = item.price === 0;
    document.getElementById('liu_book_box').innerHTML =
      '<div class="liu_text_muted">' + (isFree ? '免费阅读' : '参考价格') + '</div>' +
      '<div class="liu_book_price">' + (isFree ? '免费' : '¥ ' + item.price) + '</div>' +
      '<div class="liu_field"><label>出行日期</label><input type="date" id="liu_book_date"></div>' +
      (isFree ? '' : '<div class="liu_field"><label>人数</label><select id="liu_book_count"><option value="1">1 人</option><option value="2">2 人</option><option value="3">3 人</option><option value="4">4 人</option></select></div>') +
      '<div class="liu_row" style="margin:10px 0 14px"><span class="liu_text_muted">预计总价</span><span class="liu_price liu_grow" style="text-align:right" id="liu_book_total">' + (isFree ? '¥ 0' : '¥ ' + item.price) + '</span></div>' +
      '<button class="liu_btn liu_btn_orange liu_btn_block" id="liu_book_button">' + (isFree ? (liked ? '♥ 已收藏' : '♡ 收藏攻略') : '立即预订') + '</button>' +
      '<button class="liu_btn liu_btn_light liu_btn_block" id="liu_fav_button" style="margin-top:8px">' + (liked ? '取消收藏' : '加入收藏夹') + '</button>' +
      '<p class="liu_text_muted" style="font-size:12px;margin:12px 0 0">演示项目：预订不会产生真实交易。</p>';

    const dateInput = document.getElementById('liu_book_date');
    const today = new Date().toISOString().slice(0, 10);
    dateInput.min = today;
    dateInput.value = today;

    const countSelect = document.getElementById('liu_book_count');
    if (countSelect) {
      countSelect.addEventListener('change', function () {
        document.getElementById('liu_book_total').textContent = '¥ ' + item.price * Number(countSelect.value);
      });
    }
    document.getElementById('liu_fav_button').addEventListener('click', function () {
      const added = common.toggleFavorite(item.id);
      common.toast(added ? '已加入收藏夹' : '已取消收藏');
      renderDetail(item);
    });
    document.getElementById('liu_book_button').addEventListener('click', function () {
      if (isFree) {
        if (!common.isFavorite(item.id)) common.toggleFavorite(item.id);
        common.toast('攻略已收藏，可在个人中心查看');
        renderDetail(item);
        return;
      }
      const count = countSelect ? Number(countSelect.value) : 1;
      location.href = 'order.html?type=' + encodeURIComponent(item.type) + '&id=' + encodeURIComponent(item.id) +
        '&title=' + encodeURIComponent(item.title) + '&price=' + item.price + '&count=' + count + '&date=' + dateInput.value;
    });
  }

  function renderTab(tab) {
    const item = currentItem;
    if (!item) return;
    const box = document.getElementById('liu_detail_content');
    if (tab === 'features') {
      box.innerHTML = '<div class="liu_feature_list">' + item.features.map(function (text) {
        return '<div class="liu_feature">' + esc(text) + '</div>';
      }).join('') + '</div>';
    } else if (tab === 'reviews') {
      box.innerHTML = item.reviews.map(function (review) {
        return '<div class="liu_review"><span class="liu_review_user">' + esc(review.user) + '</span><span class="liu_review_score">' + '★'.repeat(review.score) + '</span><p class="liu_card_desc">' + esc(review.text) + '</p></div>';
      }).join('');
    } else {
      box.innerHTML = '<p>' + esc(item.intro) + '</p><div class="liu_highlights">' + item.highlights.map(function (text) {
        return '<span class="liu_tag">' + esc(text) + '</span>';
      }).join('') + '</div>';
    }
  }

  function renderRelated(hotels) {
    document.getElementById('liu_related_grid').innerHTML = (hotels || []).slice(0, 4).map(function (item) {
      return '<a class="liu_card liu_hotel_card" href="detail.html?type=hotel&id=' + esc(item.id) + '">' +
        '<img class="liu_card_image" src="' + esc(item.image) + '" alt="' + esc(item.name) + '">' +
        '<div class="liu_card_body"><h3 class="liu_card_title">' + esc(item.name) + '</h3>' +
        '<div class="liu_card_foot"><span class="liu_price">¥ ' + item.price + '<small> 起</small></span><span class="liu_score">' + item.score + ' 分</span></div></div></a>';
    }).join('');
  }

  document.addEventListener('DOMContentLoaded', function () {
    const id = common.getQuery('id') || 'd1';
    const type = common.getQuery('type') || 'destination';
    document.querySelectorAll('#liu_detail_tabs [data-tab]').forEach(function (tab) {
      tab.addEventListener('click', function () {
        document.querySelectorAll('#liu_detail_tabs [data-tab]').forEach(function (item) { item.classList.remove('liu_active'); });
        tab.classList.add('liu_active');
        renderTab(tab.dataset.tab);
      });
    });

    window.LiuAPI.getDetail(id, type).then(function (item) {
      if (!item || item.error) return window.LiuAPI.getDetail().then(function (all) {
        const first = (all && Object.values(all)[0]) || {};
        renderDetail(first);
        renderTab('intro');
      });
      renderDetail(item);
      renderTab('intro');
    });
    window.LiuAPI.getHotels().then(renderRelated);
  });
})();
