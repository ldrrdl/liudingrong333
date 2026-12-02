/** 订单页：商品信息回填、实时金额计算、表单校验与提交
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const common = window.LiuCommon;
  const esc = common.escapeHtml;
  let unitPrice = 0;

  function updateSummary() {
    const count = Number(document.getElementById('liu_count').value);
    document.getElementById('liu_sum_count').textContent = count + ' 人';
    document.getElementById('liu_total_price').textContent = '¥ ' + unitPrice * count;
  }

  function validate() {
    const contact = document.getElementById('liu_contact').value.trim();
    const phone = document.getElementById('liu_phone').value.trim();
    const idcard = document.getElementById('liu_idcard').value.trim();
    let valid = true;
    function setError(id, message) {
      document.getElementById(id).textContent = message;
      if (message) valid = false;
    }
    setError('liu_contact_error', contact.length >= 2 ? '' : '请输入至少 2 个字的姓名');
    setError('liu_phone_error', /^1[3-9]\d{9}$/.test(phone) ? '' : '请输入正确的 11 位手机号');
    setError('liu_idcard_error', idcard.length >= 6 ? '' : '请输入至少 6 位证件号码');
    return valid;
  }

  document.addEventListener('DOMContentLoaded', function () {
    const params = new URLSearchParams(location.search);
    const title = params.get('title') || '三亚旅行精选套餐';
    unitPrice = Number(params.get('price')) || 780;
    const type = params.get('type') || '旅行产品';
    const date = params.get('date');
    const count = params.get('count');

    document.getElementById('liu_product_info').innerHTML =
      '<div class="liu_row"><span class="liu_tag">' + esc(type) + '</span><strong>' + esc(title) + '</strong></div>' +
      '<div class="liu_text_muted" style="margin-top:6px">订单提交后可在「我的订单」中查看状态</div>';
    document.getElementById('liu_sum_title').textContent = title.length > 14 ? title.slice(0, 14) + '…' : title;
    document.getElementById('liu_sum_unit').textContent = '¥ ' + unitPrice;
    const today = new Date().toISOString().slice(0, 10);
    const dateInput = document.getElementById('liu_order_date');
    dateInput.min = today;
    dateInput.value = date || today;
    if (count) document.getElementById('liu_count').value = count;
    updateSummary();

    document.getElementById('liu_count').addEventListener('change', updateSummary);

    document.getElementById('liu_order_form').addEventListener('submit', function (event) {
      event.preventDefault();
      document.getElementById('liu_form_error').textContent = '';
      if (!validate()) {
        document.getElementById('liu_form_error').textContent = '请检查标红的输入项后再提交';
        common.toast('表单填写有误，请检查');
        return;
      }
      const order = {
        type: type,
        title: title,
        date: dateInput.value,
        count: Number(document.getElementById('liu_count').value),
        price: unitPrice * Number(document.getElementById('liu_count').value),
        contact: document.getElementById('liu_contact').value.trim(),
        phone: document.getElementById('liu_phone').value.trim(),
        remark: document.getElementById('liu_remark').value.trim()
      };
      const button = document.getElementById('liu_submit_order');
      button.disabled = true;
      button.textContent = '提交中…';
      window.LiuAPI.addOrder(order).then(function (result) {
        common.showModal(
          '<h3>订单提交成功</h3><p>订单编号：<strong>' + esc(result.id) + '</strong></p>' +
          '<p>产品：' + esc(result.title) + '</p><p>应付金额：<span class="liu_price">¥ ' + result.price + '</span></p>' +
          '<div class="liu_row" style="margin-top:20px"><a class="liu_btn" href="user.html">查看我的订单</a>' +
          '<button class="liu_btn liu_btn_ghost" id="liu_close_modal">继续浏览</button></div>'
        );
        const close = document.getElementById('liu_close_modal');
        if (close) close.addEventListener('click', common.closeModal);
        common.toast('订单已提交');
        button.disabled = false;
        button.textContent = '提交订单';
      });
    });
  });
})();
