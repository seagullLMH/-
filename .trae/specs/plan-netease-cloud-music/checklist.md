# Checklist — 网易云音乐模仿与制作

> 逐项核对，通过后勾选。任一项不通过 → 在 `tasks.md` 新增修复任务并重新验收。

## 一、页面与布局（评分项 1、5、7）

- [ ] 前台页面 ≥12 个：`index.html`、`playlist.html`、`playlist-detail.html`、`song-detail.html`、`rank.html`、`recommend.html`、`search.html`、`ai.html`、`login.html`、`register.html`、`profile.html`、`about.html`
- [ ] 后台页面 6 个：`admin/login.html`、`admin/index.html`、`admin/songs.html`、`admin/playlists.html`、`admin/users.html`、`admin/comments.html`
- [ ] 每个前台页面含页头、主体、页脚（底部 Tab），`<meta name="viewport" content="width=device-width, initial-scale=1.0">` 正确
- [ ] 全站 375×812 手机壳布局在 PC 浏览器居中显示，无横向滚动条与错位
- [ ] 主色 `#C20C0C`、字号层级、间距、圆角、阴影在各页面一致
- [ ] 首页与网易云音乐 App 首屏结构一致（搜索栏/金刚区/轮播/推荐歌单/底部 Tab/mini 播放器），并与参考截图逐区块对照通过
- [ ] 详情页通过 `location.search` 取 `lvmohan_id` 加载，切换 id 内容随之变化，详情内容多于列表项

## 二、目录、命名与规范（评分项 2、3）

- [ ] 前后端分离：`frontend/`（`css/js/images/fonts/audio/admin`）+ `backend/`（`config/controllers/routes/middlewares/utils`）
- [ ] 全项目文件名、目录名均为英文，无汉字文件名（上传的课程文档除外）
- [ ] CSS 类名、JS 变量/函数名均以 `lvmohan_` 开头，风格统一
- [ ] 每个新增文件头部含「姓名 / 学号 / 时间 / 大模型」注释块
- [ ] `AGENTS.md` 已补充移动端尺寸、iconfont 图标、导航入口（about.html）、禁外链约定
- [ ] `readme.md` 含项目概况、技术架构、目录结构、本地运行步骤、接口与算法说明

## 三、静态资源与图标（评分项 6）

- [ ] 图标全部来自阿里巴巴矢量图标库（iconfont.cn），`frontend/fonts/` 下存在 woff2/woff/ttf 与 `css/iconfont.css`，页面内无手写内联 SVG 图标
- [ ] 报告中附 iconfont.cn 图标项目页截图，图标清单可追溯到来源
- [ ] 使用 iconfont 图标的位置 ≥3 处（实际覆盖底部 Tab、播放器、操作栏、设置等 20+ 图标）
- [ ] 图片素材本地存放于 `frontend/images/`，封面/头像/轮播图均无文字，非截图贴图
- [ ] 音频素材本地存放于 `frontend/audio/`
- [ ] ECharts 为本地文件 `frontend/js/lib/echarts.min.js`
- [ ] 全仓无 `http(s)://` 外链资源、无 CDN、无 Vue/React/jQuery/Bootstrap/UI 库/CSS 框架

## 四、JS 效果与动画（评分项 8、9）

- [ ] 9 个 JS 效果全部可演示：轮播图、tab 选项卡、滚动监听、localStorage、表单校验、搜索过滤、分页/加载更多、播放器控制、点赞乐观更新
- [ ] 轮播支持自动播放与手动切换；搜索过滤有防抖与高亮；分页/加载更多可用
- [ ] 播放器支持播放/暂停、进度拖拽、上下曲、循环模式，刷新后状态可恢复
- [ ] 4 处动画可演示且覆盖 canvas、transition、animation 三类：Canvas 背景/频谱、卡片 hover 过渡、黑胶唱片旋转、点赞心形弹跳/骨架屏
- [ ] 动画不干扰操作（时长、缓动合理，无闪烁抖动）

## 五、数据与接口（评分项 10）

- [ ] 列表页数据来自 `/api/lvmohan/playlists`，详情页来自 `/api/lvmohan/songs/:id` 与 `/api/lvmohan/playlists/:id`，搜索来自 `/api/lvmohan/search`
- [ ] 前端实际调用接口 ≥5 个（含列表、详情、搜索），本次实现 ≥20 个
- [ ] 前端统一封装请求方法，自动携带 `Authorization: Bearer <token>`，统一解析 `{code,msg,data}`
- [ ] 接口均在 Network 面板可复现，响应 200 且数据与页面一致；错误信息 `console.error` 输出并 toast 提示
- [ ] 浏览器 F12 Network 截图已保存（列表/详情/搜索/推荐/AI/统计各一张）

## 六、登录注册与鉴权（评分项 11、12）

- [ ] 登录、注册页面各有自定义 CSS 表单与正则校验（账号、密码、确认密码、昵称）
- [ ] 注册密码由后端 bcrypt 加密存储（数据库中不可见明文）
- [ ] 登录成功后 token 写入 localStorage，刷新页面仍保持登录；退出后清除
- [ ] 未登录访问「我的」跳转登录页，登录后回跳原页面
- [ ] 清除管理员 token 后访问 `admin/*.html` 跳转后台登录页，调用 `/api/lvmohan/admin/stats` 返回 401

## 七、后台管理与图表（评分项 12、13）

- [ ] 4 个实体（歌曲、歌单、用户、评论）均具备列表、搜索、分页、新增、编辑、删除
- [ ] 管理字段覆盖前台列表与详情主要内容（名称、封面、歌手/创建者、分类、播放量、简介等）
- [ ] 仪表盘 4 张统计卡片 + 3 个图表（折线/饼图/柱状）均渲染成功，数据来自 `/admin/stats`
- [ ] 图表数据随数据库变化而变化，非写死；无「图表空白」或「数据不匹配」

## 八、算法与 LLM（评分项 14、18、19）

- [ ] `recommend.html` 展示推荐理由与三项得分（内容/协同/热度）构成，与接口返回数值一致
- [ ] `song-detail.html` 展示 Item-CF 相似歌曲及理由
- [ ] `rank.html` 展示热度衰减得分与排名
- [ ] `/api/lvmohan/ai/status` 返回 `lvmohan_configured=true`，模型 `deepseek-ai/DeepSeek-V4.1-Flash` 已实测可用（200），`maxTokens` ≥1000 避免思维链占满额度导致正文为空
- [ ] `ai.html` 的 AI 乐评、AI 找歌均可运行并返回真实结果，页面有 loading 与错误兜底
- [ ] 全仓检索确认 API Key 只出现在 `backend/.env`，未出现在前端、文档、日志、`AGENTS.md`

## 九、文档与流程记录（评分项 15、16）

- [ ] `lvmohan_prompt.md` ≥10 条记录，含时间、提示词全文、模型名称、产出
- [ ] `backend/lvmohan_interface.md` 覆盖全部对外接口，每条含路径、方法、请求参数示例、响应 JSON 示例
- [ ] `backend/lvmohan_database.md` 仅凭该文件可完整重建数据库，11 张表每表 ≥8 条测试数据
- [ ] 文档内容与实际代码/接口一致（参数名、字段名、路径无偏差）
- [ ] 报告按模板 13 个章节填写，含 Git 链接、App 参考截图与实现截图对照、提示词文件截图
- [ ] 演示视频 MP4、1~3 分钟、本人出镜或语音，含项目介绍/功能演示/技术亮点/AI 使用说明

## 十、发布与收尾（评分项 17）

- [ ] 远端仓库 `https://github.com/seagullLMH/-.git` 已关联并推送成功，仓库公开可 clone
- [ ] 提交次数 ≥3，按功能粒度拆分，commit message 使用 `feat/fix/docs` 前缀
- [ ] `.gitignore` 排除 `node_modules/`、`.env`、`*.log`，仓库无无关文件
- [ ] `start.bat` 可一键启动，`http://localhost:9119` 打开首页正常，重启后数据库数据不丢失
