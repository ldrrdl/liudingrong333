/** 移动端外壳交互：搜索、标签、月份胶囊、客服列表与悬浮按钮
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const common = window.LiuCommon;
  const esc = common.escapeHtml;

  document.addEventListener('DOMContentLoaded', function () {
    // 首页搜索按钮
    const homeSearch = document.getElementById('liu_home_search_btn');
    if (homeSearch) {
      homeSearch.addEventListener('click', function () {
        const keyword = document.getElementById('liu_home_search').value.trim();
        if (!keyword) { common.toast('请输入想搜索的景点或城市'); return; }
        location.href = 'ticket.html?city=' + encodeURIComponent(keyword);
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
          setTimeout(function () { location.href = 'orders.html'; }, 500);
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
    const worldSearch = document.getElementById('liu_world_search_btn');
    if (worldSearch) {
      worldSearch.addEventListener('click', function () {
        const keyword = document.getElementById('liu_world_search').value.trim();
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

    // 看世界悬浮加号
    const addButton = document.getElementById('liu_world_add');
    if (addButton) {
      addButton.addEventListener('click', function () {
        common.showModal(
          '<h3>发布内容</h3><p class="liu_text_muted">分享你的旅行灵感，让更多人看到</p>' +
          '<div class="liu_row" style="margin-top:18px"><a class="liu_btn liu_btn_block" href="order.html">写游记</a>' +
          '<button class="liu_btn liu_btn_ghost liu_btn_block" id="liu_close_add">取消</button></div>'
        );
        const close = document.getElementById('liu_close_add');
        if (close) close.addEventListener('click', common.closeModal);
      });
    }
  });
})();
