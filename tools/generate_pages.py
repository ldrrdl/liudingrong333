# -*- coding: utf-8 -*-
"""生成项目中的 10 个静态 HTML 页面，统一导航、页脚与学号姓名标识。
运行方式：python tools/generate_pages.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STUDENT = "24002120516"
NAME = "刘丁荣"

NAV = [
    ("index.html", "首页"), ("flight.html", "机票"), ("hotel.html", "酒店"),
    ("train.html", "火车票"), ("ticket.html", "门票玩乐"),
    ("user.html", "我的"), ("admin.html", "后台管理")
]


def header():
    links = "\n".join(
        f'      <a class="liu_nav_link" href="{href}">{label}</a>' for href, label in NAV
    )
    return f'''<!-- 学号：{STUDENT}  姓名：{NAME} -->
<header class="liu_header">
  <div class="liu_wrap liu_header_inner">
    <a class="liu_logo" href="index.html">
      <img src="images/logo.svg" alt="去哪儿旅行站点标记">
      <span class="liu_logo_text">去哪儿旅行<small>QUNAR TRAVEL</small></span>
    </a>
    <nav class="liu_nav">
{links}
    </nav>
    <div class="liu_header_actions">
      <span class="liu_user_badge"><img src="images/avatar.svg" alt="用户头像"><span id="liu_header_user">你好，游客</span></span>
      <a class="liu_btn liu_btn_small" href="login.html" id="liu_login_link">登录 / 注册</a>
    </div>
  </div>
</header>'''


def footer():
    return f'''<footer class="liu_footer">
  <div class="liu_wrap liu_footer_grid">
    <div>
      <h4>关于去哪儿旅行</h4>
      <p>专注机票、酒店、火车票与景点门票的一站式旅行服务。</p>
      <p>让每一次出发都更轻松、更划算。</p>
    </div>
    <div>
      <h4>快速导航</h4>
      <p><a href="flight.html">机票预订</a></p>
      <p><a href="hotel.html">酒店预订</a></p>
      <p><a href="train.html">火车票查询</a></p>
    </div>
    <div>
      <h4>服务支持</h4>
      <p><a href="user.html">我的订单</a></p>
      <p><a href="user.html">个人设置</a></p>
      <p><a href="admin.html">后台管理</a></p>
    </div>
    <div>
      <h4>原创声明</h4>
      <p>本项目为网页设计课程作业，使用原生 HTML、CSS、JavaScript 编写。</p>
      <p>作者：{NAME}　学号：{STUDENT}</p>
    </div>
  </div>
  <div class="liu_footer_bottom">© 2026 去哪儿旅行网页仿制作品　|　{STUDENT} {NAME}　|　仅用于课程学习展示</div>
</footer>
<button class="liu_back_top" title="返回顶部">↑</button>'''


def page(title, body, script, extra_scripts=""):
    return f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="去哪儿旅行网页仿制作品 - {STUDENT} {NAME}">
  <title>{title} - {STUDENT} {NAME}</title>
  <link rel="icon" href="images/logo.svg" type="image/svg+xml">
  <link rel="stylesheet" href="css/style.css">
</head>
<body>
{header()}
<main class="liu_main">
{body}
</main>
{footer()}
<script src="js/fallback-data.js"></script>
<script src="js/api.js"></script>
<script src="js/common.js"></script>
{extra_scripts}
<script src="js/{script}"></script>
</body>
</html>
'''


CITIES = "北京,上海,广州,深圳,三亚,成都,厦门,杭州,青岛,南京,重庆,西安"

# ---------- 首页 ----------
home_body = f'''<div class="liu_hero liu_wrap">
  <div class="liu_banner" id="liu_banner">
    <button class="liu_banner_arrow liu_prev" data-dir="-1" aria-label="上一张">‹</button>
    <button class="liu_banner_arrow liu_next" data-dir="1" aria-label="下一张">›</button>
    <div class="liu_banner_dots" id="liu_banner_dots"></div>
  </div>
  <div class="liu_wrap">
    <div class="liu_search_panel">
      <div class="liu_search_tabs" id="liu_search_tabs">
        <button class="liu_search_tab liu_active" data-type="flight">机票</button>
        <button class="liu_search_tab" data-type="hotel">酒店</button>
        <button class="liu_search_tab" data-type="train">火车票</button>
        <button class="liu_search_tab" data-type="ticket">门票玩乐</button>
      </div>
      <form class="liu_search_form" id="liu_form_flight">
        <div class="liu_field"><label>出发城市</label><input name="from" data-cities="{CITIES}" value="北京" placeholder="出发城市"></div>
        <div class="liu_swap" id="liu_swap_home" title="交换出发与到达">⇄</div>
        <div class="liu_field"><label>到达城市</label><input name="to" data-cities="{CITIES}" value="三亚" placeholder="到达城市"></div>
        <div class="liu_field"><label>出发日期</label><input type="date" name="date"></div>
        <div class="liu_field"><label>乘客类型</label><select name="cabins"><option>经济舱</option><option>公务舱</option><option>头等舱</option></select></div>
        <button class="liu_btn liu_btn_orange" type="submit">搜索机票</button>
      </form>
      <form class="liu_search_form liu_hidden" id="liu_form_hotel">
        <div class="liu_field"><label>目的地</label><input name="city" data-cities="{CITIES}" value="三亚" placeholder="城市或酒店名"></div>
        <div class="liu_field"><label>入住日期</label><input type="date" name="checkin"></div>
        <div class="liu_field"><label>离店日期</label><input type="date" name="checkout"></div>
        <div class="liu_field"><label>房间与人数</label><select name="guests"><option>1间1人</option><option>1间2人</option><option>2间2人</option><option>2间4人</option></select></div>
        <button class="liu_btn liu_btn_orange" type="submit">搜索酒店</button>
      </form>
      <form class="liu_search_form liu_hidden" id="liu_form_train">
        <div class="liu_field"><label>出发站</label><input name="from" data-cities="{CITIES}" value="北京" placeholder="出发站"></div>
        <div class="liu_field"><label>到达站</label><input name="to" data-cities="{CITIES}" value="上海" placeholder="到达站"></div>
        <div class="liu_field"><label>出发日期</label><input type="date" name="date"></div>
        <div class="liu_field"><label>车票类型</label><select name="type"><option>全部</option><option>高铁</option><option>动车</option><option>普速</option></select></div>
        <button class="liu_btn liu_btn_orange" type="submit">查询车票</button>
      </form>
      <form class="liu_search_form liu_hidden" id="liu_form_ticket">
        <div class="liu_field"><label>目的地</label><input name="city" data-cities="{CITIES}" value="三亚" placeholder="想去哪玩"></div>
        <div class="liu_field"><label>游玩日期</label><input type="date" name="date"></div>
        <div class="liu_field"><label>门票类型</label><select name="category"><option>全部</option><option>景点门票</option><option>船票</option><option>玩乐</option></select></div>
        <button class="liu_btn liu_btn_orange" type="submit">搜索门票</button>
      </form>
      <div class="liu_search_hint">提示：输入城市名会出现联想候选，点击日期可选择出发时间。</div>
    </div>
  </div>
</div>
<div class="liu_wrap">
  <div class="liu_quick">
    <a class="liu_quick_item" href="flight.html"><span class="liu_quick_icon" style="background:#2f9cf6">✈</span><span>机票预订</span></a>
    <a class="liu_quick_item" href="hotel.html"><span class="liu_quick_icon" style="background:#ff8a4c">▣</span><span>酒店住宿</span></a>
    <a class="liu_quick_item" href="train.html"><span class="liu_quick_icon" style="background:#38b98a">▤</span><span>火车票</span></a>
    <a class="liu_quick_item" href="ticket.html"><span class="liu_quick_icon" style="background:#9b72e8">◆</span><span>门票玩乐</span></a>
    <a class="liu_quick_item" href="detail.html?type=guide&id=g1"><span class="liu_quick_icon" style="background:#f0728f">✎</span><span>旅行攻略</span></a>
    <a class="liu_quick_item" href="user.html"><span class="liu_quick_icon" style="background:#5c9fe8">♡</span><span>我的订单</span></a>
  </div>
  <section class="liu_section liu_reveal">
    <div class="liu_section_head"><div><h2 class="liu_section_title">热门目的地</h2><p class="liu_section_sub">发现下一个值得出发的城市</p></div><a class="liu_section_more" href="ticket.html">查看更多 ›</a></div>
    <div class="liu_grid liu_grid_dest" id="liu_dest_grid"></div>
  </section>
  <section class="liu_section liu_reveal">
    <div class="liu_section_head"><div><h2 class="liu_section_title">特惠机票</h2><p class="liu_section_sub">低价好时段，说走就走</p></div><a class="liu_section_more" href="flight.html">查看全部机票 ›</a></div>
    <div class="liu_card" id="liu_deals"></div>
  </section>
  <section class="liu_section liu_reveal">
    <div class="liu_section_head"><div><h2 class="liu_section_title">精选酒店</h2><p class="liu_section_sub">住得舒服，旅程才完整</p></div><a class="liu_section_more" href="hotel.html">查看更多酒店 ›</a></div>
    <div class="liu_grid liu_grid_hotel" id="liu_hotel_grid"></div>
  </section>
  <section class="liu_section liu_reveal">
    <div class="liu_section_head"><div><h2 class="liu_section_title">旅行攻略</h2><p class="liu_section_sub">真实旅行者的经验分享</p></div></div>
    <div class="liu_grid liu_grid_guide" id="liu_guide_grid"></div>
    <div class="liu_notice_bar"><strong>最新公告</strong><span id="liu_notice_text">欢迎来到去哪儿旅行网页仿制作品</span></div>
  </section>
</div>'''


def channel_banner(image, title, subtitle):
    return f'''<div class="liu_page_banner liu_wrap">
  <img src="{image}" alt="频道横幅">
  <div class="liu_banner_mask"></div>
  <div class="liu_page_banner_text"><h1>{title}</h1><p>{subtitle}</p></div>
</div>'''


flight_body = channel_banner("images/banner-beach.svg", "机票频道", "比价、筛选、收藏，找到最适合你的航班") + '''
<div class="liu_wrap">
  <div class="liu_card liu_panel">
    <form class="liu_search_form" id="liu_flight_form">
      <div class="liu_field"><label>出发城市</label><input name="from" data-cities="北京,上海,广州,深圳,三亚,成都,厦门,杭州,青岛,南京,重庆,西安" value="北京"></div>
      <div class="liu_swap" id="liu_swap_flight" title="交换出发与到达">⇄</div>
      <div class="liu_field"><label>到达城市</label><input name="to" data-cities="北京,上海,广州,深圳,三亚,成都,厦门,杭州,青岛,南京,重庆,西安" value="三亚"></div>
      <div class="liu_field"><label>出发日期</label><input type="date" name="date"></div>
      <div class="liu_field"><label>航空公司</label><select name="airline"><option>全部航司</option><option>中国南方航空</option><option>海南航空</option><option>中国东方航空</option><option>春秋航空</option><option>四川航空</option><option>吉祥航空</option><option>中国国航</option><option>厦门航空</option></select></div>
      <button class="liu_btn liu_btn_orange" type="submit">搜索</button>
    </form>
  </div>
  <div class="liu_list_layout">
    <aside class="liu_card liu_filter">
      <h3>筛选条件</h3>
      <div class="liu_filter_group"><h4>航空公司</h4><div id="liu_airline_filters"></div></div>
      <div class="liu_filter_group"><h4>价格上限：<span class="liu_text_orange" id="liu_price_label">1500</span> 元</h4><input class="liu_range" type="range" id="liu_price_range" min="300" max="1500" step="50" value="1500"></div>
      <button class="liu_btn liu_btn_light liu_btn_block" id="liu_reset_filter">重置筛选</button>
      <div class="liu_card liu_hot_lines"><h3>热门航线</h3><ul id="liu_hot_lines"></ul></div>
    </aside>
    <section class="liu_card liu_results">
      <div class="liu_results_head"><span class="liu_text_muted" id="liu_result_count">共 0 个航班</span>
        <div class="liu_sort"><button class="liu_sort_btn liu_active" data-sort="price">价格优先</button><button class="liu_sort_btn" data-sort="time">起飞时间</button><button class="liu_sort_btn" data-sort="duration">飞行时长</button></div>
      </div>
      <div id="liu_results"></div>
    </section>
  </div>
</div>'''

hotel_body = channel_banner("images/banner-city.svg", "酒店频道", "从海边度假到城市商旅，找到心仪的下榻之处") + '''
<div class="liu_wrap">
  <div class="liu_card liu_panel">
    <form class="liu_search_form" id="liu_hotel_form">
      <div class="liu_field"><label>目的地</label><input name="city" data-cities="三亚,成都,厦门,北京,杭州,上海,青岛" value="三亚"></div>
      <div class="liu_field"><label>入住日期</label><input type="date" name="checkin"></div>
      <div class="liu_field"><label>离店日期</label><input type="date" name="checkout"></div>
      <div class="liu_field"><label>房间人数</label><select name="guests"><option>1间2人</option><option>1间1人</option><option>2间4人</option></select></div>
      <button class="liu_btn liu_btn_orange" type="submit">搜索</button>
    </form>
  </div>
  <div class="liu_list_layout">
    <aside class="liu_card liu_filter">
      <h3>筛选条件</h3>
      <div class="liu_filter_group"><h4>城市</h4><select id="liu_city_filter" style="width:100%;padding:9px;border:1px solid var(--liu-border);border-radius:8px"><option value="">全部城市</option><option>三亚</option><option>成都</option><option>厦门</option><option>北京</option><option>杭州</option><option>上海</option><option>青岛</option></select></div>
      <div class="liu_filter_group"><h4>酒店星级</h4><div id="liu_star_filters"><label class="liu_check"><input type="checkbox" value="5"> 五星级</label><label class="liu_check"><input type="checkbox" value="4"> 四星级</label><label class="liu_check"><input type="checkbox" value="3"> 三星级</label></div></div>
      <div class="liu_filter_group"><h4>价格上限：<span class="liu_text_orange" id="liu_price_label">1500</span> 元</h4><input class="liu_range" type="range" id="liu_price_range" min="300" max="1500" step="50" value="1500"></div>
      <button class="liu_btn liu_btn_light liu_btn_block" id="liu_reset_filter">重置筛选</button>
    </aside>
    <section class="liu_card liu_results">
      <div class="liu_results_head"><span class="liu_text_muted" id="liu_result_count">共 0 家酒店</span>
        <div class="liu_sort"><button class="liu_sort_btn liu_active" data-sort="recommend">综合推荐</button><button class="liu_sort_btn" data-sort="price">价格优先</button><button class="liu_sort_btn" data-sort="score">评分优先</button></div>
      </div>
      <div id="liu_results"></div>
    </section>
  </div>
</div>'''

train_body = channel_banner("images/banner-mountain.svg", "火车票频道", "高铁动车普速全覆盖，行程安排更从容") + '''
<div class="liu_wrap">
  <div class="liu_card liu_panel">
    <form class="liu_search_form" id="liu_train_form">
      <div class="liu_field"><label>出发站</label><input name="from" data-cities="北京,上海,成都,厦门,杭州,青岛,福州" value="北京"></div>
      <div class="liu_swap" id="liu_swap_train" title="交换出发与到达">⇄</div>
      <div class="liu_field"><label>到达站</label><input name="to" data-cities="北京,上海,成都,厦门,杭州,青岛,福州" value="上海"></div>
      <div class="liu_field"><label>出发日期</label><input type="date" name="date"></div>
      <button class="liu_btn liu_btn_orange" type="submit">查询车票</button>
    </form>
  </div>
  <div class="liu_card liu_results" style="margin-top:22px">
    <div class="liu_results_head"><div class="liu_search_tabs" id="liu_train_tabs"><button class="liu_search_tab liu_active" data-type="全部">全部车次</button><button class="liu_search_tab" data-type="高铁">高铁</button><button class="liu_search_tab" data-type="动车">动车</button><button class="liu_search_tab" data-type="普速">普速</button></div>
      <div class="liu_sort"><button class="liu_sort_btn liu_active" data-sort="depart">按发车时间</button><button class="liu_sort_btn" data-sort="price">按价格</button></div>
    </div>
    <div class="liu_text_muted" id="liu_result_count" style="margin-bottom:8px">共 0 趟车次</div>
    <div id="liu_results"></div>
  </div>
</div>'''

ticket_body = channel_banner("images/banner-beach.svg", "门票玩乐频道", "热门景点、亲子乐园与船票，电子票即买即用") + '''
<div class="liu_wrap">
  <div class="liu_card liu_panel">
    <div class="liu_search_form" style="grid-template-columns:2fr 1fr 1fr auto">
      <div class="liu_field"><label>关键词</label><input id="liu_keyword" placeholder="输入景点名称或城市" value=""></div>
      <div class="liu_field"><label>城市</label><select id="liu_city_filter"><option value="">全部城市</option><option>三亚</option><option>成都</option><option>厦门</option><option>上海</option><option>杭州</option><option>北京</option></select></div>
      <div class="liu_field"><label>游玩日期</label><input type="date" id="liu_play_date"></div>
      <button class="liu_btn liu_btn_orange" id="liu_search_btn">搜索门票</button>
    </div>
  </div>
  <section class="liu_section">
    <div class="liu_section_head"><div><h2 class="liu_section_title">热门玩乐项目</h2><p class="liu_section_sub" id="liu_result_count">显示全部项目</p></div>
      <div class="liu_sort" id="liu_category_tabs"><button class="liu_sort_btn liu_active" data-category="全部">全部</button><button class="liu_sort_btn" data-category="景点门票">景点门票</button><button class="liu_sort_btn" data-category="船票">船票</button><button class="liu_sort_btn" data-category="玩乐">玩乐</button></div>
    </div>
    <div class="liu_grid liu_grid_dest" id="liu_results"></div>
  </section>
</div>'''

detail_body = '''<div class="liu_wrap">
  <div class="liu_crumb"><a href="index.html">首页</a> › <span id="liu_crumb_current">内容详情</span> › <span id="liu_crumb_title">详情</span></div>
  <div class="liu_card liu_detail_top">
    <div><img class="liu_gallery_main" id="liu_gallery_main" src="images/banner-beach.svg" alt="内容主图"><div class="liu_gallery_thumbs" id="liu_gallery_thumbs"></div></div>
    <div>
      <div id="liu_detail_info"><h1 class="liu_detail_title">正在加载内容…</h1></div>
      <div class="liu_card liu_book_box" id="liu_book_box"></div>
    </div>
  </div>
  <div class="liu_card">
    <div class="liu_detail_tabs" id="liu_detail_tabs"><button class="liu_detail_tab liu_active" data-tab="intro">内容介绍</button><button class="liu_detail_tab" data-tab="features">实用信息</button><button class="liu_detail_tab" data-tab="reviews">游客评价</button></div>
    <div class="liu_detail_content" id="liu_detail_content"></div>
  </div>
  <section class="liu_section"><div class="liu_section_head"><div><h2 class="liu_section_title">你可能也喜欢</h2><p class="liu_section_sub">更多精彩目的地推荐</p></div></div><div class="liu_related" id="liu_related_grid"></div></section>
</div>'''

order_body = '''<div class="liu_wrap">
  <div class="liu_crumb"><a href="index.html">首页</a> › 订单填写</div>
  <div class="liu_form_page">
    <form class="liu_card liu_form_card" id="liu_order_form">
      <h2>填写订单信息</h2>
      <div class="liu_card" id="liu_product_info" style="padding:14px;margin-bottom:18px;background:#f6faff"></div>
      <div class="liu_form_grid">
        <div class="liu_field"><label>联系人姓名 *</label><input id="liu_contact" placeholder="请输入真实姓名"><div class="liu_form_error" id="liu_contact_error"></div></div>
        <div class="liu_field"><label>手机号码 *</label><input id="liu_phone" placeholder="11 位手机号码"><div class="liu_form_error" id="liu_phone_error"></div></div>
        <div class="liu_field"><label>证件号码 *</label><input id="liu_idcard" placeholder="身份证号后 6 位即可"><div class="liu_form_error" id="liu_idcard_error"></div></div>
        <div class="liu_field"><label>出行日期</label><input type="date" id="liu_order_date"></div>
        <div class="liu_field"><label>出行人数 *</label><select id="liu_count"><option value="1">1 人</option><option value="2">2 人</option><option value="3">3 人</option><option value="4">4 人</option><option value="5">5 人</option></select></div>
        <div class="liu_field"><label>备注</label><input id="liu_remark" placeholder="选填，如需要无烟房"></div>
      </div>
      <button class="liu_btn liu_btn_orange liu_btn_block" type="submit" id="liu_submit_order">提交订单</button>
      <div class="liu_form_error" id="liu_form_error"></div>
    </form>
    <aside class="liu_card liu_order_summary">
      <h3>费用明细</h3>
      <div class="liu_summary_row"><span>产品名称</span><span id="liu_sum_title">—</span></div>
      <div class="liu_summary_row"><span>单价</span><span id="liu_sum_unit">¥ 0</span></div>
      <div class="liu_summary_row"><span>人数</span><span id="liu_sum_count">1 人</span></div>
      <div class="liu_summary_row"><span>优惠</span><span class="liu_text_orange">新客立减 ¥ 0</span></div>
      <div class="liu_summary_total"><span>应付总额</span><span id="liu_total_price">¥ 0</span></div>
      <p class="liu_text_muted" style="font-size:12px;margin-top:16px">本页面为课程项目演示，提交后订单保存在本地 Mock 数据中，不会产生真实交易。</p>
    </aside>
  </div>
</div>'''

user_body = '''<div class="liu_wrap">
  <div class="liu_card liu_profile_head">
    <img src="images/avatar.svg" alt="用户头像">
    <div class="liu_grow"><h2 id="liu_profile_name">刘丁荣</h2><p id="liu_profile_meta">学号 24002120516 · 去哪儿旅行会员</p></div>
    <span class="liu_level" id="liu_profile_level">黄金会员 · 2360 积分</span>
  </div>
  <div class="liu_user_layout">
    <aside class="liu_card liu_user_menu">
      <button class="liu_active" data-view="orders">我的订单</button>
      <button data-view="profile">个人资料</button>
      <button data-view="favorites">我的收藏</button>
      <button data-view="settings">账号设置</button>
      <button id="liu_logout">退出登录</button>
    </aside>
    <section class="liu_card liu_user_content" id="liu_user_content"><div class="liu_empty">正在加载个人信息…</div></section>
  </div>
</div>'''

admin_body = '''<div class="liu_wrap">
  <div class="liu_admin_layout">
    <aside class="liu_card liu_admin_side">
      <h3>后台管理</h3>
      <div class="liu_user_menu" style="padding:0">
        <button class="liu_active" data-view="dashboard">数据概览</button>
        <button data-view="orders">订单管理</button>
        <button data-view="products">商品数据</button>
      </div>
      <p class="liu_text_muted" style="font-size:12px;margin-top:18px" id="liu_admin_account">当前账号：未登录</p>
    </aside>
    <div>
      <div class="liu_stat_grid" id="liu_stats"></div>
      <div class="liu_card liu_admin_panel" id="liu_dashboard_panel">
        <h3>近七日订单趋势</h3><p class="liu_text_muted">数据来自本地 Mock 接口，柱状图由原生 CSS 绘制</p>
        <div class="liu_chart" id="liu_chart"></div>
      </div>
      <div class="liu_card liu_admin_panel" id="liu_order_panel">
        <div class="liu_results_head"><h3 style="margin:0">订单管理</h3><input id="liu_order_search" placeholder="搜索订单编号或产品名称" style="padding:9px 12px;border:1px solid var(--liu-border);border-radius:8px;width:260px"></div>
        <div class="liu_admin_table"><div class="liu_table_head"><span>订单编号</span><span>类型</span><span>产品</span><span>金额</span><span>状态</span><span>日期</span><span>操作</span></div><div id="liu_order_table"></div></div>
      </div>
      <div class="liu_card liu_admin_panel liu_hidden" id="liu_product_panel">
        <h3>商品数据统计</h3><div id="liu_product_stats" class="liu_feature_list" style="margin-top:16px"></div>
      </div>
    </div>
  </div>
</div>'''

login_body = '''<div class="liu_wrap" style="max-width:460px;margin-top:44px">
  <div class="liu_card liu_form_card">
    <div class="liu_search_tabs" id="liu_auth_tabs"><button class="liu_search_tab liu_active" data-mode="login">登录</button><button class="liu_search_tab" data-mode="register">注册</button></div>
    <form id="liu_auth_form" style="margin-top:22px">
      <div class="liu_field" style="margin-bottom:14px"><label>手机号 / 学号</label><input id="liu_account" placeholder="演示账号：24002120516" value="24002120516"></div>
      <div class="liu_field liu_hidden" style="margin-bottom:14px" id="liu_register_name"><label>姓名</label><input id="liu_realname" placeholder="请输入姓名"></div>
      <div class="liu_field" style="margin-bottom:14px"><label>密码</label><input type="password" id="liu_password" placeholder="演示密码：123456" value="123456"></div>
      <div class="liu_field liu_hidden" style="margin-bottom:14px" id="liu_register_confirm"><label>确认密码</label><input type="password" id="liu_password_confirm" placeholder="再次输入密码"></div>
      <div class="liu_form_error" id="liu_auth_error"></div>
      <button class="liu_btn liu_btn_orange liu_btn_block" type="submit" id="liu_auth_submit">登录</button>
    </form>
    <p class="liu_text_muted" style="font-size:12px;margin-top:18px">本项目为课程演示作品，任意 6 位以上密码均可登录，登录状态保存在浏览器本地。</p>
  </div>
</div>'''

pages = {
    "index.html": page("首页", home_body, "home.js"),
    "flight.html": page("机票频道", flight_body, "flight.js"),
    "hotel.html": page("酒店频道", hotel_body, "hotel.js"),
    "train.html": page("火车票频道", train_body, "train.js"),
    "ticket.html": page("门票玩乐频道", ticket_body, "ticket.js"),
    "detail.html": page("内容详情", detail_body, "detail.js"),
    "order.html": page("订单填写", order_body, "order.js"),
    "user.html": page("个人中心", user_body, "user.js"),
    "admin.html": page("后台管理", admin_body, "admin.js"),
    "login.html": page("登录注册", login_body, "login.js"),
}

for name, content in pages.items():
    (ROOT / name).write_text(content, encoding="utf-8")

print("共生成", len(pages), "个 HTML 页面")
