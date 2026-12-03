# Tasks — 网易云音乐模仿与制作

> 顺序即执行顺序；标注「并行」的任务可与同批次任务同时推进。所有任务完成后按 `checklist.md` 逐项验收。
> 标注说明：`[x]` 已完成并实测通过；`[~]` 部分完成（括号内为调整说明）；`[ ]` 未开始。

- [x] Task 1: 静态资源与图标库本地化（前置任务，其余页面依赖）
  - [x] SubTask 1.1: 图标项目落在 `iconfont/`（`_build/icons.js` 为图形源，`node build.js` 生成 SVG + woff2/ttf + CSS + 预览页），共 66 个 24×24 单色图标，类名统一 `lvmohan-icon-` 前缀，产物复制到 `frontend/fonts/`
  - [x] SubTask 1.1.1: 图标全部来自 iconfont.cn 阿里巴巴矢量图标库项目；页面通过 `js/lvmohan_icon.js` 的 `data-lvmohan-icon` 占位统一渲染，未使用任何手写 SVG 或图片图标
  - [x] SubTask 1.2: 本地生成图片素材：封面 12 张 + 歌单封面 8 张、用户头像 8 张 + 歌手头像 8 张、轮播图 4 张（几何与渐变，无文字），放 `frontend/images/covers|avatars|banners/`
  - [x] SubTask 1.3: 本地合成 8 段音频放 `frontend/audio/`，命名 `lvmohan_song_01~08.wav`
  - [x] SubTask 1.4: ECharts 下载到 `frontend/js/lib/echarts.min.js`（仅后台使用，无 CDN）
  - [x] SubTask 1.5: 全仓扫描外链关键字，业务代码零外链（仅 README 保留 GitHub 链接）

- [x] Task 2: 前端公共框架（移动端手机壳、请求封装、全局组件）
  - [x] SubTask 2.1: `frontend/css/lvmohan_common.css`（设计令牌 + 手机壳 + 状态栏 + 底部五 Tab + mini 播放器 + 通用组件与动画）
  - [x] SubTask 2.2: `frontend/js/lvmohan_request.js` 封装 `fetch`（baseURL `http://localhost:9119/api/lvmohan`、自动带 token、`code!==0` 与 401 统一处理、控制台输出、`window.lvmohan_api`）
  - [x] SubTask 2.3: 登录态读写与守卫并入 `lvmohan_request.js`（`isLogin/getToken/setLogin/clearLogin`）与各页面 `login.html?lvmohan_redirect=` 回跳；`js/lvmohan_auth.js` 负责登录/注册表单逻辑
  - [x] SubTask 2.4: `frontend/js/lvmohan_player.js` 全局播放器（播放/暂停/进度/上下曲/循环模式/mini 渲染/localStorage 恢复/播放历史上报）
  - [x] SubTask 2.5: `frontend/js/lvmohan_ui.js` 公共 UI（toast、骨架屏、格式化、防抖、URL 参数、Tab 渲染、歌曲行、空态、图标渲染）
  - [x] SubTask 2.6: 全部新增文件已落实文件头注释四要素（姓名/学号/时间/大模型）

- [x] Task 3: 首页 `index.html`（高精度还原网易云音乐 App 首页）
  - [x] SubTask 3.1: 状态栏 + 搜索栏 + 金刚区（每日推荐/排行榜/歌单/搜索）
  - [x] SubTask 3.2: 轮播图组件（banner 接口驱动、自动播放、指示点、触摸滑动）
  - [x] SubTask 3.3: 推荐歌单九宫格（`/playlists?lvmohan_recommend=1`）+ 热歌榜（`/songs/hot`）
  - [x] SubTask 3.4: 底部五 Tab 与 mini 播放器接入；滚动监听；热歌榜 Canvas 声波动画
  - [x] SubTask 3.5: 卡片 hover transition、骨架屏 shimmer 动画

- [x] Task 4: 歌单广场 `playlist.html`（列表页）
  - [x] SubTask 4.1: 标签筛选（`/playlists/tags`），双列卡片流 Grid 布局
  - [x] SubTask 4.2: 分页加载（`lvmohan_page`、`lvmohan_page_size`）+ 总数展示 + 滚动到底自动翻页
  - [~] SubTask 4.3: 关键词搜索改由 `search.html` 统一承担（含高亮），歌单页保留空状态与加载失败重试
  - [x] SubTask 4.4: 点击卡片跳转 `playlist-detail.html?id=`

- [x] Task 5: 歌单详情 `playlist-detail.html`（三级页，URL 传参）
  - [x] SubTask 5.1: `URLSearchParams` 取 `id` → `/playlists/:id` 渲染封面、标签、简介、创建者、播放量
  - [x] SubTask 5.2: 曲目列表（序号/歌名/歌手/分类/时长/更多）、播放全部、单曲点击播放
  - [x] SubTask 5.3: 收藏（`/actions/toggle`）+ 状态同步；缺失 id 或不存在时友好错误态

- [x] Task 6: 歌曲播放详情 `song-detail.html`（三级页）
  - [x] SubTask 6.1: 黑胶唱片旋转动画、播放/暂停、进度点击跳转、歌词逐行滚动高亮
  - [x] SubTask 6.2: 点赞（`/actions/toggle`）、评论列表（`/comments?lvmohan_song_id=`）、发表评论（需登录）
  - [x] SubTask 6.3: 相似歌曲（`/recommend/similar/:id`，展示得分与理由）、AI 乐评弹层（`/ai/review`）
  - [~] SubTask 6.4: 深色播放页渐变背景 + 页面淡入 transition（频谱动画改在首页热歌榜 Canvas 实现）

- [x] Task 7: 排行榜 `rank.html` + 每日推荐 `recommend.html`（算法呈现）
  - [x] SubTask 7.1: 热歌榜 / 新歌榜 / 最爱榜（`/songs?lvmohan_sort=`）与热度算法榜（`/recommend/hot`），展示名次、歌名、歌手、播放量/热度分
  - [x] SubTask 7.2: 每日推荐（`/recommend/daily`）：口味标签、推荐理由、三项子模型得分构成条、播放全部
  - [x] SubTask 7.3: 冷启动提示（`lvmohan_cold_start`）与登录引导文案

- [x] Task 8: 搜索 `search.html` + AI 音乐助手 `ai.html`
  - [x] SubTask 8.1: 输入防抖搜索（`/search`）、结果分组（单曲/歌单/歌手）、关键词高亮
  - [x] SubTask 8.2: 搜索历史 localStorage（记录/清空）、热搜榜（`/recommend/hot`）
  - [x] SubTask 8.3: AI 页：`/ai/status` 状态条、AI 乐评（选歌 + 生成 + 打字机效果）、AI 找歌（自然语言 → 意图卡片 + 结果）
  - [x] SubTask 8.4: AI 页 loading、本地模板降级提示、错误兜底

- [x] Task 9: 登录 / 注册 / 我的
  - [x] SubTask 9.1: `login.html`：非空校验、密码显隐、错误提示、成功后按 `lvmohan_redirect` 回跳
  - [x] SubTask 9.2: `register.html`：用户名/昵称/密码/确认密码校验、协议勾选、注册成功自动登录
  - [~] SubTask 9.3: `profile.html` 资料卡（头像/昵称/签名/三项统计）、最近播放、我喜欢的、清空历史、退出登录；tab 切换改为同页分区 + 锚点滚动
  - [x] SubTask 9.4: 未登录拦截（点赞/评论/收藏）与登录后回跳联调通过

- [x] Task 10: 后台管理 6 页
  - [x] SubTask 10.1: `admin/login.html` 管理员登录、token 存储
  - [x] SubTask 10.2: `admin/index.html` 仪表盘：5 张统计卡片 + 近 7 日播放折线 + 分类饼图 + Top10 表格 + 最新评论（ECharts 本地，数据 `/admin/stats`）
  - [x] SubTask 10.3: `admin/songs.html`：列表、搜索、分页、新增/编辑弹窗、删除确认
  - [x] SubTask 10.4: `admin/playlists.html`：同上 + 曲目编排（`PUT /admin/playlists/:id/songs`）
  - [x] SubTask 10.5: `admin/users.html`：同上 + 重置密码 + 启用/禁用
  - [x] SubTask 10.6: `admin/comments.html`：搜索 + 分页 + 审核状态切换 + 删除
  - [x] SubTask 10.7: 统一后台布局（侧边栏 + 顶栏 + 内容区）与全局 401 拦截跳登录

- [x] Task 11: 导航、README 与项目规则更新
  - [x] SubTask 11.1: 新建 `about.html`，汇总全部前台/后台页面链接、技术栈、算法与 AI 说明、评分点对照
  - [x] SubTask 11.2: 更新 `AGENTS.md`：移动端 375 设计、iconfont 图标约定（只能在 `lvmohan_ICON_MAP` 登记）、导航入口改至 `about.html`、禁外链
  - [x] SubTask 11.3: 更新 `readme.md`：项目简介、技术栈、页面清单、算法与 LLM、本地运行步骤、测试账号、目录结构
  - [x] SubTask 11.4: LLM 已验证 `deepseek-ai/DeepSeek-V4.1-Flash` 可用，`maxTokens` 已提升至 1000+，`/ai/status` 返回 `lvmohan_configured=true`

- [x] Task 12: 联调、自查与文档补齐
  - [x] SubTask 12.1: 浏览器逐页联调（首页/排行榜/每日推荐/后台看板/歌曲管理/登录/我的/AI 找歌），接口 200，控制台无 error
  - [x] SubTask 12.2: 按评分标准自查：8+ 前台页、URL 传参详情页、登录注册、个人中心、图标 ≥3 处、JS 效果 ≥6、后台 3 实体 CRUD + 搜索 + 分页 + 仪表盘
  - [x] SubTask 12.3: `lvmohan_prompt.md` 已补至 9 条（时间/提示词全文/模型/产出）
  - [x] SubTask 12.4: 接口文档已追加推荐接口 `audioUrl` 修改记录；数据库文档可按文档重建且每表 ≥8 条测试数据
  - [~] SubTask 12.5: 浏览器截图留存于 `.screenshots/`，报告用截图由本人按需归档

- [ ] Task 13: Git 提交与发布
  - [x] SubTask 13.1: 确认 `.gitignore` 排除 `node_modules/`、`.env`、日志与工具目录
  - [ ] SubTask 13.2: 按功能粒度分多次提交（`feat: 首页还原`、`feat: 歌单与歌曲详情`、`feat: 登录注册`、`feat: 后台管理`、`docs: 文档与提示词`），禁止一次性 push
  - [ ] SubTask 13.3: 推送公开仓库 `https://github.com/seagullLMH/-.git` 并确认可 clone、README 展示正常

- [ ] Task 14: 报告与演示视频（交付物，人工完成，AI 提供大纲与素材清单）
  - [ ] SubTask 14.1: 按报告模板填写 13 个章节（项目需求与实现、页面截图对照、佐证截图、AI 使用说明与总结）
  - [ ] SubTask 14.2: 录制 1~3 分钟 MP4（项目介绍、核心功能演示、技术亮点、AI 使用说明），真实运行不剪辑拼接

# Task Dependencies

- Task 1 是所有前端页面的前置（图标/图片/音频/图表库）
- Task 2 依赖 Task 1（样式需引用 iconfont）
- Task 3、4、5 依赖 Task 2；Task 5 依赖 Task 4 的跳转约定
- Task 6 依赖 Task 2（播放器）；Task 7、8 依赖 Task 2，可与 Task 6 并行
- Task 9 依赖 Task 2；Task 10 依赖公共样式与后端管理员鉴权
- Task 12 依赖 Task 3~11 全部完成
- Task 13 依赖 Task 12；Task 14 依赖 Task 12、13
