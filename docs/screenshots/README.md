# 页面还原对照图

参考图为网易云音乐 App 界面截图，实现图为本项目在 520×手机视口下的实际运行截图
（Edge headless 抓取，`--virtual-time-budget=9000` 确保入场动画播放完毕）。

## 一、参考图（网易云原图）

| 文件 | 页面 | 说明 |
| --- | --- | --- |
| `ref-01-home-cards.jpg` | 首页顶部 | 状态栏、四个内容入口卡 |
| `ref-02-home-playlist.jpg` | 首页歌单区 | 歌单卡片排布 |
| `ref-03-home-rank.jpg` | 首页排行榜 | 排行卡片样式 |
| `ref-04-home-banner.jpg` | 首页含 banner | **未采用**：为保持卡片区完整高度，本项目去掉了活动 banner |
| `ref-05-search.jpg` | 搜索页空态 | 搜索框与五个快捷入口 |
| `ref-06-search-result.jpg` | 搜索结果 | 艺人/歌曲/歌单分区 |

## 二、实现图（本项目）

| 文件 | 对应页面 | 与参考图关系 |
| --- | --- | --- |
| `impl-01-home.png` | 首页 | 对齐 `ref-01`，1:1 还原 |
| `impl-02-playlist.png` | 歌单广场 | 双列卡片 |
| `impl-03-search.png` | 搜索页 | 对齐 `ref-05`，五个快捷入口图标 |
| `impl-04-recommend.png` | 每日推荐 | 需登录后查看得分明细 |
| `impl-05-song-detail.png` | 歌曲详情 | 由列表进入，URL 传参 |
| `impl-06-about.png` | 项目导航 | Canvas 粒子星轨头图 |
| `impl-07-login.png` | 用户登录 | |
| `impl-08-register.png` | 用户注册 | |
| `impl-09-ai.png` | AI 助手 | LLM 乐评与找歌 |
| `impl-10-admin-dashboard.png` | 后台看板 | ECharts 三图 |
| `impl-11-admin-songs.png` | 后台歌曲管理 | 搜索、分页、增删改查 |

> 说明：首页之外的页面按"同风格高保真"实现，未逐像素对齐参考图；后台管理为自建界面，
> 网易云无对应可参考页面。参考图仅用于首页 1:1 与搜索页图标还原。
