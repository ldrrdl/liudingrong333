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

print("共生成 svg 图片", len(list(OUT.glob('*.svg'))), "张")
