-- =============================================================
-- 数据库导出文件（SQLite 语法，与运行库 data/qunar.db 内容一致）
-- 课程：高级网页设计I 三级项目（LLM 应用设计：知识库管理 RAG）
-- 学生：刘丁荣  学号：24002120516
-- 导出日期：2026-12-17（与运行库同步：用户 12、机票 8、酒店 8、门票 6、火车票 6、订单 6、知识库文档 1）
-- 重建方式：sqlite3 qunar.db < 24002120516-刘丁荣-database.sql
-- 说明：业务数据存于 SQLite（路径 A，Node 24 内置 node:sqlite），
--       列名与接口层 JSON 字段名一致；数组字段以 JSON 文本存储。
-- =============================================================

PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS "users" (
  "id" TEXT PRIMARY KEY, "username" TEXT UNIQUE, "password" TEXT,
  "name" TEXT, "phone" TEXT, "role" TEXT, "createdAt" TEXT
);
CREATE TABLE IF NOT EXISTS "flights" (
  "id" TEXT PRIMARY KEY, "airline" TEXT, "code" TEXT, "from" TEXT, "to" TEXT,
  "depart" TEXT, "arrive" TEXT, "duration" TEXT, "price" INTEGER,
  "original" INTEGER, "plane" TEXT, "tag" TEXT, "seats" INTEGER
);
CREATE TABLE IF NOT EXISTS "hotels" (
  "id" TEXT PRIMARY KEY, "name" TEXT, "city" TEXT, "image" TEXT, "star" INTEGER,
  "price" INTEGER, "score" REAL, "comments" INTEGER, "tags" TEXT,
  "address" TEXT, "desc" TEXT
);
CREATE TABLE IF NOT EXISTS "tickets" (
  "id" TEXT PRIMARY KEY, "name" TEXT, "city" TEXT, "category" TEXT, "image" TEXT,
  "price" INTEGER, "score" REAL, "sales" INTEGER, "tag" TEXT
);
CREATE TABLE IF NOT EXISTS "trains" (
  "id" TEXT PRIMARY KEY, "code" TEXT, "type" TEXT, "from" TEXT, "to" TEXT,
  "depart" TEXT, "arrive" TEXT, "duration" TEXT, "price" INTEGER, "seats" INTEGER
);
CREATE TABLE IF NOT EXISTS "orders" (
  "id" TEXT PRIMARY KEY, "type" TEXT, "title" TEXT, "date" TEXT, "count" INTEGER,
  "price" INTEGER, "status" TEXT, "contact" TEXT, "phone" TEXT, "userId" TEXT
);
CREATE TABLE IF NOT EXISTS "kb_docs" (
  "id" TEXT PRIMARY KEY, "name" TEXT, "ext" TEXT, "size" INTEGER, "chars" INTEGER,
  "chunksData" TEXT, "uploadedAt" TEXT
);
CREATE TABLE IF NOT EXISTS "tokens" (
  "token" TEXT PRIMARY KEY, "username" TEXT, "expires" NUMERIC
);

-- ---------- users（12 条：1 管理员 + 11 注册用户；密码明文统一为 123456，库中为 sha256 加盐摘要） ----------
INSERT INTO "users" VALUES ('u1','liu','12698856426a7d094ea4d3633a4c5a33ba6e12218b56b6b9dda4c73aeb0c57bb','刘丁荣',NULL,'admin','2026-11-01');
INSERT INTO "users" VALUES ('u346005672','wangxm','12698856426a7d094ea4d3633a4c5a33ba6e12218b56b6b9dda4c73aeb0c57bb','王小明','13811112223','user','2026-11-15');
INSERT INTO "users" VALUES ('u346005700','zhangwt','12698856426a7d094ea4d3633a4c5a33ba6e12218b56b6b9dda4c73aeb0c57bb','张文韬','13722223334','user','2026-11-28');
INSERT INTO "users" VALUES ('u389640803','zhaoyt','12698856426a7d094ea4d3633a4c5a33ba6e12218b56b6b9dda4c73aeb0c57bb','赵雨桐','13912345671','user','2026-12-02');
INSERT INTO "users" VALUES ('u389640837','sunhr','12698856426a7d094ea4d3633a4c5a33ba6e12218b56b6b9dda4c73aeb0c57bb','孙浩然','15098765432','user','2026-12-08');
INSERT INTO "users" VALUES ('u389640872','zhoumj','12698856426a7d094ea4d3633a4c5a33ba6e12218b56b6b9dda4c73aeb0c57bb','周梦洁','15611112229','user','2026-12-10');
INSERT INTO "users" VALUES ('u346005727','lisan','12698856426a7d094ea4d3633a4c5a33ba6e12218b56b6b9dda4c73aeb0c57bb','李珊珊','13633334445','user','2026-12-06');
INSERT INTO "users" VALUES ('u67634395','user1','12698856426a7d094ea4d3633a4c5a33ba6e12218b56b6b9dda4c73aeb0c57bb','演示用户','13800001234','user','2026-12-11');
INSERT INTO "users" VALUES ('u346005754','chenly','12698856426a7d094ea4d3633a4c5a33ba6e12218b56b6b9dda4c73aeb0c57bb','陈立言','13544445556','user','2026-12-12');
INSERT INTO "users" VALUES ('u389640902','wujj','12698856426a7d094ea4d3633a4c5a33ba6e12218b56b6b9dda4c73aeb0c57bb','吴俊杰','18833334441','user','2026-12-13');
INSERT INTO "users" VALUES ('u389640928','zhengxw','12698856426a7d094ea4d3633a4c5a33ba6e12218b56b6b9dda4c73aeb0c57bb','郑晓雯','13655556661','user','2026-12-14');
INSERT INTO "users" VALUES ('u389640958','hezq','12698856426a7d094ea4d3633a4c5a33ba6e12218b56b6b9dda4c73aeb0c57bb','何志强','15977778881','user','2026-12-15');

-- ---------- flights（8 条） ----------
INSERT INTO "flights" VALUES ('f1','中国南方航空','CZ6749','北京大兴','三亚凤凰','07:20','11:05','3小时45分',780,1560,'空客A330','直飞',5);
INSERT INTO "flights" VALUES ('f2','海南航空','HU7181','北京首都','三亚凤凰','09:40','13:25','3小时45分',890,1480,'波音787','直飞',3);
INSERT INTO "flights" VALUES ('f3','中国东方航空','MU5101','北京大兴','上海虹桥','10:15','12:35','2小时20分',560,1120,'空客A350','热门',8);
INSERT INTO "flights" VALUES ('f4','春秋航空','9C8573','北京大兴','厦门高崎','13:05','16:00','2小时55分',430,980,'空客A320','特惠',2);
INSERT INTO "flights" VALUES ('f5','四川航空','3U8882','北京首都','成都天府','15:30','18:35','3小时05分',620,1250,'空客A321','直飞',6);
INSERT INTO "flights" VALUES ('f6','吉祥航空','HO1252','北京大兴','上海浦东','18:10','20:40','2小时30分',510,1030,'波音787','晚班机',4);
INSERT INTO "flights" VALUES ('f7','中国国航','CA1837','北京首都','杭州萧山','19:20','21:45','2小时25分',670,1340,'空客A330','直飞',7);
INSERT INTO "flights" VALUES ('f8','厦门航空','MF8128','北京大兴','厦门高崎','20:55','23:50','2小时55分',480,1060,'波音737','特惠',9);

-- ---------- hotels（8 条，tags 为 JSON 数组文本） ----------
INSERT INTO "hotels" VALUES ('h1','三亚亚龙湾海景度假酒店','三亚','images/hotel-sea.svg',5,899,4.9,3286,'["海景房","私人沙滩","含双早"]','亚龙湾国家旅游度假区','面朝南海，推窗即见一线海景，步行 3 分钟到达私人沙滩。');
INSERT INTO "hotels" VALUES ('h2','三亚海棠湾亲子温泉酒店','三亚','images/hotel-pool.svg',5,1260,4.8,2140,'["亲子乐园","温泉","免费停车"]','海棠湾免税店旁','专为亲子家庭打造，室内儿童乐园与露天温泉让孩子尽情玩耍。');
INSERT INTO "hotels" VALUES ('h3','成都太古里设计感公寓','成都','images/hotel-city.svg',4,458,4.7,1682,'["地铁口","可做饭","商圈"]','锦江区中纱帽街','位于市中心商圈，步行可达太古里与春熙路，交通十分便利。');
INSERT INTO "hotels" VALUES ('h4','厦门鼓浪屿海景民宿','厦门','images/hotel-home.svg',4,568,4.8,973,'["海岛","文艺","海景阳台"]','鼓浪屿内厝澳路','老别墅改造的文艺民宿，露台可眺望鹭江与厦门岛夜景。');
INSERT INTO "hotels" VALUES ('h5','上海外滩江景精品酒店','上海','images/hotel-night.svg',5,1088,4.9,4052,'["江景","行政酒廊","近地铁"]','黄浦区中山东一路','坐拥外滩一线江景，夜晚可欣赏陆家嘴璀璨天际线。');
INSERT INTO "hotels" VALUES ('h6','杭州西湖庭院式酒店','杭州','images/hotel-garden.svg',4,658,4.7,1356,'["西湖边","园林","含双早"]','西湖区北山街','白墙黛瓦的江南庭院，距西湖步行仅 5 分钟，静谧宜人。');
INSERT INTO "hotels" VALUES ('h7','北京胡同文化主题酒店','北京','images/hotel-courtyard.svg',4,728,4.6,880,'["四合院","近地铁","文化体验"]','东城区南锣鼓巷','住在老北京四合院里，体验原汁原味的胡同生活。');
INSERT INTO "hotels" VALUES ('h8','青岛海边轻奢公寓','青岛','images/hotel-sea.svg',3,328,4.5,621,'["近海边","性价比","可做饭"]','市南区香港中路','紧邻第二海水浴场，宽敞明亮的公寓空间适合家庭出行。');

-- ---------- tickets（6 条） ----------
INSERT INTO "tickets" VALUES ('p1','三亚亚特兰蒂斯水世界','三亚','景点门票','images/ticket-water.svg',368,4.9,12580,'亲子必玩');
INSERT INTO "tickets" VALUES ('p2','成都大熊猫繁育研究基地','成都','景点门票','images/ticket-panda.svg',55,4.8,20341,'人气景点');
INSERT INTO "tickets" VALUES ('p3','厦门鼓浪屿往返船票','厦门','船票','images/ticket-ferry.svg',35,4.7,18902,'限时优惠');
INSERT INTO "tickets" VALUES ('p4','上海迪士尼乐园一日票','上海','景点门票','images/ticket-park.svg',599,4.9,31204,'热门');
INSERT INTO "tickets" VALUES ('p5','杭州西湖游船票','杭州','玩乐','images/ticket-boat.svg',65,4.6,8931,'随买随用');
INSERT INTO "tickets" VALUES ('p6','北京故宫博物院门票','北京','景点门票','images/ticket-museum.svg',60,4.9,27650,'文化之旅');

-- ---------- trains（6 条） ----------
INSERT INTO "trains" VALUES ('t1','G101','高铁','北京南','上海虹桥','06:43','12:40','5小时57分',553,42);
INSERT INTO "trains" VALUES ('t2','G321','高铁','北京南','厦门北','08:15','19:26','11小时11分',872,18);
INSERT INTO "trains" VALUES ('t3','G87','高铁','北京西','成都东','09:00','15:36','6小时36分',778,25);
INSERT INTO "trains" VALUES ('t4','D705','动车','北京南','杭州东','10:22','19:48','9小时26分',486,31);
INSERT INTO "trains" VALUES ('t5','G125','高铁','北京南','青岛北','13:05','18:09','5小时04分',336,56);
INSERT INTO "trains" VALUES ('t6','K45','普速','北京站','福州','21:21','次日09:38','12小时17分',198,12);

-- ---------- orders（6 条：4 条初始演示订单 + 2 条前台真实下单） ----------
INSERT INTO "orders" VALUES ('Q795907673','酒店','三亚亚龙湾海景度假酒店','2026-12-09',1,899,'待出行','刘丁荣','138****5166',NULL);
INSERT INTO "orders" VALUES ('Q20261120001','酒店','三亚亚龙湾海景度假酒店','2026-11-20',2,1798,'已完成','刘丁荣','138****5166',NULL);
INSERT INTO "orders" VALUES ('Q20261115002','机票','CZ6749 北京大兴 - 三亚凤凰','2026-11-15',1,780,'已完成','刘丁荣','138****5166',NULL);
INSERT INTO "orders" VALUES ('Q20261128003','门票','成都大熊猫繁育研究基地','2026-11-28',3,165,'待出行','刘丁荣','138****5166',NULL);
INSERT INTO "orders" VALUES ('Q96885701116','火车票','车次 G321','2026-12-17',1,872,'待出行','刘丁荣','138****5166',NULL);
INSERT INTO "orders" VALUES ('Q96885479895','hotel','三亚亚龙湾海景度假酒店','2026-12-17',1,899,'待出行','刘丁荣','138****5166',NULL);

-- ---------- kb_docs（1 条：RAG 示例政策文档，chunksData 为片段数组） ----------
INSERT INTO "kb_docs" VALUES ('Fmxboe4p1','平台服务政策示例.txt','.txt',1509,603,
'["去哪儿旅行平台服务政策（示例知识库文档）\\n\\n一、机票退改签政策\\n国内机票：起飞前 2 小时以上申请退票，收取票面价格 10% 的手续费；起飞前 2 小时以内，收取 30% 手续费；起飞后不予退票。\\n改签规则：同一航空公司可免费改签一次，第二次改签收取票面价格 5% 的手续费。特价机票（3 折及以下）不支持退改签。","……（中间片段：酒店预订政策 / 行李规定 / 火车票规定，完整内容见运行库 data/qunar.db 或 data/kb.json）……","五、投诉与售后\\n如对服务不满意，可在网站\\"投诉建议\\"页面提交工单，客服将在 24 小时内回复，48 小时内给出处理方案。\\n订单问题请在出行后 30 天内提出，超期将无法受理退款申请。"]',
'2026-12-06 10:05:25');

-- ---------- tokens（运行时数据，随登录自动写入，导出为空） ----------
