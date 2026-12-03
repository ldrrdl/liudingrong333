# -*- coding: utf-8 -*-
"""生成本项目所需的全部本地 SVG 图片，无任何网络资源、无截图、无文字。
运行方式：python tools/generate_images.py
"""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "images"
OUT.mkdir(exist_ok=True)


def save(name, width, height, body, defs=""):
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}" '
        f'width="{width}" height="{height}" role="img" aria-label="旅行插画">'
        f'<defs>{defs}</defs>{body}</svg>'
    )
    (OUT / name).write_text(svg, encoding="utf-8")


def linear(name, stops, x1="0", y1="0", x2="0", y2="1"):
    items = "".join(f'<stop offset="{o}" stop-color="{c}"/>' for o, c in stops)
    return f'<linearGradient id="{name}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{items}</linearGradient>'


def beach(w, h, sky, sea, sand):
    defs = linear("sky", [(0, sky[0]), (1, sky[1])]) + linear("sea", [(0, sea[0]), (1, sea[1])])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <circle cx="{int(w*.76)}" cy="{int(h*.24)}" r="{int(h*.09)}" fill="#fff3c4" opacity=".92"/>
    <circle cx="{int(w*.76)}" cy="{int(h*.24)}" r="{int(h*.13)}" fill="#fff3c4" opacity=".24"/>
    <path d="M0 {int(h*.55)} Q {int(w*.2)} {int(h*.5)} {int(w*.42)} {int(h*.56)} T {w} {int(h*.53)} L{w} {h} L0 {h}Z" fill="url(#sea)"/>
    <path d="M0 {int(h*.66)} q {int(w*.08)} -10 {int(w*.16)} 0 t {int(w*.16)} 0 t {int(w*.16)} 0 t {int(w*.16)} 0 t {int(w*.16)} 0" fill="none" stroke="#ffffff" stroke-width="4" opacity=".45"/>
    <path d="M0 {int(h*.75)} q {int(w*.1)} -12 {int(w*.2)} 0 t {int(w*.2)} 0 t {int(w*.2)} 0 t {int(w*.2)} 0" fill="none" stroke="#ffffff" stroke-width="3" opacity=".35"/>
    <path d="M0 {int(h*.78)} Q {int(w*.3)} {int(h*.7)} {w} {int(h*.8)} L{w} {h} L0 {h}Z" fill="{sand}"/>
    <path d="M{int(w*.12)} {int(h*.8)} q -6 -{int(h*.25)} 12 -{int(h*.34)}" stroke="#6b5b43" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M{int(w*.13)} {int(h*.46)} q -{int(w*.1)} -18 -{int(w*.13)} 8 q {int(w*.07)} -3 {int(w*.13)} -8 q {int(w*.03)} -{int(w*.09)} {int(w*.12)} -4 q -{int(w*.09)} 5 -{int(w*.12)} 4" fill="#2fa37a"/>
    <path d="M{int(w*.13)} {int(h*.46)} q {int(w*.12)} -22 {int(w*.18)} 4 q -{int(w*.1)} -4 -{int(w*.18)} -4 q {int(w*.08)} 2 {int(w*.13)} 12 q -{int(w*.09)} -8 -{int(w*.13)} -12" fill="#48c393"/>
    '''
    return defs, body


def mountains(w, h, sky, far, near, lake):
    defs = linear("sky", [(0, sky[0]), (1, sky[1])])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <circle cx="{int(w*.2)}" cy="{int(h*.2)}" r="{int(h*.07)}" fill="#fff6d8"/>
    <path d="M0 {int(h*.66)} L{int(w*.22)} {int(h*.24)} L{int(w*.4)} {int(h*.6)} L{int(w*.58)} {int(h*.32)} L{w} {int(h*.68)} L{w} {h} L0 {h}Z" fill="{far}"/>
    <path d="M{int(w*.58)} {int(h*.32)} l{int(w*.06)} {int(h*.09)} l{int(w*.08)} -{int(h*.05)} l{int(w*.05)} {int(h*.06)} z" fill="#ffffff" opacity=".8"/>
    <path d="M0 {int(h*.78)} L{int(w*.3)} {int(h*.44)} L{int(w*.52)} {int(h*.74)} L{int(w*.74)} {int(h*.5)} L{w} {int(h*.8)} L{w} {h} L0 {h}Z" fill="{near}"/>
    <path d="M0 {int(h*.80)} L{w} {int(h*.82)} L{w} {h} L0 {h}Z" fill="{lake}"/>
    <path d="M{int(w*.12)} {int(h*.88)} h{int(w*.28)} M{int(w*.55)} {int(h*.93)} h{int(w*.3)}" stroke="#ffffff" stroke-width="3" opacity=".4" stroke-linecap="round"/>
    <path d="M{int(w*.08)} {int(h*.8)} l{int(w*.02)} -{int(h*.12)} l{int(w*.02)} {int(h*.12)}z M{int(w*.86)} {int(h*.83)} l{int(w*.02)} -{int(h*.14)} l{int(w*.03)} {int(h*.14)}z" fill="#1d6b55"/>
    '''
    return defs, body


def city(w, h, sky, b1, b2, window_color, night=False):
    defs = linear("sky", [(0, sky[0]), (1, sky[1])])
    bars = []
    widths = [0.07, 0.11, 0.08, 0.13, 0.09, 0.12, 0.08, 0.1, 0.09, 0.13]
    x = 0.02
    for i, bw in enumerate(widths):
        bh = [0.36, 0.52, 0.43, 0.62, 0.48, 0.7, 0.4, 0.55, 0.45, 0.58][i]
        bx = int(w * x)
        by = int(h * (0.86 - bh))
        bwidth = int(w * bw)
        bheight = int(h * bh)
        bar = f'<rect x="{bx}" y="{by}" width="{bwidth}" height="{bheight}" rx="3" fill="{b1 if i % 2 else b2}"/>'
        for row in range(2, bheight // 26 + 1):
            for col in range(1, max(2, bwidth // 24)):
                if (row + col + i) % 3 == 0:
                    bar += f'<rect x="{bx + col * 20}" y="{by + row * 22}" width="7" height="9" rx="1" fill="{window_color}" opacity="{".9" if night else ".55"}"/>'
        bars.append(bar)
        x += bw + 0.012
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    {''.join(bars)}
    <rect y="{int(h*.86)}" width="{w}" height="{int(h*.14)}" fill="#33425c"/>
    <circle cx="{int(w*.82)}" cy="{int(h*.18)}" r="{int(h*.06)}" fill="{'#fff4cf' if night else '#fff8e0'}"/>
    <g fill="#ffffff" opacity=".7"><circle cx="{int(w*.15)}" cy="{int(h*.14)}" r="2"/><circle cx="{int(w*.3)}" cy="{int(h*.09)}" r="2"/><circle cx="{int(w*.58)}" cy="{int(h*.12)}" r="2"/></g>
    '''
    return defs, body


def hotel_room(w, h, accent, view, sea=False):
    defs = linear("wall", [(0, "#f8f6f2"), (1, "#e9eef4")]) + linear("win", [(0, view[0]), (1, view[1])])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#wall)"/>
    <rect x="{int(w*.08)}" y="{int(h*.1)}" width="{int(w*.5)}" height="{int(h*.46)}" rx="6" fill="url(#win)" stroke="#ffffff" stroke-width="8"/>
    <path d="M{int(w*.33)} {int(h*.1)} v{int(h*.46)} M{int(w*.08)} {int(h*.33)} h{int(w*.5)}" stroke="#ffffff" stroke-width="6"/>
    '''
    if sea:
        body += f'<path d="M{int(w*.09)} {int(h*.37)} q {int(w*.08)} -8 {int(w*.16)} 0 t {int(w*.16)} 0 t {int(w*.16)} 0 v{int(h*.18)} h{int(w*.48)} v{int(h*.18)} h{int(w*.48)}z" fill="#4aa7d8" opacity=".65"/>'
    body += f'''
    <rect x="{int(w*.04)}" y="{int(h*.62)}" width="{int(w*.77)}" height="{int(h*.24)}" rx="10" fill="#ffffff"/>
    <rect x="{int(w*.04)}" y="{int(h*.62)}" width="{int(w*.77)}" height="{int(h*.09)}" rx="8" fill="{accent}" opacity=".85"/>
    <rect x="{int(w*.1)}" y="{int(h*.56)}" width="{int(w*.25)}" height="{int(h*.12)}" rx="7" fill="#e7d9c8"/>
    <rect x="{int(w*.43)}" y="{int(h*.56)}" width="{int(w*.25)}" height="{int(h*.12)}" rx="7" fill="#e7d9c8"/>
    <rect x="{int(w*.86)}" y="{int(h*.14)}" width="{int(w*.06)}" height="{int(h*.44)}" fill="#d7cbb8"/>
    <circle cx="{int(w*.89)}" cy="{int(h*.6)}" r="{int(h*.06)}" fill="{accent}" opacity=".75"/>
    <path d="M{int(w*.89)} {int(h*.66)} q -{int(w*.05)} {int(h*.1)} -{int(w*.02)} {int(h*.18)} q {int(w*.04)} -{int(h*.09)} {int(w*.02)} -{int(h*.18)}" fill="#57a67a"/>
    '''
    return defs, body


def pool(w, h):
    defs = linear("sky", [(0, "#a8e0f7"), (1, "#e8f8ff")]) + linear("water", [(0, "#43c6e7"), (1, "#187bb5")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <circle cx="{int(w*.78)}" cy="{int(h*.18)}" r="{int(h*.08)}" fill="#fff6bf"/>
    <rect y="{int(h*.42)}" width="{w}" height="{int(h*.58)}" fill="url(#water)"/>
    <path d="M0 {int(h*.56)} q {int(w*.1)} -12 {int(w*.2)} 0 t {int(w*.2)} 0 t {int(w*.2)} 0 t {int(w*.2)} 0 t {int(w*.2)} 0" fill="none" stroke="#fff" stroke-width="4" opacity=".5"/>
    <g fill="#ffffff"><rect x="{int(w*.1)}" y="{int(h*.55)}" width="{int(w*.2)}" height="{int(h*.04)}" rx="8"/><rect x="{int(w*.55)}" y="{int(h*.62)}" width="{int(w*.2)}" height="{int(h*.04)}" rx="8"/></g>
    <g fill="#f08a5d"><rect x="{int(w*.13)}" y="{int(h*.46)}" width="{int(w*.14)}" height="{int(h*.08)}" rx="6"/><rect x="{int(w*.58)}" y="{int(h*.53)}" width="{int(w*.14)}" height="{int(h*.08)}" rx="6"/></g>
    '''
    return defs, body


def icon_scene(w, h, kind):
    defs = linear("bg", [(0, "#eaf5ff"), (1, "#ffffff")])
    c = {"water": "#36a9e0", "panda": "#4f8f6a", "ferry": "#3f83d8", "park": "#9b6ee8", "boat": "#3fa9a0", "museum": "#c58a5c"}[kind]
    body = f'<rect width="{w}" height="{h}" fill="url(#bg)"/><circle cx="{int(w*.5)}" cy="{int(h*.45)}" r="{int(h*.34)}" fill="{c}" opacity=".13"/>'
    if kind == "water":
        body += f'<path d="M{int(w*.2)} {int(h*.78)} q {int(w*.1)} -{int(h*.5)} {int(w*.35)} -{int(h*.46)} q {int(w*.05)} -{int(h*.1)} {int(w*.16)} -{int(h*.02)}" fill="none" stroke="{c}" stroke-width="16" stroke-linecap="round"/><path d="M0 {int(h*.8)} q {int(w*.12)} -10 {int(w*.25)} 0 t {int(w*.25)} 0 t {int(w*.25)} 0 t {int(w*.25)} 0" fill="none" stroke="{c}" stroke-width="8"/>'
    elif kind == "panda":
        body += f'<circle cx="{int(w*.37)}" cy="{int(h*.36)}" r="{int(h*.12)}" fill="#25323b"/><circle cx="{int(w*.63)}" cy="{int(h*.36)}" r="{int(h*.12)}" fill="#25323b"/><ellipse cx="{int(w*.5)}" cy="{int(h*.52)}" rx="{int(w*.27)}" ry="{int(h*.25)}" fill="#ffffff" stroke="#d9e6e4" stroke-width="4"/><circle cx="{int(w*.4)}" cy="{int(h*.49)}" r="{int(h*.035)}" fill="#25323b"/><circle cx="{int(w*.6)}" cy="{int(h*.49)}" r="{int(h*.035)}" fill="#25323b"/><ellipse cx="{int(w*.5)}" cy="{int(h*.6)}" rx="{int(h*.04)}" ry="{int(h*.025)}" fill="#25323b"/><path d="M{int(w*.42)} {int(h*.7)} q {int(w*.08)} {int(h*.08)} {int(w*.16)} 0" stroke="#25323b" stroke-width="4" fill="none" stroke-linecap="round"/>'
    elif kind == "ferry":
        body += f'<path d="M{int(w*.18)} {int(h*.65)} h{int(w*.64)} l-{int(w*.08)} {int(h*.14)} h-{int(w*.48)}z" fill="{c}"/><rect x="{int(w*.45)}" y="{int(h*.4)}" width="{int(w*.22)}" height="{int(h*.25)}" fill="#ffffff" stroke="{c}" stroke-width="4"/><path d="M0 {int(h*.84)} q {int(w*.12)} -10 {int(w*.25)} 0 t {int(w*.25)} 0 t {int(w*.25)} 0 t {int(w*.25)} 0" fill="none" stroke="{c}" stroke-width="7"/>'
    elif kind == "park":
        body += f'<circle cx="{int(w*.5)}" cy="{int(h*.48)}" r="{int(h*.27)}" fill="none" stroke="{c}" stroke-width="7"/>'
        for i in range(10):
            import math
            a = i * 36 * 3.1415926 / 180
            x = int(w * .5 + math.cos(a) * w * .27)
            y = int(h * .48 + math.sin(a) * h * .27)
            body += f'<circle cx="{x}" cy="{y}" r="{int(h*.045)}" fill="{c}" opacity=".85"/>'
        body += f'<path d="M{int(w*.5)} {int(h*.48)} L{int(w*.32)} {int(h*.85)} M{int(w*.5)} {int(h*.48)} L{int(w*.68)} {int(h*.85)}" stroke="{c}" stroke-width="6"/>'
    elif kind == "boat":
        body += f'<path d="M{int(w*.18)} {int(h*.64)} q {int(w*.32)} {int(h*.12)} {int(w*.64)} 0 l-{int(w*.1)} {int(h*.14)} h-{int(w*.44)}z" fill="{c}"/><path d="M{int(w*.49)} {int(h*.3)} v{int(h*.34)} l{int(w*.2)} -{int(h*.16)}z" fill="#ffffff" stroke="{c}" stroke-width="4"/><path d="M0 {int(h*.84)} q {int(w*.12)} -10 {int(w*.25)} 0 t {int(w*.25)} 0 t {int(w*.25)} 0 t {int(w*.25)} 0" fill="none" stroke="{c}" stroke-width="7"/>'
    else:
        body += f'<path d="M{int(w*.2)} {int(h*.4)} L{int(w*.5)} {int(h*.22)} L{int(w*.8)} {int(h*.4)}z" fill="{c}"/><rect x="{int(w*.22)}" y="{int(h*.4)}" width="{int(w*.56)}" height="{int(h*.08)}" fill="{c}"/>'
        for i in range(5):
            x = int(w * (.26 + i * .12))
            body += f'<rect x="{x}" y="{int(h*.48)}" width="{int(w*.06)}" height="{int(h*.3)}" fill="{c}" opacity=".85"/>'
        body += f'<rect x="{int(w*.18)}" y="{int(h*.78)}" width="{int(w*.64)}" height="{int(h*.06)}" fill="{c}"/>'
    return defs, body


# 横幅图
for name, sky, sea, sand in [
    ("banner-beach.svg", ("#7cd2f5", "#d7f3ff"), ("#1596d8", "#54c8e8"), "#f7dfb2"),
]:
    d, b = beach(1200, 460, sky, sea, sand)
    save(name, 1200, 460, b, d)
d, b = city(1200, 460, ("#6c7ce8", "#d5c9ff"), "#3b4a89", "#5c6cb0", "#ffe9a8", night=True)
save("banner-city.svg", 1200, 460, b, d)
d, b = mountains(1200, 460, ("#8fd8e8", "#e6f7f5"), "#7fb5a6", "#3f7f6b", "#4fa9c4")
save("banner-mountain.svg", 1200, 460, b, d)

# 目的地卡片
city_cards = [
    ("city-sanya.svg", beach, (("#8fe0f7", "#dcf6ff"), ("#1596d8", "#63cbe6"), "#f7dfb2")),
    ("city-chengdu.svg", mountains, (("#ffe0b8", "#fff6e6"), "#b98b6a", "#7a6a58", "#8fc9a0")),
    ("city-xiamen.svg", beach, (("#a3e2f8", "#eafaff"), ("#2b9fd0", "#7bd4e5"), "#f5e4c8")),
    ("city-beijing.svg", city, (("#f7c9a8", "#fff0dd"), "#9b554c", "#c47a5e", "#ffe8b0", False)),
    ("city-hangzhou.svg", mountains, (("#c5e8e8", "#f1fbf8"), "#8db8a8", "#4f8f76", "#86c9c0")),
    ("city-shanghai.svg", city, (("#97b8e8", "#e5f0ff"), "#40538a", "#6f83bd", "#ffe9a8", True)),
]
for name, fn, args in city_cards:
    d, b = fn(560, 380, *args)
    save(name, 560, 380, b, d)

# 攻略配图
for name, fn, args in [
    ("guide-sanya.svg", beach, (("#8fe0f7", "#dcf6ff"), ("#1596d8", "#63cbe6"), "#f7dfb2")),
    ("guide-chengdu.svg", mountains, (("#ffe0b8", "#fff6e6"), "#b98b6a", "#7a6a58", "#8fc9a0")),
    ("guide-xiamen.svg", beach, (("#a3e2f8", "#eafaff"), ("#2b9fd0", "#7bd4e5"), "#f5e4c8")),
    ("guide-shanghai.svg", city, (("#97b8e8", "#e5f0ff"), "#40538a", "#6f83bd", "#ffe9a8", True)),
]:
    d, b = fn(560, 340, *args)
    save(name, 560, 340, b, d)

# 酒店配图
for name, accent, view, sea in [
    ("hotel-sea.svg", "#e8a35c", ("#a7dff5", "#f7faf0"), True),
    ("hotel-city.svg", "#7d93c8", ("#a8c4e8", "#f3e7d5"), False),
    ("hotel-home.svg", "#d98b7a", ("#f6d7c0", "#fff4e2"), False),
    ("hotel-night.svg", "#b68ad8", ("#334a86", "#8d8fc4"), False),
    ("hotel-garden.svg", "#7fb98a", ("#c8e7c6", "#f4f9e8"), False),
    ("hotel-courtyard.svg", "#c8775b", ("#e5c7a5", "#fff2dd"), False),
]:
    d, b = hotel_room(560, 360, accent, view, sea)
    save(name, 560, 360, b, d)
d, b = pool(560, 360)
save("hotel-pool.svg", 560, 360, b, d)

# 门票配图
for name, kind in [
    ("ticket-water.svg", "water"), ("ticket-panda.svg", "panda"),
    ("ticket-ferry.svg", "ferry"), ("ticket-park.svg", "park"),
    ("ticket-boat.svg", "boat"), ("ticket-museum.svg", "museum")
]:
    d, b = icon_scene(500, 340, kind)
    save(name, 500, 340, b, d)

# 头像与站点标记
avatar = '''
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 160" width="160" height="160">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#59b0ff"/><stop offset="1" stop-color="#2879e8"/></linearGradient></defs>
<circle cx="80" cy="80" r="78" fill="url(#g)"/>
<circle cx="80" cy="62" r="26" fill="#ffffff" opacity=".95"/>
<path d="M30 140 q12 -42 50 -42 t50 42z" fill="#ffffff" opacity=".95"/>
</svg>'''
(OUT / "avatar.svg").write_text(avatar, encoding="utf-8")

logo = '''
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#48b4ff"/><stop offset="1" stop-color="#1474e8"/></linearGradient></defs>
<rect width="120" height="120" rx="30" fill="url(#g)"/>
<path d="M24 62 q20 -14 42 0 t30 0" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".75"/>
<path d="M34 76 h52 l-9 12 h-35z" fill="#ffffff"/>
<path d="M62 30 l32 22 -32 10z" fill="#ffffff"/>
</svg>'''
(OUT / "logo.svg").write_text(logo, encoding="utf-8")

# ---------- 与 App 参考截图对应的本地插画 ----------
def home_banner(w, h):
    defs = linear("sky", [(0, "#f8b46c"), (.45, "#d77e73"), (1, "#5b4b7a")]) + linear("rock", [(0, "#6c4d50"), (1, "#241f35")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <circle cx="{int(w*.66)}" cy="{int(h*.32)}" r="{int(h*.13)}" fill="#ffe6a8" opacity=".85"/>
    <path d="M0 {int(h*.58)} L{int(w*.18)} {int(h*.28)} L{int(w*.38)} {int(h*.6)} L{int(w*.58)} {int(h*.36)} L{w} {int(h*.62)} L{w} {h} L0 {h}Z" fill="#7a5a68" opacity=".7"/>
    <path d="M0 {int(h*.72)} L{int(w*.22)} {int(h*.45)} L{int(w*.45)} {int(h*.76)} L{int(w*.7)} {int(h*.5)} L{w} {int(h*.74)} L{w} {h} L0 {h}Z" fill="url(#rock)"/>
    <path d="M{int(w*.02)} {h} L{int(w*.18)} {int(h*.62)} L{int(w*.34)} {h}Z" fill="#1e1b2d"/>
    <g fill="#191827"><circle cx="{int(w*.78)}" cy="{int(h*.46)}" r="8"/><path d="M{int(w*.78)} {int(h*.52)} l-9 34 l5 3 l8 -20 l8 20 l5 -3z"/><path d="M{int(w*.76)} {int(h*.58)} l-16 20 l4 4 l18 -14z"/></g>
    <path d="M{int(w*.66)} {int(h*.32)} L{int(w*.95)} {int(h*.66)}" stroke="#ffe5a8" stroke-width="14" opacity=".14"/>
    '''
    return defs, body


def trip_banner(w, h):
    defs = linear("sky", [(0, "#62c4f2"), (1, "#ffe3ad")]) + linear("field", [(0, "#e8c46c"), (1, "#b98b3c")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <circle cx="{int(w*.7)}" cy="{int(h*.16)}" r="26" fill="#fff3c1"/>
    <path d="M0 {int(h*.48)} Q{int(w*.28)} {int(h*.34)} {int(w*.55)} {int(h*.5)} T{w} {int(h*.46)} L{w} {h} L0 {h}Z" fill="#8bbd72"/>
    <path d="M0 {int(h*.62)} Q{int(w*.3)} {int(h*.52)} {w} {int(h*.66)} L{w} {h} L0 {h}Z" fill="url(#field)"/>
    <path d="M{int(w*.36)} {h} Q{int(w*.44)} {int(h*.74)} {int(w*.6)} {int(h*.65)}" fill="none" stroke="#f6e6c0" stroke-width="16"/>
    <g fill="#e8892b"><circle cx="{int(w*.12)}" cy="{int(h*.32)}" r="52"/><circle cx="{int(w*.24)}" cy="{int(h*.25)}" r="46"/><circle cx="{int(w*.9)}" cy="{int(h*.3)}" r="58"/><circle cx="{int(w*.78)}" cy="{int(h*.24)}" r="44"/></g>
    <g fill="#a8561e"><rect x="{int(w*.1)}" y="{int(h*.34)}" width="9" height="{int(h*.32)}"/><rect x="{int(w*.88)}" y="{int(h*.32)}" width="10" height="{int(h*.35)}"/></g>
    <path d="M{int(w*.62)} {h} L{int(w*.78)} {int(h*.72)} L{int(w*.94)} {h}Z" fill="#f2a45c"/>
    <path d="M{int(w*.78)} {int(h*.72)} L{int(w*.78)} {h}" stroke="#8a5326" stroke-width="3"/>
    '''
    return defs, body


def trip_lake(w, h):
    defs = linear("sky", [(0, "#8cd8f5"), (1, "#dff3f4")]) + linear("lake", [(0, "#3f9fb8"), (1, "#9dd9d0")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <path d="M0 {int(h*.45)} L{int(w*.28)} {int(h*.12)} L{int(w*.55)} {int(h*.46)} L{int(w*.78)} {int(h*.2)} L{w} {int(h*.48)} L{w} {int(h*.68)} L0 {int(h*.68)}Z" fill="#5b9c86"/>
    <path d="M0 {int(h*.68)} L{w} {int(h*.68)} L{w} {h} L0 {h}Z" fill="url(#lake)"/>
    <path d="M{int(w*.1)} {int(h*.78)} h{int(w*.3)} M{int(w*.55)} {int(h*.86)} h{int(w*.32)}" stroke="#fff" stroke-width="3" opacity=".5"/>
    <g fill="#35504a"><rect x="{int(w*.12)}" y="{int(h*.58)}" width="30" height="5" rx="2"/><rect x="{int(w*.1)}" y="{int(h*.63)}" width="6" height="22"/><rect x="{int(w*.38)}" y="{int(h*.58)}" width="30" height="5" rx="2"/><rect x="{int(w*.44)}" y="{int(h*.63)}" width="6" height="22"/></g>
    <g fill="#3a5c52"><circle cx="{int(w*.52)}" cy="{int(h*.6)}" r="8"/><rect x="{int(w*.5)}" y="{int(h*.63)}" width="10" height="16"/></g>
    '''
    return defs, body


def trip_beijing(w, h):
    defs = linear("wall", [(0, "#e9e4dc"), (1, "#cfc9c2")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#wall)"/>
    <rect x="{int(w*.08)}" y="{int(h*.1)}" width="{int(w*.84)}" height="{int(h*.42)}" fill="#cabfb3"/>
    <rect x="{int(w*.12)}" y="{int(h*.14)}" width="{int(w*.38)}" height="{int(h*.34)}" fill="#8fa7b5"/>
    <circle cx="{int(w*.3)}" cy="{int(h*.31)}" r="16" fill="#fff0cf" opacity=".8"/>
    <rect x="{int(w*.58)}" y="{int(h*.16)}" width="{int(w*.28)}" height="{int(h*.3)}" fill="#b9a99a"/>
    <g fill="#d8d2c9"><ellipse cx="{int(w*.36)}" cy="{int(h*.64)}" rx="34" ry="10"/><ellipse cx="{int(w*.7)}" cy="{int(h*.7)}" rx="30" ry="9"/></g>
    <g fill="#9a7b63"><rect x="{int(w*.34)}" y="{int(h*.65)}" width="5" height="{int(h*.2)}"/><rect x="{int(w*.68)}" y="{int(h*.71)}" width="5" height="{int(h*.16)}"/></g>
    <g fill="#4a4a52"><circle cx="{int(w*.72)}" cy="{int(h*.5)}" r="11"/><path d="M{int(w*.72)} {int(h*.55)} q-18 6 -14 35 l28 0 q4 -29 -14 -35z"/></g>
    <path d="M{int(w*.16)} {int(h*.56)} l14 -26 l14 26z" fill="#f7e6c8"/>
    '''
    return defs, body


def service_head(w, h):
    defs = linear("bg", [(0, "#d9f0ff"), (1, "#f2faff")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#bg)"/>
    <circle cx="{int(w*.2)}" cy="{int(h*.4)}" r="70" fill="#ffffff" opacity=".35"/>
    <circle cx="{int(w*.86)}" cy="{int(h*.18)}" r="52" fill="#ffffff" opacity=".3"/>
    <g transform="translate({int(w*.04)}, 18)">
      <circle cx="46" cy="52" r="28" fill="#f6c9a8"/>
      <path d="M10 130 q6 -52 36 -52 t36 52z" fill="#ffffff"/>
      <path d="M16 51 q0 -44 30 -44 t30 44" fill="none" stroke="#2b8fd8" stroke-width="8"/>
      <rect x="10" y="48" width="12" height="24" rx="6" fill="#2b8fd8"/>
      <path d="M72 62 q18 12 6 26" fill="none" stroke="#2b8fd8" stroke-width="4"/>
      <circle cx="78" cy="90" r="5" fill="#2b8fd8"/>
    </g>
    '''
    return defs, body


def world_head(w, h):
    defs = linear("sky", [(0, "#f2a03c"), (.5, "#f6c98d"), (1, "#cfe2ec")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <circle cx="{int(w*.5)}" cy="{int(h*.42)}" r="34" fill="#fff1c4" opacity=".8"/>
    <path d="M0 {int(h*.62)} L{int(w*.2)} {int(h*.3)} L{int(w*.4)} {int(h*.6)} L{int(w*.62)} {int(h*.24)} L{int(w*.82)} {int(h*.58)} L{w} {int(h*.36)} L{w} {h} L0 {h}Z" fill="#6e7d8c" opacity=".7"/>
    <path d="M0 {int(h*.76)} L{int(w*.22)} {int(h*.46)} L{int(w*.45)} {int(h*.72)} L{int(w*.66)} {int(h*.5)} L{w} {int(h*.78)} L{w} {h} L0 {h}Z" fill="#404d5c"/>
    <path d="M0 {int(h*.88)} Q{int(w*.3)} {int(h*.78)} {w} {int(h*.88)} L{w} {h} L0 {h}Z" fill="#2d3a46"/>
    '''
    return defs, body


def fireworks_card(w, h):
    defs = linear("night", [(0, "#142c55"), (1, "#4a2a5e")])
    body = f'<rect width="{w}" height="{h}" fill="url(#night)"/>'
    import math
    for cx, cy, color, radius in [(60, 80, "#ff9f43", 45), (160, 60, "#ff5f8f", 38), (120, 150, "#7be0ff", 42), (200, 120, "#ffe36e", 30)]:
        for i in range(14):
            a = i * 2 * math.pi / 14
            x1 = cx + math.cos(a) * 8
            y1 = cy + math.sin(a) * 8
            x2 = cx + math.cos(a) * radius
            y2 = cy + math.sin(a) * radius
            body += f'<line x1="{x1:.0f}" y1="{y1:.0f}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="{color}" stroke-width="3" stroke-linecap="round" opacity=".85"/>'
            body += f'<circle cx="{x2:.0f}" cy="{y2:.0f}" r="3" fill="{color}"/>'
    body += f'<rect y="{int(h*.86)}" width="{w}" height="{int(h*.14)}" fill="#101827"/>'
    for i in range(6):
        x = i * 42 + 8
        body += f'<circle cx="{x}" cy="{int(h*.88)}" r="7" fill="#101827"/><rect x="{x-8}" y="{int(h*.9)}" width="16" height="{int(h*.1)}" fill="#101827"/>'
    return defs, body


def snow_card(w, h, kind):
    defs = linear("sky", [(0, "#bcd9ee"), (1, "#eef7ff")])
    body = f'<rect width="{w}" height="{h}" fill="url(#sky)"/>'
    if kind == "forest":
        body += f'<path d="M0 {int(h*.7)} L{int(w*.5)} {int(h*.35)} L{w} {int(h*.7)}Z" fill="#7d9ab0"/>'
        for i in range(6):
            x = 14 + i * 32
            body += f'<path d="M{x} {int(h*.78)} l12 -{int(h*.3)} l12 {int(h*.3)}z" fill="#2f6b62"/><path d="M{x+6} {int(h*.62)} l6 -{int(h*.18)} l6 {int(h*.18)}z" fill="#ffffff" opacity=".8"/>'
    elif kind == "mountain":
        body += f'<path d="M0 {int(h*.8)} L{int(w*.4)} {int(h*.26)} L{int(w*.7)} {int(h*.62)} L{int(w*.86)} {int(h*.4)} L{w} {int(h*.8)}Z" fill="#52748c"/><path d="M{int(w*.4)} {int(h*.26)} l{int(w*.1)} {int(h*.16)} l{int(w*.1)} -{int(h*.08)}z" fill="#ffffff"/>'
    elif kind == "ski":
        body += f'<path d="M0 {h} L{w} {int(h*.3)} L{w} {h}Z" fill="#ffffff"/><path d="M{int(w*.3)} {h} L{w} {int(h*.42)}" stroke="#b7d8e8" stroke-width="3"/>'
        body += f'<g fill="#e8534a"><circle cx="{int(w*.55)}" cy="{int(h*.53)}" r="7"/><path d="M{int(w*.55)} {int(h*.57)} l-8 20 l16 0z"/></g><path d="M{int(w*.42)} {int(h*.82)} l{int(w*.32)} -{int(h*.16)}" stroke="#333" stroke-width="4"/>'
    else:
        for i in range(12):
            x = (i * 37) % w
            y = (i * 53) % h
            body += f'<circle cx="{x}" cy="{y}" r="3" fill="#ffffff"/>'
        body += f'<rect y="{int(h*.8)}" width="{w}" height="{int(h*.2)}" fill="#e7f3fb"/>'
    return defs, body


def world_promo(w, h):
    defs = linear("sky", [(0, "#bfe6ff"), (1, "#ffffff")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <path d="M0 {h} L{w} {int(h*.25)} L{w} {h}Z" fill="#ffffff"/>
    <path d="M0 {h} Q{int(w*.4)} {int(h*.6)} {w} {int(h*.9)}" fill="none" stroke="#b4d8e9" stroke-width="3"/>
    <g fill="#2f6b62"><path d="M{int(w*.14)} {int(h*.8)} l18 -58 l18 58z"/><path d="M{int(w*.82)} {int(h*.62)} l14 -46 l14 46z"/></g>
    <g fill="#e45c50"><circle cx="{int(w*.58)}" cy="{int(h*.45)}" r="9"/><path d="M{int(w*.58)} {int(h*.5)} l-10 26 l20 0z"/></g>
    <path d="M{int(w*.48)} {int(h*.78)} l{int(w*.22)} -{int(h*.16)}" stroke="#333" stroke-width="5"/>
    '''
    return defs, body


def home_promo(w, h):
    defs = linear("red", [(0, "#ff8a4c"), (.55, "#f64a30"), (1, "#d72f2b")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#red)"/>
    <circle cx="{int(w*.5)}" cy="{int(h*.5)}" r="{int(h*.48)}" fill="#ffd76a" opacity=".22"/>
    <g fill="#ffd76a" opacity=".9"><rect x="{int(w*.1)}" y="{int(h*.3)}" width="46" height="46" rx="6"/><rect x="{int(w*.78)}" y="{int(h*.22)}" width="56" height="56" rx="6"/></g>
    <path d="M{int(w*.1)} {int(h*.3)} h46 M{int(w*.33)} {int(h*.3)} v46 M{int(w*.78)} {int(h*.22)} h56 M{int(w*.97)} {int(h*.22)} v56" stroke="#f04b34" stroke-width="7"/>
    <g fill="#ffe9a8" opacity=".75"><circle cx="{int(w*.24)}" cy="{int(h*.8)}" r="12"/><circle cx="{int(w*.76)}" cy="{int(h*.78)}" r="12"/></g>
    '''
    return defs, body


def island(w, h):
    defs = linear("sky", [(0, "#65c5f5"), (1, "#e4f6ff")]) + linear("sea", [(0, "#1a98cf"), (1, "#7ed7e0")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <circle cx="{int(w*.76)}" cy="{int(h*.14)}" r="18" fill="#fff6c4"/>
    <path d="M0 {int(h*.48)} Q{int(w*.25)} {int(h*.4)} {w} {int(h*.5)} L{w} {h} L0 {h}Z" fill="url(#sea)"/>
    <path d="M0 {int(h*.64)} Q{int(w*.3)} {int(h*.52)} {int(w*.6)} {int(h*.6)} T{w} {int(h*.58)} L{w} {h} L0 {h}Z" fill="#2aa7c9"/>
    <path d="M0 {int(h*.52)} Q{int(w*.26)} {int(h*.34)} {int(w*.54)} {int(h*.5)} Q{int(w*.34)} {int(h*.58)} 0 {int(h*.58)}Z" fill="#4a9a6c"/>
    <path d="M{int(w*.54)} {int(h*.5)} Q{int(w*.72)} {int(h*.38)} {w} {int(h*.52)} L{w} {int(h*.58)} Q{int(w*.7)} {int(h*.56)} {int(w*.54)} {int(h*.5)}Z" fill="#5daa7a"/>
    <g fill="#fff" opacity=".8"><circle cx="{int(w*.2)}" cy="{int(h*.7)}" r="3"/><circle cx="{int(w*.42)}" cy="{int(h*.76)}" r="3"/><circle cx="{int(w*.68)}" cy="{int(h*.72)}" r="3"/></g>
    '''
    return defs, body


def fishing_village(w, h):
    defs = linear("sea", [(0, "#39c6cf"), (1, "#0b8ba8")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sea)"/>
    <path d="M0 {int(h*.3)} L{w} {int(h*.2)} L{w} {int(h*.42)} L0 {int(h*.5)}Z" fill="#5d4b3a"/>
    <g fill="#3a2e24"><rect x="{int(w*.08)}" y="{int(h*.08)}" width="18" height="{int(h*.3)}"/><rect x="{int(w*.35)}" y="{int(h*.05)}" width="18" height="{int(h*.28)}"/><rect x="{int(w*.66)}" y="{int(h*.02)}" width="18" height="{int(h*.3)}"/></g>
    <g fill="#1c2730"><path d="M{int(w*.18)} {int(h*.68)} q30 -14 60 0 l-10 16 h-40z"/><path d="M{int(w*.62)} {int(h*.8)} q26 -12 52 0 l-8 14 h-36z"/></g>
    <g fill="#e8564a"><path d="M{int(w*.52)} {int(h*.62)} q22 -10 42 0 l-8 12 h-26z"/></g>
    <path d="M0 {int(h*.9)} q{int(w*.15)} -8 {int(w*.3)} 0 t{int(w*.3)} 0 t{int(w*.4)} 0" fill="none" stroke="#fff" stroke-width="3" opacity=".4"/>
    '''
    return defs, body


def mine_card(w, h, kind):
    if kind == "wish":
        defs = linear("sky", [(0, "#b9d9ff"), (1, "#ffd4e2")])
        body = f'<rect width="{w}" height="{h}" fill="url(#sky)"/><path d="M0 {int(h*.75)} L{int(w*.3)} {int(h*.42)} L{int(w*.6)} {int(h*.72)} L{int(w*.85)} {int(h*.5)} L{w} {int(h*.7)} L{w} {h} L0 {h}Z" fill="#6a86a8"/><g fill="#ffffff" opacity=".8"><circle cx="{int(w*.2)}" cy="{int(h*.22)}" r="10"/><circle cx="{int(w*.7)}" cy="{int(h*.16)}" r="14"/></g>'
    else:
        defs = linear("wall", [(0, "#f2a7c0"), (1, "#e0779c")])
        body = f'<rect width="{w}" height="{h}" fill="url(#wall)"/><rect x="{int(w*.08)}" y="{int(h*.18)}" width="{int(w*.34)}" height="{int(h*.36)}" fill="#5d7890"/><rect x="{int(w*.56)}" y="{int(h*.12)}" width="{int(w*.34)}" height="{int(h*.42)}" fill="#4b6b83"/><path d="M0 {int(h*.8)} h{w} v{int(h*.2)} H0z" fill="#c96087"/>'
        for i in range(3):
            x = int(w * (.14 + i * .28))
            body += f'<rect x="{x}" y="{int(h*.84)}" width="{int(w*.16)}" height="{int(h*.1)}" fill="#ffe6a8"/>'
    return defs, body


# ---------- 高精度还原：重画主页面插画（无文字，文字由 HTML 叠加） ----------
def _soft(name="soft"):
    return f'<filter id="{name}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="12"/></filter>'


def home_banner(w, h):
    defs = (linear("sky", [(0, "#f8bb72"), (.42, "#d47870"), (1, "#4a3a67")])
            + linear("rock", [(0, "#7c5d61"), (1, "#1e1a2c")])
            + _soft("glow"))
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <circle cx="{int(w*.72)}" cy="{int(h*.28)}" r="{int(h*.16)}" fill="#ffe8b4" opacity=".9" filter="url(#glow)"/>
    <circle cx="{int(w*.72)}" cy="{int(h*.28)}" r="{int(h*.07)}" fill="#fff4d2"/>
    <path d="M0 {int(h*.52)} L{int(w*.15)} {int(h*.22)} L{int(w*.34)} {int(h*.56)} L{int(w*.52)} {int(h*.3)} L{int(w*.72)} {int(h*.58)} L{w} {int(h*.34)} L{w} {h} L0 {h}Z" fill="#9a6f70" opacity=".55"/>
    <path d="M0 {int(h*.68)} L{int(w*.16)} {int(h*.38)} L{int(w*.38)} {int(h*.72)} L{int(w*.58)} {int(h*.44)} L{int(w*.78)} {int(h*.7)} L{w} {int(h*.5)} L{w} {h} L0 {h}Z" fill="url(#rock)" opacity=".95"/>
    <path d="M0 {int(h*.82)} L{int(w*.12)} {int(h*.58)} L{int(w*.3)} {h} L0 {h}Z" fill="#1d1a2c"/>
    <path d="M{int(w*.42)} {h} L{int(w*.58)} {int(h*.62)} L{int(w*.72)} {h}Z" fill="#272036"/>
    <path d="M{int(w*.58)} {int(h*.62)} L{int(w*.72)} {h} L{int(w*.62)} {h}Z" fill="#15131f" opacity=".6"/>
    <g fill="#15131f">
      <circle cx="{int(w*.78)}" cy="{int(h*.46)}" r="4"/>
      <path d="M{int(w*.78)} {int(h*.51)} l-5 16 l3 2 l4 -9 l4 9 l3 -2z"/>
      <rect x="{int(w*.755)}" y="{int(h*.53)}" width="10" height="12" rx="4"/>
      <path d="M{int(w*.76)} {int(h*.66)} l-4 12 h4 l2 -8 l2 8 h4 l-4 -12z"/>
    </g>
    <path d="M{int(w*.72)} {int(h*.28)} L{w} {int(h*.7)}" stroke="#ffe5a8" stroke-width="18" opacity=".12"/>
    <g fill="#fff" opacity=".18"><circle cx="{int(w*.12)}" cy="{int(h*.18)}" r="2"/><circle cx="{int(w*.25)}" cy="{int(h*.12)}" r="1.5"/><circle cx="{int(w*.86)}" cy="{int(h*.2)}" r="2"/></g>
    '''
    return defs, body


def trip_banner(w, h):
    defs = (linear("sky", [(0, "#6bc8f4"), (.55, "#c8e3e0"), (1, "#ffe0a6")])
            + linear("field", [(0, "#e8c86e"), (1, "#a87834")])
            + _soft("sun"))
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <circle cx="{int(w*.74)}" cy="{int(h*.14)}" r="34" fill="#fff4c8" filter="url(#sun)"/>
    <circle cx="{int(w*.74)}" cy="{int(h*.14)}" r="18" fill="#fff7d8"/>
    <path d="M0 {int(h*.42)} Q{int(w*.3)} {int(h*.3)} {int(w*.62)} {int(h*.44)} T{w} {int(h*.4)} L{w} {h} L0 {h}Z" fill="#7fb277" opacity=".7"/>
    <path d="M0 {int(h*.56)} Q{int(w*.28)} {int(h*.44)} {int(w*.6)} {int(h*.58)} T{w} {int(h*.52)} L{w} {h} L0 {h}Z" fill="url(#field)"/>
    <path d="M{int(w*.2)} {h} Q{int(w*.38)} {int(h*.72)} {int(w*.54)} {int(h*.68)}" fill="none" stroke="#f4e3b8" stroke-width="13" opacity=".9"/>
    <path d="M{int(w*.54)} {int(h*.68)} Q{int(w*.7)} {int(h*.74)} {int(w*.9)} {h}" fill="none" stroke="#f4e3b8" stroke-width="13" opacity=".9"/>
    <g fill="#a8561e"><rect x="{int(w*.08)}" y="{int(h*.3)}" width="7" height="{int(h*.3)}"/><rect x="{int(w*.9)}" y="{int(h*.28)}" width="8" height="{int(h*.32)}"/><rect x="{int(w*.28)}" y="{int(h*.34)}" width="6" height="{int(h*.26)}"/></g>
    <g fill="#e8912f" opacity=".95">
      <circle cx="{int(w*.08)}" cy="{int(h*.26)}" r="34"/><circle cx="{int(w*.2)}" cy="{int(h*.21)}" r="28"/>
      <circle cx="{int(w*.9)}" cy="{int(h*.25)}" r="38"/><circle cx="{int(w*.78)}" cy="{int(h*.19)}" r="30"/>
      <circle cx="{int(w*.28)}" cy="{int(h*.3)}" r="24"/>
    </g>
    <g fill="#ffc65a" opacity=".6"><circle cx="{int(w*.12)}" cy="{int(h*.22)}" r="16"/><circle cx="{int(w*.86)}" cy="{int(h*.2)}" r="18"/></g>
    <path d="M{int(w*.62)} {h} L{int(w*.8)} {int(h*.76)} L{int(w*.98)} {h}Z" fill="#f2a45c"/>
    <path d="M{int(w*.8)} {int(h*.76)} L{int(w*.8)} {h}" stroke="#8a5326" stroke-width="3"/>
    <path d="M{int(w*.8)} {int(h*.76)} L{int(w*.63)} {h}" stroke="#fff0c8" stroke-width="2" opacity=".8"/>
    <g fill="#fff6cc" opacity=".55"><circle cx="{int(w*.36)}" cy="{int(h*.2)}" r="3"/><circle cx="{int(w*.5)}" cy="{int(h*.16)}" r="2"/><circle cx="{int(w*.64)}" cy="{int(h*.24)}" r="3"/></g>
    '''
    return defs, body


def service_head(w, h):
    defs = linear("bg", [(0, "#cfeaff"), (1, "#f4fbff")]) + _soft("haze")
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#bg)"/>
    <circle cx="{int(w*.18)}" cy="{int(h*.46)}" r="66" fill="#fff" opacity=".32" filter="url(#haze)"/>
    <circle cx="{int(w*.82)}" cy="{int(h*.2)}" r="48" fill="#fff" opacity=".3" filter="url(#haze)"/>
    <path d="M0 {int(h*.78)} Q{int(w*.5)} {int(h*.6)} {w} {int(h*.84)} L{w} {h} L0 {h}Z" fill="#eaf7ff" opacity=".7"/>
    <g transform="translate({int(w*.58)}, 4)">
      <path d="M-8 150 q4 -48 36 -52 t38 52z" fill="#fff"/>
      <path d="M4 112 q28 -18 52 0" fill="none" stroke="#d4e9f8" stroke-width="3"/>
      <path d="M14 62 q-4 -40 28 -40 t28 40 q0 32 -28 34 q-28 -2 -28 -34z" fill="#f6c9a8"/>
      <path d="M10 56 q0 -42 32 -42 t32 42 q-10 -16 -32 -14 q-20 2 -32 14z" fill="#3c2c2a"/>
      <path d="M12 54 q-10 16 -4 34 M70 54 q10 16 4 34" fill="none" stroke="#3c2c2a" stroke-width="10" stroke-linecap="round"/>
      <circle cx="30" cy="60" r="2.5" fill="#3c2c2a"/><circle cx="52" cy="60" r="2.5" fill="#3c2c2a"/>
      <path d="M38 74 q5 4 10 0" fill="none" stroke="#d98b7a" stroke-width="2" stroke-linecap="round"/>
      <path d="M8 56 q0 -46 34 -46 t34 46" fill="none" stroke="#2b8fd8" stroke-width="7"/>
      <rect x="2" y="52" width="12" height="24" rx="6" fill="#2b8fd8"/><rect x="70" y="52" width="12" height="24" rx="6" fill="#2b8fd8"/>
      <path d="M74 74 q16 14 6 30" fill="none" stroke="#2b8fd8" stroke-width="4"/><circle cx="80" cy="104" r="5" fill="#2b8fd8"/>
    </g>
    '''
    return defs, body


def world_head(w, h):
    defs = (linear("sky", [(0, "#f4a24a"), (.42, "#f6c98d"), (1, "#cfe2ec")])
            + _soft("sun"))
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <circle cx="{int(w*.5)}" cy="{int(h*.42)}" r="30" fill="#fff1c4" filter="url(#sun)"/>
    <circle cx="{int(w*.5)}" cy="{int(h*.42)}" r="16" fill="#fff6d8"/>
    <path d="M0 {int(h*.62)} L{int(w*.2)} {int(h*.26)} L{int(w*.4)} {int(h*.6)} L{int(w*.62)} {int(h*.2)} L{int(w*.82)} {int(h*.58)} L{w} {int(h*.34)} L{w} {h} L0 {h}Z" fill="#8592a0" opacity=".55"/>
    <path d="M0 {int(h*.74)} L{int(w*.22)} {int(h*.44)} L{int(w*.45)} {int(h*.72)} L{int(w*.66)} {int(h*.48)} L{w} {int(h*.78)} L{w} {h} L0 {h}Z" fill="#4c5b69" opacity=".85"/>
    <path d="M0 {int(h*.86)} Q{int(w*.3)} {int(h*.74)} {int(w*.62)} {int(h*.86)} T{w} {int(h*.84)} L{w} {h} L0 {h}Z" fill="#2e3a46"/>
    <g fill="none" stroke="#fff" stroke-width="2" opacity=".6"><path d="M{int(w*.18)} {int(h*.3)} q8 -6 16 0 q8 -6 16 0"/><path d="M{int(w*.7)} {int(h*.22)} q7 -5 14 0 q7 -5 14 0"/></g>
    '''
    return defs, body


def fireworks_card(w, h):
    defs = linear("night", [(0, "#132b55"), (.6, "#3b2556"), (1, "#6b2c4c")]) + _soft("fx")
    import math
    body = f'<rect width="{w}" height="{h}" fill="url(#night)"/>'
    for cx, cy, color, r in [
        (int(w*.5), int(h*.3), "#ffd166", int(w*.34)),
        (int(w*.22), int(h*.22), "#ff7ba9", int(w*.24)),
        (int(w*.8), int(h*.16), "#7be0ff", int(w*.26)),
        (int(w*.7), int(h*.46), "#ffe9a8", int(w*.2)),
    ]:
        body += f'<circle cx="{cx}" cy="{cy}" r="{r//3}" fill="{color}" opacity=".28" filter="url(#fx)"/>'
        for i in range(16):
            a = 2 * math.pi * i / 16
            x2 = cx + r * math.cos(a)
            y2 = cy + r * math.sin(a)
            body += f'<line x1="{cx}" y1="{cy}" x2="{x2:.0f}" y2="{y2:.0f}" stroke="{color}" stroke-width="2.5" stroke-linecap="round" opacity=".9"/>'
            body += f'<circle cx="{x2:.0f}" cy="{y2:.0f}" r="2" fill="#fff" opacity=".85"/>'
    body += f'<rect y="{int(h*.82)}" width="{w}" height="{int(h*.18)}" fill="#0f1726"/>'
    for i in range(9):
        x = int(w * i / 9)
        bh = int(h * (.06 + (i % 3) * .02))
        body += f'<rect x="{x}" y="{int(h*.82)-bh}" width="{int(w*.09)}" height="{bh}" fill="#111c2f"/>'
        for yy in range(int(h*.82)-bh+6, int(h*.82)-2, 10):
            body += f'<circle cx="{x+6}" cy="{yy}" r="1.5" fill="#ffd166" opacity=".7"/>'
    return defs, body


def snow_card(w, h, kind):
    defs = linear("sky", [(0, "#9fd8f2"), (1, "#eaf7ff")]) + _soft("glow")
    body = f'<rect width="{w}" height="{h}" fill="url(#sky)"/><circle cx="{int(w*.78)}" cy="{int(h*.2)}" r="16" fill="#fff6d8" filter="url(#glow)"/>'
    if kind == "forest":
        body += f'<path d="M0 {int(h*.66)} L{int(w*.3)} {int(h*.36)} L{int(w*.6)} {int(h*.66)} L{int(w*.82)} {int(h*.42)} L{w} {int(h*.64)} L{w} {h} L0 {h}Z" fill="#b9d9e8" opacity=".6"/>'
        for i, x in enumerate([int(w*.12), int(w*.34), int(w*.58), int(w*.82)]):
            th = int(h*(.42 + (i%2)*.1))
            body += f'<path d="M{x} {int(h*.9)-th} l{int(w*.13)} {th} h-{int(w*.26)}z" fill="#2f6b63"/><path d="M{x} {int(h*.9)-th} l{int(w*.07)} {int(th*.55)} h-{int(w*.14)}z" fill="#fff" opacity=".85"/>'
        body += f'<rect y="{int(h*.9)}" width="{w}" height="{int(h*.1)}" fill="#fff"/>'
    elif kind == "mountain":
        body += f'<path d="M0 {int(h*.8)} L{int(w*.34)} {int(h*.2)} L{int(w*.62)} {int(h*.72)} L{int(w*.82)} {int(h*.42)} L{w} {int(h*.8)}Z" fill="#7d9ab0"/>'
        body += f'<path d="M{int(w*.2)} {int(h*.44)} L{int(w*.34)} {int(h*.2)} L{int(w*.5)} {int(h*.48)} L{int(w*.4)} {int(h*.4)} L{int(w*.34)} {int(h*.46)}Z" fill="#fff"/>'
        body += f'<rect y="{int(h*.8)}" width="{w}" height="{int(h*.2)}" fill="#f4fbff"/>'
    elif kind == "ski":
        body += f'<path d="M0 {h} L{w} {int(h*.25)} L{w} {h}Z" fill="#fff"/>'
        body += f'<path d="M0 {h} L{w} {int(h*.45)} L{w} {h}Z" fill="#e4f3fb" opacity=".6"/>'
        body += f'<g fill="#e8534a"><circle cx="{int(w*.55)}" cy="{int(h*.5)}" r="6"/><path d="M{int(w*.55)} {int(h*.54)} l-7 18 h14z"/></g><path d="M{int(w*.4)} {int(h*.8)} l{int(w*.3)} -{int(h*.16)}" stroke="#333" stroke-width="3"/>'
    else:
        for i in range(18):
            x = (i * 37) % w; y = (i * 53) % h
            body += f'<circle cx="{x}" cy="{y}" r="2.5" fill="#fff" opacity=".9"/>'
        body += f'<path d="M0 {int(h*.82)} Q{int(w*.4)} {int(h*.7)} {w} {int(h*.84)} L{w} {h} L0 {h}Z" fill="#e7f3fb"/>'
    return defs, body


def island(w, h):
    defs = linear("sky", [(0, "#6fc9f4"), (1, "#e6f8ff")]) + linear("sea", [(0, "#0f8fc0"), (1, "#62d4d0")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sea)"/>
    <path d="M0 {int(h*.42)} Q{int(w*.24)} {int(h*.32)} {int(w*.56)} {int(h*.44)} T{w} {int(h*.4)} L{w} {h} L0 {h}Z" fill="#20a9c4" opacity=".7"/>
    <path d="M0 {int(h*.3)} Q{int(w*.22)} {int(h*.12)} {int(w*.55)} {int(h*.28)} Q{int(w*.34)} {int(h*.38)} 0 {int(h*.36)}Z" fill="#4c9a68"/>
    <path d="M{int(w*.55)} {int(h*.28)} Q{int(w*.78)} {int(h*.14)} {w} {int(h*.3)} L{w} {int(h*.38)} Q{int(w*.74)} {int(h*.34)} {int(w*.55)} {int(h*.28)}Z" fill="#5daa7a"/>
    <path d="M0 {int(h*.36)} Q{int(w*.3)} {int(h*.42)} {int(w*.55)} {int(h*.28)} Q{int(w*.3)} {int(h*.26)} 0 {int(h*.3)}Z" fill="#f2e3b8"/>
    <g fill="#fff" opacity=".55"><circle cx="{int(w*.2)}" cy="{int(h*.66)}" r="3"/><circle cx="{int(w*.46)}" cy="{int(h*.76)}" r="3"/><circle cx="{int(w*.72)}" cy="{int(h*.62)}" r="3"/></g>
    <g fill="#f6d76a"><circle cx="{int(w*.3)}" cy="{int(h*.32)}" r="3"/><circle cx="{int(w*.62)}" cy="{int(h*.24)}" r="3"/></g>
    '''
    return defs, body


def fishing_village(w, h):
    defs = linear("sea", [(0, "#39c6cf"), (1, "#0b8ba8")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sea)"/>
    <path d="M0 {int(h*.28)} L{w} {int(h*.16)} L{w} {int(h*.4)} L0 {int(h*.5)}Z" fill="#5d4b3a"/>
    <g fill="#3a2e24"><rect x="{int(w*.08)}" y="{int(h*.06)}" width="16" height="{int(h*.3)}"/><rect x="{int(w*.36)}" y="{int(h*.04)}" width="16" height="{int(h*.28)}"/><rect x="{int(w*.66)}" y="{int(h*.02)}" width="16" height="{int(h*.3)}"/></g>
    <g fill="#1c2730"><path d="M{int(w*.14)} {int(h*.66)} q26 -12 52 0 l-8 14 h-36z"/><path d="M{int(w*.58)} {int(h*.8)} q24 -10 48 0 l-8 12 h-32z"/></g>
    <g fill="#e8564a"><path d="M{int(w*.48)} {int(h*.6)} q20 -10 40 0 l-8 12 h-24z"/></g>
    <g fill="#ffd76a"><circle cx="{int(w*.22)}" cy="{int(h*.63)}" r="3"/><circle cx="{int(w*.7)}" cy="{int(h*.77)}" r="3"/></g>
    <path d="M0 {int(h*.9)} q{int(w*.15)} -8 {int(w*.3)} 0 t{int(w*.3)} 0 t{int(w*.4)} 0" fill="none" stroke="#fff" stroke-width="3" opacity=".4"/>
    '''
    return defs, body


def trip_lake(w, h):
    defs = linear("sky", [(0, "#8cd8f5"), (1, "#dff3f4")]) + linear("lake", [(0, "#3f9fb8"), (1, "#9dd9d0")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <path d="M0 {int(h*.44)} L{int(w*.28)} {int(h*.12)} L{int(w*.55)} {int(h*.46)} L{int(w*.78)} {int(h*.2)} L{w} {int(h*.48)} L{w} {int(h*.66)} L0 {int(h*.66)}Z" fill="#5b9c86"/>
    <path d="M0 {int(h*.66)} L{w} {int(h*.66)} L{w} {h} L0 {h}Z" fill="url(#lake)"/>
    <path d="M{int(w*.1)} {int(h*.76)} h{int(w*.3)} M{int(w*.55)} {int(h*.84)} h{int(w*.32)}" stroke="#fff" stroke-width="2" opacity=".5"/>
    <g fill="#35504a"><rect x="{int(w*.1)}" y="{int(h*.56)}" width="26" height="4" rx="2"/><rect x="{int(w*.12)}" y="{int(h*.6)}" width="5" height="18"/><rect x="{int(w*.38)}" y="{int(h*.56)}" width="26" height="4" rx="2"/><rect x="{int(w*.44)}" y="{int(h*.6)}" width="5" height="18"/></g>
    <g fill="#2f6b63"><rect x="{int(w*.26)}" y="{int(h*.74)}" width="{int(w*.2)}" height="8" rx="3"/><rect x="{int(w*.28)}" y="{int(h*.66)}" width="{int(w*.16)}" height="9" rx="3"/></g>
    <g fill="none" stroke="#fff" stroke-width="2" opacity=".8"><path d="M8 {int(h*.2)} q{int(w*.2)} 12 {int(w*.36)} 0"/><path d="M{int(w*.6)} {int(h*.3)} q{int(w*.15)} 10 {int(w*.3)} 0"/></g>
    '''
    return defs, body


def trip_beijing(w, h):
    defs = linear("wall", [(0, "#e9e4dc"), (1, "#cfc9c2")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#wall)"/>
    <rect x="{int(w*.06)}" y="{int(h*.06)}" width="{int(w*.88)}" height="{int(h*.44)}" fill="#cabfb3"/>
    <rect x="{int(w*.1)}" y="{int(h*.1)}" width="{int(w*.4)}" height="{int(h*.36)}" fill="#8fa7b5"/>
    <circle cx="{int(w*.3)}" cy="{int(h*.28)}" r="14" fill="#fff0cf" opacity=".8"/>
    <rect x="{int(w*.56)}" y="{int(h*.12)}" width="{int(w*.3)}" height="{int(h*.32)}" fill="#b9a99a"/>
    <g fill="#d8d2c9"><ellipse cx="{int(w*.36)}" cy="{int(h*.62)}" rx="30" ry="9"/><ellipse cx="{int(w*.7)}" cy="{int(h*.7)}" rx="26" ry="8"/></g>
    <g fill="#9a7b63"><rect x="{int(w*.34)}" y="{int(h*.62)}" width="4" height="{int(h*.18)}"/><rect x="{int(w*.68)}" y="{int(h*.7)}" width="4" height="{int(h*.12)}"/></g>
    <g fill="#4a4a52"><circle cx="{int(w*.7)}" cy="{int(h*.48)}" r="10"/><path d="M{int(w*.7)} {int(h*.53)} q-16 6 -12 32 l24 0 q4 -26 -12 -32z"/></g>
    <path d="M{int(w*.16)} {int(h*.58)} l12 -24 l12 24z" fill="#f7e6c8"/>
    <g fill="none" stroke="#fff" stroke-width="2" opacity=".7"><path d="M6 {int(h*.14)} h{int(w*.34)}"/><path d="M{int(w*.52)} {int(h*.1)} h{int(w*.4)}"/></g>
    '''
    return defs, body


def world_promo(w, h):
    defs = linear("sky", [(0, "#bfe6ff"), (1, "#ffffff")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#sky)"/>
    <path d="M0 {h} L{w} {int(h*.2)} L{w} {h}Z" fill="#fff"/>
    <path d="M0 {h} Q{int(w*.4)} {int(h*.58)} {w} {int(h*.88)}" fill="none" stroke="#b4d8e9" stroke-width="3"/>
    <g fill="#2f6b62"><path d="M{int(w*.12)} {int(h*.8)} l16 -52 l16 52z"/><path d="M{int(w*.8)} {int(h*.66)} l12 -40 l12 40z"/></g>
    <g fill="#e45c50"><circle cx="{int(w*.6)}" cy="{int(h*.44)}" r="8"/><path d="M{int(w*.6)} {int(h*.48)} l-9 24 h18z"/></g>
    <path d="M{int(w*.5)} {int(h*.78)} l{int(w*.2)} -{int(h*.16)}" stroke="#333" stroke-width="4"/>
    <g fill="#5ad1c4"><circle cx="{int(w*.42)}" cy="{int(h*.24)}" r="3"/><circle cx="{int(w*.66)}" cy="{int(h*.18)}" r="3"/></g>
    '''
    return defs, body


def home_promo(w, h):
    defs = linear("red", [(0, "#ff9a54"), (.5, "#f64a30"), (1, "#cf2b2b")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#red)"/>
    <circle cx="{int(w*.5)}" cy="{int(h*.5)}" r="{int(h*.46)}" fill="#ffd76a" opacity=".2"/>
    <g fill="#ffd76a" opacity=".9"><rect x="{int(w*.06)}" y="{int(h*.24)}" width="40" height="40" rx="6"/><rect x="{int(w*.82)}" y="{int(h*.18)}" width="46" height="46" rx="6"/></g>
    <path d="M{int(w*.06)} {int(h*.24)} h40 M{int(w*.26)} {int(h*.24)} v40 M{int(w*.82)} {int(h*.18)} h46 M{int(w*.96)} {int(h*.18)} v46" stroke="#f04b34" stroke-width="6"/>
    <g fill="#ffe9a8" opacity=".7"><circle cx="{int(w*.2)}" cy="{int(h*.78)}" r="10"/><circle cx="{int(w*.76)}" cy="{int(h*.76)}" r="10"/></g>
    <g fill="#fff6d8" opacity=".85"><circle cx="{int(w*.12)}" cy="{int(h*.12)}" r="2"/><circle cx="{int(w*.36)}" cy="{int(h*.08)}" r="2"/><circle cx="{int(w*.64)}" cy="{int(h*.1)}" r="2"/></g>
    '''
    return defs, body


def mine_card(w, h, kind):
    if kind == "wish":
        defs = linear("sky", [(0, "#b9d9ff"), (.6, "#ffd4e2"), (1, "#ffe9c4")])
        body = f'<rect width="{w}" height="{h}" fill="url(#sky)"/><path d="M0 {int(h*.72)} L{int(w*.22)} {int(h*.44)} L{int(w*.4)} {int(h*.72)} L{int(w*.62)} {int(h*.38)} L{w} {int(h*.7)} L{w} {h} L0 {h}Z" fill="#7189a8" opacity=".8"/>'
        for i in range(7):
            x = int(w * (.1 + i * .13)); bh = int(h * (.1 + (i % 3) * .06))
            body += f'<rect x="{x}" y="{int(h*.72)-bh}" width="9" height="{bh}" fill="#4a6685"/>'
        body += '<g fill="#ffe14a" opacity=".9"><path d="M8 34 q22 -18 46 -6"/><path d="M30 58 q30 -14 58 2"/></g>'
    else:
        defs = linear("wall", [(0, "#f2a7c0"), (1, "#e0779c")])
        body = f'<rect width="{w}" height="{h}" fill="url(#wall)"/><rect x="{int(w*.06)}" y="{int(h*.12)}" width="{int(w*.88)}" height="{int(h*.7)}" fill="#b95d7e"/><rect x="{int(w*.12)}" y="{int(h*.2)}" width="{int(w*.3)}" height="{int(h*.3)}" fill="#6d8fa0"/><rect x="{int(w*.56)}" y="{int(h*.18)}" width="{int(w*.3)}" height="{int(h*.32)}" fill="#4b6b83"/><path d="M0 {int(h*.82)} h{w} v{int(h*.18)} H0z" fill="#cf7291"/>'
        for i in range(3):
            x = int(w * (.14 + i * .28))
            body += f'<rect x="{x}" y="{int(h*.86)}" width="{int(w*.16)}" height="{int(h*.1)}" fill="#ffe6a8"/>'
    return defs, body


def custom_banner(w, h):
    """定制行程横幅插画：定制师手持笔记本，无文字。"""
    defs = linear("bg", [(0, "#e8fbff"), (1, "#ffffff")]) + linear("desk", [(0, "#8fdce8"), (1, "#5ec3d4")])
    body = f'''
    <rect width="{w}" height="{h}" fill="url(#bg)"/>
    <circle cx="{int(w*.12)}" cy="{int(h*.26)}" r="{int(h*.2)}" fill="#d9f6fb"/>
    <path d="M0 {int(h*.82)} L{w} {int(h*.66)} L{w} {h} L0 {h}Z" fill="url(#desk)" opacity=".45"/>
    <g transform="translate({int(w*.06)}, {int(h*.08)}) scale(.82)">
      <path d="M8 118 q4 -38 34 -42 t36 42z" fill="#2f8fd0"/>
      <path d="M20 88 q22 -12 44 0" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/>
      <path d="M20 58 q-4 -34 26 -34 t26 34 q0 28 -26 30 q-26 -2 -26 -30z" fill="#f6c9a8"/>
      <path d="M14 54 q0 -40 32 -40 t32 40 q-12 -14 -32 -12 q-20 -2 -32 12z" fill="#26313b"/>
      <circle cx="34" cy="56" r="2.5" fill="#26313b"/><circle cx="54" cy="56" r="2.5" fill="#26313b"/>
      <path d="M40 70 q5 4 10 0" fill="none" stroke="#d98b7a" stroke-width="2" stroke-linecap="round"/>
      <path d="M18 96 q-22 6 -12 24 l24 0" fill="#f6c9a8"/>
      <path d="M22 82 l26 4 l-4 26 l-24 -6z" fill="#fff"/>
      <path d="M24 86 l20 3" stroke="#9fd8e8" stroke-width="2"/>
      <path d="M48 86 l14 6 l-14 6z" fill="#dff3f8"/>
    </g>
    <g fill="#fff" opacity=".85"><circle cx="{int(w*.72)}" cy="{int(h*.24)}" r="4"/><circle cx="{int(w*.84)}" cy="{int(h*.44)}" r="3"/><circle cx="{int(w*.68)}" cy="{int(h*.68)}" r="2.5"/></g>
    '''
    return defs, body


for name, fn, args in [
    ("custom-banner.svg", custom_banner, (112, 92)),
    ("banner-home.svg", home_banner, (375, 250)),
    ("banner-trip.svg", trip_banner, (375, 340)),
    ("trip-lake.svg", trip_lake, (170, 140)),
    ("trip-beijing.svg", trip_beijing, (170, 140)),
    ("service-head.svg", service_head, (375, 170)),
    ("banner-world.svg", world_head, (375, 196)),
    ("world-fireworks.svg", fireworks_card, (118, 248)),
    ("world-snow1.svg", snow_card, (107, 120, "forest")),
    ("world-snow2.svg", snow_card, (107, 120, "mountain")),
    ("world-snow3.svg", snow_card, (107, 120, "ski")),
    ("world-dec.svg", snow_card, (107, 120, "dec")),
    ("world-promo.svg", world_promo, (351, 120)),
    ("home-promo.svg", home_promo, (351, 122)),
    ("home-island.svg", island, (171, 170)),
    ("home-fishing.svg", fishing_village, (171, 170)),
    ("mine-card1.svg", mine_card, (171, 120, "wish")),
    ("mine-card2.svg", mine_card, (171, 120, "pink")),
]:
    d, b = fn(*args)
    save(name, args[0], args[1], b, d)

print("共生成 svg 图片", len(list(OUT.glob('*.svg'))), "张")
