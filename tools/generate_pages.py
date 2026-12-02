# -*- coding: utf-8 -*-
"""生成项目中的 15 个移动端静态 HTML 页面，按参考截图逐区块对齐布局与文案。
运行方式：python tools/generate_pages.py
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STUDENT = "24002120516"
NAME = "刘丁荣"
CITIES = "北京,上海,广州,深圳,三亚,成都,厦门,杭州,青岛,南京,重庆,西安"

TABS = [
    ("index.html", "首页", "home"), ("trip.html", "行程", "trip"),
    ("service.html", "客服", "service"), ("world.html", "看世界", "world"),
    ("user.html", "我的", "mine")
]

# 线性图标路径，直接内联渲染，避免 emoji 与截图风格不一致
ICON_PATHS = {
    "home": '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6.5h5V21"/>',
    "trip": '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M9 7V4h6v3"/><path d="M3 12h18"/><path d="M10.5 12v2h3v-2"/>',
    "service": '<path d="M20 12a8 8 0 0 1-11.5 7.2L4 20l.8-4.5A8 8 0 1 1 20 12Z"/><path d="M9 11h6"/><path d="M9 14h4"/>',
    "world": '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
    "mine": '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0"/><path d="M9 9.5h.01M15 9.5h.01"/>',
    "coupon": '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4V7Z"/><path d="M12 7v10"/>',
    "star": '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9L12 3Z"/>',
    "points": '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v5c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 11v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5"/>',
    "pay": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/><path d="M7 15h4"/>',
    "wait": '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3V2h6v1"/><path d="M9 10h6M9 14h6"/>',
    "comment": '<path d="M20 15a3 3 0 0 1-3 3H8l-4 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v9Z"/><path d="M8 9h8M8 13h5"/>',
    "refund": '<path d="M4 10a8 8 0 1 1 2 6"/><path d="M4 5v5h5"/><path d="M12 8v5M9.5 9.5h5"/>',
    "list": '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>',
    "train": '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14"/><path d="M8 17l-2 4M16 17l2 4"/><path d="M9 13h.01M15 13h.01"/>',
    "wallet": '<path d="M4 7h15a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a1 1 0 0 1 1-1Z"/><path d="M4 7V5a2 2 0 0 1 2-2h11"/><path d="M16 13h3"/>',
    "info": '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M6.5 15c1-2 4-2 5 0M14 9h4M14 13h4M14 17h4"/>',
    "invoice": '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
    "right": '<path d="M8 5h8v14H8z"/><path d="M11 9h3M11 13h3"/>',
    "pen": '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="M14 6l4 4"/>',
    "note": '<path d="M5 3h11l3 3v15H5V3Z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
    "scan": '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M4 12h16"/>',
    "mail": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    "hex": '<path d="m12 2 8 5v10l-8 5-8-5V7l8-5Z"/><circle cx="12" cy="12" r="3"/>',
}


def icon_svg(name, cls="liu_icon"):
    return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true">{ICON_PATHS[name]}</svg>'


def tabbar(active):
    items = "\n".join(
        f'    <a class="liu_tab_item {"liu_active" if href == active else ""}" href="{href}"><i class="liu_tab_icon">{icon_svg(key)}</i><span>{label}</span></a>'
        for href, label, key in TABS
    )
    return f'<nav class="liu_tabbar">\n{items}\n  </nav>'


def page(title, body, script, active, extra_scripts="", sub_header=None):
    head = ""
    if sub_header:
        head = f'<div class="liu_sub_header"><a href="index.html" title="返回首页">‹</a><strong>{sub_header}</strong></div>'
    return f'''<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="去哪儿旅行移动端仿制作品 - {STUDENT} {NAME}">
  <title>{title} - {STUDENT} {NAME}</title>
  <link rel="icon" href="images/logo.svg" type="image/svg+xml">
  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/app.css">
</head>
<body>
<!-- 学号：{STUDENT}  姓名：{NAME} -->
<div class="liu_app">
{head}
  <main class="liu_main">
{body}
  </main>
{tabbar(active)}
</div>
<script src="js/fallback-data.js"></script>
<script src="js/api.js"></script>
<script src="js/common.js"></script>
<script src="js/app.js"></script>
{extra_scripts}
{f'<script src="js/{script}"></script>' if script else ''}
</body>
</html>
'''


def sub_body(content):
    return f'<div class="liu_sub_body">{content}</div>'


# ---------------- 首页 ----------------
home_body = '''<section class="liu_home_hero">
  <img src="images/banner-home.svg" alt="游视界横幅插画">
  <div class="liu_home_hero_shade"></div>
  <div class="liu_home_top">
    <div class="liu_search_pill"><span class="liu_search_icon">🔍</span><input id="liu_home_search" value="附近的景点" aria-label="搜索景点"><button type="button" id="liu_home_search_btn">搜索</button></div>
    <a class="liu_home_fav" href="user.html"><i class="liu_tab_icon"><svg viewBox="0 0 24 24"><path d="M8 4c0 5-2 9-5 11M16 4c0 5 2 9 5 11M8.5 11.5h7M9 19l-2 2M15 19l2 2"/></svg></i><span>足迹收藏</span></a>
  </div>
  <div class="liu_home_brand">去哪儿旅行 <i>|</i> 趣向世界</div>
  <div class="liu_home_hero_text"><strong>游视界</strong><em>玩转地球</em><small>TRAVEL VISTA · EXPLORE THE WORLD</small></div>
  <div class="liu_home_meta"><span>广告</span><span>资质&规则</span></div>
</section>
<div class="liu_entry_grid">
  <a class="liu_entry liu_entry_main liu_entry_orange" href="hotel.html"><strong>酒店</strong><small>特价酒店</small><b class="liu_entry_art">🏨</b></a>
  <a class="liu_entry liu_entry_peach" href="hotel.html"><span class="liu_badge">有补贴</span><b class="liu_entry_art">🏠</b><span>民宿·客栈</span></a>
  <a class="liu_entry liu_entry_peach" href="hotel.html"><b class="liu_entry_art">🌍</b><span>海外酒店</span></a>
  <a class="liu_entry liu_entry_peach" href="hotel.html"><b class="liu_entry_art">🏨</b><span>特价酒店</span></a>
  <a class="liu_entry liu_entry_main liu_entry_blue" href="flight.html"><strong>机票</strong><small>低价机票</small><b class="liu_entry_art">✈️</b></a>
  <a class="liu_entry liu_entry_sky" href="train.html"><b class="liu_entry_art">🚆</b><span>火车·高铁</span></a>
  <a class="liu_entry liu_entry_sky" href="ticket.html"><span class="liu_badge">有补贴</span><b class="liu_entry_art">🚗</b><span>租车自驾</span></a>
  <a class="liu_entry liu_entry_sky" href="flight.html"><b class="liu_entry_art">🚐</b><span>接送/送机</span></a>
  <a class="liu_entry liu_entry_main liu_entry_green" href="ticket.html"><strong>旅游</strong><small>出境/国内游</small><b class="liu_entry_art">🌴</b></a>
  <a class="liu_entry liu_entry_mint" href="ticket.html"><b class="liu_entry_art">🎫</b><span>门票·日游</span></a>
  <a class="liu_entry liu_entry_mint" href="world.html"><b class="liu_entry_art">🚌</b><span>跟团游</span></a>
  <a class="liu_entry liu_entry_mint" href="settings.html"><b class="liu_entry_art">💰</b><span>借钱/分期</span></a>
</div>
<div class="liu_promo">
  <img src="images/home-promo.svg" alt="春节大促活动插画">
  <div class="liu_promo_text"><strong>春节大促</strong><span>团圆游世界·至高直减¥2000</span></div>
  <span class="liu_promo_round">抢</span>
</div>
<div class="liu_coupon_row">
  <div class="liu_coupon"><b>天天神券</b><small>领券更便宜</small><i>🎁</i></div>
  <div class="liu_coupon"><b>政府补贴</b><small>最高减100</small><i>🛡️</i></div>
  <div class="liu_coupon"><b>机票捡漏</b><small>跳水价</small><i>✈️</i></div>
  <div class="liu_coupon"><b>酒店囤货</b><small>低至69元</small><i>🏨</i></div>
  <div class="liu_coupon"><b>周边游券</b><small>18点抢</small><i>🎡</i></div>
</div>
<div class="liu_photo_pair liu_home_pair">
  <a class="liu_photo_card" href="detail.html?type=destination&id=d1"><img src="images/home-island.svg" alt="海岛风景"><span class="liu_photo_caption">枸杞岛</span></a>
  <a class="liu_photo_card" href="detail.html?type=destination&id=d3"><img src="images/home-fishing.svg" alt="渔村风光"></a>
</div>'''

# ---------------- 行程 ----------------
trip_body = '''<section class="liu_trip_hero">
  <img src="images/banner-trip.svg" alt="秋日露营插画">
  <div class="liu_trip_hero_shade"></div>
  <div class="liu_trip_tabs"><button class="liu_active" type="button">我的行程</button><button type="button">全部订单</button></div>
  <div class="liu_trip_hero_text"><strong>赏秋寻韵</strong><span>去哪儿免费定制“私人专属行程”</span><a class="liu_trip_button" href="order.html">专业定制师</a></div>
</section>
<div class="liu_sheet liu_trip_sheet">
  <h2 class="liu_inspire_title">旅行灵感</h2>
  <div class="liu_inspire_pair">
    <a class="liu_inspire_card" href="detail.html?type=guide&id=g1"><img src="images/trip-lake.svg" alt="山水营地"><p>京郊小桂林｜带小狗游山玩水 ⛰️ 坐快艇 🚤 徒步 🐾</p></a>
    <a class="liu_inspire_card" href="detail.html?type=hotel&id=h4"><img src="images/trip-beijing.svg" alt="北京民宿室内"><p>京郊宝藏度假民宿，乡野生活治愈身心</p></a>
  </div>
  <div class="liu_inspire_pair liu_inspire_extra">
    <div class="liu_inspire_mini"><i class="liu_mini_avatar"></i><small>带狗狗游山玩水的小分队</small><span>♡ 49</span></div>
    <div class="liu_inspire_mini"><i class="liu_mini_avatar liu_mini_avatar_blue"></i><small>京郊宝藏民宿体验官</small><span>♡ 49</span></div>
  </div>
</div>'''

# ---------------- 客服 ----------------
service_items = [
    ("🏨", "#ff9146", "酒店在线客服", "智能酒店门票客服，轻松解决您的问题"),
    ("🧩", "#ff9f43", "其他客服", "点击咨询其他业务问题"),
    ("✈️", "#4ca8f4", "机票在线客服", "智能机票客服，轻松解决您的问题"),
]
service_items2 = [
    ("🌐", "#4ca8f4", "境外租车在线客服", "智能境外租车客服，轻松解决您的问题"),
    ("🚗", "#4ca8f4", "境内租车在线客服", "智能境内租车客服，轻松解决您的问题"),
    ("🚉", "#4ca8f4", "接送站在线客服", "智能接送站客服，轻松解决您的问题"),
    ("🛫", "#4ca8f4", "接送机在线客服", "智能接送机客服，轻松解决您的问题"),
    ("🚕", "#4ca8f4", "打车在线客服", "智能打车客服，轻松解决您的问题"),
]


def service_item(icon, color, title, subtitle):
    return f'<div class="liu_service_item"><span class="liu_service_icon" style="background:{color}">{icon}</span><div><b>{title}</b><small>{subtitle}</small></div></div>'


service_body = f'''<section class="liu_service_head">
  <img src="images/service-head.svg" alt="客服头图插画">
  <div class="liu_service_head_top"><span class="liu_service_pill">去哪儿客服，全程为您服务</span><span class="liu_service_complaint"><svg viewBox="0 0 24 24"><path d="M20 15a3 3 0 0 1-3 3H8l-4 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v9Z"/><path d="M9 10h6M9 14h4"/></svg><small>投诉建议</small></span></div>
</section>
<div class="liu_sheet liu_service_sheet">
  <h2 class="liu_service_title">找客服帮忙</h2>
  {chr(10).join(service_item(*item) for item in service_items)}
  <div class="liu_service_time">1个月前的消息</div>
  {chr(10).join(service_item(*item) for item in service_items2)}
</div>'''

# ---------------- 看世界 ----------------
world_cards = [
    ("images/world-fireworks.svg", "liu_big", "圣诞元旦推荐地", ""),
    ("images/world-snow2.svg", "", "12月去哪儿玩", "38121人推荐"),
    ("images/world-snow1.svg", "", "张家界", "银装素裹，绝美雾凇"),
    ("images/world-dec.svg", "", "黄山", "登山赏雪泡温泉"),
    ("images/world-snow3.svg", "", "长春", "仙境漂流新玩法"),
]


def world_card(src, cls, title, sub):
    if cls:
        return (f'<a class="liu_world_card {cls}" href="detail.html?type=destination&id=d1">'
                f'<img src="{src}" alt="{title}"><span class="liu_world_card_label">{title}</span></a>')
    return (f'<a class="liu_world_card" href="detail.html?type=destination&id=d2">'
            f'<div class="liu_world_thumb"><img src="{src}" alt="{title}"></div>'
            f'<div class="liu_world_info"><b>{title}</b><small>{sub}</small></div></a>')


world_body = f'''<section class="liu_world_head">
  <img src="images/banner-world.svg" alt="雪山日落插画">
  <div class="liu_world_head_shade"></div>
  <div class="liu_world_top"><span>宝藏百城</span><strong>看世界</strong><span class="liu_world_city">北京 <i>▾</i></span><span class="liu_world_icons"><i><svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 8h18s-3-1-3-8Z"/><path d="M10 20h4"/></svg></i><i><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg></i></span></div>
  <div class="liu_world_search"><div class="liu_search_pill"><span class="liu_search_icon">🔍</span><input id="liu_world_search" placeholder="想去哪儿，搜一搜"></div></div>
</section>
<h2 class="liu_app_section_title">出行灵感</h2>
<div class="liu_chip_row">
  <button class="liu_chip liu_active" type="button">12月<small>玩雪泡温泉</small></button>
  <button class="liu_chip" type="button">1月<small>人少景美</small></button>
  <button class="liu_chip" type="button">❄ 冰雪季</button>
  <button class="liu_chip" type="button">2月<small>🧧 过大年</small></button>
</div>
<div class="liu_world_grid">
  {chr(10).join(world_card(*card) for card in world_cards)}
</div>
<div class="liu_dots"><i class="liu_active"></i><i></i><i></i></div>
<div class="liu_broadcast"><span class="liu_broadcast_icon"><svg viewBox="0 0 24 24"><path d="M4 10v4h3l9 5V5l-9 5H4Z"/><path d="M19 9a4 4 0 0 1 0 6"/></svg></span><b>广播</b><span class="liu_broadcast_text">【重要通知】#攻略笔记内容评级功能…</span><span class="liu_broadcast_more">›</span></div>
<div class="liu_world_promo"><img src="images/world-promo.svg" alt="滑雪活动插画"><span class="liu_world_promo_badge">瓜分现金</span><div class="liu_world_promo_text"><strong>开板啦！</strong><strong>去雪道撒欢</strong><small>带话题，发笔记&nbsp; 瓜分10000元现金</small></div></div>
<button class="liu_world_add" type="button" id="liu_world_add">+</button>'''

# ---------------- 我的 ----------------
mine_body = '''<section class="liu_mine_head">
  <div class="liu_mine_top">
    <span class="liu_mine_top_icon"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 8 5v10l-8 5-8-5V7l8-5Z"/><circle cx="12" cy="12" r="3"/></svg></span>
    <span class="liu_mine_top_icon"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M4 12h16"/></svg></span>
    <span class="liu_mine_top_icon"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg></span>
  </div>
  <div class="liu_mine_user"><img src="images/avatar.svg" alt="用户头像"><div class="liu_mine_info"><b>去哪儿用户</b><small>实名认证解锁好礼 ›</small></div><div class="liu_student_card"><b>学生卡</b><span>立减¥15</span></div></div>
</section>
<div class="liu_vip">
  <div class="liu_vip_main"><div><strong>V1 大众会员</strong><div class="liu_vip_perks"><span><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v5c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 11v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5"/></svg>积分当钱花</span><span><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h15a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a1 1 0 0 1 1-1Z"/><path d="M4 7V5a2 2 0 0 1 2-2h11"/><path d="M16 13h3"/></svg>酒店免费取消</span><span><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3V2h6v1"/><path d="M9 10h6M9 14h6"/></svg>延迟退房</span></div></div><div class="liu_crown"><svg viewBox="0 0 64 56"><path d="M6 16 20 28 32 8l12 20 14-12-6 36H12L6 16Z"/><path d="M12 48h40"/></svg></div></div>
  <div class="liu_vip_foot"><span>更多会员惊喜，敬请期待</span><a href="settings.html">立即查看 ›</a></div>
</div>
<div class="liu_mine_card liu_mine_grid">
  <div><b class="liu_orange">7</b><small>优惠券</small></div><div><b>0</b><small>收藏浏览</small></div><div><b>0</b><small>积分</small></div>
</div>
<div class="liu_mine_card liu_order_grid">
  <a href="orders.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/><path d="M7 15h4"/></svg><small>待付款</small></a><a href="orders.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3V2h6v1"/><path d="M9 10h6M9 14h6"/></svg><small>待出行</small></a><a href="orders.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15a3 3 0 0 1-3 3H8l-4 3V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v9Z"/><path d="M8 9h8M8 13h5"/></svg><small>待点评</small></a><a href="orders.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 2 6"/><path d="M4 5v5h5"/><path d="M12 8v5M9.5 9.5h5"/></svg><small>退款/售后</small></a><a class="liu_order_last" href="orders.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg><small>我的订单</small></a>
</div>
<div class="liu_mine_notice"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14"/><path d="M8 17l-2 4M16 17l2 4"/><path d="M9 13h.01M15 13h.01"/></svg><span>登录12306账号可享极速出票、优先退改</span><a href="train.html">去查看 ›</a></div>
<div class="liu_mine_card liu_money_grid">
  <div><b>20万</b><small>信用贷<br>最高可借</small></div><div><b>10万</b><small>拿去花<br>最高额度</small></div><div><b>50万</b><small>生意人贷<br>最高可借</small></div><div><b>20万</b><small>银行专区<br>最高可借</small></div><a class="liu_wallet" href="settings.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h15a1 1 0 0 1 1 1v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a1 1 0 0 1 1-1Z"/><path d="M4 7V5a2 2 0 0 1 2-2h11"/><path d="M16 13h3"/></svg><small>我的钱包</small></a>
</div>
<div class="liu_mine_card liu_mine_five">
  <a href="settings.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="M6.5 15c1-2 4-2 5 0M14 9h4M14 13h4M14 17h4"/></svg><small>常用信息</small></a><a href="settings.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z"/><path d="M9 8h6M9 12h6M9 16h4"/></svg><small>我的发票</small></a><a href="settings.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5h8v14H8z"/><path d="M11 9h3M11 13h3"/></svg><small>权益卡</small></a><a href="settings.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="M14 6l4 4"/></svg><small>我的点评</small></a><a href="settings.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h11l3 3v15H5V3Z"/><path d="M8 9h8M8 13h8M8 17h5"/></svg><small>我的笔记</small></a>
  <span class="liu_page_dot"></span>
</div>
<div class="liu_photo_pair liu_mine_photo">
  <a class="liu_photo_card" href="detail.html?type=guide&id=g1"><img src="images/mine-card1.svg" alt="旅行祝福"><span class="liu_photo_mine_text">WISHING YOU<br>MORE HAPPINESS</span><span class="liu_photo_mine_cn">快乐多一点</span></a>
  <a class="liu_photo_card" href="detail.html?type=hotel&id=h3"><img src="images/mine-card2.svg" alt="粉色民宿"><span class="liu_photo_top">怀柔宝藏民宿</span></a>
</div>'''

# ---------------- 子页面（保留功能，套用移动端外壳） ----------------
def channel_banner(image, title, subtitle):
    return f'''<div class="liu_page_banner liu_wrap"><img src="{image}" alt="频道横幅"><div class="liu_banner_mask"></div><div class="liu_page_banner_text"><h1>{title}</h1><p>{subtitle}</p></div></div>'''


flight_body = sub_body(channel_banner("images/banner-beach.svg", "机票频道", "比价、筛选、收藏，找到最适合你的航班") + '''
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
  <aside class="liu_card liu_filter"><h3>筛选条件</h3>
    <div class="liu_filter_group"><h4>航空公司</h4><div id="liu_airline_filters"></div></div>
    <div class="liu_filter_group"><h4>价格上限：<span class="liu_text_orange" id="liu_price_label">1500</span> 元</h4><input class="liu_range" type="range" id="liu_price_range" min="300" max="1500" step="50" value="1500"></div>
    <button class="liu_btn liu_btn_light liu_btn_block" id="liu_reset_filter">重置筛选</button>
    <div class="liu_card liu_hot_lines"><h3>热门航线</h3><ul id="liu_hot_lines"></ul></div>
  </aside>
  <section class="liu_card liu_results">
    <div class="liu_results_head"><span class="liu_text_muted" id="liu_result_count">共 0 个航班</span>
      <div class="liu_sort"><button class="liu_sort_btn liu_active" data-sort="price">价格优先</button><button class="liu_sort_btn" data-sort="time">起飞时间</button><button class="liu_sort_btn" data-sort="duration">飞行时长</button></div></div>
    <div id="liu_results"></div>
  </section>
</div>''')

hotel_body = sub_body(channel_banner("images/banner-city.svg", "酒店频道", "从海边度假到城市商旅，找到心仪的下榻之处") + '''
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
  <aside class="liu_card liu_filter"><h3>筛选条件</h3>
    <div class="liu_filter_group"><h4>城市</h4><select id="liu_city_filter" style="width:100%;padding:9px;border:1px solid var(--liu-border);border-radius:8px"><option value="">全部城市</option><option>三亚</option><option>成都</option><option>厦门</option><option>北京</option><option>杭州</option><option>上海</option><option>青岛</option></select></div>
    <div class="liu_filter_group"><h4>酒店星级</h4><div id="liu_star_filters"><label class="liu_check"><input type="checkbox" value="5"> 五星级</label><label class="liu_check"><input type="checkbox" value="4"> 四星级</label><label class="liu_check"><input type="checkbox" value="3"> 三星级</label></div></div>
    <div class="liu_filter_group"><h4>价格上限：<span class="liu_text_orange" id="liu_price_label">1500</span> 元</h4><input class="liu_range" type="range" id="liu_price_range" min="300" max="1500" step="50" value="1500"></div>
    <button class="liu_btn liu_btn_light liu_btn_block" id="liu_reset_filter">重置筛选</button>
  </aside>
  <section class="liu_card liu_results">
    <div class="liu_results_head"><span class="liu_text_muted" id="liu_result_count">共 0 家酒店</span>
      <div class="liu_sort"><button class="liu_sort_btn liu_active" data-sort="recommend">综合推荐</button><button class="liu_sort_btn" data-sort="price">价格优先</button><button class="liu_sort_btn" data-sort="score">评分优先</button></div></div>
    <div id="liu_results"></div>
  </section>
</div>''')

train_body = sub_body(channel_banner("images/banner-mountain.svg", "火车票频道", "高铁动车普速全覆盖，行程安排更从容") + '''
<div class="liu_card liu_panel">
  <form class="liu_search_form" id="liu_train_form">
    <div class="liu_field"><label>出发站</label><input name="from" data-cities="北京,上海,成都,厦门,杭州,青岛,福州" value="北京"></div>
    <div class="liu_swap" id="liu_swap_train" title="交换出发与到达">⇄</div>
    <div class="liu_field"><label>到达站</label><input name="to" data-cities="北京,上海,成都,厦门,杭州,青岛,福州" value="上海"></div>
    <div class="liu_field"><label>出发日期</label><input type="date" name="date"></div>
    <button class="liu_btn liu_btn_orange" type="submit">查询车票</button>
  </form>
</div>
<div class="liu_card liu_results" style="margin-top:14px">
  <div class="liu_results_head"><div class="liu_search_tabs" id="liu_train_tabs"><button class="liu_search_tab liu_active" data-type="全部">全部车次</button><button class="liu_search_tab" data-type="高铁">高铁</button><button class="liu_search_tab" data-type="动车">动车</button><button class="liu_search_tab" data-type="普速">普速</button></div>
    <div class="liu_sort"><button class="liu_sort_btn liu_active" data-sort="depart">按发车时间</button><button class="liu_sort_btn" data-sort="price">按价格</button></div></div>
  <div class="liu_text_muted" id="liu_result_count" style="margin-bottom:8px">共 0 趟车次</div>
  <div id="liu_results"></div>
</div>''')

ticket_body = sub_body(channel_banner("images/banner-beach.svg", "门票玩乐频道", "热门景点、亲子乐园与船票，电子票即买即用") + '''
<div class="liu_card liu_panel">
  <div class="liu_search_form" style="grid-template-columns:2fr 1fr 1fr auto">
    <div class="liu_field"><label>关键词</label><input id="liu_keyword" placeholder="输入景点名称或城市"></div>
    <div class="liu_field"><label>城市</label><select id="liu_city_filter"><option value="">全部城市</option><option>三亚</option><option>成都</option><option>厦门</option><option>上海</option><option>杭州</option><option>北京</option></select></div>
    <div class="liu_field"><label>游玩日期</label><input type="date" id="liu_play_date"></div>
    <button class="liu_btn liu_btn_orange" id="liu_search_btn">搜索门票</button>
  </div>
</div>
<section class="liu_section"><div class="liu_section_head"><div><h2 class="liu_section_title">热门玩乐项目</h2><p class="liu_section_sub" id="liu_result_count">显示全部项目</p></div>
  <div class="liu_sort" id="liu_category_tabs"><button class="liu_sort_btn liu_active" data-category="全部">全部</button><button class="liu_sort_btn" data-category="景点门票">景点门票</button><button class="liu_sort_btn" data-category="船票">船票</button><button class="liu_sort_btn" data-category="玩乐">玩乐</button></div></div>
  <div class="liu_grid liu_grid_dest" id="liu_results"></div>
</section>''')

detail_body = sub_body('''<div class="liu_crumb"><a href="index.html">首页</a> › <span id="liu_crumb_current">内容详情</span> › <span id="liu_crumb_title">详情</span></div>
<div class="liu_card liu_detail_top">
  <div><img class="liu_gallery_main" id="liu_gallery_main" src="images/banner-beach.svg" alt="内容主图"><div class="liu_gallery_thumbs" id="liu_gallery_thumbs"></div></div>
  <div><div id="liu_detail_info"><h1 class="liu_detail_title">正在加载内容…</h1></div><div class="liu_card liu_book_box" id="liu_book_box"></div></div>
</div>
<div class="liu_card"><div class="liu_detail_tabs" id="liu_detail_tabs"><button class="liu_detail_tab liu_active" data-tab="intro">内容介绍</button><button class="liu_detail_tab" data-tab="features">实用信息</button><button class="liu_detail_tab" data-tab="reviews">游客评价</button></div><div class="liu_detail_content" id="liu_detail_content"></div></div>
<section class="liu_section"><div class="liu_section_head"><div><h2 class="liu_section_title">你可能也喜欢</h2><p class="liu_section_sub">更多精彩目的地推荐</p></div></div><div class="liu_related" id="liu_related_grid"></div></section>''')

order_body = sub_body('''<div class="liu_crumb"><a href="index.html">首页</a> › 订单填写</div>
<div class="liu_form_page">
  <form class="liu_card liu_form_card" id="liu_order_form"><h2>填写订单信息</h2>
    <div class="liu_card" id="liu_product_info" style="padding:14px;margin-bottom:18px;background:#f6faff"></div>
    <div class="liu_form_grid">
      <div class="liu_field"><label>联系人姓名 *</label><input id="liu_contact" placeholder="请输入真实姓名"><div class="liu_form_error" id="liu_contact_error"></div></div>
      <div class="liu_field"><label>手机号码 *</label><input id="liu_phone" placeholder="11 位手机号码"><div class="liu_form_error" id="liu_phone_error"></div></div>
      <div class="liu_field"><label>证件号码 *</label><input id="liu_idcard" placeholder="身份证号后 6 位即可"><div class="liu_form_error" id="liu_idcard_error"></div></div>
      <div class="liu_field"><label>出行日期</label><input type="date" id="liu_order_date"></div>
      <div class="liu_field"><label>出行人数 *</label><select id="liu_count"><option value="1">1 人</option><option value="2">2 人</option><option value="3">3 人</option><option value="4">4 人</option><option value="5">5 人</option></select></div>
      <div class="liu_field"><label>备注</label><input id="liu_remark" placeholder="选填，如需要无烟房"></div>
    </div>
    <button class="liu_btn liu_btn_orange liu_btn_block" type="submit" id="liu_submit_order">提交订单</button><div class="liu_form_error" id="liu_form_error"></div>
  </form>
  <aside class="liu_card liu_order_summary"><h3>费用明细</h3>
    <div class="liu_summary_row"><span>产品名称</span><span id="liu_sum_title">—</span></div><div class="liu_summary_row"><span>单价</span><span id="liu_sum_unit">¥ 0</span></div>
    <div class="liu_summary_row"><span>人数</span><span id="liu_sum_count">1 人</span></div><div class="liu_summary_row"><span>优惠</span><span class="liu_text_orange">新客立减 ¥ 0</span></div>
    <div class="liu_summary_total"><span>应付总额</span><span id="liu_total_price">¥ 0</span></div>
    <p class="liu_text_muted" style="font-size:12px;margin-top:16px">本页面为课程项目演示，提交后订单保存在本地 Mock 数据中，不会产生真实交易。</p>
  </aside>
</div>''')

orders_body = sub_body('''<div class="liu_card liu_order_summary" style="margin-bottom:12px"><h3>我的订单</h3><p class="liu_text_muted">演示账号：刘丁荣 · 学号 24002120516</p></div>
<div class="liu_card" id="liu_orders_list"><div class="liu_empty">正在加载订单…</div></div>
<div style="margin:12px"><a class="liu_btn liu_btn_light liu_btn_block" href="settings.html">前往个人设置</a></div>''')

settings_body = sub_body('''<div class="liu_card liu_profile_head" style="background:linear-gradient(110deg,#19c5b6,#0fa6a8)">
  <img src="images/avatar.svg" alt="用户头像"><div class="liu_grow"><h2 id="liu_profile_name">刘丁荣</h2><p id="liu_profile_meta">学号 24002120516 · 去哪儿旅行会员</p></div><span class="liu_level" id="liu_profile_level">黄金会员 · 2360 积分</span>
</div>
<div class="liu_user_layout">
  <aside class="liu_card liu_user_menu"><button class="liu_active" data-view="orders">我的订单</button><button data-view="profile">个人资料</button><button data-view="favorites">我的收藏</button><button data-view="settings">账号设置</button><button id="liu_logout">退出登录</button></aside>
  <section class="liu_card liu_user_content" id="liu_user_content"><div class="liu_empty">正在加载个人信息…</div></section>
</div>''')

admin_body = sub_body('''<div class="liu_admin_layout">
  <aside class="liu_card liu_admin_side"><h3>后台管理</h3>
    <div class="liu_user_menu" style="padding:0"><button class="liu_active" data-view="dashboard">数据概览</button><button data-view="orders">订单管理</button><button data-view="products">商品数据</button></div>
    <p class="liu_text_muted" style="font-size:12px;margin-top:18px" id="liu_admin_account">当前账号：未登录</p>
  </aside>
  <div><div class="liu_stat_grid" id="liu_stats"></div>
    <div class="liu_card liu_admin_panel" id="liu_dashboard_panel"><h3>近七日订单趋势</h3><p class="liu_text_muted">数据来自本地 Mock 接口，柱状图由原生 CSS 绘制</p><div class="liu_chart" id="liu_chart"></div></div>
    <div class="liu_card liu_admin_panel" id="liu_order_panel"><div class="liu_results_head"><h3 style="margin:0">订单管理</h3><input id="liu_order_search" placeholder="搜索订单编号或产品名称" style="padding:9px 12px;border:1px solid var(--liu-border);border-radius:8px;width:180px"></div>
      <div class="liu_admin_table"><div class="liu_table_head"><span>订单编号</span><span>类型</span><span>产品</span><span>金额</span><span>状态</span><span>日期</span><span>操作</span></div><div id="liu_order_table"></div></div></div>
    <div class="liu_card liu_admin_panel liu_hidden" id="liu_product_panel"><h3>商品数据统计</h3><div id="liu_product_stats" class="liu_feature_list" style="margin-top:16px"></div></div>
  </div>
</div>''')

login_body = sub_body('''<div class="liu_card liu_form_card" style="max-width:420px;margin:12px auto">
  <div class="liu_search_tabs" id="liu_auth_tabs"><button class="liu_search_tab liu_active" data-mode="login">登录</button><button class="liu_search_tab" data-mode="register">注册</button></div>
  <form id="liu_auth_form" style="margin-top:22px">
    <div class="liu_field" style="margin-bottom:14px"><label>手机号 / 学号</label><input id="liu_account" placeholder="演示账号：24002120516" value="24002120516"></div>
    <div class="liu_field liu_hidden" style="margin-bottom:14px" id="liu_register_name"><label>姓名</label><input id="liu_realname" placeholder="请输入姓名"></div>
    <div class="liu_field" style="margin-bottom:14px"><label>密码</label><input type="password" id="liu_password" placeholder="演示密码：123456" value="123456"></div>
    <div class="liu_field liu_hidden" style="margin-bottom:14px" id="liu_register_confirm"><label>确认密码</label><input type="password" id="liu_password_confirm" placeholder="再次输入密码"></div>
    <div class="liu_form_error" id="liu_auth_error"></div><button class="liu_btn liu_btn_orange liu_btn_block" type="submit" id="liu_auth_submit">登录</button>
  </form>
  <p class="liu_text_muted" style="font-size:12px;margin-top:18px">本项目为课程演示作品，任意 6 位以上密码均可登录，登录状态保存在浏览器本地。</p>
</div>''')

pages = {
    "index.html": page("首页", home_body, "", "index.html"),
    "trip.html": page("我的行程", trip_body, "", "trip.html"),
    "service.html": page("客服中心", service_body, "", "service.html"),
    "world.html": page("看世界", world_body, "", "world.html"),
    "user.html": page("我的", mine_body, "", "user.html"),
    "flight.html": page("机票频道", flight_body, "flight.js", "index.html", sub_header="机票"),
    "hotel.html": page("酒店频道", hotel_body, "hotel.js", "index.html", sub_header="酒店"),
    "train.html": page("火车票频道", train_body, "train.js", "index.html", sub_header="火车票"),
    "ticket.html": page("门票玩乐频道", ticket_body, "ticket.js", "index.html", sub_header="门票玩乐"),
    "detail.html": page("内容详情", detail_body, "detail.js", "index.html", sub_header="内容详情"),
    "order.html": page("订单填写", order_body, "order.js", "trip.html", sub_header="填写订单"),
    "orders.html": page("我的订单", orders_body, "orders.js", "user.html", sub_header="我的订单"),
    "settings.html": page("个人设置", settings_body, "user.js", "user.html", sub_header="个人设置"),
    "admin.html": page("后台管理", admin_body, "admin.js", "user.html", sub_header="后台管理"),
    "login.html": page("登录注册", login_body, "login.js", "user.html", sub_header="登录注册"),
}

for name, content in pages.items():
    (ROOT / name).write_text(content, encoding="utf-8")

print("共生成", len(pages), "个 HTML 页面")
