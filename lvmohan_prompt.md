# 提示词记录（lvmohan_prompt.md）

> 规则：每次向 AI 发出开发指令后追加记录，禁止覆盖已有内容。
> 格式：时间 | 提示词全文 | 大模型名称

---

## 记录 1

- 时间：2026-11-30 14:12
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
基于vibe coding的全栈项目的开发基本流程
（零） 安装node.js,24以上版本，尽量已安装cnpm。
（一）创建项目（文件夹），设立规则AGENTS.md
     修改给定提示词，也可自行设置提示词。
（二） 初始化项目。
提示词参考：
请初始化本项目：
1、 git init + .gitignore（排除 node_modules、.env）+ 首次提交
2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名：吕墨涵、学号：24005240119、项目名称：24005240119-吕墨涵、项目类别（自选、模仿），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。 
（三）运行和查看项目。
创建运行后台的bat文件，在根目录下。
（四）测试数据库链接（mysql数据库需要，sqllite不需要）。
创建database.html页面，输入用户名，密码，链接数据库，成功和错误都有提示。
```

---

## 记录 2

- 时间：2026-11-30 14:30
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
1. 项目选题
完成一个完整的网站的设计和实现，一人一题，可模仿已有网站、APP或小程序，也可自选题目。前端使用原生代码（HTML、CSS、JavaScript或TypeScript），后台可使用node.js、云平台、mock中的一种。PC端和移动端选择一种，不要求实现响应式设计。
2. 技术栈要求
允许：图表库（如ECharts）；Supabase或同类BAAS；Swiper。
允许：本地下载的iconfont字体文件及配套CSS，animate.css。
禁止：Vue、React、jQuery、Bootstrap、任何UI组件库、任何CSS框架；CDN在线引入的任何库。
3. 后端路径
路径A：真实后端加真实数据库，自选技术，需提供接口文档与数据库文档。
路径B：Supabase或同类BAAS，配合后端逻辑实现。
路径C：mock可用，但不作为推荐方案，部分评分项会受到影响。
二、项目要求
1. 前端页面数量不少于8页，后台管理页单独计算，不计入这8页，至少1页模仿已有实现或原型图。
2. 8页中必须包含：首页（一级页面）、栏目/列表页（二级页面）、内容/详情页（三级页面，须通过URL传参按id加载数据）、登录页、注册页、个人设置/我的，其余页面自选。
3. 资源：图片、图标、字体全部本地；图标优先使用自定义图标（如iconfont），使用不少于3处；不得使用带文字的截图充当页面图片。
4. 命名参考：CSS ID选择器、类选择器或JavaScript变量以本人姓或名的拼音开头（如zhang_main、yl_nav），全项目风格统一，网络发布的作品可不考虑该项要求。
5. JSON与接口：主数据（列表页、详情页）由JSON驱动，前端接口不少于5个，必须实现的接口：列表、详情、搜索，可考虑实现的接口：评论、点赞、收藏等。
6. JavaScript效果不少于6个（包括轮播图、tab选项卡、onscroll、本地存储、表单校验、搜索过滤或历史等效果中的至少3种）。不少于3处动画效果（包括canvas、transition、animation中的至少2种）。
7. 后台管理：实现登录注册。至少管理3个实体，每个实体具备增、删、改、查（列表），并包含搜索与分页；覆盖列表与详情主要内容；未登录访问管理接口须被拦截。包括仪表盘。
三、项目发布
二选一，git或网络平台发布。通过git的方式在GitHub或Gitee发布项目并可访问，不要求可在线访问。通过网络平台发布项目，要求数据库、后台、前端均在线发布，可用BAAS，可以在线访问。
四、提交物清单
1. 源码：前端加后端，静态资源本地，包括README(含本地运行步骤)、提示词记录、数据库文档（或JSON），不要提交node_modules。
2. 演示视频，MP4，1至3分钟。
3. 项目报告，包括Git链接或平台发布链接、原型稿或参考截图、提示词文件截图。
4.数据库导出文件（后台方向）或JSON文件（mock方向）或数据库说明文档（baas方向）
```

---

## 记录 3

- 时间：2026-11-30 14:32
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
路径A：真实后端加真实数据库，自选技术，需提供接口文档与数据库文档。要用这个
```

---

## 记录 4

- 时间：2026-12-03 13:52
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
老师让我们模仿一个APP 需要和APP一模一样 图标只能从icfont里面找 做的一模一样的
我想要做网易云音乐app 我选后端路径
路径A：真实后端加真实数据库，自选技术，需提供接口文档与数据库文档。
帮我先规划一下 项目
```

- 产出：项目总体规划（页面清单 10 个前台页 + 6 个后台页、接口映射、命名与图标方案、5 个里程碑）。

---

## 记录 5

- 时间：2026-12-03 13:57
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
要求有一个lim功能和一个算法  这些有吗
```

- 产出：确认两项均未实现；新增推荐算法模块（混合推荐：内容相似度 + Item-CF + 热度时间衰减）与 LLM 能力接口（AI 乐评、AI 找歌），共 6 个接口，并补入接口文档 3~8 条。

---

## 记录 6

- 时间：2026-12-03 14:52
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
/spec sk-********************************（硅基流动 API Key，已写入 backend/.env，此处隐去明文）
`https://github.com/seagullLMH/-.git`仓库
项目规划，生成规划文档，暂不实际开发项目，我的项目名称是网易云音乐的模仿与制作，根据评分标准规划项目开发文档。

要求有一个lim功能和一个算法  后端路径
路径A：真实后端加真实数据库，自选技术，需提供接口文档与数据库文档。图标只能从icfont里面找  做的一模一样的
```

- 产出：生成规划文档 `.trae/specs/plan-netease-cloud-music/`（spec.md 含 12 前台页 + 6 后台页规划、图标与静态资源方案、算法与 LLM 方案、20 项评分对照；tasks.md 14 个任务及依赖；checklist.md 十大类验收点），本阶段不写业务代码。

---

## 记录 7

- 时间：2026-12-03 15:06
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
curl --request POST \
  --url `https://api.siliconflow.cn/v1/chat/completions` \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -d '{
    "model": "deepseek-ai/DeepSeek-V4-Flash",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Hello, please introduce yourself."}
    ]
  }'硅基流动的deepseek-ai/DeepSeek-V4.1-Flash

图标只能从 iconfont 找这个意思是在iconfont 阿里巴巴矢量图标库这里面找
```

- 产出：实测 `deepseek-ai/DeepSeek-V4.1-Flash` 与 `deepseek-ai/DeepSeek-V4-Flash` 均 HTTP 200（密钥有效，无需改模型名），发现响应含 `reasoning_content`，故把 `maxTokens` 提升列入任务；修正 spec/tasks/checklist 中「图标来源 = iconfont.cn 阿里巴巴矢量图标库」的表述与验收点。

---

## 记录 8

- 时间：2026-12-03 16:40
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
我给你发网易云音乐app的截图  你能不能给我提取图标然后上传icon font  然后我再收藏图标使用可以吗
（附 12 张网易云音乐 App 界面截图：首页、搜索、搜索结果、我的、侧边抽屉、笔记、创建菜单、播放条）
```

- 产出：按截图逐屏比对重绘 54 个 24×24 单色图标（`iconfont/_build/icons.js` 为图形源），构建出 `lvmohan_iconfont.woff2/ttf`、`lvmohan_iconfont.css`、54 个 SVG、上传用 zip、图标总览页与使用说明；并用 resvg 对 SVG 与字体文件分别渲染校验。

---

## 记录 9

- 时间：2026-12-03 17:20
- 大模型：DeepSeek-V4.1-Flash
- 提示词全文：

```text
D:\HighInternetDesign\24005240119-吕墨涵\iconfont\lvmohan_iconfont_svg.zip 这是图标压缩包
D:\HighInternetDesign\24005240119-吕墨涵\iconfont\lvmohan_iconfont_preview.html
D:/HighInternetDesign/24005240119-吕墨涵/iconfont/README.md
（图标只能从 iconfont 阿里巴巴矢量图标库找）
```

- 产出：
  1. 补绘并重建图标字体：新增 home / user / robot / star / check / eye / chart / bell / refresh / repeat_one / video / mute 共 12 个图标，图标总数 66 个；`node iconfont/_build/build.js` 重新生成 SVG、woff2/ttf、CSS 与预览页。
  2. 图标接入改造：复制字体到 `frontend/fonts/`，重写 `js/lvmohan_icon.js`（逻辑名 → iconfont 类名映射，统一输出 `<i class="lvmohan_icon lvmohan-icon lvmohan-icon-xxx">`），删除临时 SVG 雪碧图，全部页面改用 `data-lvmohan-icon` 占位渲染。
  3. 完成前台 12 个页面：发现首页、歌单广场、歌单详情、歌曲详情、排行榜、每日推荐、搜索、AI 音乐助手、我的、登录、注册、项目导航（含 Canvas 声波、轮播、歌词滚动、黑胶旋转、localStorage 搜索历史、表单校验、滚动加载等效果）。
  4. 完成后台 6 个页面：登录、数据看板（ECharts 折线图 + 饼图）、歌曲管理、歌单管理、用户管理、评论管理（均含搜索、分页、增删改查、401 拦截）。
  5. 后端推荐接口补充 `audioUrl` 字段（`recommend/daily`、`similar`、`hot`），并在 `backend/lvmohan_interface.md` 追加修改记录。
  6. 浏览器实测：首页/排行榜/每日推荐/后台看板/歌曲管理/登录/我的/AI 找歌均正常，控制台无 error。
