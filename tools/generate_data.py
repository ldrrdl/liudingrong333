# -*- coding: utf-8 -*-
"""根据基础数据生成详情数据，并同步生成浏览器直接打开时的本地兜底数据。
运行方式：python tools/generate_data.py
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"
JS = ROOT / "js"


def load(name):
    return json.loads((DATA / name).read_text(encoding="utf-8"))


home = load("home.json")
flights = load("flights.json")
hotels = load("hotels.json")
trains = load("trains.json")
tickets = load("tickets.json")

details = {}
for item in home["destinations"]:
    details[item["id"]] = {
        "type": "destination",
        "id": item["id"],
        "title": item["city"] + "旅行指南",
        "subtitle": item["desc"],
        "image": item["image"],
        "gallery": [item["image"], "images/banner-beach.svg", "images/banner-city.svg"],
        "price": item["price"],
        "city": item["city"],
        "intro": item["city"] + "是一座值得慢慢品味的城市。" + item["desc"] + "。这里既有让人流连的自然风光，也有充满烟火气的街头美食。跟随这份指南，用几天时间感受最地道的" + item["city"] + "。",
        "highlights": ["精选当地经典路线，少走回头路", "交通、住宿与门票一站式规划", "真实游客评价，避坑更安心"],
        "features": ["最佳旅行季节：春秋两季", "建议游玩天数：3 至 5 天", "人均预算：约 " + str(item["price"]) + " 元起"],
        "reviews": [
            {"user": "旅行的猫", "score": 5, "text": "按照攻略走下来非常顺畅，景色比想象中还美！"},
            {"user": "小饼干", "score": 4, "text": "路线安排合理，就是周末人会稍微多一些。"}
        ]
    }

for item in home["guides"]:
    details[item["id"]] = {
        "type": "guide",
        "id": item["id"],
        "title": item["title"],
        "subtitle": "作者 " + item["author"] + " · 发布于 " + item["date"],
        "image": item["image"],
        "gallery": [item["image"], "images/banner-city.svg", "images/banner-mountain.svg"],
        "price": 0,
        "city": "全国",
        "intro": "这是一份由资深旅行者撰写的原创攻略，记录了行程中真实的交通、住宿、餐饮体验，并整理了容易被忽略的小细节，希望能让每一次出发都更从容。",
        "highlights": ["每日行程详细拆解，时间松紧适中", "标注真实消费与交通接驳方式", "附赠本地人才知道的小众路线"],
        "features": ["阅读时长：约 8 分钟", "适合人群：自由行新手", "关键词：美食、摄影、慢旅行"],
        "reviews": [
            {"user": "在路上", "score": 5, "text": "写得非常细致，照着玩完全不用再做功课了。"},
            {"user": "阿栗", "score": 5, "text": "收藏了，下次出行就按这个路线安排！"}
        ]
    }

for item in hotels:
    details[item["id"]] = {
        "type": "hotel",
        "id": item["id"],
        "title": item["name"],
        "subtitle": item["address"],
        "image": item["image"],
        "gallery": [item["image"], "images/hotel-pool.svg", "images/hotel-night.svg"],
        "price": item["price"],
        "city": item["city"],
        "intro": item["desc"] + "酒店评分 " + str(item["score"]) + " 分，累计 " + str(item["comments"]) + " 条真实住客点评。",
        "highlights": item["tags"] + ["免费 Wi-Fi", "24 小时前台"],
        "features": ["入住时间：14:00 后", "退房时间：12:00 前", "支持在线预订与到店付款"],
        "reviews": [
            {"user": "海风", "score": 5, "text": "房间干净整洁，视野很棒，下次还会选择这里。"},
            {"user": " wanderer", "score": 4, "text": "位置不错，早餐种类再多一点就更好了。"}
        ]
    }

for item in tickets:
    details[item["id"]] = {
        "type": "ticket",
        "id": item["id"],
        "title": item["name"],
        "subtitle": item["city"] + " · " + item["category"],
        "image": item["image"],
        "gallery": [item["image"], "images/banner-beach.svg", "images/banner-city.svg"],
        "price": item["price"],
        "city": item["city"],
        "intro": item["name"] + "是" + item["city"] + "人气很高的" + item["category"] + "项目，已售出 " + str(item["sales"]) + " 张，评分 " + str(item["score"]) + " 分。",
        "highlights": ["电子票即时出票，无需排队取票", "支持指定日期入园", "随时退改，出行更灵活"],
        "features": ["开放时间：08:30 - 18:00", "入园方式：凭二维码入园", "儿童票请在景区现场购买"],
        "reviews": [
            {"user": "欢乐一家", "score": 5, "text": "出票很快，现场扫码入园非常方便。"},
            {"user": "小鱼", "score": 4, "text": "体验很好，建议避开节假日高峰。"}
        ]
    }

(DATA / "detail.json").write_text(json.dumps(details, ensure_ascii=False, indent=2), encoding="utf-8")

orders = load("orders.json")
user = load("user.json")
fallback = {
    "home": home,
    "flights": flights,
    "hotels": hotels,
    "trains": trains,
    "tickets": tickets,
    "detail": details,
    "orders": orders,
    "user": user
}
content = "// 自动生成：浏览器以 file:// 方式直接打开页面时使用的本地兜底数据\n"
content += "window.LIU_FALLBACK_DATA = " + json.dumps(fallback, ensure_ascii=False, indent=2) + ";\n"
(JS / "fallback-data.js").write_text(content, encoding="utf-8")
print("detail.json 与 fallback-data.js 生成完成")
