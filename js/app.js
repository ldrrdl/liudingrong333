/** 移动端外壳交互：搜索、标签、月份胶囊、客服列表与悬浮按钮
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const common = window.LiuCommon;
  const esc = common.escapeHtml;

  document.addEventListener('DOMContentLoaded', function () {
    // 首页搜索框：点击后清除默认提示文字
    const homeInput = document.getElementById('liu_home_search');
    if (homeInput) {
      homeInput.addEventListener('focus', function () {
        if (homeInput.value === '附近的景点') homeInput.value = '';
      });
    }
    // 首页搜索按钮：跳转到搜索结果页（通过 URL 传参 kw）
    const homeSearch = document.getElementById('liu_home_search_btn');
    if (homeSearch) {
      homeSearch.addEventListener('click', function () {
        const keyword = homeInput ? homeInput.value.trim() : '';
        if (!keyword) { common.toast('请输入想搜索的景点或城市'); return; }
        window.location.href = 'search.html?kw=' + encodeURIComponent(keyword);
      });
      // 输入框回车同样触发搜索跳转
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

    // 看世界搜索：按卡片标题本地过滤
    const worldSearch = document.getElementById('liu_world_search');
    if (worldSearch) {
      worldSearch.addEventListener('input', function () {
        const keyword = worldSearch.value.trim();
        const cards = document.querySelectorAll('.liu_world_card');
        let count = 0;
        cards.forEach(function (card) {
          const visible = !keyword || card.textContent.indexOf(keyword) >= 0;
          card.style.display = visible ? '' : 'none';
          if (visible) count++;
        });
        common.toast(keyword ? '找到 ' + count + ' 个相关灵感' : '显示全部灵感');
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
