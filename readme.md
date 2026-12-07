# 24005240119-吕墨涵 · 网易云音乐的模仿与制作

- 学号：24005240119
- 姓名：吕墨涵
- 项目名称：网易云音乐的模仿与制作
- 项目类别：模仿（移动端 App，1:1 还原网易云音乐）
- 后端路径：路径 A（真实后端 + 真实数据库，含接口文档与数据库文档）
- Git 仓库：<https://github.com/seagullLMH/-.git>

## 一、项目简介

以网易云音乐 App 为原型，使用**原生 HTML / CSS / JavaScript**（无任何框架、UI 库、CDN）
还原移动端界面与交互，后端使用 **Node.js + Express + MySQL**，并在其中实现：

- **一个算法**：混合推荐算法（内容相似度 + Item-CF 协同过滤 + 热度时间衰减），并做前端可视化；
- **一个 LLM 功能**：接入硅基流动 `deepseek-ai/DeepSeek-V4.1-Flash`，实现「AI 乐评」与「AI 找歌（自然语言意图解析）」。

## 二、技术栈

| 层次 | 技术 |
| --- | --- |
| 前端 | 原生 HTML、CSS、JavaScript（Canvas 自绘动画、CSS 关键帧与过渡、localStorage） |
| 图表 | ECharts（本地文件 `frontend/js/lib/echarts.min.js`，非 CDN） |
| 图标 | iconfont.cn 图标项目生成的本地图标字体（`frontend/fonts/lvmohan_iconfont.woff2`） |
| 后端 | Node.js + Express（RESTful + MVC，端口 9119） |
| 数据库 | MySQL（11 张表，每表 ≥ 8 条业务测试数据） |
| 大模型 | 硅基流动 `deepseek-ai/DeepSeek-V4.1-Flash` |

## 三、页面清单

### 前台（移动端，375×812 手机壳）

| 页面 | 文件 | 说明 |
| --- | --- | --- |
| 发现首页 | `index.html` | 按 App 截图 1:1 还原：顶部频道、四张入口卡、歌曲三分页、横滑歌单轨道、漂浮胶囊播放器 |
| 歌单广场 | `playlist.html` | 极光 Canvas 头图、标签筛选、双列歌单卡片、滚动加载更多 |
| 歌单详情 | `playlist-detail.html?id=1` | 极光 + 模糊封面头图、收藏、播放全部、曲目列表（URL 传参） |
| 歌曲详情 | `song-detail.html?id=1` | 黑胶唱片旋转、歌词滚动、进度条、点赞、评论、相似歌曲、AI 乐评 |
| 排行榜 | `rank.html` | 热歌榜 / 新歌榜 / 最爱榜 / 热度算法榜 + Top10 热度 Canvas 条形图 |
| 每日推荐 | `recommend.html` | 极光头部 + 推荐结果 + 内容/协同/热度得分构成可视化 |
| 搜索 | `search.html` | 搜索历史（localStorage）、热搜榜、5 个实心快捷入口、涟漪 Canvas、关键词高亮 |
| AI 音乐助手 | `ai.html` | AI 乐评（打字机效果）、AI 找歌（意图卡片 + 结果） |
| 我的 | `profile.html` | 用户资料、黑胶 VIP 卡片、互动统计、最近播放、我喜欢的、设置 |
| 登录 / 注册 | `login.html` / `register.html` | 表单校验、密码可见、redirect 回跳 |
| 项目导航 | `about.html` | 粒子星轨 Canvas 头部、全部页面入口、技术栈、算法与 AI 说明、评分点对照 |
| 数据库测试 | `database.html` | 输入数据库账号密码测试连接 |

### 后台（PC 端）

| 页面 | 文件 | 说明 |
| --- | --- | --- |
| 后台登录 | `admin/login.html` | 管理员鉴权，未登录访问管理接口被拦截 |
| 数据看板 | `admin/index.html` | 统计卡片、近 7 日播放折线图、分类饼图、Top10、最新评论 |
| 歌曲管理 | `admin/songs.html` | 增删改查 + 搜索 + 分页 |
| 歌单管理 | `admin/playlists.html` | 增删改查 + 搜索 + 分页 + 歌单曲目编排 |
| 用户管理 | `admin/users.html` | 增删改查 + 搜索 + 分页 + 重置密码 + 启用禁用 |
| 评论管理 | `admin/comments.html` | 搜索 + 分页 + 审核状态切换 + 删除 |

## 四、算法与 LLM

### 1. 混合推荐算法（`backend/utils/lvmohan_recommend.js`）

最终得分 = 0.5 × 内容相似度 + 0.35 × 物品协同过滤（Item-CF） + 0.15 × 热度衰减得分

- 内容相似度：用户历史播放/点赞歌曲的「分类 + 歌手」偏好分布与候选歌曲的余弦相似度；
- Item-CF：基于「用户-歌曲」共现矩阵计算歌曲相似度，累加用户已互动歌曲的相似度；
- 热度衰减：`(播放量 + 5 × 点赞量) × e^(-λt)`，λ 对应 30 天半衰期，越新越热得分越高；
- 冷启动：无行为数据时降级为热度推荐，前端会提示「暂无足够听歌记录」。

前端在「每日推荐」页用条形图展示每首歌三项得分构成与推荐理由；「相似歌曲」接口使用 Item-CF。

### 2. LLM 能力（`backend/utils/lvmohan_llm.js`）

- `POST /api/lvmohan/ai/review`：AI 乐评，根据歌曲名/歌手/分类/歌词生成 200 字左右乐评；
- `POST /api/lvmohan/ai/search`：AI 找歌，把自然语言解析为 `{分类, 情绪, 关键词}` 再检索；
- 未配置 API Key 或调用失败时自动降级为本地模板，接口仍返回 `code: 0`，前端标注数据来源。

## 五、动画与交互效果

### 1. Canvas 自绘动画（`frontend/js/lvmohan_canvas.js`）

统一封装为一个模块，四个效果均支持 `devicePixelRatio` 自适应、尺寸变化重建、页面隐藏时暂停、
`prefers-reduced-motion` 降级：

| 效果 | 方法 | 使用页面 | 说明 |
| --- | --- | --- | --- |
| 流动极光 | `lvmohan_canvas.aurora()` | 歌单广场、歌单详情、每日推荐 | 多个径向渐变光斑沿三角函数轨迹漂移，`lighter` 叠加混合，形成缓慢流动的彩色光晕 |
| 粒子星轨 | `lvmohan_canvas.stars()` | 项目导航（关于） | 粒子漂移 + 近邻连线（距离越近越亮）+ 指针斥力，形成可交互的星座网络 |
| 数据条形 | `lvmohan_canvas.bars()` | 排行榜 | 读取后端真实播放量，柱体按 `easeOutCubic` 依次生长，顶端带流动高光 |
| 同心涟漪 | `lvmohan_canvas.ripple()` | 搜索 | 点击时向外扩散三层涟漪，作为输入反馈 |

### 2. CSS 动画

- `transition`：卡片悬浮上移、封面缩放、按钮按压、颜色过渡（全站 60+ 处）；
- `@keyframes`：`fadeUp` 列表入场（按 `--lvmohan_i` 逐项延迟）、`float` 唱片浮动、
  `breathe` 呼吸、`sheen` 排行榜头部流光扫过、`grow` 推荐得分条从左生长、`disc` 黑胶旋转；
- 动画方式覆盖 **Canvas 绘制 + CSS 过渡 + CSS 关键帧** 三类。

## 六、本地运行步骤

1. 环境：Node.js ≥ 18、MySQL 8（用户名 root / 密码 root）。
2. 安装依赖：

   ```bat
   cd backend
   cnpm i
   ```

   > 若 cnpm 不可用，改用 `npm i`。
3. 配置数据库连接（`backend/.env`，该文件不提交）：

   ```env
   DB_USER=root
   DB_PASSWORD=root
   DB_HOST=localhost
   DB_NAME=lvmohan_netease
   ```

   数据库表与测试数据可完全依据 `24005240119-吕墨涵-database.md` 重建，也可直接导入 `24005240119-吕墨涵.sql`；服务启动时会自动建表并补齐种子数据。
4. 配置大模型（可选，不配置则 AI 功能走本地模板）：

   ```env
   LLM_API_KEY=硅基流动的 API Key
   LLM_MODEL=deepseek-ai/DeepSeek-V4.1-Flash
   ```
5. 启动服务：双击根目录 `start.bat`，或执行

   ```bat
   cd backend
   node app.js
   ```

6. 访问：
   - 前台：<http://localhost:9119/index.html>
   - 项目导航：<http://localhost:9119/about.html>
   - 后台：<http://localhost:9119/admin/login.html>

## 七、测试账号

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 普通用户 | `lvmohan` | `123456` |
| 管理员 | `lvmohan_admin` | `123456` |

## 八、目录结构

```
24005240119-吕墨涵/
├── AGENTS.md                          # 项目开发规则
├── readme.md                          # 项目说明（本文件）
├── 24005240119-吕墨涵-prompt.md       # 提示词记录（14 条）
├── 24005240119-吕墨涵-interface.md    # 接口文档（含请求/响应示例）
├── 24005240119-吕墨涵-database.md     # 数据库文档（可完整重建）
├── 24005240119-吕墨涵.sql             # 数据库导出文件（11 张表 + 测试数据）
├── start.bat                          # 一键启动后台
├── iconfont/                          # 图标工程（图标源、构建脚本、SVG/字体产物、预览页）
├── frontend/                          # 前端（由 express.static 托管）
│   ├── index.html 等 12 个前台页面
│   ├── admin/                         # 后台 6 个页面
│   ├── css/                           # lvmohan_common.css + 各页面样式
│   ├── js/                            # 公共层（icon/request/ui/player）+ 各页面脚本
│   ├── fonts/                         # iconfont 图标字体与配套 CSS
│   ├── images/                        # covers / avatars / banners（本地图片）
│   ├── audio/                         # 8 段本地音频
│   └── database.html                  # 数据库连接测试
└── backend/                           # 后端
    ├── app.js                         # 服务入口（端口 9119）
    ├── config/                        # 数据库配置
    ├── controllers/                   # 前台 + admin 控制器
    ├── routes/                        # 路由（/api/lvmohan/*、/api/lvmohan/admin/*）
    ├── middlewares/                   # JWT 鉴权（用户 / 管理员）
    ├── utils/                         # 推荐算法、LLM、CRUD、异步包装
    └── .env                           # 数据库与大模型凭据（不提交）
```

## 九、开发规范（摘要）

- 类名、JS 变量/函数名、数据库表与字段一律以 `lvmohan_` 开头；
- 每个文件头部含「姓名 / 学号 / 时间 / 大模型」注释块；
- 统一响应格式 `{ code, msg, data }`，`code = 0` 为成功；
- 前端不得使用任何第三方库、框架、UI 库与 CDN 链接，图标仅来自 iconfont.cn 图标项目；
- 服务器返回的数据与错误信息统一输出到浏览器控制台。
