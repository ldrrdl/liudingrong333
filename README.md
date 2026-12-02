# 去哪儿旅行网页仿制作品

> 大连东软信息学院《高级网页设计 I》期末作业
> 作者：刘丁荣　学号：24002120516　姓的拼音：liu

本项目从零编写，模仿「去哪儿旅行」的核心页面与交互，使用原生 HTML、CSS、JavaScript 实现，**未使用 Bootstrap、jQuery、Vue、React、Tailwind 等框架，未使用表格布局，未引用任何外部网络资源**。

## 一、项目内容

| 页面 | 文件 | 层级 | 说明 |
| --- | --- | --- | --- |
| 首页 | `index.html` | 一级页面 | 焦点图轮播、四品类搜索、热门目的地、特惠机票、精选酒店、攻略与公告 |
| 机票频道 | `flight.html` | 二级页面 | 航班列表、航司/价格筛选、三种排序、收藏、预订 |
| 酒店频道 | `hotel.html` | 二级页面 | 酒店列表、城市/星级/价格筛选、排序、收藏、预订 |
| 火车票频道 | `train.html` | 二级页面 | 车次类型切换、关键词查询、时间与价格排序 |
| 门票玩乐频道 | `ticket.html` | 二级页面 | 关键词/城市/分类筛选与项目卡片 |
| 内容详情 | `detail.html` | 三级页面 | 图库切换、信息选项卡、收藏、人数计价与预订 |
| 订单填写 | `order.html` | 功能页面 | 订单信息回填、实时金额计算、表单校验、提交反馈 |
| 个人中心 | `user.html` | 功能页面 | 我的订单、个人资料、收藏夹、账号设置 |
| 后台管理 | `admin.html` | 功能页面 | 管理员登录、数据统计、柱状图、订单状态维护与删除 |
| 登录注册 | `login.html` | 功能页面 | 登录/注册切换、密码校验、本地会话 |

## 二、技术架构

- **结构**：HTML5 语义化标签，目录与文件全部使用英文命名，首页为 `index.html`，图片统一放在 `images/`。
- **样式**：`css/style.css` 单一原生样式表，使用 CSS 变量、Flexbox、Grid、媒体查询适配移动端。
- **脚本**：原生 JavaScript（ES6+），按页面拆分模块；`js/api.js` 统一封装数据请求，`js/common.js` 封装公共交互。
- **数据**：本地 JSON 文件 + Node.js 内置 `http` 模块搭建的 Mock 接口；直接打开 HTML 时自动切换到 `js/fallback-data.js` 本地兜底数据。
- **本地存储**：`localStorage` 保存收藏、登录状态与个人设置；`sessionStorage` 保存后台登录状态与页面提示。
- **素材**：`images/` 下 28 张 SVG 插画，由 `tools/generate_images.py` 本地生成，无网络图片、无带文字截图。
- **命名规范**：所有页面布局选择器（id / class）均以姓的拼音 `liu_` 开头，例如 `liu_header`、`liu_nav`、`liu_main`、`liu_footer`；每个页面的 `<title>` 与头部注释都包含学号和姓名。

## 三、运行方式

### 方式一：直接打开（最简单）

双击 `index.html` 即可浏览全部页面。此时数据来自 `js/fallback-data.js`，收藏、订单新增等操作保存在浏览器本地。

### 方式二：启动本地 Mock 服务（推荐，可体验完整接口）

```bash
cd D:\去哪儿旅行网页
node server.js
```

浏览器访问 <http://localhost:8080>。无需安装任何第三方依赖，Node.js 16 及以上版本均可。

## 四、Mock 接口清单

| 接口 | 方法 | 说明 |
| --- | --- | --- |
| `/api/home` | GET | 首页横幅、目的地、攻略与公告 |
| `/api/flights` | GET | 机票列表 |
| `/api/hotels` | GET | 酒店列表 |
| `/api/trains` | GET | 火车票列表 |
| `/api/tickets` | GET | 门票玩乐列表 |
| `/api/detail?id=&type=` | GET | 内容详情，支持按 id 或类型查询 |
| `/api/orders` | GET / POST | 订单列表 / 新增订单 |
| `/api/orders/:id` | PATCH / DELETE | 修改订单状态 / 删除订单 |
| `/api/user` | GET / PATCH | 用户资料读取 / 更新 |

所有请求均通过 `fetch()` 发起，接口失败时自动回退本地数据，保证演示不中断。

## 五、JavaScript 效果清单（共 14 项）

1. 首页焦点图自动轮播，支持指示点、左右箭头与鼠标悬停暂停。
2. 导航栏滚动吸顶与阴影变化，页面滚动时显示返回顶部按钮。
3. 首页四品类搜索选项卡切换，不同品类显示不同表单。
4. 城市输入框联想提示，输入关键字实时过滤候选城市。
5. 出发/到达城市一键交换。
6. 日期选择器限制不能选择过去的日期。
7. 机票频道航司、价格多条件筛选与价格/时间/时长三种排序。
8. 酒店频道城市、星级、价格筛选与综合/价格/评分排序。
9. 收藏夹功能：点击 ♡ 收藏或取消，数据写入 `localStorage` 并在个人中心展示。
10. 详情页相册缩略图切换主图，介绍/信息/评价选项卡切换。
11. 订单页根据人数实时计算总价，并对姓名、手机号、证件号进行校验。
12. 滚动进入视口时元素渐显（IntersectionObserver，带兼容降级）。
13. 后台管理动态柱状图、订单状态修改与删除确认弹窗。
14. 登录注册模式切换、Toast 轻提示与自定义 Modal 弹窗。

## 六、重新生成数据与素材

```bash
python tools/generate_data.py     # 根据基础 JSON 生成详情数据与前端兜底数据
python tools/generate_images.py   # 重新生成 28 张本地 SVG 图片
python tools/generate_pages.py    # 重新生成 10 个 HTML 页面
python tools/verify.py            # 项目自检：命名规范、资源引用、页面信息
```

## 七、Git 与托管说明

本项目已初始化本地 Git 仓库并保留分阶段提交记录，commit message 采用 `feat / docs / chore / test` 规范前缀。

如需按题目要求托管到 GitHub 或 Gitee 并设为 Public，请在个人账号创建空仓库后执行：

```bash
git remote add origin <你的仓库地址>
git branch -M main
git push -u origin main
```

在远程仓库设置中将其改为 Public 即可。推送涉及账号授权，需由本人操作。

## 八、免责声明

本项目仅用于课程学习与作品展示。页面中的航班、酒店、门票、价格与订单均为本地模拟数据，不会产生真实交易；所有图片为原创 SVG 插画，不含第三方 copyrighted 素材。
