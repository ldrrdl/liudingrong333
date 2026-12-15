/**
 * 去哪儿旅行网页仿制项目 - 后台管理页面交互脚本
 * 作者：刘丁荣  学号：24002120516  时间：2026-12-11
 *
 * 功能：
 *   1. 登录态校验：页面加载时通过 GET /api/user/me 校验 token，未登录跳转 login.html
 *   2. 数据概览：调用 GET /api/admin/overview 渲染统计卡片
 *   3. 三实体（旅行笔记 notes / 目的地 destinations / 订单 orders）的分页列表、关键词搜索、
 *      新增、编辑、删除，统一调用 /api/admin/:entity 系列接口
 *   4. AI 知识库管理（原 kb.html 页面功能整合）：文件上传解析、示例文档、列表与删除，
 *      调用 /api/kb/upload|files|sample|files/:id 接口
 *   5. 所有请求自动携带 Authorization: Bearer <token>，遇到 401 统一拦截跳转登录页
 */
(function () {
  'use strict';

  var TOKEN_KEY = 'liu_token';

  /* ---------------- 实体配置：表格列与表单字段（与前台内容对齐：笔记 / 目的地 / 订单） ---------------- */
  var LIU_ENTITIES = {
    notes: {
      title: '笔记',
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'title', label: '笔记标题', wrap: true },
        { key: 'subtitle', label: '副标题', wrap: true },
        { key: 'author', label: '作者' },
        { key: 'likeCount', label: '点赞数' },
        { key: 'paragraphs', label: '段落数', format: function (row) { return (row.paragraphs || []).length; } },
        { key: 'tags', label: '话题标签', format: function (row) { return (row.tags || []).join(' '); }, wrap: true }
      ],
      form: [
        { key: 'title', label: '笔记标题', required: true, placeholder: '如 京郊小桂林｜带小狗游山玩水' },
        { key: 'subtitle', label: '副标题', placeholder: '如 旅行灵感 · 宠物友好' },
        { key: 'author', label: '作者昵称', placeholder: '如 带狗狗游山玩水的小分队' },
        { key: 'image', label: '封面图片路径', placeholder: '如 images/trip-lake.svg' },
        { key: 'likeCount', label: '点赞数', type: 'number' },
        { key: 'tags', label: '话题标签', placeholder: '多个用逗号分隔，如 #京郊小桂林,#宠物友好' },
        { key: 'paragraphs', label: '正文段落', type: 'textarea', placeholder: '每行一个段落，段落即正文内容' }
      ]
    },
    destinations: {
      title: '目的地',
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'title', label: '目的地指南', wrap: true },
        { key: 'city', label: '城市' },
        { key: 'price', label: '人均(¥)' },
        { key: 'intro', label: '简介', wrap: true },
        { key: 'highlights', label: '亮点数', format: function (row) { return (row.highlights || []).length; } },
        { key: 'features', label: '贴士数', format: function (row) { return (row.features || []).length; } }
      ],
      form: [
        { key: 'title', label: '指南标题', required: true, placeholder: '如 三亚旅行指南' },
        { key: 'city', label: '城市', required: true, placeholder: '如 三亚' },
        { key: 'image', label: '封面图片路径', placeholder: '如 images/world-sanya.svg' },
        { key: 'price', label: '人均预算(¥)', type: 'number' },
        { key: 'intro', label: '目的地简介', type: 'textarea' },
        { key: 'highlights', label: '行程亮点', type: 'textarea', placeholder: '每行一条亮点' },
        { key: 'features', label: '实用贴士', type: 'textarea', placeholder: '每行一条贴士' }
      ]
    },
    orders: {
      title: '订单',
      columns: [
        { key: 'id', label: '订单号' },
        { key: 'type', label: '类型', tag: true },
        { key: 'title', label: '订单标题', wrap: true },
        { key: 'date', label: '出行日期' },
        { key: 'count', label: '人数/间数' },
        { key: 'price', label: '金额(¥)' },
        { key: 'contact', label: '联系人' },
        { key: 'status', label: '状态', tag: true }
      ],
      form: [
        { key: 'type', label: '订单类型', type: 'select', options: ['机票', '酒店', '火车票', '门票'], required: true },
        { key: 'title', label: '订单标题', required: true },
        { key: 'date', label: '出行日期', type: 'date' },
        { key: 'count', label: '人数/间数', type: 'number' },
        { key: 'price', label: '金额(¥)', type: 'number', required: true },
        { key: 'status', label: '订单状态', type: 'select', options: ['待出行', '已完成', '已取消'] },
        { key: 'contact', label: '联系人' },
        { key: 'phone', label: '联系电话' }
      ]
    }
  };

  /* 每个实体独立的列表状态（页码 / 每页条数 / 关键词）与当前页数据缓存 */
  var liuState = {};
  var liuCache = {};
  Object.keys(LIU_ENTITIES).forEach(function (name) {
    liuState[name] = { page: 1, size: 8, kw: '' };
    liuCache[name] = [];
  });

  /* ---------------- 基础工具 ---------------- */
  function liuToast(message) {
    var toast = document.getElementById('liu_ad_toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('liu_show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(function () { toast.classList.remove('liu_show'); }, 1800);
  }

  function liuEscape(text) {
    return String(text === undefined || text === null ? '' : text)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* 统一请求封装：自动携带 token；401 统一拦截跳转登录页；FormData 交给浏览器自动设置 multipart 头 */
  function liuRequest(url, options) {
    options = options || {};
    options.headers = { Authorization: 'Bearer ' + (localStorage.getItem(TOKEN_KEY) || '') };
    if (options.body && !(options.body instanceof FormData)) {
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }
    return fetch(url, options).then(function (response) {
      if (response.status === 401) {
        // 登录态失效：清除全部登录相关键（含旧的用户信息缓存），避免角色分流与登录页互相重定向造成闪屏
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem('liu_user');
        window.location.replace('login.html');
        return { blocked: true };
      }
      return response.json().then(function (result) {
        if (result && result.code !== 0) liuToast(result.msg || '操作失败');
        return result;
      });
    });
  }

  function liuTagClass(value) {
    if (value === '已完成' || value === '直飞') return 'liu_tag liu_tag_green';
    if (value === '待出行' || value === '热门') return 'liu_tag liu_tag_orange';
    if (value === '已取消') return 'liu_tag liu_tag_gray';
    return 'liu_tag';
  }

  /* ---------------- 数据概览 ---------------- */
  /* ECharts 实例缓存：切换视图时需要重新渲染（隐藏容器尺寸为 0） */
  var liuCharts = {};

  function liuRenderCharts(data) {
    if (typeof echarts === 'undefined') return;

    /* 图表一：订单类型分布（环形饼图） */
    var typesEl = document.getElementById('liu_ad_chart_types');
    if (typesEl) {
      liuCharts.types = liuCharts.types || echarts.init(typesEl);
      liuCharts.types.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} 单（{d}%）' },
        legend: { bottom: 0, itemWidth: 12, itemHeight: 12 },
        color: ['#1677ff', '#18b566', '#ff9a2e', '#7b5cff'],
        series: [{
          name: '订单类型',
          type: 'pie',
          radius: ['42%', '66%'],
          center: ['50%', '44%'],
          label: { formatter: '{b}\n{c} 单' },
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          data: data.orderTypes && data.orderTypes.length ? data.orderTypes : [{ name: '暂无订单', value: 1 }]
        }]
      });
    }

    /* 图表二：各城市目的地数量（柱）与人均预算（折线，双轴） */
    var citiesEl = document.getElementById('liu_ad_chart_cities');
    if (citiesEl) {
      var cities = data.destCities || [];
      liuCharts.cities = liuCharts.cities || echarts.init(citiesEl);
      liuCharts.cities.setOption({
        tooltip: { trigger: 'axis' },
        legend: { bottom: 0 },
        grid: { left: 46, right: 52, top: 30, bottom: 40 },
        xAxis: { type: 'category', data: cities.map(function (item) { return item.city; }) },
        yAxis: [
          { type: 'value', name: '数量', minInterval: 1 },
          { type: 'value', name: '人均(¥)', splitLine: { show: false } }
        ],
        series: [
          { name: '目的地数量', type: 'bar', barWidth: 22, itemStyle: { color: '#1677ff', borderRadius: [4, 4, 0, 0] },
            data: cities.map(function (item) { return item.count; }) },
          { name: '人均预算', type: 'line', yAxisIndex: 1, smooth: true, itemStyle: { color: '#ff9a2e' },
            lineStyle: { width: 3 },
            data: cities.map(function (item) { return item.avgPrice; }) }
        ]
      });
    }

    /* 图表三：近 7 天订单量趋势（面积折线图） */
    var trendEl = document.getElementById('liu_ad_chart_trend');
    if (trendEl) {
      var days = data.recentDays || [];
      liuCharts.trend = liuCharts.trend || echarts.init(trendEl);
      liuCharts.trend.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 46, right: 30, top: 30, bottom: 34 },
        xAxis: { type: 'category', boundaryGap: false, data: days.map(function (item) { return item.date; }) },
        yAxis: { type: 'value', minInterval: 1 },
        series: [{
          name: '订单量',
          type: 'line',
          smooth: true,
          symbolSize: 8,
          itemStyle: { color: '#18b566' },
          lineStyle: { width: 3, color: '#18b566' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(24,181,102,0.28)' },
              { offset: 1, color: 'rgba(24,181,102,0.02)' }
            ])
          },
          data: days.map(function (item) { return item.count; })
        }]
      });
    }
  }

  function liuLoadOverview() {
    liuRequest('/api/admin/overview').then(function (result) {
      if (!result || result.code !== 0 || result.blocked) return;
      var data = result.data || {};
      document.getElementById('liu_ad_stat_notes').textContent = data.notes || 0;
      document.getElementById('liu_ad_stat_destinations').textContent = data.destinations || 0;
      document.getElementById('liu_ad_stat_orders').textContent = data.orders || 0;
      document.getElementById('liu_ad_stat_revenue').textContent = data.revenue || 0;
      document.getElementById('liu_ad_stat_pending').textContent = data.pending || 0;
      liuRenderCharts(data);   // 图表由统计接口真实数据驱动
    });
  }

  /* ---------------- 列表渲染 ---------------- */
  function liuRenderHead(entity) {
    var tr = document.getElementById('liu_ad_thead_' + entity);
    var config = LIU_ENTITIES[entity];
    tr.innerHTML = config.columns.map(function (column) {
      return '<th>' + column.label + '</th>';
    }).join('') + '<th>操作</th>';
  }

  function liuRenderList(entity) {
    var state = liuState[entity];
    var config = LIU_ENTITIES[entity];
    var query = '?page=' + state.page + '&size=' + state.size + '&kw=' + encodeURIComponent(state.kw);
    liuRequest('/api/admin/' + entity + query).then(function (result) {
      if (!result || result.blocked) return;
      if (result.code !== 0) return;
      var data = result.data;
      liuCache[entity] = data.list;
      var tbody = document.getElementById('liu_ad_tbody_' + entity);
      if (!data.list.length) {
        tbody.innerHTML = '<tr><td colspan="' + (config.columns.length + 1) + '" class="liu_empty">暂无数据</td></tr>';
      } else {
        tbody.innerHTML = data.list.map(function (row) {
          var cells = config.columns.map(function (column) {
            var content = column.format ? column.format(row) : row[column.key];
            if (column.tag) content = '<span class="' + liuTagClass(content) + '">' + liuEscape(content) + '</span>';
            return '<td' + (column.wrap ? ' class="liu_wrap"' : '') + '>' + content + '</td>';
          }).join('');
          return '<tr data-id="' + liuEscape(row.id) + '">' + cells +
            '<td class="liu_td_actions">' +
            '<button type="button" data-edit="' + liuEscape(row.id) + '">编辑</button>' +
            '<button type="button" class="liu_danger" data-delete="' + liuEscape(row.id) + '">删除</button>' +
            '</td></tr>';
        }).join('');
      }
      document.getElementById('liu_ad_info_' + entity).textContent =
        '共 ' + data.total + ' 条 / 第 ' + data.page + ' / ' + data.pages + ' 页';

      /* 分页控件 */
      var pager = document.getElementById('liu_ad_pager_' + entity);
      pager.innerHTML =
        '<button type="button" data-page="prev"' + (data.page <= 1 ? ' disabled' : '') + '>上一页</button>' +
        '<span>' + data.page + ' / ' + data.pages + '</span>' +
        '<button type="button" data-page="next"' + (data.page >= data.pages ? ' disabled' : '') + '>下一页</button>';
    });
  }

  function liuLoadEntity(entity) {
    liuRenderHead(entity);
    liuRenderList(entity);
  }

  /* ---------------- 新增 / 编辑弹窗 ---------------- */
  var liuModal = { entity: null, editingId: null };
  var liuActiveView = 'overview';

  function liuOpenModal(entity, row) {
    var config = LIU_ENTITIES[entity];
    liuModal.entity = entity;
    liuModal.editingId = row ? row.id : null;
    document.getElementById('liu_ad_modal_title').textContent = (row ? '编辑' : '新增') + config.title;

    var form = document.getElementById('liu_ad_form');
    form.innerHTML = '<div class="liu_ad_form_grid">' + config.form.map(function (field) {
      var value = row ? (row[field.key] === undefined ? '' : row[field.key]) : '';
      if (field.key === 'tags' && Array.isArray(value)) value = value.join(',');
      var required = field.required ? '<i>*</i>' : '';
      var control;
      if (field.type === 'select') {
        control = '<select name="' + field.key + '">' + field.options.map(function (option) {
          return '<option value="' + option + '"' + (value === option ? ' selected' : '') + '>' + option + '</option>';
        }).join('') + '</select>';
      } else if (field.type === 'textarea') {
        control = '<textarea name="' + field.key + '" placeholder="' + (field.placeholder || '') + '">' + liuEscape(value) + '</textarea>';
      } else {
        control = '<input type="' + (field.type || 'text') + '" name="' + field.key + '" value="' + liuEscape(value) +
          '" placeholder="' + (field.placeholder || '') + '">';
      }
      return '<div class="liu_ad_form_row"><label>' + field.label + required + '</label>' + control + '</div>';
    }).join('') + '</div>';

    document.getElementById('liu_ad_mask').classList.add('liu_show');
  }

  function liuCloseModal() {
    document.getElementById('liu_ad_mask').classList.remove('liu_show');
    liuModal.entity = null;
    liuModal.editingId = null;
  }

  function liuSaveModal() {
    if (!liuModal.entity) return;
    var entity = liuModal.entity;
    var config = LIU_ENTITIES[entity];
    var form = document.getElementById('liu_ad_form');
    var body = {};
    var missing = null;
    config.form.forEach(function (field) {
      var control = form.elements[field.key];
      if (!control) return;
      var value = control.value.trim();
      if (field.required && !value && missing === null) missing = field.label;
      body[field.key] = value;
    });
    if (missing) { liuToast('请填写' + missing); return; }

    var editing = liuModal.editingId;
    var request = editing
      ? liuRequest('/api/admin/' + entity + '/' + encodeURIComponent(editing), { method: 'PUT', body: body })
      : liuRequest('/api/admin/' + entity, { method: 'POST', body: body });

    request.then(function (result) {
      if (!result || result.blocked || result.code !== 0) return;
      liuToast(editing ? '修改成功' : '新增成功');
      liuCloseModal();
      liuRenderList(entity);
    });
  }

  /* ---------------- AI 知识库管理（原 kb.html 页面功能整合） ---------------- */

  /* 按扩展名取图标 */
  function liuKbExtIcon(name) {
    if (/\.pdf$/i.test(name)) return '📕';
    if (/\.md$/i.test(name)) return '📘';
    return '📄';
  }

  /* 文件大小格式化 */
  function liuKbFmtSize(size) {
    return size >= 1024 * 1024 ? (size / 1024 / 1024).toFixed(1) + 'MB' : Math.max(1, Math.round(size / 1024)) + 'KB';
  }

  /* 加载知识库文件列表 */
  function liuKbLoadList() {
    var listEl = document.getElementById('liu_ad_kb_list');
    liuRequest('/api/kb/files').then(function (result) {
      if (!result || result.blocked || result.code !== 0) return;
      console.log('[KB] 知识库列表：', result);
      var files = result.data || [];
      if (!files.length) {
        listEl.innerHTML = '<div class="liu_ad_kb_empty">知识库还是空的，先上传一个文件试试吧～</div>';
        return;
      }
      listEl.innerHTML = files.map(function (f) {
        return '<div class="liu_ad_kb_item" data-id="' + liuEscape(f.id) + '">' +
          '<span class="liu_ad_kb_item_icon">' + liuKbExtIcon(f.name) + '</span>' +
          '<div class="liu_ad_kb_item_info"><b>' + liuEscape(f.name) + '</b>' +
          '<small>' + liuKbFmtSize(f.size) + ' · 解析 ' + f.chars + ' 字 · ' + f.chunks + ' 个知识片段 · ' + liuEscape(f.uploadedAt) + '</small></div>' +
          '<button type="button" class="liu_ad_kb_del">删除</button></div>';
      }).join('');
    });
  }

  /* 上传并解析知识库文件（multipart，字段名 file） */
  function liuKbUpload(file) {
    if (!file) return;
    var statusEl = document.getElementById('liu_ad_kb_status');
    statusEl.textContent = '正在上传并解析「' + file.name + '」…';
    console.log('[KB] 开始上传：', file.name, file.size + 'B');
    var form = new FormData();
    form.append('file', file);
    liuRequest('/api/kb/upload', { method: 'POST', body: form }).then(function (result) {
      if (!result || result.blocked) return;
      console.log('[KB] 上传结果：', result);
      if (result.code === 0) {
        statusEl.textContent = '✅ 解析成功：' + result.data.name + '（' + result.data.chars + ' 字 → ' + result.data.chunks + ' 个片段）';
        liuToast('上传并解析成功');
        liuKbLoadList();
      } else {
        statusEl.textContent = '❌ ' + (result.msg || '上传失败');
      }
    });
  }

  /* 知识库区块事件绑定（上传 / 拖拽 / 示例 / 刷新 / 删除） */
  function liuBindKb() {
    var fileInput = document.getElementById('liu_ad_kb_file');
    var uploadBox = document.getElementById('liu_ad_kb_upload');
    var listEl = document.getElementById('liu_ad_kb_list');

    fileInput.addEventListener('change', function () {
      liuKbUpload(fileInput.files[0]);
      fileInput.value = '';
    });
    uploadBox.addEventListener('dragover', function (e) { e.preventDefault(); uploadBox.classList.add('liu_drag'); });
    uploadBox.addEventListener('dragleave', function () { uploadBox.classList.remove('liu_drag'); });
    uploadBox.addEventListener('drop', function (e) {
      e.preventDefault();
      uploadBox.classList.remove('liu_drag');
      liuKbUpload(e.dataTransfer.files[0]);
    });

    listEl.addEventListener('click', function (e) {
      var delButton = e.target.closest('.liu_ad_kb_del');
      if (!delButton) return;
      var id = delButton.closest('.liu_ad_kb_item').getAttribute('data-id');
      if (!window.confirm('确定要删除这个知识库文件吗？')) return;
      liuRequest('/api/kb/files/' + encodeURIComponent(id), { method: 'DELETE' }).then(function (result) {
        if (!result || result.blocked) return;
        console.log('[KB] 删除结果：', result);
        if (result.code === 0) { liuToast('删除成功'); liuKbLoadList(); }
        else liuToast(result.msg || '删除失败');
      });
    });

    document.getElementById('liu_ad_kb_sample_btn').addEventListener('click', function () {
      liuRequest('/api/kb/sample', { method: 'POST' }).then(function (result) {
        if (!result || result.blocked) return;
        console.log('[KB] 示例文档：', result);
        liuToast(result.msg || '操作完成');
        liuKbLoadList();
      });
    });
    document.getElementById('liu_ad_kb_refresh_btn').addEventListener('click', liuKbLoadList);
  }

  /* ---------------- 事件绑定 ---------------- */
  document.addEventListener('DOMContentLoaded', function () {
    /* 1. 登录态校验：无 token 时清理残留用户缓存并跳转登录页 */
    var token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      localStorage.removeItem('liu_user');
      window.location.replace('login.html');
      return;
    }
    liuRequest('/api/user/me').then(function (result) {
      if (!result || result.blocked) return;
      if (result.code !== 0) return;
      // 角色校验：普通用户不能进入后台管理页面，重定向回前台个人中心
      if (result.data.role !== 'admin') {
        window.location.replace('index.html');
        return;
      }
      document.getElementById('liu_ad_welcome').textContent = '欢迎，' + result.data.name + '（' + result.data.username + '）';
    });

    liuLoadOverview();
    Object.keys(LIU_ENTITIES).forEach(liuLoadEntity);
    liuBindKb();
    liuKbLoadList();   // 知识库列表初始加载（视图隐藏时预取，切换即显示）

    /* 2. 侧边导航切换 */
    document.querySelectorAll('.liu_ad_nav').forEach(function (button) {
      button.addEventListener('click', function () {
        document.querySelectorAll('.liu_ad_nav').forEach(function (item) { item.classList.remove('liu_active'); });
        button.classList.add('liu_active');
        liuActiveView = button.dataset.view;
        document.querySelectorAll('.liu_ad_view').forEach(function (view) { view.classList.remove('liu_active'); });
        document.getElementById('liu_ad_view_' + liuActiveView).classList.add('liu_active');
        if (liuActiveView === 'overview') {
          liuLoadOverview();
          /* 重新显示后刷新图表尺寸（隐藏容器尺寸为 0 会导致图表不渲染） */
          setTimeout(function () {
            Object.keys(liuCharts).forEach(function (key) { liuCharts[key].resize(); });
          }, 50);
        }
        if (liuActiveView === 'kb') liuKbLoadList();   // 切换到知识库管理时刷新列表
      });
    });

    /* 窗口尺寸变化时同步刷新图表 */
    window.addEventListener('resize', function () {
      Object.keys(liuCharts).forEach(function (key) { liuCharts[key].resize(); });
    });

    /* 3. 搜索与重置 */
    document.querySelectorAll('[data-search]').forEach(function (button) {
      button.addEventListener('click', function () {
        var entity = button.dataset.search;
        var input = document.getElementById('liu_ad_search_' + entity);
        liuState[entity].kw = input.value.trim();
        liuState[entity].page = 1;
        liuRenderList(entity);
      });
    });
    document.querySelectorAll('[data-reset]').forEach(function (button) {
      button.addEventListener('click', function () {
        var entity = button.dataset.reset;
        document.getElementById('liu_ad_search_' + entity).value = '';
        liuState[entity] = { page: 1, size: 8, kw: '' };
        liuRenderList(entity);
      });
    });
    /* 搜索框回车触发 */
    document.querySelectorAll('.liu_ad_search').forEach(function (input) {
      input.addEventListener('keydown', function (event) {
        if (event.key !== 'Enter') return;
        var entity = input.id.replace('liu_ad_search_', '');
        liuState[entity].kw = input.value.trim();
        liuState[entity].page = 1;
        liuRenderList(entity);
      });
    });

    /* 4. 新增按钮 */
    document.querySelectorAll('[data-add]').forEach(function (button) {
      button.addEventListener('click', function () { liuOpenModal(button.dataset.add, null); });
    });

    /* 5. 表格内：编辑 / 删除 / 分页（事件委托） */
    document.querySelectorAll('.liu_ad_table_wrap').forEach(function (wrap) {
      wrap.addEventListener('click', function (event) {
        var entity = wrap.querySelector('tbody').id.replace('liu_ad_tbody_', '');
        var editButton = event.target.closest('[data-edit]');
        var deleteButton = event.target.closest('[data-delete]');
        if (editButton) {
          var rowId = editButton.dataset.edit;
          /* 从当前页数据缓存中取出原始数据用于编辑回显 */
          var row = liuCache[entity].filter(function (item) { return String(item.id) === rowId; })[0];
          if (row) liuOpenModal(entity, row);
        }
        if (deleteButton) {
          if (!window.confirm('确定删除这条数据吗？删除后不可恢复。')) return;
          liuRequest('/api/admin/' + entity + '/' + encodeURIComponent(deleteButton.dataset.delete), { method: 'DELETE' })
            .then(function (result) {
              if (!result || result.blocked || result.code !== 0) return;
              liuToast('删除成功');
              liuRenderList(entity);
            });
        }
      });
    });
    document.querySelectorAll('.liu_ad_pager').forEach(function (pager) {
      pager.addEventListener('click', function (event) {
        var entity = pager.id.replace('liu_ad_pager_', '');
        var button = event.target.closest('[data-page]');
        if (!button || button.disabled) return;
        var state = liuState[entity];
        if (button.dataset.page === 'prev') state.page = Math.max(1, state.page - 1);
        if (button.dataset.page === 'next') state.page += 1;
        liuRenderList(entity);
      });
    });

    /* 6. 弹窗：取消 / 保存 / 遮罩点击关闭 */
    document.getElementById('liu_ad_cancel').addEventListener('click', liuCloseModal);
    document.getElementById('liu_ad_save').addEventListener('click', liuSaveModal);
    document.getElementById('liu_ad_mask').addEventListener('click', function (event) {
      if (event.target === this) liuCloseModal();
    });

    /* 7. 退出登录：清除全部登录相关键后回登录页 */
    document.getElementById('liu_ad_logout').addEventListener('click', function () {
      liuRequest('/api/user/logout', { method: 'POST' }).then(function () {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem('liu_user');
        window.location.replace('login.html');
      });
    });
  });
})();
