/**
 * 定制行程 / 投诉建议 / 登录注册 三个页面的交互
 * 作者：刘丁荣　学号：24002120516　时间：2026-12-11
 */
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
    var customOrigin = document.getElementById('liu_custom_origin');
    var customDate = document.getElementById('liu_custom_date');
    var customDest = document.getElementById('liu_custom_dest');
    var customPeople = document.getElementById('liu_custom_people');
    var sendButton = document.getElementById('liu_custom_send');
    var captchaValue = 'RR3S';
    var peopleCount = { adult: 1, child: 0, elder: 0 };
    function peopleLabel() {
      return peopleCount.adult + '成人、' + peopleCount.child + '儿童、' + peopleCount.elder + '老人';
    }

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

    if (customOrigin) {
      customOrigin.addEventListener('click', function () {
        modal('<h3>选择出发地</h3>' +
          '<p class="liu_text_muted">热门城市</p>' +
          '<div class="liu_row" style="flex-wrap:wrap;gap:8px">' +
          ['大连', '北京', '上海', '三亚', '成都', '厦门'].map(function (city) {
            return '<button type="button" class="liu_btn liu_btn_light liu_origin_city" data-city="' + city + '">' + city + '</button>';
          }).join('') + '</div>' +
          '<button class="liu_btn liu_btn_ghost liu_btn_block" id="liu_origin_cancel" style="margin-top:14px">取消</button>');
        document.querySelectorAll('.liu_origin_city').forEach(function (button) {
          button.addEventListener('click', function () {
            var target = customOrigin.querySelector('.liu_value, .liu_placeholder');
            if (target) { target.textContent = button.dataset.city; target.className = 'liu_value'; }
            if (common.closeModal) common.closeModal();
          });
        });
        var originCancel = document.getElementById('liu_origin_cancel');
        if (originCancel && common.closeModal) originCancel.addEventListener('click', common.closeModal);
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
        modal('<h3>选择出行人数</h3>' +
          '<p class="liu_text_muted">请选择出行人数</p>' +
          '<div class="liu_people_lines">' +
          '<div class="liu_people_line"><span>成人</span><div class="liu_people_step"><button type="button" data-key="adult" data-delta="-1">−</button><b id="liu_people_adult">' + peopleCount.adult + '</b><button type="button" data-key="adult" data-delta="1">＋</button></div></div>' +
          '<div class="liu_people_line"><span>儿童</span><div class="liu_people_step"><button type="button" data-key="child" data-delta="-1">−</button><b id="liu_people_child">' + peopleCount.child + '</b><button type="button" data-key="child" data-delta="1">＋</button></div></div>' +
          '<div class="liu_people_line"><span>老人</span><div class="liu_people_step"><button type="button" data-key="elder" data-delta="-1">−</button><b id="liu_people_elder">' + peopleCount.elder + '</b><button type="button" data-key="elder" data-delta="1">＋</button></div></div>' +
          '</div>' +
          '<button class="liu_btn liu_btn_ghost liu_btn_block" id="liu_people_ok" style="margin-top:14px">确定</button>');
        document.querySelectorAll('.liu_people_step button').forEach(function (button) {
          button.addEventListener('click', function () {
            var key = button.getAttribute('data-key');
            var delta = parseInt(button.getAttribute('data-delta'), 10);
            var max = key === 'adult' ? 9 : 8;
            var min = key === 'adult' ? 1 : 0;
            peopleCount[key] = Math.max(min, Math.min(max, peopleCount[key] + delta));
            var out = document.getElementById('liu_people_' + key);
            if (out) out.textContent = peopleCount[key];
          });
        });
        var peopleOk = document.getElementById('liu_people_ok');
        if (peopleOk) {
          peopleOk.addEventListener('click', function () {
            var label = customPeople.querySelector('span');
            if (label) label.textContent = peopleLabel();
            if (common.closeModal) common.closeModal();
          });
        }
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

    /* ---------------- 账号密码登录（真实后端接口） ---------------- */
    var accUser = document.getElementById('liu_acc_user');
    var accPass = document.getElementById('liu_acc_pass');
    var accLogin = document.getElementById('liu_acc_login');

    /* 登录成功后按角色分流：管理员只能进入后台管理页；普通用户按 ?redirect= 参数跳转
       （redirect 指向 admin.html 时对普通用户无效），默认回到个人中心 */
    function loginRedirect(data) {
      var role = data && data.user ? data.user.role : 'user';
      if (role === 'admin') { window.location.href = 'admin.html'; return; }
      var target = new URLSearchParams(location.search).get('redirect');
      if (target && decodeURIComponent(target) !== 'admin.html') {
        window.location.href = decodeURIComponent(target);
        return;
      }
      window.location.href = 'user.html';
    }

    function accountRequest(path, body, doneText) {
      return fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      }).then(function (response) { return response.json(); }).then(function (result) {
        if (result.code !== 0) { toast(result.msg || '操作失败'); return null; }
        toast(doneText);
        return result.data;
      }).catch(function () {
        toast('连接不上服务，请先启动 node backend/server.js');
        return null;
      });
    }

    /* 登录态保持：token 与用户信息写入 localStorage，由 /api/user/me 校验 */
    function saveLoginState(data) {
      try {
        localStorage.setItem('liu_token', data.token);
        localStorage.setItem('liu_user', JSON.stringify(data.user));
      } catch (error) { /* 隐私模式下忽略 */ }
    }

    function validAccount() {
      var username = accUser ? accUser.value.trim() : '';
      var password = accPass ? accPass.value : '';
      if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) { toast('用户名需为 3-20 位字母、数字或下划线'); return null; }
      if (password.length < 6) { toast('密码长度不能少于 6 位'); return null; }
      return { username: username, password: password };
    }

    if (accLogin) {
      accLogin.addEventListener('click', function () {
        var account = validAccount();
        if (!account) return;
        accLogin.disabled = true;
        accountRequest('/api/login', account, '登录成功').then(function (data) {
          accLogin.disabled = false;
          if (!data) return;
          saveLoginState(data);
          loginRedirect(data);
        });
      });
    }

    /* 账号输入框回车直接登录 */
    if (accPass) {
      accPass.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && accLogin) accLogin.click();
      });
    }

    /* ---------------- 注册页（register.html：图形验证码 + 表单校验） ---------------- */
    var regUser = document.getElementById('liu_reg_user');
    if (regUser) {
      var regPass = document.getElementById('liu_reg_pass');
      var regPass2 = document.getElementById('liu_reg_pass2');
      var regPhone = document.getElementById('liu_reg_phone');
      var regCaptchaInput = document.getElementById('liu_reg_captcha_input');
      var regCaptchaImg = document.getElementById('liu_reg_captcha_img');
      var regAgree = document.getElementById('liu_reg_agree');
      var regSubmit = document.getElementById('liu_reg_submit');
      var regHelp = document.getElementById('liu_reg_help');
      var regCaptchaId = '';

      /* 获取并展示后端生成的 SVG 图形验证码，点击图片可刷新 */
      function loadCaptcha() {
        fetch('/api/captcha').then(function (response) { return response.json(); }).then(function (result) {
          if (result.code !== 0 || !result.data) return;
          regCaptchaId = result.data.captchaId;
          regCaptchaImg.innerHTML = result.data.svg;
        }).catch(function () {
          regCaptchaImg.textContent = '加载失败';
        });
      }
      loadCaptcha();
      if (regCaptchaImg) regCaptchaImg.addEventListener('click', loadCaptcha);
      if (regHelp) regHelp.addEventListener('click', function () { toast('如遇注册问题，请联系在线客服'); });

      if (regSubmit) {
        regSubmit.addEventListener('click', function () {
          var username = regUser.value.trim();
          var password = regPass.value;
          var phone = regPhone.value.trim();
          var captchaCode = regCaptchaInput.value.trim();
          if (!/^[A-Za-z0-9_]{3,20}$/.test(username)) { toast('用户名需为 3-20 位字母、数字或下划线'); return; }
          if (password.length < 6) { toast('密码长度不能少于 6 位'); return; }
          if (password !== regPass2.value) { toast('两次输入的密码不一致'); return; }
          if (phone && !/^1\d{10}$/.test(phone)) { toast('手机号格式不正确'); return; }
          if (captchaCode.length !== 4) { toast('请输入图形验证码'); return; }
          if (!regAgree.checked) { toast('请先阅读并同意用户服务协议'); return; }
          regSubmit.disabled = true;
          accountRequest('/api/register', {
            username: username,
            password: password,
            phone: phone,
            captchaId: regCaptchaId,
            captchaCode: captchaCode
          }, '注册成功，已自动登录').then(function (data) {
            regSubmit.disabled = false;
            regCaptchaInput.value = '';
            if (!data) { loadCaptcha(); return; }   // 失败后刷新验证码（验证码一次性）
            saveLoginState(data);                    // 注册即登录，保持登录态
            loginRedirect(data);
          });
        });
      }

      /* 验证码输入框回车直接注册 */
      if (regAgree) {
        regAgree.addEventListener('keydown', function (event) {
          if (event.key === 'Enter' && regSubmit) regSubmit.click();
        });
      }
    }


    /* ---------------- 发笔记 ---------------- */
    var noteTitle = document.getElementById('liu_note_title');
    var noteContent = document.getElementById('liu_note_content');
    var noteLeft = document.getElementById('liu_note_left');

    if (noteContent && noteLeft) {
      noteContent.addEventListener('input', function () {
        noteLeft.textContent = '还可写' + (1500 - noteContent.value.length) + '字';
      });
    }

    var noteCancel = document.getElementById('liu_note_cancel');
    if (noteCancel) noteCancel.addEventListener('click', function () { window.location.href = 'world.html'; });

    var noteDraft = document.getElementById('liu_note_draft');
    if (noteDraft) {
      noteDraft.addEventListener('click', function () {
        try {
          localStorage.setItem('liu_note_draft', JSON.stringify({
            title: noteTitle ? noteTitle.value : '',
            content: noteContent ? noteContent.value : ''
          }));
        } catch (error) { /* 隐私模式下忽略 */ }
        toast('草稿已保存');
      });
    }

    var notePublish = document.getElementById('liu_note_publish');
    if (notePublish) {
      notePublish.addEventListener('click', function () {
        if (!noteTitle || !noteTitle.value.trim()) { toast('请先填写标题'); return; }
        if (!noteContent || noteContent.value.trim().length < 5) { toast('正文至少需要5个字'); return; }
        toast('发布成功，感谢分享旅行灵感');
        setTimeout(function () { window.location.href = 'world.html'; }, 1000);
      });
    }

    var noteFile = document.getElementById('liu_note_file');
    if (noteFile) {
      noteFile.addEventListener('change', function () {
        var file = noteFile.files && noteFile.files[0];
        if (!file) return;
        var box = noteFile.parentNode;
        if (window.FileReader) {
          var reader = new FileReader();
          reader.onload = function () {
            box.querySelector('.liu_note_plus').innerHTML = '<img src="' + reader.result + '" alt="笔记图片预览">';
          };
          reader.readAsDataURL(file);
        }
        toast('图片已添加');
      });
    }

    document.querySelectorAll('#liu_note_chips button').forEach(function (chip) {
      chip.addEventListener('click', function () { chip.classList.toggle('liu_active'); });
    });

    var notePlace = document.getElementById('liu_note_place');
    if (notePlace) {
      notePlace.addEventListener('click', function () {
        modal('<h3>添加地点</h3><p class="liu_text_muted">选择笔记对应的地点</p>' +
          '<div class="liu_row" style="flex-wrap:wrap;gap:8px;margin-top:12px">' +
          ['北京', '上海', '三亚', '成都', '厦门', '杭州'].map(function (city) {
            return '<button type="button" class="liu_btn liu_btn_light liu_note_city" data-city="' + city + '">' + city + '</button>';
          }).join('') + '</div>');
        document.querySelectorAll('.liu_note_city').forEach(function (button) {
          button.addEventListener('click', function () {
            notePlace.querySelector('small').textContent = button.dataset.city;
            if (common.closeModal) common.closeModal();
            toast('已添加地点：' + button.dataset.city);
          });
        });
      });
    }

    var noteTopic = document.getElementById('liu_note_topic');
    if (noteTopic) {
      noteTopic.addEventListener('click', function () {
        var chips = document.getElementById('liu_note_chips');
        if (chips) chips.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        toast('选择下方话题会获得更多的赞');
      });
    }

    var noteKind = document.getElementById('liu_note_kind');
    if (noteKind) {
      noteKind.addEventListener('click', function () {
        modal('<h3>内容类型声明</h3><p class="liu_text_muted">请选择内容类型</p>' +
          '<div class="liu_row" style="flex-wrap:wrap;gap:8px;margin-top:12px">' +
          ['原创', '转载', 'AI 辅助创作'].map(function (kind) {
            return '<button type="button" class="liu_btn liu_btn_light liu_note_kind" data-kind="' + kind + '">' + kind + '</button>';
          }).join('') + '</div>');
        document.querySelectorAll('.liu_note_kind').forEach(function (button) {
          button.addEventListener('click', function () {
            noteKind.querySelector('small') || noteKind.appendChild(document.createElement('small'));
            noteKind.querySelector('small').textContent = '：' + button.dataset.kind;
            if (common.closeModal) common.closeModal();
            toast('已声明内容类型');
          });
        });
      });
    }
  });
})();
