/** 移动端外壳交互：首页内联全站搜索、月份胶囊、客服列表与悬浮按钮
 *  作者：刘丁荣 24002120516　时间：2026-12-18 */
(function () {
  'use strict';
  const common = window.LiuCommon;
  const esc = common.escapeHtml;

  document.addEventListener('DOMContentLoaded', function () {
    // 首页搜索框：placeholder 固定提示词「看世界」（已关闭浏览器自动填充避免出现历史词下拉）
    const homeInput = document.getElementById('liu_home_search');
    if (homeInput) {
      homeInput.setAttribute('placeholder', '看世界');
    }
    // 首页全站搜索（原独立 search.html 已并入首页）：输入/提交后调用统一搜索接口 GET /api/search，
    // 结果在搜索框下方的内联面板按酒店/机票/门票/火车票分组展示，点击结果卡片跳详情页（URL 传参）
    const homeSearch = document.getElementById('liu_home_search_btn');
    const homePanel = document.getElementById('liu_search_panel');
    const homeSummary = document.getElementById('liu_search_summary');
    const homeGroups = document.getElementById('liu_search_groups');
    const homeEmpty = document.getElementById('liu_search_empty');
    // 分组配置：接口字段名 / 展示标题 / 副标题 / 价格字段与单位 / 结果跳转类型
    const LIU_SEARCH_GROUPS = [
      { key: 'hotels', label: '酒店住宿', title: 'name', sub: 'city', price: 'price', unit: '起/晚', type: '酒店', extra: function (item) { return item.score + ' 分 · ' + (item.comments || 0) + ' 条评论'; } },
      { key: 'flights', label: '机票航班', title: 'airline', price: 'price', unit: '元起', type: '机票', sub: function (item) { return item.from + ' → ' + item.to + '　' + item.depart + ' 起飞'; } },
      { key: 'tickets', label: '门票玩乐', title: 'name', sub: 'city', price: 'price', unit: '元起', type: '门票', extra: function (item) { return item.tag || ''; } },
      { key: 'trains', label: '火车票', title: 'code', price: 'price', unit: '元起', type: '火车票', sub: function (item) { return item.from + ' → ' + item.to + '　' + item.depart + ' 发车'; } }
    ];
    // 结果副标题：字段名或取值函数二选一
    function liuSubText(item, group) {
      const sub = group.sub;
      return typeof sub === 'function' ? sub(item) : (item[sub] || '');
    }
    // 渲染分组结果；每张卡片点击跳 detail.html?id=xx&type=xx（详情页按类型渲染）
    function liuRenderSearchPanel(data) {
      let html = '';
      LIU_SEARCH_GROUPS.forEach(function (group) {
        const list = data[group.key] || [];
        if (!list.length) return;
        html += '<div class="liu_search_group"><h3>' + group.label + '（' + list.length + '）</h3>';
        list.forEach(function (item) {
          const extra = group.extra ? group.extra(item) : '';
          html += '<button type="button" class="liu_search_item" data-id="' + esc(item.id) + '" data-type="' + group.type + '">' +
            '<span class="liu_item_main"><b>' + esc(item[group.title] || '') + '</b>' +
            '<small>' + esc(liuSubText(item, group)) + (extra ? '　' + esc(extra) : '') + '</small></span>' +
            '<span class="liu_item_price">¥' + item[group.price] + '<i>' + group.unit + '</i></span></button>';
        });
        html += '</div>';
      });
      homeGroups.innerHTML = html;
      // 卡片点击 → 详情页
      Array.prototype.forEach.call(homeGroups.querySelectorAll('.liu_search_item'), function (card) {
        card.addEventListener('click', function () {
          window.location.href = 'detail.html?id=' + encodeURIComponent(card.dataset.id) + '&type=' + encodeURIComponent(card.dataset.type);
        });
      });
    }
    // 执行搜索：空关键词仅提示；结果面板展示在搜索框正下方，点击页面其他区域收起
    function liuDoHomeSearch(keyword) {
      keyword = (keyword || '').trim();
      if (!keyword) { common.toast('请输入想搜索的景点或城市'); return; }
      fetch('/api/search?kw=' + encodeURIComponent(keyword))
        .then(function (response) { return response.json(); })
        .then(function (result) {
          if (result.code !== 0 || !result.data) { common.toast(result.msg || '搜索失败'); return; }
          const data = result.data;
          homePanel.hidden = false;
          homeEmpty.hidden = data.total > 0;
          homeSummary.textContent = '找到 ' + data.total + ' 条与「' + data.kw + '」相关的内容';
          homeSummary.hidden = false;
          liuRenderSearchPanel(data);
        })
        .catch(function () {
          common.toast('连接不上搜索服务，请先启动 node backend/server.js');
        });
    }
    if (homeSearch) {
      homeSearch.addEventListener('click', function () { liuDoHomeSearch(homeInput ? homeInput.value : ''); });
      homeInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') liuDoHomeSearch(homeInput.value);
      });
      // 输入防抖 300ms 实时搜索（与看世界页顶部搜索框交互一致）
      let homeSearchTimer = null;
      homeInput.addEventListener('input', function () {
        clearTimeout(homeSearchTimer);
        homeSearchTimer = setTimeout(function () { liuDoHomeSearch(homeInput.value); }, 300);
      });
      // 点击页面其他区域收起结果面板
      document.addEventListener('click', function (event) {
        if (!homePanel.hidden && !homePanel.contains(event.target) && event.target !== homeInput) homePanel.hidden = true;
      });
    }

    // 行程页页签（我的行程 / 全部订单）由 trip.html 内联脚本接管：渲染真实订单并按状态过滤

    // 看世界月份胶囊
    const chips = document.querySelectorAll('.liu_chip');
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        chips.forEach(function (item) { item.classList.remove('liu_active'); });
        chip.classList.add('liu_active');
        common.toast('已切换到：' + chip.textContent.trim().replace(/\s+/g, ' '));
      });
    });

    // 看世界搜索：优先调用全站搜索接口 GET /api/search（搜索机票/酒店/门票/火车票等全站数据），
    // 用接口命中的关键词集合过滤当前灵感卡片；后端不可用时回退本地标题过滤
    const worldSearch = document.getElementById('liu_world_search');
    if (worldSearch) {
      let searchTimer = null;
      const applyWorldFilter = function (keyword, hitWords, hitTotal) {
        const cards = document.querySelectorAll('.liu_world_card');
        let count = 0;
        cards.forEach(function (card) {
          const visible = !keyword || card.textContent.indexOf(keyword) >= 0 ||
            (hitWords || []).some(function (word) { return word && card.textContent.indexOf(word) >= 0; });
          card.style.display = visible ? '' : 'none';
          if (visible) count++;
        });
        common.toast(keyword
          ? '全站命中 ' + (hitTotal || 0) + ' 条 · 本页匹配 ' + count + ' 个灵感'
          : '显示全部灵感');
      };
      worldSearch.addEventListener('input', function () {
        const keyword = worldSearch.value.trim();
        clearTimeout(searchTimer);
        if (!keyword) { applyWorldFilter('', null); return; }
        searchTimer = setTimeout(function () {
          fetch('/api/search?kw=' + encodeURIComponent(keyword))
            .then(function (response) { return response.json(); })
            .then(function (result) {
              const hitWords = [];
              if (result && result.code === 0) {
                let total = 0;
                ['flights', 'hotels', 'tickets', 'trains'].forEach(function (key) {
                  (result.data[key] || []).forEach(function (item) {
                    total++;
                    ['name', 'code', 'airline', 'from', 'to', 'city', 'type'].forEach(function (field) {
                      if (item[field] && hitWords.indexOf(String(item[field])) < 0) hitWords.push(String(item[field]));
                    });
                  });
                });
                /* 看世界灵感卡命中：直接作为过滤依据 */
                (result.data.world || []).forEach(function (item) {
                  total++;
                  ['title', 'desc'].forEach(function (field) {
                    if (item[field] && hitWords.indexOf(String(item[field])) < 0) hitWords.push(String(item[field]));
                  });
                });
                console.log('[Search] 全站搜索接口命中 ' + total + ' 条（机票/酒店/门票/火车票/看世界灵感），关键词集合 ' + hitWords.length + ' 个');
              }
              applyWorldFilter(keyword, hitWords, result && result.data ? result.data.total : 0);
            })
            .catch(function () { applyWorldFilter(keyword, null, 0); });   // 接口失败：本地过滤兜底
        }, 300);
      });
    }

    // 客服列表点击反馈
    document.querySelectorAll('.liu_service_item').forEach(function (item) {
      item.style.cursor = 'pointer';
      item.addEventListener('click', function () {
        const title = item.querySelector('b').textContent;
        common.toast('正在为你接入' + title + '（演示）');
      });
    });

    // 看世界：点击绿色加号悬浮球展开橙色写笔记球，再点橙色球进入发笔记页
    const addButton = document.getElementById('liu_world_add');
    const noteButton = document.getElementById('liu_world_note');
    const guide = document.getElementById('liu_world_guide');
    const guideClose = document.getElementById('liu_world_guide_close');
    if (addButton) {
      addButton.addEventListener('click', function () {
        document.body.classList.add('liu_guide_open');
      });
    }
    if (noteButton) {
      noteButton.addEventListener('click', function () {
        window.location.href = 'note.html';
      });
    }
    if (guideClose) {
      guideClose.addEventListener('click', function () {
        document.body.classList.remove('liu_guide_open');
      });
    }
    if (guide) {
      guide.addEventListener('click', function () {
        document.body.classList.remove('liu_guide_open');
      });
    }
  });
})();
