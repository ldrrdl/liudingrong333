/** 我的订单列表：读取本地 Mock 接口，支持取消订单
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const common = window.LiuCommon;
  const esc = common.escapeHtml;

  function render(orders) {
    const box = document.getElementById('liu_orders_list');
    if (!orders.length) {
      box.innerHTML = '<div class="liu_empty">暂无订单，<a class="liu_text_primary" href="index.html">去首页逛逛 ›</a></div>';
      return;
    }
    box.innerHTML = orders.map(function (item) {
      const wait = item.status === '待出行';
      return '<div class="liu_order_row"><div><strong>' + esc(item.title) + '</strong><div class="liu_text_muted">' + esc(item.id) + ' · ' + esc(item.type) + '</div></div>' +
        '<div>' + esc(item.date) + '</div><div>' + item.count + ' 人</div><div class="liu_price">¥ ' + item.price + '</div>' +
        '<div><span class="liu_status ' + (wait ? 'liu_status_wait' : '') + '">' + esc(item.status) + '</span> ' +
        '<button class="liu_btn liu_btn_light liu_btn_small" data-cancel="' + esc(item.id) + '">取消</button></div></div>';
    }).join('');

    box.querySelectorAll('[data-cancel]').forEach(function (button) {
      button.addEventListener('click', function () {
        const id = button.dataset.cancel;
        common.showModal('<h3>取消订单</h3><p>确定取消订单 ' + esc(id) + ' 吗？</p><div class="liu_row" style="margin-top:18px"><button class="liu_btn liu_btn_orange" id="liu_order_cancel_yes">确定</button><button class="liu_btn liu_btn_ghost" id="liu_order_cancel_no">返回</button></div>');
        document.getElementById('liu_order_cancel_no').addEventListener('click', common.closeModal);
        document.getElementById('liu_order_cancel_yes').addEventListener('click', function () {
          window.LiuAPI.deleteOrder(id).then(function () {
            common.closeModal();
            common.toast('订单已取消');
            window.LiuAPI.getOrders().then(render);
          });
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.LiuAPI.getOrders().then(function (data) { render(data || []); });
  });
})();
