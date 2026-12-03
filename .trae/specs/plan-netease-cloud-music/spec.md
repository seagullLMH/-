# 网易云音乐模仿与制作 — 项目规划 Spec

> 项目：`24005240119-吕墨涵` | 选题：网易云音乐的模仿与制作 | 所选端：移动端 | 后端路径：A（真实后端 + 真实数据库）
> 本文档为规划文档，本阶段不写业务代码，仅确定范围、结构、验收标准与评分对照。

## Why

课程三级项目要求交付一个完整可运行、可答辩、可评分的网站。当前仓库只完成了「地基 + 后端」：MySQL 11 张表与测试数据、约 50 个 `/api/lvmohan/**` 接口、混合推荐算法（`backend/utils/lvmohan_recommend.js`）、LLM 封装（`backend/utils/lvmohan_llm.js`，已指向硅基流动）。前端只有项目导航首页 `frontend/index.html` 与数据库连接测试页 `frontend/database.html`，**距离 20 项评分标准（100 分）仍有大量缺口**：8 个以上前台页面、6 个后台页面、图标方案不合规（现为手写内联 SVG，要求只能用 iconfont）、静态图片与音频全部缺失、LLM 与算法尚无前端承载页面、开发过程记录不足 10 条提示词。

本 Spec 的作用：把评分标准拆成可执行、可验收的开发任务，避免开发中途返工，并保证「页面一模一样」「图标只用 iconfont」「有一个 LLM 功能 + 一个算法」三项硬要求在方案层面先落地。

## What Changes

- **前端整体重建为移动端网易云音乐 App 仿制**（375×812 手机壳，PC 浏览器居中展示），红色主题、底部五 Tab、全局 mini 播放器。
- **前台 12 个页面**（必选 6 类全覆盖，详情页 2 个，均通过 URL 传参按 id 加载）：首页、歌单广场、歌单详情、歌曲播放详情、排行榜、每日推荐、搜索、AI 音乐助手、登录、注册、我的、关于与页面导航。
- **后台 6 个页面**（单独计分，不计入前台 8 页）：后台登录、仪表盘（ECharts，数据来自 `/admin/stats`）、歌曲管理、歌单管理、用户管理、评论管理。
- **图标方案改造**：全部页面图标改为阿里巴巴矢量图标库（iconfont.cn）的图标，以字体图标形式落地（本地 `fonts/` + `css/iconfont.css`），移除现有手写内联 SVG 图标；`iconfont/` 目录 14 个 SVG 与字体包同源，作为备份素材。
- **静态资源本地化**：本地生成无文字封面图、头像、轮播图，本地合成无版权短音频，本地引入 ECharts；**全站禁止 CDN、禁止 Vue/React/jQuery/Bootstrap/UI 库/CSS 框架**。
- **算法功能前端化**：每日推荐页展示推荐理由与三项子模型得分构成；歌曲详情页展示 Item-CF 相似歌曲；排行榜展示热度衰减得分。
- **LLM 功能前端化**：AI 音乐助手页（AI 乐评 + AI 找歌），密钥只在 `backend/.env`；校正 `LLM_MODEL` 为硅基流动平台实际可用模型。
- **规范补齐**：`AGENTS.md` 增加移动端与图标约定，首页导航职责迁移到 `about.html`；README 更新技术架构与运行步骤；`lvmohan_prompt.md` 补至 ≥10 条。
- **发布**：关联 `https://github.com/seagullLMH/-.git`，按功能粒度多次规范提交并推送公开仓库。
- **BREAKING**：`frontend/index.html` 语义变更——由「项目信息导航页」改为「网易云音乐首页」，原导航内容迁至 `frontend/about.html`；所有内联 SVG 图标下线。

## Impact

- 受影响能力（评分项 1~17，见下方对照表）：页面体系、目录结构、命名规范、视觉还原、静态资源与图标、列表与详情、JS 效果、动画、数据与接口、登录注册、后台管理、图表、LLM、过程记录、报告视频、发布。
- 受影响代码：
  - 前端：`frontend/*.html`（新增 11 个 + 改造 1 个）、`frontend/css/lvmohan_*.css`（公共 + 11 个页面样式）、`frontend/js/lvmohan_*.js`（公共请求/播放器/校验 + 各页面脚本）、`frontend/admin/*`（6 页）、`frontend/fonts/`、`frontend/images/`、`frontend/audio/`、`frontend/js/lib/echarts.min.js`
  - 后端：`backend/.env`（LLM_MODEL 校正）、`backend/lvmohan_interface.md`、`backend/lvmohan_database.md`（无结构变更时仅追加说明）、`AGENTS.md`、`readme.md`、`lvmohan_prompt.md`
  - 不改动：`backend/` 现有控制器、路由、中间件、数据表结构（后端能力已满足评分项 10/11/12/13/14）

## 页面规划

### 前台页面（12 页，必选 6 类全覆盖）

| # | 文件 | 页面名称 | 层级 | 主要内容 | 主要接口 |
| --- | --- | --- | --- | --- | --- |
| 1 | `index.html` | 首页 / 发现 | 一级 | 顶部搜索栏、轮播图、金刚区（每日推荐/排行榜/歌单/歌手）、推荐歌单九宫格、热歌榜、底部 Tab、mini 播放器 | `GET /banners`、`GET /playlists?lvmohan_recommend=1`、`GET /songs/hot`、`GET /recommend/daily` |
| 2 | `playlist.html` | 歌单广场（列表页） | 二级 | 标签 tab 分类筛选、歌单卡片流、加载更多/分页、关键词搜索过滤 | `GET /playlists`、`GET /playlists/tags`、`GET /search` |
| 3 | `playlist-detail.html` | 歌单详情 | 三级 | `?id=` 取 id、封面/标签/简介、曲目列表、播放全部、收藏、评论入口 | `GET /playlists/:lvmohan_id`、`POST /actions/toggle` |
| 4 | `song-detail.html` | 歌曲播放详情 | 三级 | `?id=` 取 id、黑胶唱片旋转、歌词滚动、点赞、评论列表与发表、相似歌曲（Item-CF）、AI 乐评入口 | `GET /songs/:lvmohan_id`、`GET /comments`、`POST /comments`、`GET /recommend/similar/:id` |
| 5 | `rank.html` | 排行榜 | 二级 | 热歌榜 Top50、热度得分与排名变化、播放 | `GET /recommend/hot`、`GET /songs?lvmohan_sort=hot` |
| 6 | `recommend.html` | 每日推荐（算法页） | 二级 | 口味标签、推荐理由、得分构成条形图（内容/协同/热度三项）、一键播放 | `GET /recommend/daily` |
| 7 | `search.html` | 搜索 | 二级 | 关键词实时过滤、搜索历史（localStorage）、热搜词、分类结果（歌曲/歌单/歌手）、AI 找歌入口 | `GET /search`、`GET /songs/search` |
| 8 | `ai.html` | AI 音乐助手（LLM 页） | 二级 | AI 乐评生成（选歌 → 生成文案，可换一批）、AI 找歌（自然语言 → 结果列表）、服务状态提示 | `GET /ai/status`、`POST /ai/review`、`POST /ai/search` |
| 9 | `login.html` | 登录 | — | 手机号/账号 + 密码、正则校验、密码显隐、错误提示、登录态写入 localStorage | `POST /auth/login` |
| 10 | `register.html` | 注册 | — | 昵称/账号/密码/确认密码、唯一性校验、密码强度条 | `POST /auth/register` |
| 11 | `profile.html` | 我的（个人中心） | — | 用户资料、tab（点赞/收藏/播放历史）、修改昵称与签名、退出登录、未登录引导 | `GET /auth/profile`、`PUT /auth/profile`、`GET /actions/my`、`GET /actions/history` |
| 12 | `about.html` | 关于与页面导航 | — | 项目信息（姓名/学号/项目名/类别）、全部前台与后台页面超链接、技术说明、数据库连接测试入口 | 无 |

> 页面导航入口统一放 `about.html`（原 `index.html` 职责迁移），`database.html` 保留并挂到 `about.html`。

### 后台页面（6 页，单独计分）

| # | 文件 | 页面名称 | 主要内容 |
| --- | --- | --- | --- |
| B1 | `admin/login.html` | 后台登录/注册 | 管理员登录、注册，token 存 localStorage |
| B2 | `admin/index.html` | 仪表盘 | 4 张统计卡片 + 近 7 日播放趋势折线图 + 分类占比饼图 + Top10 歌曲柱状图 + 最新评论（ECharts，数据全部来自 `/admin/stats`） |
| B3 | `admin/songs.html` | 歌曲管理 | 列表/搜索/分页/新增/编辑/删除（弹窗表单） |
| B4 | `admin/playlists.html` | 歌单管理 | 列表/搜索/分页/新增/编辑/删除 + 曲目编排 |
| B5 | `admin/users.html` | 用户管理 | 列表/搜索/分页/新增/编辑/删除/重置密码/启停用 |
| B6 | `admin/comments.html` | 评论管理 | 列表/搜索/分页/新增/编辑（审核状态）/删除 |

> 后台每页加载先校验 token，401 统一跳转 `admin/login.html`；所有管理接口由 `lvmohan_adminAuth` 拦截。

## 视觉与技术基线

- 尺寸：设计稿 375×812，页面在 PC 浏览器以居中 375px 手机壳呈现，`<meta name="viewport" content="width=device-width, initial-scale=1.0">`。
- 配色：主红 `#C20C0C`、强调红 `#EC4141`、页面底 `#F5F5F5`、播放页深色 `#1B1B1B`、文字 `#333/#666/#999`。
- 字体：系统字体栈 + iconfont 字体图标（`frontend/fonts/iconfont.woff2|woff|ttf` + `frontend/css/iconfont.css`，全部本地，来源 iconfont.cn 阿里巴巴矢量图标库）。
- 命名：CSS 类名、JS 变量/函数名、数据表名一律 `lvmohan_` 前缀；每个文件头部含「姓名 / 学号 / 时间 / 大模型」注释块。
- 资源：`frontend/images/`（covers / avatars / banners，本地生成、无文字）、`frontend/audio/`（本地合成短音频）、`frontend/js/lib/echarts.min.js`（本地）；**禁止任何 CDN 链接与框架库**。
- 接口：统一 `{ code, msg, data }`，`code=0` 成功；前端统一封装 `lvmohan_request`，携带 `Authorization: Bearer <token>`，401 统一拦截跳登录。

## 静态效果与动画清单

### JavaScript 效果（9 个，≥6）

| # | 效果 | 用途 | 触发方式 | 所在页面 |
| --- | --- | --- | --- | --- |
| 1 | 轮播图 | 首页 banner 自动/手动切换 | 定时器 + 点击指示点 + 触摸滑动 | index |
| 2 | tab 选项卡 | 歌单分类 / 我的页 tab / 后台侧栏 | 点击标签 | playlist、profile、admin |
| 3 | 滚动监听 | 顶部导航透明→吸顶、歌词行高亮 | `scroll` 事件 | index、song-detail |
| 4 | 本地存储 | 搜索历史、播放器状态、最近播放 | `localStorage` 读写 | search、profile |
| 5 | 表单校验 | 登录/注册/后台表单正则校验 | `submit` + `input` | login、register、admin |
| 6 | 搜索过滤 | 列表关键词实时过滤与高亮 | `input` 事件（防抖 300ms） | playlist、search |
| 7 | 分页 / 加载更多 | 歌单与后台表格分页 | 点击 / 触底 | playlist、admin |
| 8 | 播放器控制 | 播放暂停、进度拖拽、上下曲、循环模式、mini 播放器联动 | 点击 + `timeupdate` + 拖拽 | 全局 |
| 9 | 点赞/收藏乐观更新 | 心形图标即时反馈并回写接口 | 点击 | song-detail、playlist-detail |

### 动画（4 处，≥3，覆盖 canvas / transition / animation 三类）

| # | 类型 | 效果 | 触发条件 | 时长 / 缓动 |
| --- | --- | --- | --- | --- |
| 1 | canvas | 首页顶部与播放页背景粒子/频谱 | 页面加载 + `requestAnimationFrame` | 持续 60fps |
| 2 | transition | 卡片与封面悬停缩放、页面淡入 | `hover` / 加载完成 | 0.3s ease |
| 3 | animation | 黑胶唱片旋转、播放状态波纹 | 播放中 | 12s linear infinite |
| 4 | animation | 点赞心形弹跳、骨架屏 shimmer | 点击 / 数据加载中 | 0.4s ease-out、1.2s infinite |

## 算法与 LLM 方案

### 算法（已实现，前端呈现 + 报告讲解）

- 模块：`backend/utils/lvmohan_recommend.js`（纯函数）+ `lvmohan_recommend_controller.js`。
- 模型：混合推荐 = 0.50×内容相似度（余弦）+ 0.35×物品协同过滤（`|N(i)∩N(j)| / √(|N(i)|·|N(j)|)`）+ 0.15×热度衰减（半衰期 30 天）；冷启动退化为热度榜。
- 前端呈现：`recommend.html` 展示三项得分构成与推荐理由；`song-detail.html` 展示相似歌曲；`rank.html` 展示热度得分。

### LLM（已实现，前端呈现 + 密钥加固）

- 服务：硅基流动（`LLM_BASE_URL=https://api.siliconflow.cn/v1`），密钥仅存 `backend/.env`，前端仅调用后端 `/api/lvmohan/ai/**`。
- 模型：已实测 `deepseek-ai/DeepSeek-V4.1-Flash`（`.env` 当前值）与 `deepseek-ai/DeepSeek-V4-Flash` 均返回 200，密钥有效，无需改模型名。
- 注意：该模型返回体含 `reasoning_content`（思维链），`max_tokens` 会把推理 token 计入消耗，`backend/utils/lvmohan_llm.js` 默认 500 偏小，AI 乐评建议提到 ≥1000，避免正文被截断为空。
- 功能：AI 乐评（结合歌曲信息与真实热评生成文案）、AI 找歌（自然语言 → 分类/关键词 → 回查数据库）。
- 降级：无密钥或调用失败时后端自动走本地规则实现，接口不 500，前端提示「本地模式」。

## ADDED Requirements

### Requirement: 移动端前台页面体系
系统 SHALL 提供不少于 8 个前台页面，采用 375×812 移动端布局，每页包含页头（状态栏/搜索栏）、主体、页脚（底部五 Tab），并设置正确 viewport。

#### Scenario: 页面数量与结构达标
- **WHEN** 检查 `frontend/` 下前台 HTML
- **THEN** 存在 ≥12 个前台页面，含首页、列表页、详情页、登录页、注册页、我的，每页均含页头/主体/页脚与 viewport

#### Scenario: 全站视觉统一
- **WHEN** 依次打开任意两个前台页面
- **THEN** 主色、字号层级、间距、底部 Tab 与 mini 播放器位置一致，无错位或样式冲突

### Requirement: 页面高精度还原网易云音乐 App
系统 SHALL 至少 1 个页面（首页）按网易云音乐 App 高精度还原，并在报告中附参考截图与实现截图对照。

#### Scenario: 还原页可用
- **WHEN** 打开 `index.html`
- **THEN** 顶部搜索栏、轮播、金刚区、推荐歌单、底部 Tab、mini 播放器布局与原 App 一致，内容来自接口且非截图贴图

### Requirement: 图标全部来自 iconfont（阿里巴巴矢量图标库）
系统 SHALL 仅使用阿里巴巴矢量图标库（iconfont.cn）中的图标作为界面图标，字体文件与 CSS 全部本地，不使用 CDN，不使用带文字截图充当图片，不手绘 SVG 图标。

#### Scenario: 图标合规
- **WHEN** 检索前端源码中的图标引用
- **THEN** 图标均来自 iconfont.cn（以字体类 `iconfont lvmohan-icon-*` 呈现，字体文件位于 `frontend/fonts/`，样式表 `frontend/css/iconfont.css`），页面内无内联手写 SVG 图标、无 `http(s)://` 外链资源

#### Scenario: 图标来源可追溯
- **WHEN** 报告中说明图标方案
- **THEN** 附 iconfont.cn 图标项目页截图（图标名称清单与现有 `iconfont/` 目录 14 个 SVG 同源），可说明每个图标取自该平台

### Requirement: 数据驱动与接口调用
系统 SHALL 通过 `fetch` 调用不少于 5 个后端接口，必须包含列表、详情、搜索，并统一处理 `{code,msg,data}` 响应。

#### Scenario: 列表与详情数据来自数据库
- **WHEN** 访问歌单列表页与歌曲详情页
- **THEN** 列表数据来自 `/api/lvmohan/playlists`，详情页从 `location.search` 取 id 后请求 `/api/lvmohan/songs/:id`，刷新不同 id 呈现不同内容

#### Scenario: 统一错误处理
- **WHEN** 接口返回非 0 code 或 401
- **THEN** 前端 `console.error` 输出错误并展示 toast 提示，401 时跳转登录页并保留回跳地址

### Requirement: 登录注册与登录态保持
系统 SHALL 提供登录、注册页面与接口调用，含正则校验，token 存 localStorage 并随请求携带，密码由后端 bcrypt 加密存储。

#### Scenario: 登录态保持
- **WHEN** 登录成功刷新任意页面
- **THEN** 用户仍处于登录状态，`profile` 页正确展示昵称与统计

#### Scenario: 未登录拦截
- **WHEN** 未登录访问「我的」或发表评论
- **THEN** 前端跳转登录页，后端接口返回 `code=401`

### Requirement: 后台管理与仪表盘
系统 SHALL 提供后台登录与 4 个实体（歌曲、歌单、用户、评论）的增删改查、搜索、分页，并提供由真实统计接口驱动的 ECharts 仪表盘。

#### Scenario: 实体管理完整
- **WHEN** 在后台歌曲管理新增一首歌并搜索、翻页、编辑、删除
- **THEN** 每一步操作成功且有成功提示，列表数据与前台详情页同步变化

#### Scenario: 鉴权与图表
- **WHEN** 清除 localStorage 中的管理员 token 后访问 `admin/index.html` 或调用 `/api/lvmohan/admin/stats`
- **THEN** 页面跳转后台登录页，接口返回 401；带 token 时仪表盘图表渲染出真实数据

### Requirement: 推荐算法功能
系统 SHALL 在前端提供推荐算法的可见成果与解释，包括每日推荐、相似歌曲、热度榜。

#### Scenario: 推荐可解释
- **WHEN** 登录用户打开 `recommend.html`
- **THEN** 页面展示推荐列表、口味标签、推荐理由与三项子模型得分构成，且得分与接口返回一致

### Requirement: LLM 功能
系统 SHALL 通过后端调用大模型提供至少 1 项真实可用功能，密钥仅存在于后端环境变量。

#### Scenario: AI 乐评可运行
- **WHEN** 在 `ai.html` 选择歌曲并点击「生成乐评」
- **THEN** 页面在数秒内展示由 `/api/lvmohan/ai/review` 返回的文案，Network 面板中不含任何密钥

#### Scenario: 密钥缺失降级
- **WHEN** 后端未配置 `LLM_API_KEY` 或模型不可用
- **THEN** 接口返回本地规则生成的结果并在 `lvmohan_source` 标明来源，页面给出「本地模式」提示而非报错

### Requirement: 规范、记录与发布
系统 SHALL 满足命名前缀、文件头注释、`AGENTS.md`、README、提示词记录 ≥10 条、接口与数据库文档完整，并通过 Git 多次规范提交推送公开仓库。

#### Scenario: 提交与文档一致
- **WHEN** 查看 GitHub 仓库提交记录与 `lvmohan_prompt.md`、`backend/lvmohan_interface.md`、`backend/lvmohan_database.md`
- **THEN** 提交次数 ≥3 且按功能粒度拆分（`feat/fix/docs` 前缀），文档记录与实际代码/接口对应

## MODIFIED Requirements

### Requirement: 首页职责
`frontend/index.html` 由「项目信息导航页」改为「网易云音乐首页」，项目信息、全部页面导航、数据库连接测试入口统一迁移至 `frontend/about.html`；`AGENTS.md` 中「新建页面在 index.html 追加链接」的约定同步改为「在 about.html 追加链接」。

### Requirement: 图标实现方式
原页面内手写内联 SVG 图标一律替换为 iconfont 字体图标；`iconfont/` 目录 14 个 SVG 仅作为选题素材与备选，不再直接内联进页面。

## REMOVED Requirements

### Requirement: 项目导航首页卡片
**Reason**: 首页需还原网易云音乐 App，导航卡片破坏还原度。
**Migration**: 导航卡片整体迁移到 `frontend/about.html`，并在首页底部 Tab 的「关于」入口可达。

## 评分标准对照（20 项 × 5 分）

| # | 评分项 | 本项目落点 |
| --- | --- | --- |
| 1 | 网站总体设计 | 12 前台页 + 6 后台页，统一手机壳布局与页头/主体/页脚 |
| 2 | 网站目录结构 | 前后端分离、`css/js/images/fonts/audio/admin` 分类；README 含架构与运行步骤；全英文命名 |
| 3 | 项目规范与命名 | 全量 `lvmohan_` 前缀；`AGENTS.md` 补充移动端/图标约定；文件头注释四要素 |
| 4 | 页面相似度 | 首页 1:1 还原（报告中附 App 参考截图 + 实现截图对照） |
| 5 | 总体风格与美观度 | 统一红色主题、字阶与间距规范，自定义 CSS 全覆盖 |
| 6 | 静态资源与图标 | iconfont 字体图标 ≥3 类（实际 20+ 图标）；图片/音频/图表库全本地 |
| 7 | 列表与列表详情 | 歌单广场 → 歌单详情、歌曲详情，URL 传参按 id 加载，详情内容多于列表 |
| 8 | JavaScript 效果 | 9 个效果（轮播/tab/滚动监听/本地存储/校验/搜索过滤/分页/播放器/点赞） |
| 9 | 动画设计 | 4 处动画，覆盖 canvas + transition + animation |
| 10 | 数据与接口 | 路径 A：MySQL 11 表 + 50 接口；前端调用 20+ 接口，含列表/详情/搜索 |
| 11 | 登录与注册 | 两页两接口，正则校验，JWT + localStorage 保持，bcrypt 加密（高阶项已达成） |
| 12 | 后台管理 | 4 实体全 CRUD + 搜索 + 分页 + 鉴权拦截 |
| 13 | 图表设计 | ECharts 折线/饼图/柱状图，数据来自 `/admin/stats` |
| 14 | LLM 调用 | AI 乐评 + AI 找歌（硅基流动，密钥后端） |
| 15 | 开发过程记录 | prompt ≥10 条、接口文档 56 条、数据库文档可重建 + 每表 ≥8 条测试数据 |
| 16 | 演示视频与报告 | 按模板填 13 个章节，1~3 分钟 MP4 讲解 |
| 17 | 项目发布 | GitHub 公开仓库，按功能多次提交 |
| 18 | 扩展技术与效果 | 混合推荐算法（内容/协同/热度三模型融合）+ Canvas 频谱 + 全局播放器状态机 |
| 19 | 创新性与实用性 | 可解释推荐（展示得分构成与理由）+ AI 找歌自然语言检索 |
| 20 | 项目问答 | 关键实现（算法公式、鉴权流程、URL 传参、播放器状态）写入 README 备忘章节 |

## 不在本次范围

- 不修改后端数据表结构与既有接口语义（除 `LLM_MODEL` 配置校正）。
- 不做响应式适配（课程明确不要求，仅移动端 375 宽）。
- 不接入真实音乐版权音频，仅使用本地合成的短音频用于播放器演示。
- 不实现真实支付、私信、直播等与评分无关的模块。
