/** 登录注册页：模式切换、表单校验与本地会话保存
 *  作者：刘丁荣 24002120516 */
(function () {
  'use strict';
  const common = window.LiuCommon;
  let mode = 'login';

  function setMode(next) {
    mode = next;
    document.querySelectorAll('#liu_auth_tabs [data-mode]').forEach(function (tab) {
      tab.classList.toggle('liu_active', tab.dataset.mode === mode);
    });
    document.getElementById('liu_register_name').classList.toggle('liu_hidden', mode !== 'register');
    document.getElementById('liu_register_confirm').classList.toggle('liu_hidden', mode !== 'register');
    document.getElementById('liu_auth_submit').textContent = mode === 'login' ? '登录' : '注册并登录';
    document.getElementById('liu_auth_error').textContent = '';
  }

  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('#liu_auth_tabs [data-mode]').forEach(function (tab) {
      tab.addEventListener('click', function () { setMode(tab.dataset.mode); });
    });
    document.getElementById('liu_auth_form').addEventListener('submit', function (event) {
      event.preventDefault();
      const account = document.getElementById('liu_account').value.trim();
      const password = document.getElementById('liu_password').value;
      const errorBox = document.getElementById('liu_auth_error');
      errorBox.textContent = '';
      if (!account) { errorBox.textContent = '请输入手机号或学号'; return; }
      if (password.length < 6) { errorBox.textContent = '密码至少需要 6 位'; return; }
      if (mode === 'register') {
        const name = document.getElementById('liu_realname').value.trim();
        const confirm = document.getElementById('liu_password_confirm').value;
        if (name.length < 2) { errorBox.textContent = '请输入真实姓名'; return; }
        if (password !== confirm) { errorBox.textContent = '两次输入的密码不一致'; return; }
      }
      const isOwner = account === '24002120516' || account === '13800005166';
      const user = {
        account: account,
        name: isOwner ? '刘丁荣' : (mode === 'register' ? document.getElementById('liu_realname').value.trim() : '旅行者'),
        loginAt: new Date().toISOString()
      };
      localStorage.setItem('liu_current_user', JSON.stringify(user));
      sessionStorage.setItem('liu_flash', mode === 'login' ? '登录成功，欢迎回来' : '注册成功，欢迎加入');
      location.href = 'user.html';
    });
  });
})();
