/**
 * 详情页逻辑（detail.html）
 * 作者：刘丁荣 24002120516　时间：2026-12-09（2026-12-17 增强：类型化详情模板）
 * 功能：通过 URL 传参（?id=xx&type=xx）加载详情 —— 评分项"列表与详情通过 URL 传参"。
 * 数据源：酒店/目的地优先 /api/detail?id=；机票、火车票、门票回退到列表接口按 id 查找。
 * 渲染：酒店/门票显示图片区（无图时用虚拟占位区）与图文详情；机票/火车票渲染航班时间线、
 *       席别票价、服务保障等丰富信息卡。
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

  /* 门票/机票/火车票在 detail.json 中无指南条目，回退到列表接口按 id 查找 */
  var liuFallbackApi = { '机票': '/api/flights', '火车票': '/api/trains', '门票': '/api/tickets' };
  function liuLoadFallback() {
    var listFile = liuFallbackApi[liuType];
    if (!listFile) return Promise.reject(new Error('未找到详情'));
    return fetch(listFile).then(function (r) { return r.json(); }).then(function (result) {
      /* 统一响应格式：{code, msg, data}，取 data 数组按 id 查找 */
      var list = (result && result.code === 0 && Array.isArray(result.data)) ? result.data : [];
      var item = list.filter(function (i) { return String(i.id) === String(liuId); })[0];
      if (!item) throw new Error('未找到详情');
      var d = { id: item.id, type: liuType, price: item.price, raw: item };
      if (liuType === '机票') {
        d.title = item.airline + ' ' + item.code;
        d.desc = item.from + ' → ' + item.to + '，' + item.depart + ' 起飞，飞行时长约 ' + item.duration;
        d.tags = ['机票', item.plane || ''];
      } else if (liuType === '火车票') {
        d.title = '车次 ' + item.code;
        d.desc = item.from + ' → ' + item.to + '，' + item.depart + ' 开行，历时约 ' + item.duration;
        d.tags = ['火车票', item.type || ''];
      } else {
        d.title = item.title;
        d.desc = item.subtitle || (item.city ? item.city + ' · 人气景点门票，即买即用，快速出票' : '热门景点门票，即买即用');
        d.tags = ['门票'].concat(item.tags || []);
        if (item.city) d.address = item.city;
      }
      return d;
    });
  }

  /* 图片区：有 image 用真实图（gallery 提供缩略行），无图渲染类型化虚拟示意图占位区 */
  function liuGalleryHtml(d) {
    var emoji = { '酒店': '🏨', '门票': '🎫', '机票': '✈️', '火车票': '🚆' }[d.type] || '🧳';
    var label = { '酒店': '酒店示意图', '门票': '景点示意图', '机票': '航班示意图', '火车票': '列车示意图' }[d.type] || '商品示意图';
    var tone = (d.type === '机票' || d.type === '火车票') ? ' liu_gallery_sky' : ' liu_gallery_warm';
    if (d.image) {
      var thumbs = Array.isArray(d.gallery) && d.gallery.length
        ? '<div class="liu_gallery_thumbs">' + d.gallery.slice(0, 4).map(function (src, i) {
            return '<img src="' + esc(src) + '" alt="缩略图' + (i + 1) + '" loading="lazy">';
          }).join('') + '</div>' : '';
      return '<div class="liu_detail_gallery"><img class="liu_gallery_main" src="' + esc(d.image) + '" alt="' + esc(d.title || '') + '" loading="lazy">' + thumbs + '</div>';
    }
    return '<div class="liu_detail_gallery liu_gallery_placeholder' + tone + '"><span class="liu_gallery_emoji">' + emoji + '</span><span class="liu_gallery_label">' + label + '</span></div>';
  }

  /* 机票丰富信息：航班时间线 + 舱位服务 + 退改规则 */
  function liuFlightHtml(item) {
    var service = [
      ['🧳', '免费行李额', '托运 20kg + 随身 7kg'],
      ['🍱', '机上餐食', '正餐 + 饮品免费供应'],
      ['📈', '历史准点率', '92%（近 30 天）'],
      ['💺', '选座值机', '起飞前 24 小时开放线上选座']
    ];
    return '<div class="liu_info_card"><b class="liu_info_title">航班信息</b>' +
      '<div class="liu_route_line">' +
      '<div class="liu_route_node"><b>' + esc(item.depart || '') + '</b><span>' + esc(item.from || '') + '</span></div>' +
      '<div class="liu_route_arrow"><i>' + esc(item.duration || '') + '</i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></div>' +
      '<div class="liu_route_node liu_route_end"><b>' + esc(item.arrive || '当天到达') + '</b><span>' + esc(item.to || '') + '</span></div>' +
      '</div>' +
      '<p class="liu_info_row">机型 ' + esc(item.plane || '空客A320') + '　·　' + esc(item.airline || '') + '　·　准点保障</p></div>' +
      '<div class="liu_info_card"><b class="liu_info_title">舱位与服务</b><div class="liu_service_grid">' +
      service.map(function (s) { return '<div class="liu_service_item"><b>' + s[0] + ' ' + esc(s[1]) + '</b><span>' + esc(s[2]) + '</span></div>'; }).join('') +
      '</div></div>' +
      '<div class="liu_info_card"><b class="liu_info_title">退改规则</b><p class="liu_info_text">起飞前 2 小时以上免费改签一次；起飞前退票收取 20% 手续费；因航司原因延误 4 小时以上可全额退款。</p></div>';
  }

  /* 火车票丰富信息：车次时间线 + 席别票价 + 车上服务 */
  function liuTrainHtml(item) {
    var price = Number(item.price) || 0;
    var seats = [
      ['二等座', price, '有票'],
      ['一等座', Math.round(price * 1.6), '有票'],
      ['商务座', Math.round(price * 3), '余票紧张']
    ];
    return '<div class="liu_info_card"><b class="liu_info_title">车次信息（' + esc(item.type || '高铁') + '）</b>' +
      '<div class="liu_route_line">' +
      '<div class="liu_route_node"><b>' + esc(item.depart || '') + '</b><span>' + esc(item.from || '') + '</span></div>' +
      '<div class="liu_route_arrow"><i>历时 ' + esc(item.duration || '') + '</i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></div>' +
      '<div class="liu_route_node liu_route_end"><b>当天到达</b><span>' + esc(item.to || '') + '</span></div>' +
      '</div></div>' +
      '<div class="liu_info_card"><b class="liu_info_title">席别与票价</b><table class="liu_seat_table"><tr><th>席别</th><th>票价</th><th>余票</th></tr>' +
      seats.map(function (s) { return '<tr><td>' + s[0] + '</td><td>¥ ' + s[1] + '</td><td>' + s[2] + '</td></tr>'; }).join('') +
      '</table></div>' +
      '<div class="liu_info_card"><b class="liu_info_title">车上服务</b><p class="liu_info_text">全车无线 WiFi · 每座电源插座 · 餐车供餐 · 大件行李托运（首件免费）。</p></div>';
  }

  /* 酒店/门票图文详情：亮点/特色/评价 */
  function liuGuideHtml(d) {
    var html = '';
    if (d.intro) html += '<div class="liu_info_card"><b class="liu_info_title">简介</b><p class="liu_info_text">' + esc(d.intro) + '</p></div>';
    if (Array.isArray(d.highlights) && d.highlights.length) {
      html += '<div class="liu_info_card"><b class="liu_info_title">亮点推荐</b>' + d.highlights.map(function (h) { return '<p class="liu_info_dot">✨ ' + esc(typeof h === 'string' ? h : (h.text || h.title || '')) + '</p>'; }).join('') + '</div>';
    }
    if (Array.isArray(d.features) && d.features.length) {
      html += '<div class="liu_info_card"><b class="liu_info_title">设施与服务</b>' + d.features.map(function (f) { return '<p class="liu_info_dot">✅ ' + esc(typeof f === 'string' ? f : (f.text || f.name || '')) + '</p>'; }).join('') + '</div>';
    }
    if (Array.isArray(d.reviews) && d.reviews.length) {
      html += '<div class="liu_info_card"><b class="liu_info_title">用户评价（' + d.reviews.length + '）</b>' + d.reviews.slice(0, 3).map(function (r) {
        var text = typeof r === 'string' ? r : (r.text || r.content || '');
        var user = typeof r === 'object' && (r.user || r.name) ? (r.user || r.name) + '：' : '';
        return '<p class="liu_info_dot">💬 ' + esc(user + text) + '</p>';
      }).join('') + '</div>';
    }
    return html;
  }

  function liuRender(d) {
    liuType = d.type || liuType;
    var tags = (d.tags || []).filter(function (t) { return t; });
    var body = liuGalleryHtml(d) +
      '<div class="liu_detail_head"><b>' + esc(d.title || '') + '</b>' +
      '<span class="liu_detail_tags">' + tags.map(function (t) { return '<i>' + esc(t) + '</i>'; }).join('') + '</span></div>' +
      (d.score ? '<p class="liu_detail_score">评分 ' + esc(String(d.score)) + (d.comments ? ' · ' + esc(String(d.comments)) + ' 条评论' : '') + '</p>' : '') +
      '<p class="liu_detail_desc">' + esc(d.desc || '') + '</p>' +
      (d.address ? '<p class="liu_detail_row">📍 ' + esc(d.address) + '</p>' : '');
    if (liuType === '机票') body += liuFlightHtml(d.raw || {});
    else if (liuType === '火车票') body += liuTrainHtml(d.raw || {});
    else body += liuGuideHtml(d);
    body += '<div class="liu_detail_notice"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M12 11v5"/></svg>' +
      '<span>预订后可在"我的行程"中查看订单；未入住/退改规则可询问右下角 AI 客服 kk。</span></div>';
    liuBox.innerHTML = body;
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
      .then(function (r) {
        /* 始终读取响应体（404/200 统一处理），避免浏览器控制台出现 ERR_ABORTED 网络错误 */
        return r.json().catch(function () { return null; }).then(function (result) {
          /* 统一响应格式：{code, msg, data}；code!==0（未找到）走列表回退 */
          var d = (result && result.code === 0 && result.data && result.data.id) ? result.data : null;
          if (d) return d;
          throw new Error('fallback');
        });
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
      var title = liuBox.querySelector('.liu_detail_head b');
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
