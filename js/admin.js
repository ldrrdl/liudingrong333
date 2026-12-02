/** 后台管理：登录校验、数据概览、动态柱状图、订单状态维护与删除
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const common = window.LiuCommon;
  const esc = common.escapeHtml;
  const state = { orders: [], flights: [], hotels: [], tickets: [], keyword: '' };

  function checkLogin() {
    if (sessionStorage.getItem('liu_admin_logged') === '1') {
      document.getElementById('liu_admin_account').textContent = '当前账号：admin（演示管理员）';
      return true;
    }
    common.showModal(
      '<h3>管理员登录</h3><p class="liu_text_muted">演示账号：admin　演示密码：123456</p>' +
      '<div class="liu_field" style="margin:14px 0"><label>账号</label><input id="liu_admin_name" value="admin"></div>' +
      '<div class="liu_field" style="margin-bottom:14px"><label>密码</label><input type="password" id="liu_admin_password" value="123456"></div>' +
      '<div class="liu_form_error" id="liu_admin_error"></div>' +
      '<button class="liu_btn liu_btn_orange liu_btn_block" id="liu_admin_login">登录后台</button>'
    );
    document.getElementById('liu_admin_login').addEventListener('click', function () {
      const name = document.getElementById('liu_admin_name').value.trim();
      const password = document.getElementById('liu_admin_password').value.trim();
      if (name === 'admin' && password === '123456') {
        sessionStorage.setItem('liu_admin_logged', '1');
        document.getElementById('liu_admin_account').textContent = '当前账号：' + esc(name) + '（演示管理员）';
        common.closeModal();
        common.toast('登录成功，欢迎回来');
      } else {
        document.getElementById('liu_admin_error').textContent = '账号或密码不正确';
      }
    });
    return false;
  }

  function renderStats() {
    const revenue = state.orders.reduce(function (sum, item) { return sum + Number(item.price || 0); }, 0);
    const waiting = state.orders.filter(function (item) { return item.status === '待出行'; }).length;
    const products = state.flights.length + state.hotels.length + state.tickets.length;
    const data = [
      { label: '订单总数', value: state.orders.length, cls: '' },
      { label: '订单总额', value: '¥ ' + revenue.toLocaleString(), cls: 'liu_orange' },
      { label: '待出行订单', value: waiting, cls: 'liu_green' },
      { label: '在售商品', value: products, cls: '' }
    ];
    document.getElementById('liu_stats').innerHTML = data.map(function (item) {
      return '<div class="liu_card liu_stat ' + item.cls + '"><div class="liu_stat_label">' + item.label + '</div><div class="liu_stat_value">' + item.value + '</div></div>';
    }).join('');
  }

  function renderChart() {
    const values = [3, 5, 2, 7, 4, 6, 8];
    const labels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    document.getElementById('liu_chart').innerHTML = values.map(function (value, index) {
      return '<div class="liu_chart_col"><div class="liu_chart_bar" data-height="' + (value * 18) + '" style="height:0"></div><span>' + labels[index] + ' · ' + value + ' 单</span></div>';
    }).join('');
    setTimeout(function () {
      document.querySelectorAll('#liu_chart .liu_chart_bar').forEach(function (bar) { bar.style.height = bar.dataset.height + 'px'; });
    }, 120);
  }

  function renderOrders() {
    const keyword = state.keyword.trim();
    const list = state.orders.filter(function (item) {
      return !keyword || item.id.toLowerCase().indexOf(keyword.toLowerCase()) >= 0 || item.title.indexOf(keyword) >= 0;
    });
    document.getElementById('liu_order_table').innerHTML = list.length ? list.map(function (item) {
      return '<div class="liu_table_row"><span>' + esc(item.id) + '</span><span>' + esc(item.type) + '</span><span>' + esc(item.title) + '</span>' +
        '<span class="liu_price" style="font-size:15px">¥ ' + item.price + '</span>' +
        '<span><select class="liu_status_select" data-id="' + esc(item.id) + '" style="padding:4px;border:1px solid var(--liu-border);border-radius:6px">' +
        ['待出行', '已完成', '已取消'].map(function (status) {
          return '<option ' + (status === item.status ? 'selected' : '') + '>' + status + '</option>';
        }).join('') + '</select></span>' +
        '<span>' + esc(item.date) + '</span>' +
        '<span class="liu_admin_actions"><button class="liu_btn liu_btn_light liu_btn_small" data-status="' + esc(item.id) + '">完成</button>' +
        '<button class="liu_btn liu_btn_small" data-delete="' + esc(item.id) + '" style="background:#f2544b">删除</button></span></div>';
    }).join('') : '<div class="liu_empty">暂无匹配订单</div>';

    document.querySelectorAll('.liu_status_select').forEach(function (select) {
      select.addEventListener('change', function () {
        window.LiuAPI.updateOrder(select.dataset.id, { status: select.value }).then(function () {
          const order = state.orders.find(function (item) { return item.id === select.dataset.id; });
          if (order) order.status = select.value;
          renderStats();
          common.toast('订单状态已更新');
        });
      });
    });
    document.querySelectorAll('[data-status]').forEach(function (button) {
      button.addEventListener('click', function () {
        const id = button.dataset.status;
        window.LiuAPI.updateOrder(id, { status: '已完成' }).then(function () {
          const order = state.orders.find(function (item) { return item.id === id; });
          if (order) order.status = '已完成';
          renderOrders();
          renderStats();
          common.toast('订单已标记为完成');
        });
      });
    });
    document.querySelectorAll('[data-delete]').forEach(function (button) {
      button.addEventListener('click', function () {
        const id = button.dataset.delete;
        common.showModal('<h3>删除订单</h3><p>确定删除订单 ' + esc(id) + ' 吗？此操作不可恢复。</p><div class="liu_row" style="margin-top:18px"><button class="liu_btn liu_btn_orange" id="liu_delete_confirm">确认删除</button><button class="liu_btn liu_btn_ghost" id="liu_delete_cancel">取消</button></div>');
        document.getElementById('liu_delete_cancel').addEventListener('click', common.closeModal);
        document.getElementById('liu_delete_confirm').addEventListener('click', function () {
          window.LiuAPI.deleteOrder(id).then(function () {
            state.orders = state.orders.filter(function (item) { return item.id !== id; });
            common.closeModal();
            renderOrders();
            renderStats();
            common.toast('订单已删除');
          });
        });
      });
    });
  }

  function renderProducts() {
    const data = [
      { name: '机票产品', count: state.flights.length, price: state.flights.reduce(function (sum, item) { return sum + item.price; }, 0) },
      { name: '酒店产品', count: state.hotels.length, price: state.hotels.reduce(function (sum, item) { return sum + item.price; }, 0) },
      { name: '门票玩乐', count: state.tickets.length, price: state.tickets.reduce(function (sum, item) { return sum + item.price; }, 0) }
    ];
    document.getElementById('liu_product_stats').innerHTML = data.map(function (item) {
      return '<div class="liu_feature"><strong>' + item.name + '</strong><div style="font-size:24px;font-weight:800;color:var(--liu-primary)">' + item.count + '</div><div class="liu_text_muted">价格合计 ¥ ' + item.price + '</div></div>';
    }).join('');
  }

  function switchView(view) {
    document.getElementById('liu_dashboard_panel').classList.toggle('liu_hidden', view !== 'dashboard');
    document.getElementById('liu_order_panel').classList.toggle('liu_hidden', view === 'products');
    document.getElementById('liu_product_panel').classList.toggle('liu_hidden', view !== 'products');
    document.getElementById('liu_stats').classList.toggle('liu_hidden', view === 'products');
    if (view === 'dashboard') renderChart();
    if (view === 'products') renderProducts();
    if (view === 'orders') renderOrders();
  }

  document.addEventListener('DOMContentLoaded', function () {
    checkLogin();
    document.querySelectorAll('.liu_admin_side [data-view]').forEach(function (button) {
      button.addEventListener('click', function () {
        document.querySelectorAll('.liu_admin_side [data-view]').forEach(function (item) { item.classList.remove('liu_active'); });
        button.classList.add('liu_active');
        switchView(button.dataset.view);
      });
    });
    document.getElementById('liu_order_search').addEventListener('input', function () {
      state.keyword = this.value;
      renderOrders();
    });
    Promise.all([window.LiuAPI.getOrders(), window.LiuAPI.getFlights(), window.LiuAPI.getHotels(), window.LiuAPI.getTickets()])
      .then(function (results) {
        state.orders = results[0] || [];
        state.flights = results[1] || [];
        state.hotels = results[2] || [];
        state.tickets = results[3] || [];
        renderStats();
        renderChart();
        renderOrders();
      });
  });
})();
