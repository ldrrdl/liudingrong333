/** 个人中心：订单管理、个人资料、收藏夹与账号设置
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const common = window.LiuCommon;
  const esc = common.escapeHtml;
  const state = { user: {}, orders: [], products: {} };

  function renderProfile() {
    document.getElementById('liu_profile_name').textContent = state.user.nickname || state.user.name || '旅行者';
    document.getElementById('liu_profile_meta').textContent = '学号 ' + (state.user.id || '24002120516') + ' · ' + (state.user.level || '普通会员');
    document.getElementById('liu_profile_level').textContent = (state.user.level || '普通会员') + ' · ' + (state.user.points || 0) + ' 积分';
  }

  function renderOrders() {
    const box = document.getElementById('liu_user_content');
    if (!state.orders.length) {
      box.innerHTML = '<div class="liu_empty">还没有订单，<a class="liu_text_primary" href="index.html">去挑选心仪的产品吧 ›</a></div>';
      return;
    }
    box.innerHTML = '<h2 style="margin:0 0 14px;font-size:20px">我的订单</h2>' + state.orders.map(function (item) {
      const wait = item.status === '待出行';
      return '<div class="liu_order_row"><div><strong>' + esc(item.title) + '</strong><div class="liu_text_muted">' + esc(item.id) + ' · ' + esc(item.type) + '</div></div>' +
        '<div>' + esc(item.date) + '</div><div>' + item.count + ' 人</div>' +
        '<div class="liu_price">¥ ' + item.price + '</div>' +
        '<div><span class="liu_status ' + (wait ? 'liu_status_wait' : '') + '">' + esc(item.status) + '</span> ' +
        '<button class="liu_btn liu_btn_light liu_btn_small" data-cancel="' + esc(item.id) + '">取消</button></div></div>';
    }).join('');
    box.querySelectorAll('[data-cancel]').forEach(function (button) {
      button.addEventListener('click', function () {
        common.showModal('<h3>取消订单</h3><p>确定要取消订单 ' + esc(button.dataset.cancel) + ' 吗？</p><div class="liu_row" style="margin-top:18px"><button class="liu_btn liu_btn_orange" id="liu_confirm_cancel">确定取消</button><button class="liu_btn liu_btn_ghost" id="liu_cancel_close">暂不取消</button></div>');
        document.getElementById('liu_cancel_close').addEventListener('click', common.closeModal);
        document.getElementById('liu_confirm_cancel').addEventListener('click', function () {
          const id = button.dataset.cancel;
          window.LiuAPI.deleteOrder(id).then(function () {
            state.orders = state.orders.filter(function (order) { return order.id !== id; });
            common.closeModal();
            renderOrders();
            common.toast('订单已取消');
          });
        });
      });
    });
  }

  function renderProfileForm() {
    const user = state.user;
    document.getElementById('liu_user_content').innerHTML =
      '<h2 style="margin:0 0 18px;font-size:20px">个人资料</h2>' +
      '<div class="liu_form_grid">' +
      '<div class="liu_field"><label>姓名</label><input id="liu_edit_name" value="' + esc(user.name || '') + '"></div>' +
      '<div class="liu_field"><label>昵称</label><input id="liu_edit_nickname" value="' + esc(user.nickname || '') + '"></div>' +
      '<div class="liu_field"><label>手机号</label><input id="liu_edit_phone" value="' + esc(user.phone || '') + '"></div>' +
      '<div class="liu_field"><label>电子邮箱</label><input id="liu_edit_email" value="' + esc(user.email || '') + '"></div>' +
      '<div class="liu_field"><label>所在城市</label><input id="liu_edit_city" value="' + esc(user.city || '') + '"></div>' +
      '<div class="liu_field"><label>会员等级</label><input value="' + esc(user.level || '') + '" disabled></div>' +
      '</div><button class="liu_btn liu_btn_orange" style="margin-top:18px" id="liu_save_profile">保存资料</button>';
    document.getElementById('liu_save_profile').addEventListener('click', function () {
      const patch = {
        name: document.getElementById('liu_edit_name').value.trim(),
        nickname: document.getElementById('liu_edit_nickname').value.trim(),
        phone: document.getElementById('liu_edit_phone').value.trim(),
        email: document.getElementById('liu_edit_email').value.trim(),
        city: document.getElementById('liu_edit_city').value.trim()
      };
      if (patch.name.length < 2) { common.toast('姓名至少需要 2 个字'); return; }
      if (!/^1[3-9]\d{9}$/.test(patch.phone)) { common.toast('请输入正确的手机号'); return; }
      state.user = Object.assign({}, state.user, patch);
      window.LiuAPI.updateUser(patch).then(function (updated) {
        state.user = updated;
        renderProfile();
        common.toast('个人资料已保存');
      });
    });
  }

  function renderFavorites() {
    const favorites = common.getFavorites();
    const box = document.getElementById('liu_user_content');
    if (!favorites.length) {
      box.innerHTML = '<div class="liu_empty">收藏夹还是空的，看到喜欢的产品点一下 ♡ 就能收藏</div>';
      return;
    }
    box.innerHTML = '<h2 style="margin:0 0 14px;font-size:20px">我的收藏（' + favorites.length + '）</h2><div class="liu_grid liu_grid_hotel">' +
      favorites.map(function (id) {
        const item = state.products[id] || { id: id, name: '收藏项目', image: 'images/banner-beach.svg', price: 0 };
        const link = item.type === 'flight' ? 'flight.html' : 'detail.html?type=' + (item.type || 'hotel') + '&id=' + encodeURIComponent(id);
        return '<a class="liu_card liu_hotel_card" href="' + link + '"><img class="liu_card_image" src="' + esc(item.image || 'images/banner-beach.svg') + '" alt="收藏项目">' +
          '<div class="liu_card_body"><h3 class="liu_card_title">' + esc(item.name || item.title || item.city || '收藏项目') + '</h3>' +
          '<div class="liu_card_foot"><span class="liu_price">¥ ' + (item.price || 0) + '</span><span class="liu_text_primary">查看详情 ›</span></div></div></a>';
      }).join('') + '</div>';
  }

  function renderSettings() {
    const enabled = state.user.notifications !== false;
    document.getElementById('liu_user_content').innerHTML =
      '<h2 style="margin:0 0 18px;font-size:20px">账号设置</h2>' +
      '<div class="liu_order_row"><div><strong>出行提醒</strong><div class="liu_text_muted">订单出发前发送提醒消息</div></div><div class="liu_grow"></div><span class="liu_switch ' + (enabled ? 'liu_on' : '') + '" id="liu_notify_switch"></span></div>' +
      '<div class="liu_order_row"><div><strong>邮件订阅</strong><div class="liu_text_muted">每周接收特惠目的地推荐</div></div><div class="liu_grow"></div><span class="liu_switch liu_on"></span></div>' +
      '<div class="liu_order_row"><div><strong>账号安全</strong><div class="liu_text_muted">登录密码已加密保存在浏览器本地</div></div><div class="liu_grow"></div><button class="liu_btn liu_btn_light liu_btn_small" id="liu_change_password">修改密码</button></div>' +
      '<p class="liu_text_muted" style="font-size:12px;margin-top:18px">本项目为课程演示作品，设置仅保存在本地，不涉及真实账号数据。</p>';
    document.getElementById('liu_notify_switch').addEventListener('click', function () {
      const next = !this.classList.contains('liu_on');
      this.classList.toggle('liu_on', next);
      state.user.notifications = next;
      window.LiuAPI.updateUser({ notifications: next });
      common.toast(next ? '已开启出行提醒' : '已关闭出行提醒');
    });
    document.getElementById('liu_change_password').addEventListener('click', function () {
      common.showModal('<h3>修改密码</h3><div class="liu_field" style="margin-bottom:12px"><label>新密码</label><input type="password" id="liu_new_password" placeholder="至少 6 位"></div><button class="liu_btn liu_btn_orange liu_btn_block" id="liu_save_password">保存</button>');
      document.getElementById('liu_save_password').addEventListener('click', function () {
        const value = document.getElementById('liu_new_password').value;
        if (value.length < 6) { common.toast('密码至少需要 6 位'); return; }
        common.closeModal();
        common.toast('密码修改成功');
      });
    });
  }

  function loadProducts() {
    return Promise.all([window.LiuAPI.getFlights(), window.LiuAPI.getHotels(), window.LiuAPI.getTickets()])
      .then(function (results) {
        const map = {};
        results.forEach(function (list) {
          (list || []).forEach(function (item) {
            map[item.id] = {
              id: item.id, type: item.id.charAt(0), name: item.name || item.title || (item.from + ' - ' + item.to),
              image: item.image || 'images/banner-beach.svg', price: item.price
            };
          });
        });
        return window.LiuAPI.getHome().then(function (home) {
          (home.destinations || []).forEach(function (item) { map[item.id] = { id: item.id, name: item.city, image: item.image, price: item.price, type: 'destination' }; });
          (home.guides || []).forEach(function (item) { map[item.id] = { id: item.id, name: item.title, image: item.image, price: 0, type: 'guide' }; });
          return map;
        });
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    const flash = sessionStorage.getItem('liu_flash');
    if (flash) { common.toast(flash); sessionStorage.removeItem('liu_flash'); }

    document.querySelectorAll('.liu_user_menu [data-view]').forEach(function (button) {
      button.addEventListener('click', function () {
        document.querySelectorAll('.liu_user_menu [data-view]').forEach(function (item) { item.classList.remove('liu_active'); });
        button.classList.add('liu_active');
        const view = button.dataset.view;
        if (view === 'orders') renderOrders();
        else if (view === 'profile') renderProfileForm();
        else if (view === 'favorites') renderFavorites();
        else renderSettings();
      });
    });
    document.getElementById('liu_logout').addEventListener('click', function () {
      localStorage.removeItem('liu_current_user');
      sessionStorage.setItem('liu_flash', '已退出登录');
      location.href = 'index.html';
    });

    Promise.all([window.LiuAPI.getUser(), window.LiuAPI.getOrders(), loadProducts()]).then(function (results) {
      state.user = results[0] || {};
      state.orders = results[1] || [];
      state.products = results[2] || {};
      renderProfile();
      renderOrders();
    });
  });
})();
