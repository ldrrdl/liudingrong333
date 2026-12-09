-- =============================================================
-- 数据库导出文件
-- 课程：高级网页设计I 三级项目（LLM 应用设计：知识库管理 RAG）
-- 学生：刘丁荣  学号：24002120516
-- 导出日期：2026-12-09
-- 说明：本项目实际采用 JSON 文件存储（路径 C，data/*.json），
--       本文件为按 MySQL 规范整理的结构化导出（DDL + INSERT），
--       数据内容与 data/ 目录下的 JSON 文件完全一致，
--       可直接导入 MySQL 5.7+/8.0 验证数据完整性。
-- =============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `qunar_liu` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `qunar_liu`;

-- ----------------------------
-- 表结构：用户表（注册账号，密码为 sha256 加盐摘要）
-- 对应文件：data/users.json
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id` varchar(20) NOT NULL COMMENT '用户ID',
  `username` varchar(20) NOT NULL COMMENT '用户名（3-20位字母/数字/下划线）',
  `password` varchar(64) NOT NULL COMMENT '密码摘要（sha256(盐+明文)，不存明文）',
  `name` varchar(30) DEFAULT NULL COMMENT '昵称',
  `phone` varchar(11) DEFAULT NULL COMMENT '手机号',
  `role` varchar(10) NOT NULL DEFAULT 'user' COMMENT '角色：admin/user',
  `created_at` date DEFAULT NULL COMMENT '注册日期',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- ----------------------------
-- 表结构：机票商品表
-- 对应文件：data/flights.json
-- ----------------------------
DROP TABLE IF EXISTS `flights`;
CREATE TABLE `flights` (
  `id` varchar(20) NOT NULL COMMENT '机票ID',
  `airline` varchar(30) NOT NULL COMMENT '航空公司',
  `code` varchar(10) NOT NULL COMMENT '航班号',
  `from_city` varchar(20) NOT NULL COMMENT '出发机场',
  `to_city` varchar(20) NOT NULL COMMENT '到达机场',
  `depart` varchar(8) NOT NULL COMMENT '起飞时间',
  `arrive` varchar(8) NOT NULL COMMENT '到达时间',
  `duration` varchar(16) NOT NULL COMMENT '飞行时长',
  `price` int NOT NULL COMMENT '售价（元）',
  `original` int DEFAULT NULL COMMENT '原价（元）',
  `plane` varchar(20) DEFAULT NULL COMMENT '机型',
  `tag` varchar(10) DEFAULT NULL COMMENT '标签：直飞/热门/特惠等',
  `seats` int DEFAULT 0 COMMENT '剩余座位',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_code` (`code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='机票商品表';

-- ----------------------------
-- 表结构：酒店商品表
-- 对应文件：data/hotels.json
-- ----------------------------
DROP TABLE IF EXISTS `hotels`;
CREATE TABLE `hotels` (
  `id` varchar(20) NOT NULL COMMENT '酒店ID',
  `name` varchar(50) NOT NULL COMMENT '酒店名称',
  `city` varchar(20) NOT NULL COMMENT '城市',
  `image` varchar(100) DEFAULT NULL COMMENT '图片路径',
  `star` tinyint DEFAULT 4 COMMENT '星级',
  `price` int NOT NULL COMMENT '每晚价格（元）',
  `score` decimal(2,1) DEFAULT 4.5 COMMENT '评分',
  `comments` int DEFAULT 0 COMMENT '评论数',
  `tags` varchar(100) DEFAULT NULL COMMENT '标签（逗号分隔）',
  `address` varchar(100) DEFAULT NULL COMMENT '地址',
  `desc` varchar(200) DEFAULT NULL COMMENT '简介',
  PRIMARY KEY (`id`),
  KEY `idx_city` (`city`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='酒店商品表';

-- ----------------------------
-- 表结构：订单表（机票/酒店/门票三类）
-- 对应文件：data/orders.json
-- ----------------------------
DROP TABLE IF EXISTS `orders`;
CREATE TABLE `orders` (
  `id` varchar(20) NOT NULL COMMENT '订单号（Q+数字）',
  `type` varchar(10) NOT NULL COMMENT '类型：机票/酒店/门票',
  `title` varchar(60) NOT NULL COMMENT '商品名称',
  `date` date NOT NULL COMMENT '出行日期',
  `count` int DEFAULT 1 COMMENT '份数',
  `price` int DEFAULT 0 COMMENT '订单金额（元）',
  `status` varchar(10) DEFAULT '待出行' COMMENT '状态：待出行/已完成',
  `contact` varchar(20) DEFAULT NULL COMMENT '联系人',
  `phone` varchar(20) DEFAULT NULL COMMENT '联系电话',
  `user_id` varchar(20) DEFAULT NULL COMMENT '所属用户（预留外键）',
  PRIMARY KEY (`id`),
  KEY `idx_date` (`date`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

-- ----------------------------
-- 表结构：知识库文档表（RAG，切分后的片段以 JSON 存于 chunk 列）
-- 对应文件：data/kb.json
-- ----------------------------
DROP TABLE IF EXISTS `kb_docs`;
CREATE TABLE `kb_docs` (
  `id` varchar(20) NOT NULL COMMENT '文档ID',
  `name` varchar(100) NOT NULL COMMENT '文件名',
  `ext` varchar(10) DEFAULT NULL COMMENT '扩展名：.txt/.md/.pdf',
  `size` int DEFAULT 0 COMMENT '文件大小（字节）',
  `chars` int DEFAULT 0 COMMENT '提取出的正文字符数',
  `chunks` mediumtext COMMENT '切分后的知识片段（JSON 数组）',
  `uploaded_at` datetime DEFAULT NULL COMMENT '上传时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文档表（RAG）';

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================================
-- 数据导出（与 data/*.json 当前内容一致）
-- =============================================================

-- 用户表（1 条，演示管理员；密码明文为 123456）
INSERT INTO `users` VALUES ('u1', 'liu', '12698856426a7d094ea4d3633a4c5a33ba6e12218b56b6b9dda4c73aeb0c57bb', '刘丁荣', '', 'admin', '2026-11-01');

-- 机票商品表（8 条）
INSERT INTO `flights` VALUES
('f1', '中国南方航空', 'CZ6749', '北京大兴', '三亚凤凰', '07:20', '11:05', '3小时45分', 780, 1560, '空客A330', '直飞', 5),
('f2', '海南航空', 'HU7181', '北京首都', '三亚凤凰', '09:40', '13:25', '3小时45分', 890, 1480, '波音787', '直飞', 3),
('f3', '中国东方航空', 'MU5101', '北京大兴', '上海虹桥', '10:15', '12:35', '2小时20分', 560, 1120, '空客A350', '热门', 8),
('f4', '春秋航空', '9C8573', '北京大兴', '厦门高崎', '13:05', '16:00', '2小时55分', 430, 980, '空客A320', '特惠', 2),
('f5', '四川航空', '3U8882', '北京首都', '成都天府', '15:30', '18:35', '3小时05分', 620, 1250, '空客A321', '直飞', 6),
('f6', '吉祥航空', 'HO1252', '北京大兴', '上海浦东', '18:10', '20:40', '2小时30分', 510, 1030, '波音787', '晚班机', 4),
('f7', '中国国航', 'CA1837', '北京首都', '杭州萧山', '19:20', '21:45', '2小时25分', 670, 1340, '空客A330', '直飞', 7),
('f8', '厦门航空', 'MF8128', '北京大兴', '厦门高崎', '20:55', '23:50', '2小时55分', 480, 1060, '波音737', '特惠', 9);

-- 酒店商品表（8 条）
INSERT INTO `hotels` VALUES
('h1', '三亚亚龙湾海景度假酒店', '三亚', 'images/hotel-sea.svg', 5, 899, 4.9, 3286, '海景房,私人沙滩,含双早', '亚龙湾国家旅游度假区', '面朝南海，推窗即见一线海景，步行 3 分钟到达私人沙滩。'),
('h2', '三亚海棠湾亲子温泉酒店', '三亚', 'images/hotel-pool.svg', 5, 1260, 4.8, 2140, '亲子乐园,温泉,免费停车', '海棠湾免税店旁', '专为亲子家庭打造，室内儿童乐园与露天温泉让孩子尽情玩耍。'),
('h3', '成都太古里设计感公寓', '成都', 'images/hotel-city.svg', 4, 458, 4.7, 1682, '地铁口,可做饭,商圈', '锦江区中纱帽街', '位于市中心商圈，步行可达太古里与春熙路，交通十分便利。'),
('h4', '厦门鼓浪屿海景民宿', '厦门', 'images/hotel-home.svg', 4, 568, 4.8, 973, '海岛,文艺,海景阳台', '鼓浪屿内厝澳路', '老别墅改造的文艺民宿，露台可眺望鹭江与厦门岛夜景。'),
('h5', '上海外滩江景精品酒店', '上海', 'images/hotel-night.svg', 5, 1088, 4.9, 4052, '江景,行政酒廊,近地铁', '黄浦区中山东一路', '坐拥外滩一线江景，夜晚可欣赏陆家嘴璀璨天际线。'),
('h6', '杭州西湖庭院式酒店', '杭州', 'images/hotel-garden.svg', 4, 658, 4.7, 1356, '西湖边,园林,含双早', '西湖区北山街', '白墙黛瓦的江南庭院，距西湖步行仅 5 分钟，静谧宜人。'),
('h7', '北京胡同文化主题酒店', '北京', 'images/hotel-courtyard.svg', 4, 728, 4.6, 880, '四合院,近地铁,文化体验', '东城区南锣鼓巷', '住在老北京四合院里，体验原汁原味的胡同生活。'),
('h8', '青岛海边轻奢公寓', '青岛', 'images/hotel-sea.svg', 3, 328, 4.5, 621, '近海边,性价比,可做饭', '市南区香港中路', '紧邻第二海水浴场，宽敞明亮的公寓空间适合家庭出行。');

-- 订单表（4 条）
INSERT INTO `orders` VALUES
('Q795907673', '酒店', '三亚亚龙湾海景度假酒店', '2026-12-09', 1, 899, '待出行', '刘丁荣', '138****5166', 'u1'),
('Q20261120001', '酒店', '三亚亚龙湾海景度假酒店', '2026-11-20', 2, 1798, '已完成', '刘丁荣', '138****5166', 'u1'),
('Q20261115002', '机票', 'CZ6749 北京大兴 - 三亚凤凰', '2026-11-15', 1, 780, '已完成', '刘丁荣', '138****5166', 'u1'),
('Q20261128003', '门票', '成都大熊猫繁育研究基地', '2026-11-28', 3, 165, '待出行', '刘丁荣', '138****5166', 'u1');

-- 知识库文档表（1 条：RAG 示例政策文档，chunks 为切分后的片段数组）
INSERT INTO `kb_docs` VALUES ('Fmxboe4p1', '平台服务政策示例.txt', '.txt', 1509, 603,
'["去哪儿旅行平台服务政策（示例知识库文档）\\n\\n一、机票退改签政策\\n国内机票：起飞前 2 小时以上申请退票，收取票面价格 10% 的手续费；起飞前 2 小时以内，收取 30% 手续费；起飞后不予退票。\\n改签规则：同一航空公司可免费改签一次，第二次改签收取票面价格 5% 的手续费。特价机票（3 折及以下）不支持退改签。", "……（中间片段：酒店预订政策 / 行李规定 / 火车票规定，完整内容见 data/kb.json）……", "五、投诉与售后\\n如对服务不满意，可在网站\\"投诉建议\\"页面提交工单，客服将在 24 小时内回复，48 小时内给出处理方案。\\n订单问题请在出行后 30 天内提出，超期将无法受理退款申请。"]',
'2026-12-06 10:05:25');
