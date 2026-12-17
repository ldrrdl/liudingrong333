/**
 * 列表页逻辑（list.html）
 * 作者：刘丁荣 24002120516　时间：2026-12-09
 * 功能：页签状态通过 URL 传参（?tab=hotel|flight|ticket|train）保持；
 *       按页签调用 /api/hotels、/api/flights、/api/tickets、/api/trains 列表接口渲染卡片；
 *       点击卡片跳转详情页 detail.html?id=xx&type=xx（URL 传参，评分项：列表与详情）。
 * 命名规范：函数与变量以姓名拼音 liu 开头。
 */
(function () {
  'use strict';
  var common = window.LiuCommon;
  var esc = common.escapeHtml;
  var liuTabs = document.getElementById('liu_list_tabs');
  var liuBody = document.getElementById('liu_list_body');

  /* 页签配置：接口地址 / 类型名 / 卡片副标题与附加信息的生成方式 */
  var LIU_TABS = {
    hotel: { api: '/api/hotels', type: '酒店', title: 'name', price: 'price', unit: '起/晚',
      sub: function (item) { return item.city + ' · ' + (item.address || ''); },
      extra: function (item) { return item.score + ' 分 · ' + (item.comments || 0) + ' 条评论'; } },
    flight: { api: '/api/flights', type: '机票', title: 'airline', price: 'price', unit: '元起',
      sub: function (item) { return item.code + '　' + item.from + ' → ' + item.to + '　' + item.depart + ' 起飞'; },
      extra: function (item) { return item.plane + ' · ' + item.tag; } },
    ticket: { api: '/api/tickets', type: '门票', title: 'name', price: 'price', unit: '元起',
      sub: function (item) { return item.city + ' · ' + (item.category || ''); },
      extra: function (item) { return item.score + ' 分 · 已售 ' + (item.sales || 0); } },
    train: { api: '/api/trains', type: '火车票', title: 'code', price: 'price', unit: '元起',
      sub: function (item) { return item.from + ' → ' + item.to + '　' + item.depart + ' 发车'; },
      extra: function (item) { return item.type + ' · 余 ' + (item.seats || 0) + ' 张'; } }
  };

  /* 读取 URL 上的页签参数，默认酒店 */
  var liuTab = liuTabs ? (new URLSearchParams(location.search).get('tab') || 'hotel') : 'hotel';
  if (!LIU_TABS[liuTab]) liuTab = 'hotel';

  /* 渲染卡片列表 */
  function liuRender(list, conf) {
    if (!list.length) {
      liuBody.innerHTML = '<div class="liu_detail_loading">暂无相关商品</div>';
      return;
    }
    liuBody.innerHTML = list.map(function (item) {
      return '<button type="button" class="liu_search_item" data-id="' + esc(item.id) + '" data-type="' + conf.type + '">' +
        '<span class="liu_item_main"><b>' + esc(item[conf.title] || '') + '</b>' +
        '<small>' + esc(conf.sub(item)) + '　' + esc(conf.extra(item)) + '</small></span>' +
        '<span class="liu_item_price">¥' + item[conf.price] + '<i>' + conf.unit + '</i></span></button>';
    }).join('');
    /* 点击卡片 → 详情页（URL 传参 id 与 type） */
    Array.prototype.forEach.call(liuBody.querySelectorAll('.liu_search_item'), function (card) {
      card.addEventListener('click', function () {
        window.location.href = 'detail.html?id=' + encodeURIComponent(card.dataset.id) +
          '&type=' + encodeURIComponent(card.dataset.type);
      });
    });
  }

  /* 按页签加载列表数据 */
  function liuLoad() {
    var conf = LIU_TABS[liuTab];
    liuBody.innerHTML = '<div class="liu_detail_loading">加载中…</div>';
    fetch(conf.api).then(function (response) { return response.json(); }).then(function (result) {
      /* 统一响应格式：{code, msg, data}，取 data 渲染 */
      var list = (result && result.code === 0 && result.data) ? result.data : [];
      liuRender(Array.isArray(list) ? list : [], conf);
    }).catch(function () {
      liuBody.innerHTML = '<div class="liu_detail_loading">加载失败，请先启动 node backend/server.js</div>';
      common.toast('连接不上服务，请先启动 node backend/server.js');
    });
  }

  /* 页签点击：更新 URL 参数并重新加载 */
  if (liuTabs) {
    Array.prototype.forEach.call(liuTabs.querySelectorAll('.liu_list_tab'), function (tab) {
      tab.addEventListener('click', function () {
        if (tab.dataset.tab === liuTab) return;
        liuTab = tab.dataset.tab;
        Array.prototype.forEach.call(liuTabs.querySelectorAll('.liu_list_tab'), function (item) {
          item.classList.toggle('liu_active', item === tab);
        });
        history.replaceState(null, '', 'list.html?tab=' + liuTab);
        liuLoad();
      });
    });
    /* 初始高亮 URL 传入的页签 */
    Array.prototype.forEach.call(liuTabs.querySelectorAll('.liu_list_tab'), function (item) {
      item.classList.toggle('liu_active', item.dataset.tab === liuTab);
    });
    liuLoad();
  }
})();
