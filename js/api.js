/**
 * 数据请求封装：优先通过 fetch 访问本地 Mock 接口；
 * 当页面直接以 file:// 打开时，自动切换到本地兜底数据，保证页面依然可用。
 * 姓名：刘丁荣　学号：24002120516　时间：2026-12-18
 */
(function () {
  'use strict';
  const fallback = window.LIU_FALLBACK_DATA || {};
  const LOCAL_ORDERS = 'liu_local_orders';
  const LOCAL_USER = 'liu_local_user';

  function readLocal(key, defaultValue) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : defaultValue;
    } catch (error) {
      return defaultValue;
    }
  }

  function writeLocal(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { /* 隐私模式下忽略 */ }
  }

  async function request(url, options) {
    try {
      const response = await fetch(url, options);
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const result = await response.json();
      /* 统一响应格式：{code, msg, data}，code=0 时解包返回 data；非该格式原样返回（兼容兜底数据） */
      if (result && typeof result === 'object' && 'code' in result && 'msg' in result) {
        if (result.code !== 0) throw new Error(result.msg || '请求失败');
        return result.data;
      }
      return result;
    } catch (error) {
      return fallbackRequest(url, options);
    }
  }

  function fallbackRequest(url, options) {
    const method = (options && options.method) || 'GET';
    const body = (options && options.body) ? JSON.parse(options.body) : {};
    const localOrders = readLocal(LOCAL_ORDERS, []);
    const allOrders = localOrders.concat(fallback.orders || []);

    if (url.indexOf('/api/home') === 0) return fallback.home || {};
    if (url.indexOf('/api/flights') === 0) return fallback.flights || [];
    if (url.indexOf('/api/hotels') === 0) return fallback.hotels || [];
    if (url.indexOf('/api/trains') === 0) return fallback.trains || [];
    if (url.indexOf('/api/tickets') === 0) return fallback.tickets || [];
    if (url.indexOf('/api/detail') === 0) {
      const params = new URL(url, location.href).searchParams;
      const id = params.get('id');
      const type = params.get('type');
      if (id) return (fallback.detail || {})[id] || null;
      if (type) return Object.values(fallback.detail || {}).filter((item) => item.type === type);
      return fallback.detail || {};
    }
    if (url.indexOf('/api/user') === 0) {
      if (method === 'PATCH') {
        const updated = Object.assign({}, fallback.user, body, readLocal(LOCAL_USER, {}));
        writeLocal(LOCAL_USER, updated);
        return updated;
      }
      return Object.assign({}, fallback.user, readLocal(LOCAL_USER, {}));
    }
    if (url.indexOf('/api/orders/') === 0) {
      const id = decodeURIComponent(url.split('/api/orders/')[1].split('?')[0]);
      const index = allOrders.findIndex((item) => item.id === id);
      if (index < 0) return { error: '订单不存在' };
      if (method === 'DELETE') {
        const nextLocal = readLocal(LOCAL_ORDERS, []).filter((item) => item.id !== id);
        const nextServer = (fallback.orders || []).filter((item) => item.id !== id);
        writeLocal(LOCAL_ORDERS, nextLocal);
        fallback.orders = nextServer;
        return allOrders[index];
      }
      if (method === 'PATCH') {
        const updated = Object.assign({}, allOrders[index], body);
        const local = readLocal(LOCAL_ORDERS, []).map((item) => item.id === id ? updated : item);
        writeLocal(LOCAL_ORDERS, local);
        (fallback.orders || []).forEach((item, i) => { if (item.id === id) fallback.orders[i] = updated; });
        return updated;
      }
    }
    if (url.indexOf('/api/orders') === 0) {
      if (method === 'POST') {
        const order = Object.assign({
          id: 'Q' + Date.now().toString().slice(-11),
          status: '待出行',
          date: new Date().toISOString().slice(0, 10)
        }, body);
        const local = readLocal(LOCAL_ORDERS, []);
        local.unshift(order);
        writeLocal(LOCAL_ORDERS, local);
        return order;
      }
      return allOrders;
    }
    return null;
  }

  window.LiuAPI = {
    getHome: function () { return request('/api/home'); },
    getFlights: function () { return request('/api/flights'); },
    getHotels: function () { return request('/api/hotels'); },
    getTrains: function () { return request('/api/trains'); },
    getTickets: function () { return request('/api/tickets'); },
    getDetail: function (id, type) {
      const query = new URLSearchParams();
      if (id) query.set('id', id);
      if (type) query.set('type', type);
      return request('/api/detail?' + query.toString());
    },
    getOrders: function () { return request('/api/orders'); },
    addOrder: function (order) {
      return request('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) });
    },
    updateOrder: function (id, patch) {
      return request('/api/orders/' + encodeURIComponent(id), { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) });
    },
    deleteOrder: function (id) {
      return request('/api/orders/' + encodeURIComponent(id), { method: 'DELETE' });
    },
    getUser: function () { return request('/api/user'); },
    updateUser: function (patch) {
      return request('/api/user', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(patch) });
    }
  };
})();
