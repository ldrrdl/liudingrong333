# 去哪儿旅行网页仿制作品

> 大连东软信息学院《高级网页设计 I》期末作业
> 作者：刘丁荣　学号：24002120516　姓的拼音：liu

本项目从零编写，模仿「去哪儿旅行」的核心页面与交互，使用原生 HTML、CSS、JavaScript 实现，**未使用 Bootstrap、jQuery、Vue、React、Tailwind 等框架，未使用表格布局，未引用任何外部网络资源**。

## 一、项目内容

页面整体按提供的 5 张移动端参考图高精度还原，统一采用 375px 手机画布与底部五宫格导航（首页 / 行程 / 客服 / 看世界 / 我的）；首页改为左侧三行大入口 + 右侧 3×3 小入口，其余各页的区块顺序、逐字文案、卡片网格和段落排版均与截图一致。

| 页面 | 文件 | 层级 | 说明 |
| --- | --- | --- | --- |
| 首页 | `index.html` | 一级页面 | 顶部搜索与足迹收藏、游视界横幅、左侧三行大入口 + 右侧 3×3 小入口、春节大促与五张券、双图卡片 |
| 行程 | `trip.html` | 一级页面 | 我的行程/全部订单标签、赏秋寻韵横幅、专业定制师按钮、旅行灵感双卡片 |
| 客服 | `service.html` | 一级页面 | 客服头图、找客服帮忙列表与「1个月前的消息」分隔 |
| 看世界 | `world.html` | 一级页面 | 城市切换、搜索框、出行灵感月份胶囊、1大4小卡片网格、广播栏与滑雪活动 |
| 我的 | `user.html` | 一级页面 | 用户信息、V1 会员卡、优惠券/收藏/积分、订单入口、金融入口、常用功能 |
## 二、技术架构

- **结构**：HTML5 语义化标签，目录与文件全部使用英文命名，首页为 `index.html`，图片统一放在 `images/`。
- **样式**：`css/style.css` 为基础样式，`css/app.css` 为移动端 App 仿制布局，使用 CSS 变量、Flexbox、Grid 与媒体查询，375px 画布居中显示。
- **脚本**：原生 JavaScript（ES6+），仅保留 4 个共享脚本；`js/api.js` 统一封装数据请求，`js/common.js` 封装公共交互，`js/app.js` 负责五个主页面的事件，`js/fallback-data.js` 提供本地兜底数据。
- **数据**：本地 JSON 文件 + Node.js 内置 `http` 模块搭建的 Mock 接口；直接打开 HTML 时自动切换到 `js/fallback-data.js` 本地兜底数据。
- **本地存储**：`localStorage` 保存收藏、登录状态与个人设置。
- **素材**：`images/` 下 45 张 SVG 插画，由 `tools/generate_images.py` 本地生成，含游视界横幅、秋日露营、山水营地、北京民宿、客服头图、雪山、烟花、滑雪、海岛渔村等，无网络图片、无带文字截图。
- **命名规范**：所有页面布局选择器（id / class）均以姓的拼音 `liu_` 开头，例如 `liu_header`、`liu_nav`、`liu_main`、`liu_footer`；每个页面的 `<title>` 与头部注释都包含学号和姓名。

## 三、运行方式

### 方式一：直接打开（最简单）

双击 `index.html` 即可浏览五个主页面。此时数据来自 `js/fallback-data.js`，收藏等操作保存在浏览器本地。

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

1. 底部五宫格导航，五个主页面切换并高亮当前标签。
2. 首页搜索按钮空值提示与城市关键词跳转到看世界。
3. 行程页「我的行程 / 全部订单」标签切换与提示。
4. 客服列表点击接入提示。
5. 看世界月份胶囊横向滚动与选中态切换。
6. 看世界搜索框按卡片标题本地过滤。
7. 看世界悬浮加号弹出发布内容面板（自定义 Modal）。
8. 滚动进入视口时元素渐显（IntersectionObserver，带兼容降级）。
9. 页面滚动时返回顶部按钮显示与平滑滚动。
10. 收藏夹功能：收藏或取消，数据写入 `localStorage`。
11. 城市输入框联想提示与日期最小值限制（通用组件）。
12. Toast 轻提示与自定义 Modal 弹窗。
13. 登录状态在浏览器本地保持。
14. `fetch()` 请求本地 Mock 接口，失败时自动切换到兜底数据。

## 六、重新生成数据与素材

```bash
python tools/generate_data.py     # 根据基础 JSON 生成详情数据与前端兜底数据
python tools/generate_images.py   # 重新生成 45 张本地 SVG 图片
python tools/generate_pages.py    # 重新生成 5 个 HTML 页面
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
