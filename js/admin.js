/**
 * 去哪儿旅行网页仿制项目 - 后台管理页面交互脚本
 * 作者：刘丁荣  学号：24002120516  时间：2026-12-17
 *
 * 功能：
 *   1. 登录态校验：页面加载时通过 GET /api/user/me 校验 token，未登录跳转 login.html
 *   2. 数据概览：调用 GET /api/admin/overview 渲染统计卡片与五张 ECharts 图表
 *   3. 七实体（旅行笔记 notes / 注册用户 users / 商品四类 flights·hotels·tickets·trains / 订单 orders）
 *      的分页列表、关键词搜索、新增、编辑、删除，统一调用 /api/admin/:entity 系列接口；
 *      实体与前台内容一一对应：商品对应 list 页四页签与 detail 信息卡，订单对应 trip 页我的行程/全部订单
 *   4. AI 知识库管理（原 kb.html 页面功能整合）：文件上传解析、示例文档、列表与删除，
 *      调用 /api/kb/upload|files|sample|files/:id 接口
 *   5. 所有请求自动携带 Authorization: Bearer <token>，遇到 401 统一拦截跳转登录页
 */
(function () {
  'use strict';

  var TOKEN_KEY = 'liu_token';

  /* ---------------- 实体配置：表格列与表单字段（与前台内容对齐：笔记 / 用户） ---------------- */
  var LIU_ENTITIES = {
    notes: {
      title: '笔记',
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'image', label: '封面', format: function (row) {
            return row.image ? '<img class="liu_ad_thumb" src="' + liuEscape(row.image) + '" alt="封面">' : '—';
          } },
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
        { key: 'image', label: '封面图片', type: 'image' },
        { key: 'likeCount', label: '点赞数', type: 'number' },
        { key: 'tags', label: '话题标签', placeholder: '多个用逗号分隔，如 #京郊小桂林,#宠物友好' },
        { key: 'paragraphs', label: '正文段落', type: 'textarea', placeholder: '每行一个段落，段落即正文内容' }
      ]
    },
    users: {
      title: '用户',
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'username', label: '用户名' },
        { key: 'name', label: '姓名/昵称', wrap: true },
        { key: 'phone', label: '手机号' },
        { key: 'role', label: '角色', tag: true },
        { key: 'createdAt', label: '注册日期' }
      ],
      form: [
        { key: 'username', label: '用户名', required: true, placeholder: '3-20 位字母、数字或下划线' },
        { key: 'password', label: '密码', placeholder: '新增默认 123456；修改留空表示不更改' },
        { key: 'name', label: '姓名/昵称' },
        { key: 'phone', label: '手机号', placeholder: '11 位手机号' },
        { key: 'role', label: '角色', type: 'select', options: ['user', 'admin'] },
        { key: 'createdAt', label: '注册日期', placeholder: '如 2026-12-05，留空默认今天' }
      ]
    },
    /* 商品四实体：前台 list 页四页签与 detail 页机票/火车票信息卡的数据源，后台改动前台立即显示 */
    flights: {
      title: '机票航班',
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'code', label: '航班号' },
        { key: 'airline', label: '航空公司', wrap: true },
        { key: 'route', label: '航线', format: function (row) { return row.from + ' → ' + row.to; }, wrap: true },
        { key: 'depart', label: '起飞' },
        { key: 'arrive', label: '到达' },
        { key: 'duration', label: '时长' },
        { key: 'price', label: '票价' },
        { key: 'seats', label: '余票' },
        { key: 'tag', label: '标签', tag: true }
      ],
      form: [
        { key: 'airline', label: '航空公司', required: true, placeholder: '如 中国南方航空' },
        { key: 'code', label: '航班号', required: true, placeholder: '如 CZ6749' },
        { key: 'from', label: '出发城市', required: true, placeholder: '如 北京大兴' },
        { key: 'to', label: '到达城市', required: true, placeholder: '如 三亚凤凰' },
        { key: 'depart', label: '起飞时间', placeholder: '如 07:20' },
        { key: 'arrive', label: '到达时间', placeholder: '如 11:05' },
        { key: 'duration', label: '飞行时长', placeholder: '如 3小时45分' },
        { key: 'price', label: '票价（元）', type: 'number' },
        { key: 'original', label: '原价（元）', type: 'number' },
        { key: 'plane', label: '机型', placeholder: '如 空客A330' },
        { key: 'tag', label: '标签', placeholder: '如 直飞 / 特价' },
        { key: 'seats', label: '余票（张）', type: 'number' }
      ]
    },
    hotels: {
      title: '酒店住宿',
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'image', label: '图片', format: function (row) {
            return row.image ? '<img class="liu_ad_thumb" src="' + liuEscape(row.image) + '" alt="酒店图">' : '—';
          } },
        { key: 'name', label: '酒店名称', wrap: true },
        { key: 'city', label: '城市' },
        { key: 'star', label: '星级' },
        { key: 'price', label: '价格' },
        { key: 'score', label: '评分' },
        { key: 'comments', label: '评论数' },
        { key: 'tags', label: '标签', format: function (row) { return (row.tags || []).join(' '); }, wrap: true }
      ],
      form: [
        { key: 'name', label: '酒店名称', required: true, placeholder: '如 三亚亚龙湾海景度假酒店' },
        { key: 'city', label: '城市', placeholder: '如 三亚' },
        { key: 'image', label: '酒店图片', type: 'image' },
        { key: 'star', label: '星级', type: 'number', placeholder: '如 5' },
        { key: 'price', label: '价格（元/晚）', type: 'number' },
        { key: 'score', label: '评分', type: 'number', placeholder: '如 4.8' },
        { key: 'comments', label: '评论数', type: 'number' },
        { key: 'tags', label: '标签', placeholder: '多个用逗号分隔，如 海景,亲子' },
        { key: 'address', label: '地址', placeholder: '如 亚龙湾国家旅游度假区' },
        { key: 'desc', label: '简介', type: 'textarea', placeholder: '一句话介绍酒店亮点' }
      ]
    },
    tickets: {
      title: '门票玩乐',
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'image', label: '图片', format: function (row) {
            return row.image ? '<img class="liu_ad_thumb" src="' + liuEscape(row.image) + '" alt="景点图">' : '—';
          } },
        { key: 'name', label: '景点名称', wrap: true },
        { key: 'city', label: '城市' },
        { key: 'category', label: '类别' },
        { key: 'price', label: '票价' },
        { key: 'score', label: '评分' },
        { key: 'sales', label: '已售' },
        { key: 'tag', label: '标签', tag: true }
      ],
      form: [
        { key: 'name', label: '景点名称', required: true, placeholder: '如 三亚亚特兰蒂斯水世界' },
        { key: 'city', label: '城市', placeholder: '如 三亚' },
        { key: 'category', label: '类别', placeholder: '如 水乐园 / 动植物园' },
        { key: 'image', label: '景点图片', type: 'image' },
        { key: 'price', label: '票价（元）', type: 'number' },
        { key: 'score', label: '评分', type: 'number', placeholder: '如 4.9' },
        { key: 'sales', label: '已售数量', type: 'number' },
        { key: 'tag', label: '标签', placeholder: '如 热门 / 亲子首选' }
      ]
    },
    trains: {
      title: '火车票',
      columns: [
        { key: 'id', label: 'ID' },
        { key: 'code', label: '车次' },
        { key: 'type', label: '类型', tag: true },
        { key: 'route', label: '区间', format: function (row) { return row.from + ' → ' + row.to; }, wrap: true },
        { key: 'depart', label: '发车' },
        { key: 'arrive', label: '到达' },
        { key: 'duration', label: '历时' },
        { key: 'price', label: '票价' },
        { key: 'seats', label: '余票' }
      ],
      form: [
        { key: 'code', label: '车次', required: true, placeholder: '如 G101' },
        { key: 'type', label: '类型', type: 'select', options: ['高铁', '动车', '普通'] },
        { key: 'from', label: '出发站', required: true, placeholder: '如 北京南' },
        { key: 'to', label: '到达站', required: true, placeholder: '如 上海虹桥' },
        { key: 'depart', label: '发车时间', placeholder: '如 06:43' },
        { key: 'arrive', label: '到达时间', placeholder: '如 12:40' },
        { key: 'duration', label: '历时', placeholder: '如 5小时57分' },
        { key: 'price', label: '二等座票价（元）', type: 'number' },
        { key: 'seats', label: '余票（张）', type: 'number' }
      ]
    },
    /* 订单实体：前台 trip 页「我的行程 / 全部订单」数据源，后台改状态前台立即显示 */
    orders: {
      title: '订单',
      columns: [
        { key: 'id', label: '订单号' },
        { key: 'type', label: '类型', tag: true },
        { key: 'title', label: '订单标题', wrap: true },
        { key: 'date', label: '出行日期' },
        { key: 'count', label: '份数' },
        { key: 'price', label: '金额' },
        { key: 'status', label: '状态', tag: true },
        { key: 'contact', label: '联系人' },
        { key: 'phone', label: '联系电话' }
      ],
      form: [
        { key: 'type', label: '类型', type: 'select', options: ['机票', '酒店', '门票', '火车票'] },
        { key: 'title', label: '订单标题', required: true, placeholder: '如 三亚亚龙湾海景度假酒店' },
        { key: 'date', label: '出行日期', placeholder: '如 2026-12-20' },
        { key: 'count', label: '份数', type: 'number' },
        { key: 'price', label: '金额（元）', type: 'number' },
        { key: 'status', label: '状态', type: 'select', options: ['待出行', '已完成', '已取消'] },
        { key: 'contact', label: '联系人', placeholder: '如 刘丁荣' },
        { key: 'phone', label: '联系电话', placeholder: '如 138****5166' }
      ]
    }
  };

  /* 每个实体独立的列表状态（页码 / 每页条数 / 关键词）与当前页数据缓存；用户管理一页显示全部（上限 50） */
  var liuState = {};
  var liuCache = {};
  Object.keys(LIU_ENTITIES).forEach(function (name) {
    liuState[name] = { page: 1, size: name === 'users' ? 50 : 8, kw: '' };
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

    /* 图表一：用户角色分布（环形饼图） */
    var typesEl = document.getElementById('liu_ad_chart_types');
    if (typesEl) {
      liuCharts.types = liuCharts.types || echarts.init(typesEl);
      liuCharts.types.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} 人（{d}%）' },
        legend: { bottom: 0, itemWidth: 12, itemHeight: 12 },
        color: ['#1677ff', '#18b566'],
        series: [{
          name: '用户角色',
          type: 'pie',
          radius: ['42%', '66%'],
          center: ['50%', '44%'],
          label: { formatter: '{b}\n{c} 人' },
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          data: data.roleStats && data.roleStats.length ? data.roleStats : [{ name: '暂无用户', value: 1 }]
        }]
      });
    }

    /* 图表二：用户注册月度分布（柱状图，按注册月份聚合） */
    var citiesEl = document.getElementById('liu_ad_chart_cities');
    if (citiesEl) {
      var cities = data.regStats || [];
      liuCharts.cities = liuCharts.cities || echarts.init(citiesEl);
      liuCharts.cities.setOption({
        tooltip: { trigger: 'axis', formatter: '{b}: {c} 人注册' },
        grid: { left: 46, right: 30, top: 30, bottom: 34 },
        xAxis: { type: 'category', data: cities.map(function (item) { return item.name; }), axisLabel: { interval: 0 } },
        yAxis: { type: 'value', name: '注册人数', minInterval: 1 },
        series: [{
          name: '注册人数',
          type: 'bar',
          barWidth: 60,
          itemStyle: { color: '#1677ff', borderRadius: [4, 4, 0, 0] },
          data: cities.map(function (item) { return item.value; })
        }]
      });
    }

    /* 图表三：旅行笔记点赞数（柱状图，点赞数在前台 trip 页卡片上可见） */
    var trendEl = document.getElementById('liu_ad_chart_trend');
    if (trendEl) {
      var orderStats = data.orderStats || [];
      liuCharts.trend = liuCharts.trend || echarts.init(trendEl);
      liuCharts.trend.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} 单（{d}%）' },
        legend: { bottom: 0, itemWidth: 12, itemHeight: 12 },
        color: ['#1677ff', '#18b566', '#ff9a2e', '#e0533d'],
        series: [{
          name: '订单状态',
          type: 'pie',
          radius: ['42%', '66%'],
          center: ['50%', '44%'],
          label: { formatter: '{b}\n{c} 单' },
          itemStyle: { borderRadius: 6, borderColor: '#fff', borderWidth: 2 },
          data: orderStats.length ? orderStats : [{ name: '暂无订单', value: 1 }]
        }]
      });
    }

    /* 图表四：在售商品库存（柱状图——list 页四页签商品：机票/酒店/门票/火车票） */
    var productsEl = document.getElementById('liu_ad_chart_products');
    if (productsEl) {
      var productStats = data.productStats || [];
      liuCharts.products = liuCharts.products || echarts.init(productsEl);
      liuCharts.products.setOption({
        tooltip: { trigger: 'axis', formatter: '{b}: {c} 条在售' },
        grid: { left: 56, right: 30, top: 30, bottom: 34 },
        xAxis: { type: 'category', data: productStats.map(function (item) { return item.name; }), axisLabel: { interval: 0 } },
        yAxis: { type: 'value', name: '在售商品', minInterval: 1 },
        series: [{
          name: '在售商品',
          type: 'bar',
          barWidth: 46,
          itemStyle: { color: '#2f8bff', borderRadius: [4, 4, 0, 0] },
          data: productStats.map(function (item) { return item.value; })
        }]
      });
    }
  }

  function liuLoadOverview() {
    /* 欢迎信息：当前管理员姓名（来自登录缓存）与当天日期 */
    var welcomeName = document.getElementById('liu_ad_welcome_name');
    var welcomeDate = document.getElementById('liu_ad_welcome_date');
    if (welcomeName) {
      try { welcomeName.textContent = (JSON.parse(localStorage.getItem('liu_user') || '{}').name) || '管理员'; } catch (e) { welcomeName.textContent = '管理员'; }
    }
    if (welcomeDate) {
      var now = new Date();
      welcomeDate.textContent = now.getFullYear() + ' 年 ' + (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日';
    }
    liuRequest('/api/admin/overview').then(function (result) {
      if (!result || result.code !== 0 || result.blocked) return;
      var data = result.data || {};
      document.getElementById('liu_ad_stat_notes').textContent = data.notes || 0;
      document.getElementById('liu_ad_stat_users').textContent = data.users || 0;
      document.getElementById('liu_ad_stat_admins').textContent = data.admins || 0;
      document.getElementById('liu_ad_stat_kbfiles').textContent = data.kbFiles || 0;
      document.getElementById('liu_ad_stat_kbchunks').textContent = data.kbChunks || 0;
      document.getElementById('liu_ad_stat_orders').textContent = data.ordersTotal || 0;
      document.getElementById('liu_ad_stat_products').textContent = data.productsTotal || 0;
      liuRenderCharts(data);   // 图表由统计接口真实数据驱动
    });
  }

  /* ---------------- 列表渲染 ---------------- */
  function liuRenderHead(entity) {
    var tr = document.getElementById('liu_ad_thead_' + entity);
    if (!tr) return;   // 笔记为卡片布局，无表头
    var config = LIU_ENTITIES[entity];
    tr.innerHTML = config.columns.map(function (column) {
      return '<th>' + column.label + '</th>';
    }).join('') + '<th>操作</th>';
  }

  /* 笔记卡片：封面图 + 标题/副标题 + 作者与数据 + 话题标签 + 编辑/删除，板块式纵向排布 */
  function liuRenderNoteCards(list) {
    var wrap = document.getElementById('liu_ad_note_cards');
    if (!wrap) return;
    if (!list.length) {
      wrap.innerHTML = '<div class="liu_empty">暂无笔记</div>';
      return;
    }
    wrap.innerHTML = list.map(function (row) {
      var tags = (row.tags || []).map(function (tag) {
        return '<span class="liu_tag">' + liuEscape(tag) + '</span>';
      }).join('');
      var cover = row.image
        ? '<img class="liu_ad_note_cover" src="' + liuEscape(row.image) + '" alt="封面">'
        : '<div class="liu_ad_note_cover liu_ad_note_cover_empty">暂无封面</div>';
      return '<div class="liu_ad_note_card" data-id="' + liuEscape(row.id) + '">' +
        cover +
        '<div class="liu_ad_note_body">' +
        '<b class="liu_ad_note_title">' + liuEscape(row.title || '未命名笔记') + '</b>' +
        (row.subtitle ? '<span class="liu_ad_note_sub">' + liuEscape(row.subtitle) + '</span>' : '') +
        '<div class="liu_ad_note_meta">' +
        '<span>✍ ' + liuEscape(row.author || '佚名') + '</span>' +
        '<span>❤ ' + (row.likeCount || 0) + ' 赞</span>' +
        '<span>¶ ' + (row.paragraphs || []).length + ' 段</span>' +
        '</div>' +
        (tags ? '<div class="liu_ad_note_tags">' + tags + '</div>' : '') +
        '</div>' +
        '<div class="liu_ad_note_actions">' +
        '<button type="button" data-edit="' + liuEscape(row.id) + '">编辑</button>' +
        '<button type="button" class="liu_danger" data-delete="' + liuEscape(row.id) + '">删除</button>' +
        '</div>' +
        '</div>';
    }).join('');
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
      /* 笔记管理：卡片板块布局；用户管理：表格布局 */
      if (entity === 'notes') {
        liuRenderNoteCards(data.list);
      } else {
        var tbody = document.getElementById('liu_ad_tbody_' + entity);
        if (!data.list.length) {
          tbody.innerHTML = '<tr><td colspan="' + (config.columns.length + 1) + '" class="liu_empty">暂无数据</td></tr>';
        } else {
          tbody.innerHTML = data.list.map(function (row) {
            var cells = config.columns.map(function (column) {
              var content = column.format ? column.format(row) : row[column.key];
              if (content === undefined || content === null || content === '') content = '—';   // 空值统一占位显示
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
      }
      document.getElementById('liu_ad_info_' + entity).textContent =
        '共 ' + data.total + ' 条 / 第 ' + data.page + ' / ' + data.pages + ' 页';

      /* 分页控件：单页数据时隐藏翻页按钮，仅保留统计信息 */
      var pager = document.getElementById('liu_ad_pager_' + entity);
      pager.innerHTML = data.pages <= 1 ? '' :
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
    form.innerHTML = '<div class="liu_ad_form_col">' + config.form.map(function (field) {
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
      } else if (field.type === 'image') {
        /* 封面图片：预览 + 选择文件即时上传（POST /api/admin/upload），路径存入隐藏域随表单保存 */
        control = '<div class="liu_ad_img_picker' + (value ? '' : ' liu_ad_img_picker_empty') + '">' +
          '<img class="liu_ad_img_preview" src="' + liuEscape(value) + '" alt="封面预览">' +
          '<input type="file" accept="image/png,image/jpeg,image/gif,image/svg+xml,image/webp" data-target="' + field.key + '">' +
          '<span class="liu_ad_img_status"></span></div>' +
          '<input type="hidden" name="' + field.key + '" value="' + liuEscape(value) + '">';
      } else {
        control = '<input type="' + (field.type || 'text') + '" name="' + field.key + '" value="' + liuEscape(value) +
          '" placeholder="' + (field.placeholder || '') + '">';
      }
      /* 弹窗表单统一纵向单列排版，全部字段自上而下排列 */
      return '<div class="liu_ad_form_row"><label>' + field.label + required + '</label>' + control + '</div>';
    }).join('') + '</div>';

    /* 封面图片上传：选择文件后即时上传并回填预览与隐藏域，保存时随表单提交路径 */
    form.querySelectorAll('input[type=file]').forEach(function (input) {
      input.addEventListener('change', function () {
        var file = input.files && input.files[0];
        if (!file) return;
        var picker = input.closest('.liu_ad_img_picker');
        var status = picker.querySelector('.liu_ad_img_status');
        status.textContent = '上传中…';
        var fd = new FormData();
        fd.append('file', file);
        liuRequest('/api/admin/upload', { method: 'POST', body: fd }).then(function (result) {
          if (result && result.code === 0) {
            form.elements[input.dataset.target].value = result.data.path;
            picker.classList.remove('liu_ad_img_picker_empty');
            picker.querySelector('.liu_ad_img_preview').src = result.data.path;
            status.textContent = '✅ 已上传';
          } else {
            status.textContent = '❌ ' + ((result && result.msg) || '上传失败');
          }
        });
      });
    });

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

  /* 知识库列表分页状态（服务端分页：page/size/kw 与 notes/users 同风格） */
  var liuKbPage = 1;
  var KB_PAGE_SIZE = 5;

  /* 加载知识库文件列表（带搜索关键词与分页：GET /api/kb/files?page=&size=&kw=） */
  function liuKbLoadList() {
    var listEl = document.getElementById('liu_ad_kb_list');
    var searchEl = document.getElementById('liu_ad_kb_search');
    var kw = searchEl ? searchEl.value.trim() : '';
    var query = '?page=' + liuKbPage + '&size=' + KB_PAGE_SIZE + (kw ? '&kw=' + encodeURIComponent(kw) : '');
    liuRequest('/api/kb/files' + query).then(function (result) {
      if (!result || result.blocked || result.code !== 0) return;
      console.log('[KB] 知识库列表：', result);
      var data = result.data || {};
      var files = data.list || [];
      if (!files.length) {
        listEl.innerHTML = '<div class="liu_ad_kb_empty">' + (kw ? '没有匹配「' + liuEscape(kw) + '」的文件' : '知识库还是空的，先上传一个文件试试吧～') + '</div>';
      } else {
        listEl.innerHTML = files.map(function (f) {
          return '<div class="liu_ad_kb_item" data-id="' + liuEscape(f.id) + '">' +
            '<span class="liu_ad_kb_item_icon">' + liuKbExtIcon(f.name) + '</span>' +
            '<div class="liu_ad_kb_item_info"><b>' + liuEscape(f.name) + '</b>' +
            '<small>' + liuKbFmtSize(f.size) + ' · 解析 ' + f.chars + ' 字 · ' + f.chunks + ' 个知识片段 · ' + liuEscape(f.uploadedAt) + '</small></div>' +
            '<button type="button" class="liu_ad_kb_edit">编辑</button>' +
            '<button type="button" class="liu_ad_kb_del">删除</button></div>';
        }).join('');
      }
      /* 分页信息与翻页按钮（单页时仅显示统计） */
      var pager = document.getElementById('liu_ad_pager_kb');
      if (pager) {
        pager.innerHTML = data.pages <= 1 ? '' :
          '<button type="button" data-page="prev"' + (data.page <= 1 ? ' disabled' : '') + '>上一页</button>' +
          '<span>' + data.page + ' / ' + data.pages + '</span>' +
          '<button type="button" data-page="next"' + (data.page >= data.pages ? ' disabled' : '') + '>下一页</button>';
        var info = document.getElementById('liu_ad_info_kb');
        if (info) info.textContent = '共 ' + data.total + ' 条 / 第 ' + data.page + ' / ' + data.pages + ' 页';
      }
    });
  }

  /* 知识库分页点击（kb 不在 LIU_ENTITIES 中，单独绑定；全局分页绑定已跳过 kb） */
  function liuBindKbPager() {
    var pager = document.getElementById('liu_ad_pager_kb');
    if (!pager) return;
    pager.addEventListener('click', function (event) {
      var button = event.target.closest('[data-page]');
      if (!button || button.disabled) return;
      if (button.dataset.page === 'prev') liuKbPage = Math.max(1, liuKbPage - 1);
      if (button.dataset.page === 'next') liuKbPage += 1;
      liuKbLoadList();
    });
  }

  /* 知识库文件行内重命名：编辑按钮 → 名称变为输入框 → 保存调 PUT /api/kb/files/:id */
  function liuKbStartRename(itemEl) {
    if (itemEl.querySelector('.liu_ad_kb_rename')) return;
    var nameEl = itemEl.querySelector('.liu_ad_kb_item_info b');
    var oldName = nameEl.textContent;
    var id = itemEl.getAttribute('data-id');
    nameEl.outerHTML = '<span class="liu_ad_kb_rename">' +
      '<input type="text" maxlength="60" value="' + liuEscape(oldName) + '">' +
      '<button type="button" class="liu_ad_kb_save">保存</button>' +
      '<button type="button" class="liu_ad_kb_cancel">取消</button></span>';
    var input = itemEl.querySelector('.liu_ad_kb_rename input');
    input.focus();
    input.select();
    itemEl.querySelector('.liu_ad_kb_cancel').addEventListener('click', liuKbLoadList);
    itemEl.querySelector('.liu_ad_kb_save').addEventListener('click', function () {
      var name = input.value.trim();
      if (!name || name === oldName) { liuKbLoadList(); return; }
      liuRequest('/api/kb/files/' + encodeURIComponent(id), { method: 'PUT', body: { name: name } }).then(function (result) {
        if (!result || result.blocked) return;
        if (result.code === 0) { liuToast('重命名成功'); } else { liuToast(result.msg || '重命名失败'); }
        liuKbLoadList();
      });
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

  /* ---------------- 页面配置（首页宫格文字 / 节日优惠横幅 / 看世界灵感卡） ---------------- */
  function liuBindSite() {
    var gridEl = document.getElementById('liu_ad_site_grid');
    var promoEl = document.getElementById('liu_ad_site_promo');
    var worldEl = document.getElementById('liu_ad_site_world');
    var infoEl = document.getElementById('liu_ad_site_info');
    if (!gridEl || !promoEl || !worldEl || !infoEl) return;
    function liuSiteField(label, value, key, idx) {
      var safe = String(value === undefined || value === null ? '' : value).replace(/"/g, '&quot;');
      return '<div class="liu_ad_form_row"><label>' + label + '</label>' +
        '<input type="text" data-key="' + key + '" data-idx="' + idx + '" value="' + safe + '"></div>';
    }
    /* 图片字段：当前图片预览 + 选择文件即时上传（POST /api/admin/upload），路径回填后随配置保存；wide 类使该行在双列卡片中独占整行 */
    function liuSiteImageField(label, value, key, idx) {
      var safe = String(value === undefined || value === null ? '' : value).replace(/"/g, '&quot;');
      return '<div class="liu_ad_form_row liu_ad_form_row_wide"><label>' + label + '</label>' +
        '<div class="liu_ad_img_picker">' +
        '<img class="liu_ad_img_preview" src="' + safe + '" alt="当前图片" title="' + safe + '">' +
        '<input type="file" accept="image/png,image/jpeg,image/gif,image/svg+xml,image/webp" data-img-key="' + key + '" data-idx="' + idx + '">' +
        '<span class="liu_ad_img_status"></span>' +
        '</div></div>';
    }
    liuRequest('/api/admin/site').then(function (result) {
      if (!result || result.code !== 0) {
        infoEl.textContent = '页面配置加载失败';
        return;
      }
      var site = result.data;
      // ① 宫格：12 个入口各自成卡片（三列网格），主入口（含 liu_entry_main）附带副标题输入框
      gridEl.innerHTML = site.grid.map(function (item, i) {
        var html = '<div class="liu_ad_site_card"><div class="liu_ad_site_card_head">入口 ' + (i + 1) + '</div>' +
          liuSiteField('文字', item.name, 'name', i);
        if (String(item.cls || '').indexOf('liu_entry_main') >= 0) html += liuSiteField('副标题', item.sub, 'sub', i);
        return html + '</div>';
      }).join('');
      // ② 节日优惠横幅：单卡片，文字字段两列对齐，插画上传行独占整行
      promoEl.innerHTML = '<div class="liu_ad_site_card liu_ad_site_card_2col"><div class="liu_ad_site_card_head">横幅内容</div>' +
        liuSiteField('节日名称', site.promo.name, 'name', 'promo') +
        liuSiteField('优惠文案', site.promo.text, 'text', 'promo') +
        liuSiteImageField('节日插画', site.promo.image, 'image', 'promo') +
        liuSiteField('图片描述', site.promo.alt, 'alt', 'promo') +
        '</div>';
      // ③ 看世界灵感卡：每张卡一个卡片，字段统一为 标题/描述/图片，多列排布整齐对齐
      worldEl.innerHTML = site.worldCards.map(function (card, i) {
        var label = card.big ? '灵感大卡' : '灵感卡 ' + (i + 1);
        return '<div class="liu_ad_site_card"><div class="liu_ad_site_card_head">' + label + '</div>' +
          liuSiteField('标题', card.title, 'title', i) +
          liuSiteField('描述', card.desc, 'desc', i) +
          liuSiteImageField('图片', card.image, 'image', i) +
          '</div>';
      }).join('');

      // 图片即时上传：选择文件 -> /api/admin/upload -> 路径回填数据对象与预览，保存配置后前台生效
      document.querySelectorAll('#liu_ad_view_site input[type=file]').forEach(function (input) {
        input.addEventListener('change', function () {
          var file = input.files && input.files[0];
          if (!file) return;
          var picker = input.closest('.liu_ad_img_picker');
          var status = picker.querySelector('.liu_ad_img_status');
          var form = new FormData();
          form.append('file', file);
          status.textContent = '上传中…';
          liuRequest('/api/admin/upload', { method: 'POST', body: form }).then(function (result) {
            if (result && result.code === 0) {
              var target = input.dataset.idx === 'promo' ? site.promo : site.worldCards[input.dataset.idx];
              if (target) target[input.dataset.imgKey] = result.data.path;
              picker.querySelector('.liu_ad_img_preview').src = result.data.path;
              status.textContent = '✅ 已上传，保存配置后前台生效';
            } else {
              status.textContent = '❌ ' + ((result && result.msg) || '上传失败');
            }
          });
        });
      });

      // 保存：收集文本输入框回填后全量 PUT（图片路径由即时上传回填；file 控件不在收集范围）
      document.getElementById('liu_ad_site_save').addEventListener('click', function () {
        document.querySelectorAll('#liu_ad_view_site input[type=text]').forEach(function (input) {
          var key = input.dataset.key;
          var idx = input.dataset.idx;
          var value = input.value.trim();
          if (idx === 'promo') site.promo[key] = value;
          else if (site.worldCards[idx] && ['title', 'desc', 'image'].indexOf(key) >= 0) site.worldCards[idx][key] = value;
          else if (site.grid[idx] && ['name', 'sub'].indexOf(key) >= 0) site.grid[idx][key] = value;
        });
        infoEl.textContent = '保存中…';
        liuRequest('/api/admin/site', { method: 'PUT', body: site }).then(function (saveResult) {
          infoEl.textContent = saveResult && saveResult.code === 0 ? '✅ 保存成功，前台刷新即可看到' : '❌ ' + ((saveResult && saveResult.msg) || '保存失败');
        });
      });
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
      var editButton = e.target.closest('.liu_ad_kb_edit');
      if (editButton) { liuKbStartRename(editButton.closest('.liu_ad_kb_item')); return; }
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

    /* 搜索框：输入防抖 300ms 后按文件名模糊查询（GET /api/kb/files?kw=），搜索时回到第 1 页 */
    var searchEl = document.getElementById('liu_ad_kb_search');
    if (searchEl) {
      var searchTimer = null;
      searchEl.addEventListener('input', function () {
        clearTimeout(searchTimer);
        searchTimer = setTimeout(function () { liuKbPage = 1; liuKbLoadList(); }, 300);
      });
    }
    liuBindKbPager();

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
    liuBindSite();     // 页面配置：加载宫格/横幅/灵感卡表单并绑定保存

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
        liuState[entity] = { page: 1, size: entity === 'users' ? 50 : 8, kw: '' };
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

    /* 5. 列表内：编辑 / 删除（事件委托，表格与笔记卡片共用同一处理逻辑） */
    function liuBindListActions(container, entity) {
      if (!container) return;
      container.addEventListener('click', function (event) {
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
    }
    document.querySelectorAll('.liu_ad_table_wrap').forEach(function (wrap) {
      var tbody = wrap.querySelector('tbody');
      if (tbody) liuBindListActions(wrap, tbody.id.replace('liu_ad_tbody_', ''));
    });
    liuBindListActions(document.getElementById('liu_ad_note_cards'), 'notes');
    document.querySelectorAll('.liu_ad_pager').forEach(function (pager) {
      pager.addEventListener('click', function (event) {
        var entity = pager.id.replace('liu_ad_pager_', '');
        var button = event.target.closest('[data-page]');
        if (!button || button.disabled) return;
        var state = liuState[entity];
        if (!state) return;   // kb 等非 LIU_ENTITIES 实体的分页由各自模块自行绑定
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
