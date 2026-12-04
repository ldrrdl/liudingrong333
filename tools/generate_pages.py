# -*- coding: utf-8 -*-
"""生成项目中的 8 个移动端静态 HTML 页面，按参考截图逐区块对齐布局与文案。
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
    "home": '<path d="M4.9 11C4.9 4.6 6.3 1.6 9 1.6C10.5 1.6 11.3 2.7 11.8 3.7C11.9 4 12.1 4 12.2 3.7C12.7 2.7 13.5 1.6 15 1.6C17.7 1.6 19.1 4.6 19.1 11V14.6C19.1 19.2 16 22 12 22C8 22 4.9 19.2 4.9 14.6Z"/><circle cx="3.6" cy="10.4" r="2.7"/><circle cx="20.4" cy="10.4" r="2.7"/><circle cx="3.6" cy="10.4" r=".7" fill="currentColor" stroke="none"/><circle cx="20.4" cy="10.4" r=".7" fill="currentColor" stroke="none"/>',
    "home_active": '<path fill="currentColor" stroke="none" d="M4.9 11C4.9 4.6 6.3 1.6 9 1.6C10.5 1.6 11.3 2.7 11.8 3.7C11.9 4 12.1 4 12.2 3.7C12.7 2.7 13.5 1.6 15 1.6C17.7 1.6 19.1 4.6 19.1 11V14.6C19.1 19.2 16 22 12 22C8 22 4.9 19.2 4.9 14.6Z"/><circle cx="3.6" cy="10.4" r="2.7" fill="currentColor" stroke="none"/><circle cx="20.4" cy="10.4" r="2.7" fill="currentColor" stroke="none"/><circle cx="3.6" cy="10.4" r=".7" fill="#fff" stroke="none"/><circle cx="20.4" cy="10.4" r=".7" fill="#fff" stroke="none"/>',
    "trip": '<path d="M6 3.5h10.2a2.3 2.3 0 0 1 2.3 2.3v10.9a3.8 3.8 0 0 1-3.8 3.8H6a2.5 2.5 0 0 1-2.5-2.5V6A2.5 2.5 0 0 1 6 3.5Z"/><path d="M8 9h6.5M8 13h3.5"/>',
    "service": '<path d="M20 11.4a8 8 0 0 1-8 8H8.4L4.2 21l1-4.2A8 8 0 1 1 20 11.4Z"/><circle cx="8.3" cy="11.4" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="11.4" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.7" cy="11.4" r="1.2" fill="currentColor" stroke="none"/>',
    "service_active": '<path fill="currentColor" stroke="none" d="M20 11.4a8 8 0 0 1-8 8H8.4L4.2 21l1-4.2A8 8 0 1 1 20 11.4Z"/><circle cx="8.3" cy="11.4" r="1.2" fill="#fff" stroke="none"/><circle cx="12" cy="11.4" r="1.2" fill="#fff" stroke="none"/><circle cx="15.7" cy="11.4" r="1.2" fill="#fff" stroke="none"/>',
    "world": '<path d="M12 21.5s6.8-6.3 6.8-11a6.8 6.8 0 1 0-13.6 0c0 4.7 6.8 11 6.8 11Z"/><circle cx="12" cy="10.3" r="2.4"/>',
    "world_active": '<path fill="currentColor" stroke="none" d="M12 21.5s6.8-6.3 6.8-11a6.8 6.8 0 1 0-13.6 0c0 4.7 6.8 11 6.8 11Z"/><circle cx="12" cy="10.3" r="2.4" fill="#fff" stroke="none"/>',
    "mine": '<circle cx="12" cy="12" r="9"/><path d="M8.6 14.1a4.6 4.6 0 0 0 6.8 0"/>',
    "mine_active": '<circle cx="12" cy="12" r="9" fill="currentColor" stroke="none"/><path d="M8.6 14.1a4.6 4.6 0 0 0 6.8 0" fill="none" stroke="#fff" stroke-width="1.7"/>',
    "trip_active": '<path fill="currentColor" stroke="none" d="M6 3.5h10.2a2.3 2.3 0 0 1 2.3 2.3v10.9a3.8 3.8 0 0 1-3.8 3.8H6a2.5 2.5 0 0 1-2.5-2.5V6A2.5 2.5 0 0 1 6 3.5Z"/><path d="M8 9h6.5M8 13h3.5" fill="none" stroke="#fff" stroke-width="1.7"/>',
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
        f'    <a class="liu_tab_item {"liu_active" if href == active else ""}" href="{href}"><i class="liu_tab_icon">{icon_svg(key + "_active" if href == active else key)}</i><span>{label}</span></a>'
        for href, label, key in TABS
    )
    return f'<nav class="liu_tabbar">\n{items}\n  </nav>'


def page(title, body, script, active, extra_scripts="", sub_header=None, show_tabbar=True):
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
<div class="liu_app{" liu_app_full" if not show_tabbar else ""}">
{head}
  <main class="liu_main">
{body}
  </main>
{tabbar(active) if show_tabbar else ""}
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
  <a class="liu_entry liu_entry_main liu_entry_orange" href="world.html"><strong>酒店</strong><small>特价酒店</small><b class="liu_entry_art">🏨</b></a>
  <a class="liu_entry liu_entry_peach" href="world.html"><span class="liu_badge">有补贴</span><b class="liu_entry_art">🏠</b><span>民宿·客栈</span></a>
  <a class="liu_entry liu_entry_peach" href="world.html"><b class="liu_entry_art">🌍</b><span>海外酒店</span></a>
  <a class="liu_entry liu_entry_peach" href="world.html"><b class="liu_entry_art">🏨</b><span>特价酒店</span></a>
  <a class="liu_entry liu_entry_main liu_entry_blue" href="world.html"><strong>机票</strong><small>低价机票</small><b class="liu_entry_art">✈️</b></a>
  <a class="liu_entry liu_entry_sky" href="world.html"><b class="liu_entry_art">🚆</b><span>火车·高铁</span></a>
  <a class="liu_entry liu_entry_sky" href="world.html"><span class="liu_badge">有补贴</span><b class="liu_entry_art">🚗</b><span>租车自驾</span></a>
  <a class="liu_entry liu_entry_sky" href="world.html"><b class="liu_entry_art">🚐</b><span>接送/送机</span></a>
  <a class="liu_entry liu_entry_main liu_entry_green" href="world.html"><strong>旅游</strong><small>出境/国内游</small><b class="liu_entry_art">🌴</b></a>
  <a class="liu_entry liu_entry_mint" href="world.html"><b class="liu_entry_art">🎫</b><span>门票·日游</span></a>
  <a class="liu_entry liu_entry_mint" href="world.html"><b class="liu_entry_art">🚌</b><span>跟团游</span></a>
  <a class="liu_entry liu_entry_mint" href="user.html"><b class="liu_entry_art">💰</b><span>借钱/分期</span></a>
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
  <a class="liu_photo_card" href="world.html"><img src="images/home-island.svg" alt="海岛风景"><span class="liu_photo_caption">枸杞岛</span></a>
  <a class="liu_photo_card" href="world.html"><img src="images/home-fishing.svg" alt="渔村风光"></a>
</div>'''

# ---------------- 行程 ----------------
trip_body = '''<section class="liu_trip_hero">
  <img src="images/banner-trip.svg" alt="秋日露营插画">
  <div class="liu_trip_hero_shade"></div>
  <div class="liu_trip_tabs"><button class="liu_active" type="button">我的行程</button><button type="button">全部订单</button></div>
  <div class="liu_trip_hero_text"><strong>赏秋寻韵</strong><span>去哪儿免费定制“私人专属行程”</span><a class="liu_trip_button" href="custom.html">专业定制师</a></div>
</section>
<div class="liu_sheet liu_trip_sheet">
  <h2 class="liu_inspire_title">旅行灵感</h2>
  <div class="liu_inspire_pair">
    <a class="liu_inspire_card" href="world.html"><img src="images/trip-lake.svg" alt="山水营地"><p><span class="liu_inspire_line">京郊小桂林｜带小狗游山</span><span class="liu_inspire_line">玩水 ⛰️ 坐快艇 🚤 徒步 🐾</span></p></a>
    <a class="liu_inspire_card" href="trip.html"><img src="images/trip-beijing.svg" alt="北京民宿室内"><p><span class="liu_inspire_line">京郊宝藏度假民宿，乡野</span><span class="liu_inspire_line">生活治愈身心</span></p></a>
  </div>
  <div class="liu_inspire_pair liu_inspire_extra">
    <div class="liu_inspire_mini"><i class="liu_mini_avatar"></i><small>带狗狗游山玩水的小分队</small><span>♡ 49</span></div>
    <div class="liu_inspire_mini"><i class="liu_mini_avatar liu_mini_avatar_blue"></i><small>京郊宝藏民宿体验官</small><span>♡ 49</span></div>
  </div>
</div>'''

# ---------------- 客服 ----------------
# 客服列表图标：白色线性 SVG，与参考图一致
SVC_ICON = {
    "hotel": '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
    "other": '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
    "plane": '<svg viewBox="0 0 24 24"><path d="M21 15.5 14 12V5.5a2 2 0 0 0-4 0V12L3 15.5v2l7-2v3l-2 1.5V21l4-1 4 1v-1L14 18.5v-3l7 2Z"/></svg>',
    "world": '<svg viewBox="0 0 24 24"><circle cx="12" cy="11" r="8"/><path d="M4 11h16M12 3c3 3 3 13 0 16M12 3c-3 3-3 13 0 16M6.5 19c2-2 3-5 3-8s-1-6-3-8M17.5 19c-2-2-3-5-3-8s1-6 3-8"/></svg>',
    "car": '<svg viewBox="0 0 24 24"><path d="M5 11l1.6-4.2A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.3L19 11h1a1.5 1.5 0 0 1 1.5 1.5V16a1 1 0 0 1-1 1h-1v1a1.5 1.5 0 0 1-3 0v-1H7.5v1a1.5 1.5 0 0 1-3 0v-1h-1a1 1 0 0 1-1-1v-3.5A1.5 1.5 0 0 1 4 11h1Zm1.2 0h11.6l-1.2-3H7.4L6.2 11Z"/><circle cx="7.5" cy="15" r="1" fill="#fff" stroke="none"/><circle cx="16.5" cy="15" r="1" fill="#fff" stroke="none"/></svg>',
    "station": '<svg viewBox="0 0 24 24"><path d="M3 20V8l5-4 5 4v12H3Zm3-9h4V9H6v2Zm0 4h4v-2H6v2Zm5.5 5v-6H18v6h-6.5ZM18 15l2.5-3H22v8h-2v1a1.5 1.5 0 0 1-3 0v-1h1Z"/><circle cx="16.5" cy="19" r=".9" fill="#fff" stroke="none"/><circle cx="21" cy="19" r=".9" fill="#fff" stroke="none"/></svg>',
    "airport": '<svg viewBox="0 0 24 24"><path d="M2.5 14 21 7l-1.4 3.6L12 13.5l-2 5.5-1.6-.6.6-5-6.3 1.1Z"/><path d="M13 16h8v3.5h-8a1.75 1.75 0 0 1 0-3.5Z"/><circle cx="15" cy="17.75" r=".8" fill="#fff" stroke="none"/><circle cx="19" cy="17.75" r=".8" fill="#fff" stroke="none"/></svg>',
    "taxi": '<svg viewBox="0 0 24 24"><circle cx="7" cy="4" r="2"/><path d="M7 7v5M3 10h8M5 12l-1.5 7M9 12l1.5 7M11 16h3v-3l2-2h3l2 2v3h2v3.5h-13V16Z"/><circle cx="14" cy="18" r=".9" fill="#fff" stroke="none"/><circle cx="19" cy="18" r=".9" fill="#fff" stroke="none"/></svg>',
}
service_items = [
    ("hotel", "#ff9146", "酒店在线客服", "智能酒店门票客服，轻松解决您的问题"),
    ("other", "#ff9f43", "其他客服", "点击咨询其他业务问题"),
    ("plane", "#4ca8f4", "机票在线客服", "智能机票客服，轻松解决您的问题"),
]
service_items2 = [
    ("world", "#4ca8f4", "境外租车在线客服", "智能境外租车客服，轻松解决您的问题"),
    ("car", "#4ca8f4", "境内租车在线客服", "智能境内租车客服，轻松解决您的问题"),
    ("station", "#4ca8f4", "接送站在线客服", "智能接送站客服，轻松解决您的问题"),
    ("airport", "#4ca8f4", "接送机在线客服", "智能接送机客服，轻松解决您的问题"),
    ("taxi", "#4ca8f4", "打车在线客服", "智能打车客服，轻松解决您的问题"),
]


def service_item(icon, color, title, subtitle):
    svg = SVC_ICON[icon]
    return f'<div class="liu_service_item"><span class="liu_service_icon" style="background:{color}">{svg}</span><div><b>{title}</b><small>{subtitle}</small></div></div>'


service_body = f'''<section class="liu_service_head">
  <img src="images/service-head.svg" alt="客服头图插画">
  <div class="liu_service_head_top"><span class="liu_service_pill">去哪儿客服，全程为您服务</span><a class="liu_service_complaint" href="complaint.html"><svg viewBox="0 0 24 24"><path d="M5 3h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H9l-4 3v-3H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M12 7v6M12 16h.01"/></svg><small>投诉建议</small></a></div>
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
        return (f'<a class="liu_world_card {cls}" href="world.html">'
                f'<img src="{src}" alt="{title}"><span class="liu_world_card_label">{title}</span></a>')
    return (f'<a class="liu_world_card" href="world.html">'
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
<div class="liu_broadcast"><span class="liu_broadcast_icon"><svg viewBox="0 0 24 24"><path d="M3 9.5v5h3.5l7.5 4.5v-14L6.5 9.5H3Z"/><path d="M17 8.4a4.6 4.6 0 0 1 0 7.2l1.3 1.2a6.4 6.4 0 0 0 0-9.6L17 8.4Z"/><path d="M19.6 5.7a8.3 8.3 0 0 1 0 12.6l1.2 1.1a10 10 0 0 0 0-14.8L19.6 5.7Z"/></svg></span><b>广播</b><span class="liu_broadcast_text"><em>【重要通知】</em>#关于个人主页我的社区…</span><span class="liu_broadcast_more">›</span></div>
<div class="liu_world_promo"><img src="images/world-promo.svg" alt="滑雪活动插画"><span class="liu_world_promo_badge">瓜分现金</span><div class="liu_world_promo_text"><strong>开板啦！</strong><strong>去雪道撒欢</strong><small>带话题，发笔记&nbsp; 瓜分10000元现金</small></div></div>
<button class="liu_world_add" type="button" id="liu_world_add" aria-label="发布">+</button>
<div class="liu_world_guide" id="liu_world_guide"></div>
<div class="liu_world_fab_wrap" id="liu_world_fab_wrap">
  <button class="liu_world_fab" type="button" id="liu_world_note" aria-label="写笔记"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 30.5 28.5 11a3 3 0 0 1 4.2 0l1.3 1.3a3 3 0 0 1 0 4.2L14.5 36H9v-5.5Z"/><path d="M11 30h5M26 13l4 4"/></svg></button>
  <span class="liu_world_fab_text">发笔记</span>
</div>
<button class="liu_world_guide_close" type="button" id="liu_world_guide_close" aria-label="关闭">×</button>'''

# ---------------- 我的 ----------------
mine_body = '''<section class="liu_mine_head">
  <div class="liu_mine_top">
    <span class="liu_mine_top_icon"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 8 5v10l-8 5-8-5V7l8-5Z"/><circle cx="12" cy="12" r="3"/></svg></span>
    <span class="liu_mine_top_icon"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M4 12h16"/></svg></span>
    <span class="liu_mine_top_icon"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M7 9h10M7 13h7"/></svg></span>
  </div>
  <a class="liu_mine_user" href="login.html"><img src="images/avatar.svg" alt="用户头像"><div class="liu_mine_info"><b>登录/注册</b><small>登录享受更多优惠及服务</small></div></a>
</section>
<div class="liu_vip">
  <div class="liu_vip_main"><div><strong><i>V</i><sub>1</sub><span>大众会员</span></strong><span class="liu_vip_gift">登录有好礼 ›</span></div><div class="liu_crown"><svg viewBox="0 0 80 72" aria-hidden="true"><defs><linearGradient id="liu_crG" x1="0" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#a8e8fb"/><stop offset=".42" stop-color="#4cb3e9"/><stop offset="1" stop-color="#1a72c4"/></linearGradient><linearGradient id="liu_crB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6cc9f0"/><stop offset="1" stop-color="#166fbd"/></linearGradient></defs><g transform="rotate(15 40 36)"><path d="M12 24 C12 18 15 15 19 19 L28 33 C32 22 37 14 40 10 C43 14 48 22 52 33 L61 19 C65 15 68 18 68 24 L64 51 C64 57 55 60 40 60 C25 60 16 57 16 51 Z" fill="url(#liu_crG)"/><path d="M16 26 C16 21 18 19 21 22 L29 34 C33 24 37 16 40 12 L38 52 C26 50 18 48 17 46 Z" fill="#ffffff" opacity=".22"/><path d="M16 50 Q40 60 64 50 L63 56 Q40 66 17 56 Z" fill="url(#liu_crB)"/><circle cx="12" cy="20" r="4.5" fill="#8ad9f5"/><circle cx="68" cy="20" r="4.5" fill="#8ad9f5"/><circle cx="40" cy="9" r="4" fill="#8ad9f5"/><path d="M33 30 L40 47 L47 30 L43.5 30 L40 39.5 L36.5 30 Z" fill="#eaf8ff" opacity=".95"/></g></svg></div></div>
</div>
<div class="liu_mine_super">
  <div class="liu_stats_row">
    <div class="liu_stat"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4V6Z"/><path d="M10 10h4M12 8.5v4"/></svg><span>优惠券</span><b>0</b></div>
    <div class="liu_stat"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-2.9-5.5 2.9 1-6.2L3 9.6l6.2-.9L12 3Z"/></svg><span>收藏浏览</span><b>0</b></div>
    <div class="liu_stat"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/></svg><span>积分</span><b>0</b></div>
  </div>
  <div class="liu_order_grid">
    <a href="login.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/></svg><small>待付款</small></a>
    <a href="login.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="6" width="14" height="15" rx="2"/><path d="M9 6V4h6v2M9 12h6"/></svg><small>待出行</small></a>
    <a href="login.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8.4c-1.4-1.9-4-1-4 1.3 0 2 2.3 3.6 4 5.1 1.7-1.5 4-3.1 4-5.1 0-2.3-2.6-3.2-4-1.3Z"/></svg><small>待点评</small></a>
    <a href="login.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M8 15h7m-3-3-3 3 3 3"/></svg><small>退款/售后</small></a>
    <a class="liu_order_last" href="login.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 9h8M8 13h8"/></svg><small>我的订单</small></a>
  </div>
  <div class="liu_mine_notice"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 10h14"/><path d="M8 17l-2 4M16 17l2 4"/><path d="M9 13h.01M15 13h.01"/></svg><span>登录 12306 账号可享极速出票、优先退改</span><a href="login.html">去查看 ›</a></div>
</div>
<div class="liu_mine_card liu_money_grid">
  <div><b>20<em>万</em><i class="liu_red_dot"></i></b><small><em>信用贷</em><br>最高额度</small></div>
  <div><b>10<em>万</em></b><small><em>拿去花</em><br>最高额度</small></div>
  <div><b>50<em>万</em></b><small><em>生意人贷</em><br>最高可借</small></div>
  <div><b>20<em>万</em></b><small><em>银行专区</em><br>最高可借</small></div>
  <a class="liu_wallet" href="login.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18"/><path d="M16 14h5v3h-5a1.5 1.5 0 0 1 0-3Z"/></svg><small>我的钱包</small></a>
</div>
<div class="liu_mine_card liu_mine_five">
  <a href="login.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="10" r="2"/><path d="M6 15c0-1.7 1.3-2.6 3-2.6s3 .9 3 2.6M15 9h3M15 13h3"/></svg><small>常用信息</small></a>
  <a href="login.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10a3 3 0 0 1 3 3v11l-2.5-1.8-2.5 1.8-2.5-1.8-2.5 1.8L7 18V7a3 3 0 0 1 3-3Z"/><path d="M9 9h6M9 12h4"/></svg><small>我的发票</small></a>
  <a href="login.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="m12 7 1.3 2.7 3 .4-2.2 2.1.5 3-2.6-1.4-2.6 1.4.5-3-2.2-2.1 3-.4L12 7Z"/></svg><small>权益卡</small></a>
  <a href="login.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="m8 15 6-6 2 2-6 6-2.8.8.8-2.8Z"/></svg><small>我的点评</small></a>
  <a href="login.html"><svg class="liu_icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><path d="M9 15V9.5a2.5 2.5 0 0 1 5 0V14a2.5 2.5 0 0 1-5 0"/></svg><small>我的笔记</small></a>
  <span class="liu_page_dot"></span>
</div>'''


# ---------------- 定制行程 ----------------
custom_body = '''<div class="liu_full_header liu_full_header_teal">
  <a class="liu_full_back" href="trip.html" aria-label="返回">‹</a><strong>定制行程</strong>
</div>
<section class="liu_custom_top">
  <div class="liu_custom_banner">
    <img src="images/custom-banner.svg" alt="定制师插画">
    <div><b>没找到心仪产品？找个定制师来帮你</b><small><span class="liu_cb_l1">提交您的需求即可获得专属方案，方案确认满意前不</span><span class="liu_cb_l2">收费。</span></small></div>
  </div>
</section>
<div class="liu_steps"><span>1.提交需求</span><i>→</i><span>2.电话沟通</span><i>→</i><span>3.确认方案</span><i>→</i><span>4.快乐出行</span></div>
<form class="liu_custom_form" id="liu_custom_form">
  <div class="liu_form_row"><label>出行性质</label><div class="liu_segment" id="liu_custom_type"><button class="liu_active" type="button" data-value="私人定制">私人定制</button><button type="button" data-value="企业定制">企业定制</button></div></div>
  <div class="liu_form_row liu_row_link"><label>出发地</label><span class="liu_value">大连</span><i>›</i></div>
  <div class="liu_form_row liu_row_link" id="liu_custom_dest"><label>目的地</label><span class="liu_placeholder">请选择实际的目的地</span><i>›</i></div>
  <div class="liu_form_row liu_row_link" id="liu_custom_people"><label>出行人数</label><span class="liu_value">1成人、0儿童、0老人</span><i>›</i></div>
  <div class="liu_form_row"><label>出行日期</label><input type="text" id="liu_custom_date" placeholder="请选择实际出行日期" readonly></div>
  <div class="liu_form_row"><label>联系人</label><input type="text" id="liu_custom_name" value="去哪儿用户"></div>
  <div class="liu_form_row"><label>手机号</label><input type="tel" id="liu_custom_phone" maxlength="11" placeholder="请填写联系人手机号"></div>
  <div class="liu_form_row"><label>沟通方式</label><div class="liu_segment" id="liu_custom_contact"><button type="button" data-value="在线沟通">在线沟通</button><button class="liu_active" type="button" data-value="电话沟通">电话沟通</button></div></div>
  <div class="liu_form_row liu_captcha_row"><label>图形验证<br>码</label><input type="text" id="liu_captcha_input" placeholder="请输入图形验证码"><span class="liu_captcha" id="liu_captcha_code" title="点击更换">FR3S</span></div>
  <div class="liu_form_row liu_sms_row"><label>验证码</label><input type="text" id="liu_custom_sms" maxlength="4" placeholder="请输入4位短信验证码"><button class="liu_send_code" type="button" id="liu_custom_send">发送验证码</button></div>
</form>
<div class="liu_full_footer"><button class="liu_big_submit" type="button" id="liu_custom_submit">提交</button></div>'''

# ---------------- 投诉建议 ----------------
complaint_body = '''<div class="liu_full_header liu_full_header_white">
  <a class="liu_full_back" href="service.html" aria-label="返回">‹</a><strong>投诉建议</strong><button class="liu_history" type="button" id="liu_history">◷<small>历史反馈</small></button>
</div>
<section class="liu_complaint_body">
  <h2 class="liu_complaint_title">01 请您选择遇到问题的产品?</h2>
  <div class="liu_product_grid" id="liu_product_grid">
    <button type="button" class="liu_active" data-value="机票"><b>✈</b><span>机票</span></button>
    <button type="button" data-value="酒店"><b>▤</b><span>酒店</span></button>
    <button type="button" data-value="火车票"><b>▣</b><span>火车票</span></button>
    <button type="button" data-value="门票"><b>▧</b><span>门票</span></button>
    <button type="button" data-value="其他"><b>✤</b><span>其他</span></button>
  </div>
  <h2 class="liu_complaint_title">02 请描述您的具体问题:</h2>
  <div class="liu_complaint_card">
    <b class="liu_field_title">投诉建议类型</b>
    <div class="liu_type_row" id="liu_complaint_type"><button type="button" class="liu_active">非订单问题</button><button type="button">订单问题</button></div>
    <b class="liu_field_title">文字描述</b>
    <div class="liu_textarea_wrap"><textarea id="liu_complaint_text" maxlength="500" placeholder="请描述您在使用去哪儿网过程中遇到的问题，如您投诉订单问题，请提供订单号，以便我们提供更好的服务（不少于5个字）"></textarea><span class="liu_char_count" id="liu_char_count">0/500</span></div>
    <b class="liu_field_title">上传图片</b>
    <label class="liu_upload"><input type="file" id="liu_upload_file" accept="image/*"><span class="liu_upload_plus">+</span></label>
  </div>
</section>
<div class="liu_full_footer"><button class="liu_big_submit" type="button" id="liu_complaint_submit">提交</button></div>'''

# ---------------- 发笔记 ----------------
note_body = '''<div class="liu_note_bar">
  <button class="liu_note_cancel" type="button" id="liu_note_cancel">取消</button>
  <button class="liu_note_draft" type="button" id="liu_note_draft">存草稿</button>
  <button class="liu_note_publish" type="button" id="liu_note_publish">发布</button>
</div>
<section class="liu_note_body">
  <input class="liu_note_title" id="liu_note_title" maxlength="50" placeholder="填写标题会有更多赞哦～" aria-label="标题">
  <div class="liu_note_rule"></div>
  <textarea class="liu_note_content" id="liu_note_content" maxlength="1500" placeholder="美好的一天，写点什么吧..." aria-label="正文"></textarea>
  <div class="liu_note_count"><span id="liu_note_left">还可写1500字</span> <a href="world.html" id="liu_note_rule_link">金骆驼笔记ⓘ</a></div>
  <label class="liu_note_upload"><input type="file" id="liu_note_file" accept="image/*"><span class="liu_note_plus">+</span></label>
  <div class="liu_note_line"></div>
  <button class="liu_note_row" type="button" id="liu_note_place"><span class="liu_note_pin"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg></span><b>添加地点</b><small>(选择对应地点吧)</small><i>›</i></button>
  <div class="liu_note_line"></div>
  <button class="liu_note_row" type="button" id="liu_note_topic"><b class="liu_note_hash">#</b><b>参与话题</b><small>(带话题会获得更多的赞～)</small><i>›</i></button>
  <div class="liu_note_chips" id="liu_note_chips"><button type="button"># 周末京郊去班味</button><button type="button"># 冬日限定旅行清单</button><button type="button"># 新加坡航空特惠</button></div>
  <div class="liu_note_line"></div>
  <button class="liu_note_row" type="button" id="liu_note_kind"><b class="liu_note_excl">❗</b><b>内容类型声明</b><i>›</i></button>
</section>'''

# ---------------- 登录注册 ----------------
login_body = '''<div class="liu_full_header liu_full_header_white">
  <a class="liu_full_back" href="user.html" aria-label="返回"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4 7 12l8 8"/></svg></a><button class="liu_help" type="button" id="liu_login_help">遇到问题?</button>
</div>
<section class="liu_login_body">
  <h1>登录 / 注册</h1>
  <p class="liu_login_hint">登录即刻享受低价</p>
  <div class="liu_phone_row"><span class="liu_area_code">+86 <i>&rsaquo;</i></span><input type="tel" id="liu_login_phone" maxlength="11" placeholder="请输入手机号"></div>
  <button class="liu_get_code" type="button" id="liu_get_code" disabled>获取验证码</button>
  <p class="liu_voice_hint">您也可以尝试接听语音验证码</p>
  <div class="liu_third_row">
    <button type="button" class="liu_third_item liu_third_wechat" data-name="微信" aria-label="微信登录"><svg viewBox="0 0 28 28" aria-hidden="true"><g><ellipse cx="20.2" cy="19.8" rx="7" ry="6.2" fill="#ffffff" stroke="#4caf50" stroke-width="1.2"/><path d="M15.4 23.6 13.4 27l4-2" fill="#ffffff" stroke="#4caf50" stroke-width="1"/><circle cx="18.1" cy="18.9" r="1.05" fill="#4caf50"/><circle cx="22.4" cy="18.9" r="1.05" fill="#4caf50"/></g><g><ellipse cx="11.4" cy="11" rx="9.4" ry="8.3" fill="#ffffff" stroke="#4caf50" stroke-width="1.2"/><path d="M4.6 16.2 2.2 20.2l5.4-2.4" fill="#ffffff" stroke="#4caf50" stroke-width="1"/><circle cx="8.2" cy="10" r="1.35" fill="#4caf50"/><circle cx="14.6" cy="10" r="1.35" fill="#4caf50"/></g></svg></button>
    <button type="button" class="liu_third_item liu_third_alipay" data-name="支付宝" aria-label="支付宝登录"><svg viewBox="0 0 40 40" aria-hidden="true"><text x="20" y="25" text-anchor="middle" font-size="23" font-weight="700" fill="#ffffff" font-family="PingFang SC, Microsoft YaHei, sans-serif">支</text><path d="M5.5 26.5c7.5 5.5 19 4.5 27-3" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/></svg></button>
    <button type="button" class="liu_third_item liu_third_apple" data-name="Apple" aria-label="Apple 登录"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.2 12.6c0-2.4 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.7-1.9-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.3-.9-1.7 0-3.2 1-4.1 2.5-1.7 3-.4 7.5 1.2 9.9.8 1.2 1.8 2.5 3.1 2.4 1.2-.1 1.7-.8 3.2-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8-.1 0-2.1-.8-2.1-4Z"/><path d="M14.1 5.2c.7-.8 1.1-2 1-3.2-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3.1 1.1.1 2.2-.6 2.9-1.4Z"/></svg></button>
  </div>
  <label class="liu_agreement"><input type="checkbox" id="liu_agree"><span class="liu_agreement_text"><span class="liu_agree_l1">已阅读并同意<a href="#">《用户服务协议》</a>、<a href="#">《隐私政策》</a>及</span><span class="liu_agree_l2"><a href="#">《内容平台协议》</a></span></span></label>
</section>'''

pages = {
    "index.html": page("首页", home_body, "", "index.html"),
    "trip.html": page("我的行程", trip_body, "", "trip.html"),
    "service.html": page("客服中心", service_body, "", "service.html"),
    "world.html": page("看世界", world_body, "", "world.html"),
    "user.html": page("我的", mine_body, "", "user.html"),
    "custom.html": page("定制行程", custom_body, "forms.js", "", show_tabbar=False),
    "complaint.html": page("投诉建议", complaint_body, "forms.js", "", show_tabbar=False),
    "login.html": page("登录注册", login_body, "forms.js", "", show_tabbar=False),
    "note.html": page("发笔记", note_body, "forms.js", "", show_tabbar=False),
}

for name, content in pages.items():
    (ROOT / name).write_text(content, encoding="utf-8")

print("共生成", len(pages), "个 HTML 页面")
