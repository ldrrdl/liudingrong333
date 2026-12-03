/* 定制行程 / 投诉建议 / 登录注册 三个页面的交互 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    var common = window.LiuCommon || {};
    var toast = function (message) {
      if (common.toast) common.toast(message);
    };
    var modal = function (html) {
      if (common.showModal) common.showModal(html);
    };

    function activateGroup(container) {
      if (!container) return;
      container.addEventListener('click', function (event) {
        var button = event.target.closest('button');
        if (!button || !container.contains(button)) return;
        container.querySelectorAll('button').forEach(function (item) {
          item.classList.remove('liu_active');
        });
        button.classList.add('liu_active');
      });
    }

    /* ---------------- 定制行程 ---------------- */
    var captchaInput = document.getElementById('liu_captcha_input');
    var captchaCode = document.getElementById('liu_captcha_code');
    var customPhone = document.getElementById('liu_custom_phone');
    var customDate = document.getElementById('liu_custom_date');
    var customDest = document.getElementById('liu_custom_dest');
    var customPeople = document.getElementById('liu_custom_people');
    var sendButton = document.getElementById('liu_custom_send');
    var captchaValue = 'RR3S';
    var peopleOptions = ['1成人、0儿童、0老人', '2成人、1儿童、0老人', '2成人、0儿童、1老人'];
    var peopleIndex = 0;

    activateGroup(document.getElementById('liu_custom_type'));
    activateGroup(document.getElementById('liu_custom_contact'));

    if (captchaCode) {
      captchaCode.addEventListener('click', function () {
        var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
        captchaValue = '';
        for (var i = 0; i < 4; i++) captchaValue += chars.charAt(Math.floor(Math.random() * chars.length));
        captchaCode.textContent = captchaValue;
        if (captchaInput) captchaInput.value = '';
        toast('图形验证码已更换');
      });
    }

    if (customDate) {
      customDate.addEventListener('click', function () {
        modal('<h3>选择出行日期</h3>' +
          '<p class="liu_text_muted">请选择您计划出发的日期</p>' +
          '<input type="date" id="liu_date_picker" style="width:100%;height:36px;margin:10px 0;border:1px solid #dfe5eb;border-radius:6px">' +
          '<div class="liu_row" style="margin-top:14px"><button class="liu_btn liu_btn_block" id="liu_date_ok">确定</button>' +
          '<button class="liu_btn liu_btn_ghost liu_btn_block" id="liu_date_cancel">取消</button></div>');
        var picker = document.getElementById('liu_date_picker');
        var confirm = document.getElementById('liu_date_ok');
        var cancel = document.getElementById('liu_date_cancel');
        if (confirm && picker) {
          confirm.addEventListener('click', function () {
            if (!picker.value) { toast('请先选择日期'); return; }
            customDate.value = picker.value;
            if (common.closeModal) common.closeModal();
          });
        }
        if (cancel && common.closeModal) cancel.addEventListener('click', common.closeModal);
      });
    }

    if (customDest) {
      customDest.addEventListener('click', function () {
        modal('<h3>选择目的地</h3>' +
          '<p class="liu_text_muted">热门城市</p>' +
          '<div class="liu_row" style="flex-wrap:wrap;gap:8px">' +
          ['北京', '上海', '三亚', '成都', '厦门', '杭州'].map(function (city) {
            return '<button type="button" class="liu_btn liu_btn_light liu_dest_city" data-city="' + city + '">' + city + '</button>';
          }).join('') + '</div>' +
          '<button class="liu_btn liu_btn_ghost liu_btn_block" id="liu_dest_cancel" style="margin-top:14px">取消</button>');
        document.querySelectorAll('.liu_dest_city').forEach(function (button) {
          button.addEventListener('click', function () {
            var target = customDest.querySelector('.liu_placeholder, .liu_value');
            if (target) { target.textContent = button.dataset.city; target.className = 'liu_value'; }
            if (common.closeModal) common.closeModal();
          });
        });
        var destCancel = document.getElementById('liu_dest_cancel');
        if (destCancel && common.closeModal) destCancel.addEventListener('click', common.closeModal);
      });
    }

    if (customPeople) {
      customPeople.addEventListener('click', function () {
        peopleIndex = (peopleIndex + 1) % peopleOptions.length;
        var label = customPeople.querySelector('span');
        if (label) label.textContent = peopleOptions[peopleIndex];
        toast('出行人数已更新');
      });
    }

    function startCountdown(button, seconds) {
      var left = seconds;
      button.disabled = true;
      button.textContent = left + '秒后重发';
      var timer = setInterval(function () {
        left--;
        if (left <= 0) {
          clearInterval(timer);
          button.disabled = false;
          button.textContent = '重新发送';
        } else {
          button.textContent = left + '秒后重发';
        }
      }, 1000);
    }

    if (sendButton) {
      sendButton.addEventListener('click', function () {
        var phone = customPhone ? customPhone.value.trim() : '';
        if (!/^1\d{10}$/.test(phone)) { toast('请先填写正确的手机号'); return; }
        if (captchaInput && captchaInput.value.trim().toUpperCase() !== captchaValue) {
          toast('图形验证码不正确');
          return;
        }
        startCountdown(sendButton, 60);
        toast('验证码已发送（演示）');
      });
    }

    var customSubmit = document.getElementById('liu_custom_submit');
    if (customSubmit) {
      customSubmit.addEventListener('click', function () {
        var dest = customDest ? customDest.querySelector('span') : null;
        if (!dest || !dest.classList.contains('liu_value')) { toast('请选择实际的目的地'); return; }
        if (!customDate || !customDate.value) { toast('请选择实际出行日期'); return; }
        var phone = customPhone ? customPhone.value.trim() : '';
        if (!/^1\d{10}$/.test(phone)) { toast('请填写正确的联系人手机号'); return; }
        if (captchaInput && captchaInput.value.trim().toUpperCase() !== captchaValue) { toast('图形验证码不正确'); return; }
        var sms = document.getElementById('liu_custom_sms');
        if (!sms || !/^\d{4}$/.test(sms.value.trim())) { toast('请输入4位短信验证码'); return; }
        toast('提交成功，定制师将尽快与您联系');
        setTimeout(function () { window.location.href = 'trip.html'; }, 1200);
      });
    }

    /* ---------------- 投诉建议 ---------------- */
    activateGroup(document.getElementById('liu_product_grid'));
    activateGroup(document.getElementById('liu_complaint_type'));

    var complaintText = document.getElementById('liu_complaint_text');
    var charCount = document.getElementById('liu_char_count');
    if (complaintText && charCount) {
      complaintText.addEventListener('input', function () {
        charCount.textContent = complaintText.value.length + '/500';
      });
    }

    var upload = document.getElementById('liu_upload_file');
    if (upload) {
      upload.addEventListener('change', function () {
        var file = upload.files && upload.files[0];
        if (!file) return;
        var box = upload.parentNode;
        if (window.FileReader) {
          var reader = new FileReader();
          reader.onload = function () {
            box.innerHTML = '<img src="' + reader.result + '" alt="上传图片预览" style="width:100%;height:100%;object-fit:cover">';
          };
          reader.readAsDataURL(file);
        }
        toast('图片已添加');
      });
    }

    var complaintSubmit = document.getElementById('liu_complaint_submit');
    if (complaintSubmit) {
      complaintSubmit.addEventListener('click', function () {
        var activeProduct = document.querySelector('#liu_product_grid button.liu_active');
        if (!activeProduct) { toast('请选择遇到问题的产品'); return; }
        if (!complaintText || complaintText.value.trim().length < 5) { toast('问题描述不少于5个字'); return; }
        toast('提交成功，我们将尽快处理您的反馈');
      });
    }

    var history = document.getElementById('liu_history');
    if (history) {
      history.addEventListener('click', function () {
        toast('暂无历史反馈记录');
      });
    }

    /* ---------------- 登录注册 ---------------- */
    var loginPhone = document.getElementById('liu_login_phone');
    var getCode = document.getElementById('liu_get_code');
    var agree = document.getElementById('liu_agree');

    if (loginPhone && getCode) {
      loginPhone.addEventListener('input', function () {
        var valid = /^1\d{10}$/.test(loginPhone.value.trim());
        getCode.disabled = !valid;
        getCode.classList.toggle('liu_enabled', valid);
      });
      getCode.addEventListener('click', function () {
        if (agree && !agree.checked) { toast('请先阅读并同意协议'); return; }
        startCountdown(getCode, 60);
        toast('验证码已发送（演示）');
      });
    }

    document.querySelectorAll('.liu_third_item').forEach(function (button) {
      button.addEventListener('click', function () {
        if (agree && !agree.checked) { toast('请先阅读并同意协议'); return; }
        toast('正在使用' + button.dataset.name + '登录（演示）');
      });
    });

    var help = document.getElementById('liu_login_help');
    if (help) help.addEventListener('click', function () { toast('如遇登录问题，请联系在线客服'); });
  });
})();
