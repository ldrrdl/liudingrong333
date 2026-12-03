# -*- coding: utf-8 -*-
"""项目自检：检查页面标识、命名规范、本地资源与外部依赖。
运行方式：python tools/verify.py
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
STUDENT = "24002120516"
NAME = "刘丁荣"
problems = []

html_files = sorted(ROOT.glob("*.html"))
expected_pages = {
    "index.html", "trip.html", "service.html", "world.html", "user.html",
    "custom.html", "complaint.html", "login.html", "note.html"
}
if {page.name for page in html_files} != expected_pages:
    problems.append("页面集合应为五个主页面加 custom / complaint / login / note 四个功能页")

for page in html_files:
    source = page.read_text(encoding="utf-8")
    for href in re.findall(r'href="([a-zA-Z0-9_-]+\.html)', source):
        if not (ROOT / href).exists():
            problems.append(f"{page.name} 存在指向不存在页面的死链：{href}")
    if STUDENT not in source or NAME not in source:
        problems.append(f"{page.name} 缺少学号或姓名")
    for match in re.finditer(r'class="([^"]+)"', source):
        for class_name in match.group(1).split():
            if not class_name.startswith("liu_"):
                problems.append(f"{page.name} 类名未以 liu_ 开头：{class_name}")
    for match in re.finditer(r'id="([^"]+)"', source):
        if not match.group(1).startswith("liu_"):
            problems.append(f"{page.name} id 未以 liu_ 开头：{match.group(1)}")
    for ref in re.findall(r'(?:src|href)="((?:images|css|js)/[^"?]+)"', source):
        if not (ROOT / ref).exists():
            problems.append(f"{page.name} 引用了不存在的本地资源：{ref}")

for file in list(ROOT.glob("*.html")) + list((ROOT / "css").glob("*.css")) + list((ROOT / "js").glob("*.js")):
    source = file.read_text(encoding="utf-8")
    external = re.findall(r'https?://(?!localhost)[^\s"\')]+', source)
    if external:
        problems.append(f"{file.name} 含有外部网络资源：{external[0]}")

for data_file in (ROOT / "data").glob("*.json"):
    try:
        json.loads(data_file.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        problems.append(f"{data_file.name} JSON 格式错误：{error}")

js_count = len(list((ROOT / "js").glob("*.js"))) - 1  # 不含自动生成的数据文件
if js_count < 3:
    problems.append("JavaScript 脚本数量不足")

if problems:
    print("自检未通过：")
    for problem in problems:
        print(" -", problem)
    sys.exit(1)

print(f"自检通过：{len(html_files)} 个页面、{js_count} 个脚本、{len(list((ROOT / 'images').glob('*.svg')))} 张本地图片，命名与资源引用均符合规范。")
