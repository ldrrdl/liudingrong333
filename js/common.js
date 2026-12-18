/**
 * 公共交互脚本：吸顶导航、返回顶部、滚动出现、Toast、弹窗、收藏夹与工具函数
 * 姓名：刘丁荣　学号：24002120516　时间：2026-12-18
 */
(function () {
  'use strict';

  const FAVORITES_KEY = 'liu_favorites';

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function getQuery(name) {
    return new URLSearchParams(location.search).get(name) || '';
  }

  function getFavorites() {
    try { return JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]'); } catch (error) { return []; }
  }

  function isFavorite(id) {
    return getFavorites().indexOf(id) >= 0;
  }

  function toggleFavorite(id) {
    const favorites = getFavorites();
    const index = favorites.indexOf(id);
    if (index >= 0) favorites.splice(index, 1);
    else favorites.push(id);
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
    return index < 0;
  }

  let toastTimer = null;
  function toast(message) {
    let node = document.querySelector('.liu_toast');
    if (!node) {
      node = document.createElement('div');
      node.className = 'liu_toast';
      document.body.appendChild(node);
    }
    node.textContent = message;
    requestAnimationFrame(function () { node.classList.add('liu_show'); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { node.classList.remove('liu_show'); }, 2200);
  }

  function showModal(html) {
    closeModal();
    const mask = document.createElement('div');
    mask.className = 'liu_mask';
    mask.innerHTML = '<div class="liu_modal">' + html + '</div>';
    mask.addEventListener('click', function (event) {
      if (event.target === mask) closeModal();
    });
    document.body.appendChild(mask);
    return mask;
  }

  function closeModal() {
    const mask = document.querySelector('.liu_mask');
    if (mask) mask.remove();
  }

  function observeReveals() {
    const nodes = document.querySelectorAll('.liu_reveal:not(.liu_visible)');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (node) { node.classList.add('liu_visible'); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('liu_visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    nodes.forEach(function (node) { observer.observe(node); });
  }

  function initGlobal() {
    // 页面访问权限：管理员登录后只能停留在后台管理页面（admin.html），不能进入前台页面。
    // 注意：登录/注册页不参与该分流——token 失效时会从后台跳回登录页，此处若再跳回后台会形成闪屏死循环
    const pageName = location.pathname.split('/').pop() || 'index.html';
    if (pageName !== 'login.html' && pageName !== 'register.html') {
      try {
        const session = JSON.parse(localStorage.getItem('liu_user') || 'null');
        if (session && session.role === 'admin' && pageName !== 'admin.html') {
          window.location.replace('admin.html');
          return;   // 跳转后不再执行前台页面初始化
        }
      } catch (error) { /* 忽略损坏的本地数据 */ }
    }

    const header = document.querySelector('.liu_header');
    const backTop = document.querySelector('.liu_back_top');
    function onScroll() {
      const scrolled = window.scrollY > 20;
      if (header) header.classList.toggle('liu_scrolled', scrolled);
      if (backTop) backTop.classList.toggle('liu_show', window.scrollY > 320);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (backTop) {
      backTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    }

    const current = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.liu_nav_link').forEach(function (link) {
      if (link.getAttribute('href') === current) link.classList.add('liu_active');
    });

    // 登录状态显示：真实账号登录后保存于 liu_user（含 token），模拟登录保存于 liu_current_user
    try {
      const session = JSON.parse(localStorage.getItem('liu_user') || localStorage.getItem('liu_current_user') || 'null');
      if (session && (session.name || session.username)) {
        const displayName = session.name || session.username;
        const badge = document.getElementById('liu_header_user');
        const link = document.getElementById('liu_login_link');
        const mineUser = document.querySelector('.liu_mine_user');
        if (badge) badge.textContent = '你好，' + displayName;
        if (link) {
          link.textContent = '退出登录';
          link.href = 'javascript:void(0)';
          link.addEventListener('click', function () {
            localStorage.removeItem('liu_token');
            localStorage.removeItem('liu_user');
            localStorage.removeItem('liu_current_user');
            toast('已退出登录');
            setTimeout(function () { location.reload(); }, 600);
          });
        }
        // 个人中心页的用户卡片同步显示登录态
        if (mineUser) {
          const nameEl = mineUser.querySelector('b');
          const tipEl = mineUser.querySelector('small');
          if (nameEl) nameEl.textContent = displayName;
          if (tipEl) tipEl.textContent = '欢迎回来，点击退出登录';
          mineUser.href = 'javascript:void(0)';
          mineUser.addEventListener('click', function () {
            localStorage.removeItem('liu_token');
            localStorage.removeItem('liu_user');
            toast('已退出登录');
            setTimeout(function () { location.reload(); }, 600);
          });
        }
      }
    } catch (error) { /* 忽略损坏的本地数据 */ }

    observeReveals();

    // 城市输入框联想效果：为带有 data-cities 的输入框生成候选列表
    document.querySelectorAll('input[data-cities]').forEach(function (input) {
      const cities = (input.dataset.cities || '').split(',');
      const box = document.createElement('div');
      box.className = 'liu_suggest liu_hidden';
      input.parentNode.appendChild(box);
      function render() {
        const keyword = input.value.trim();
        const matched = cities.filter(function (city) { return !keyword || city.indexOf(keyword) >= 0; }).slice(0, 8);
        box.innerHTML = matched.map(function (city) {
          return '<div class="liu_suggest_item" data-city="' + escapeHtml(city) + '">' + escapeHtml(city) + '</div>';
        }).join('');
        box.classList.toggle('liu_hidden', matched.length === 0);
      }
      input.addEventListener('input', render);
      input.addEventListener('focus', render);
      box.addEventListener('click', function (event) {
        const item = event.target.closest('.liu_suggest_item');
        if (!item) return;
        input.value = item.dataset.city;
        box.classList.add('liu_hidden');
      });
      document.addEventListener('click', function (event) {
        if (!input.parentNode.contains(event.target)) box.classList.add('liu_hidden');
      });
    });

    // 日期输入框默认显示今天，且不能选择过去的日期
    document.querySelectorAll('input[type="date"]').forEach(function (input) {
      const today = new Date().toISOString().slice(0, 10);
      input.min = today;
      if (!input.value) input.value = today;
    });
  }

  document.addEventListener('DOMContentLoaded', initGlobal);

  window.LiuCommon = {
    escapeHtml: escapeHtml,
    getQuery: getQuery,
    getFavorites: getFavorites,
    isFavorite: isFavorite,
    toggleFavorite: toggleFavorite,
    toast: toast,
    showModal: showModal,
    closeModal: closeModal,
    observeReveals: observeReveals
  };
})();
