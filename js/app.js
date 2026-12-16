/** 移动端外壳交互：搜索、标签、月份胶囊、客服列表与悬浮按钮
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const common = window.LiuCommon;
  const esc = common.escapeHtml;

  document.addEventListener('DOMContentLoaded', function () {
    // 首页搜索框：悬浮打字动画轮播搜索词（看世界 → 张家界 → 黄山 → 长春），
    // 词以 placeholder 呈现（不占用输入值），并已关闭浏览器自动填充避免出现历史词下拉
    const homeInput = document.getElementById('liu_home_search');
    if (homeInput) {
      const searchWords = ['看世界', '张家界', '黄山', '长春'];
      let wordIndex = 0;
      let charIndex = 0;
      let deleting = false;
      (function typeLoop() {
        const word = searchWords[wordIndex];
        charIndex += deleting ? -1 : 1;
        homeInput.placeholder = word.slice(0, charIndex) + (deleting || charIndex === word.length ? '' : '_');
        let delay = deleting ? 90 : 200;
        if (!deleting && charIndex >= word.length) { delay = 1400; deleting = true; }        // 打完整词后停留
        else if (deleting && charIndex <= 0) { deleting = false; wordIndex = (wordIndex + 1) % searchWords.length; delay = 400; }
        setTimeout(typeLoop, delay);
      })();
    }
    // 首页搜索按钮：按关键词跳转到看世界页（搜索结果页已移除，商品数据在后台管理维护）
    const homeSearch = document.getElementById('liu_home_search_btn');
    if (homeSearch) {
      homeSearch.addEventListener('click', function () {
        const keyword = homeInput ? homeInput.value.trim() : '';
        if (!keyword) { common.toast('请输入想搜索的景点或城市'); return; }
        window.location.href = 'world.html';
      });
      // 输入框回车同样触发跳转
      homeInput.addEventListener('keydown', function (event) {
        if (event.key === 'Enter') homeSearch.click();
      });
    }

    // 行程页顶部两个标签
    const tripTabs = document.querySelectorAll('.liu_trip_tabs button');
    tripTabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tripTabs.forEach(function (item) { item.classList.remove('liu_active'); });
        tab.classList.add('liu_active');
        if (tab.textContent === '全部订单') {
          common.toast('已切换到全部订单');
          setTimeout(function () { location.href = 'user.html'; }, 500);
        } else {
          common.toast('当前显示我的行程');
        }
      });
    });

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
