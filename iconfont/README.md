# lvmohan_iconfont · 网易云音乐界面图标

从 App 截图逐屏比对后重新绘制的 24×24 单色图标集，共 **66 个**。已上传至 iconfont.cn 项目 `lvmohan_music`，项目内 66/66 全部到位；项目导出的字体包已接回本项目（见下文「字体来源」）。

## 目录说明

| 路径 | 用途 |
|---|---|
| `iconfont_download/` | 从 iconfont.cn 项目下载的原始字体包（`iconfont.css` / `.woff2` / `.ttf` / `.json` / `demo_index.html`），留档证明来源 |
| `upload/` | **上传 iconfont.cn 用这份**。已按平台要求处理过格式（`#000000` 实色、弧线转贝塞尔、去掉多余属性） |
| `batches/批次1~6/` | **上传时进这些文件夹**。每批 ≤12 个 SVG，平台一次最多 20 个；进文件夹 `Ctrl+A` 全选拖进去即可 |
| `svg/` | 66 个图标源文件（24×24，`currentColor` 版本，适合页面内直接 `<img>` 或内联） |
| `lvmohan_iconfont.woff2` / `.ttf` | 项目实际使用的字体 = **iconfont.cn 项目导出的原始文件** |
| `lvmohan_iconfont.css` | `@font-face` + 66 个 `.lvmohan-icon-xxx` 类（类名由本地生成，见「字体来源」） |
| `lvmohan_iconfont.json` | 类名与码位映射表 |
| `lvmohan_iconfont_preview.html` | 图标总览页，鼠标移上去看类名 |
| `_build/` | 构建脚本（`icons.js` 是图形源，`build.js` 出字体，`adopt-download.js` 接管平台字体） |

## 字体来源（重要）

项目里的字体文件来自 iconfont.cn 项目 `lvmohan_music`，不是本地自己生成的。

但平台生成的类名不能用：iconfont 的「FontClass 前缀」字段有长度上限，`lvmohan-icon-`（12 个字符）存不进去，会被截成 `lvmoha` 之类，类名变成 `.lvmohalvmohan-user` 这种畸形。

所以做法是：只从平台导出的 `iconfont.css` 里取「图标名 → 码位」的映射，类名重新生成为本项目规范形式 `.lvmohan-icon-xxx`，字体文件（woff2 / ttf）原样复制过来，**字形和码位与平台完全一致**。

```html
<i class="lvmohan-icon lvmohan-icon-play"></i>
```

改图标后的正确流程（顺序不能反）：

```bash
cd iconfont/_build
node build.js            # 1. 由 icons.js 生成 SVG + 本地字体（供预览）
node prepare-upload.js   # 2. 生成 upload/ 与 batches/批次1~6
# 3. 手动把 batches/ 里的 SVG 传回 iconfont.cn 项目，重新「下载至本地」覆盖 iconfont_download/
node adopt-download.js   # 4. 接管新下载的字体，重出 css + json
node verify-download.js  # 5. 用平台 TTF 渲染 66 个字形核对
```

> 只想改页面样式、不动图标时，跑 1、2 会覆盖 `lvmohan_iconfont.css` 与字体文件，把平台版换成本地自制版。**别跑**，或者跑完再执行第 4 步恢复。

## 图标清单

**导航 / 通用**
`menu` 汉堡菜单 · `search` 搜索 · `back` 返回 · `forward` 前进 · `chevron-down` 下拉 · `chevron-right` 右箭头 · `more` 更多 · `close` 关闭 · `plus` 加号 · `minus` 减号 · `scan` 扫一扫

**搜索页快捷入口**
`artist` 歌手 · `genre` 曲风 · `rank` 排行榜 · `recognize` 识曲 · `audiobook` 听书 · `trash` 删除

**我的页 / 侧边抽屉**
`message` 我的消息 · `cloud` 云贝 · `dress` 装扮中心 · `bulb` 创作者中心 · `clock` 最近播放 · `timer` 定时关闭 · `shop` 商城 · `ticket` 云村有票 · `flame` 云推歌 · `headset` 我的客服 · `settings` 设置 · `grid` 更多应用 · `edit` 编辑资料 · `image` 更换封面 · `lock` 隐私设置 · `card` 音乐卡片 · `share` 分享 · `download` 本地下载 · `vip` 会员 · `feedback` 意见反馈

**播放器**
`play` 播放 · `pause` 暂停 · `prev` 上一首 · `next` 下一首 · `repeat` 循环 · `shuffle` 随机 · `playlist` 播放列表 · `volume` 音量 · `note` 音符 · `heart` 收藏 · `comment` 评论 · `info` 信息 · `mic` 麦克风

**创建菜单**
`add-playlist` 创建歌单 · `sparkle` 灵感 · `together` 一起听 · `post` 发布笔记

## 本地怎么用

```html
<link rel="stylesheet" href="./iconfont/lvmohan_iconfont.css">
<i class="lvmohan-icon lvmohan-icon-play"></i>
```

图标是字体，颜色直接继承 `color`，大小用 `font-size`：

```css
.lvmohan-tabbar .lvmohan-icon { font-size: 22px; color: #8a8a8a; }
.lvmohan-tabbar .is-active .lvmohan-icon { color: #ec4141; }
```

## iconfont.cn 项目情况（已完成）

项目名 `lvmohan_music`，66 个图标已全部上传到位（批次 1~6 均成功，无重名跳过）。

1. 登录 [iconfont.cn](https://www.iconfont.cn)，右上角「资源管理 → 我的项目 → 新建项目」，项目名填 `lvmohan_music`。
2. 进项目点「上传图标至项目」，它的框**只认单个 `.svg` 文件，压缩包拖不进去**。打开 `batches/批次1` 文件夹，`Ctrl+A` 全选 12 个 SVG，整批拖进上传框；传完一批再进下一批，直到 `批次6`。
3. 上传时图标名会带 `lvmohan-` 前缀，如 `lvmohan-play`，避免和平台已有图标重名。
4. 点「下载至本地」，得到 `iconfont.css` / `.woff2` / `.ttf`，存到 `iconfont_download/`。
5. 执行 `node _build/adopt-download.js`，自动生成 `lvmohan_iconfont.css`（66 条 `.lvmohan-icon-xxx`）并覆盖字体文件。**不要直接手改平台那份 css**，它的类名带畸形前缀。

> 前缀字段留空的话，平台类名就是 `.lvmohan-xxx`；填 `lvmohan-icon-` 会被截断。本项目不依赖平台类名，避免了这个限制。

这样项目里每个图标都是「从你自己的 iconfont 项目里生成」的，答辩时可以直接打开项目页面对应。

> 说明：图标依据 App 截图重绘，用于课程作业。不要公开发布或商用。

## 上传失败怎么排查

按下面顺序试，基本能在前三步解决：

| 现象 | 原因 | 处理 |
|---|---|---|
| 拖进去没反应 / 提示格式错误 | 平台不认 `fill="currentColor"` | 用 `upload/` 目录里的版本（已是 `#000000`） |
| 拖进去一堆，只成功几个或直接失败 | 单次上传上限 20 个 | 用 `batches/批次1~6`，每批 12 个 |
| 拖压缩包进去没反应 | 上传框只收 `.svg` 文件 | 先解压，或直接进 `batches/批次N` 全选 SVG |
| 提示「图标已存在」 | 同名图标已在该项目里 | 上传前删掉项目里的旧图标，或新建项目重传 |
| 单个传得上去、一批就失败 | 路径节点太多，解析超限 | 已重做：弧线改为「整条环形带」，最大单文件从 19.5 KB 降到 5.3 KB |
| 上传成功但图标是空白的 | SVG 只有描边没有填充（`stroke`） | 本套图标全是填充路径，不会出现；若自行加图标请先转轮廓 |
| 图标形状变形、圆变成方块 | 解析器处理圆弧 `A` 命令出错 | 用 `upload/` 版本（弧线已转成贝塞尔 `C`） |

**最快的判断方法**：先只上传 `upload/lvmohan-play.svg` 这**一个**文件（已验证可以传成功）。

- 单个也失败 → 是格式或账号问题（换 `upload/` 版本再试；仍失败就换浏览器 / 清缓存 / 退出重登）
- 单个成功、一批失败 → 就是数量或体积问题，按批次来

> 补充：早期版本把圆弧拆成 22 段胶囊线拼接，最重的 `lvmohan-eye.svg` 有 3400 个坐标点、18 KB 路径，占用节点过多时平台会整体判失败。现已改为「一条外弧 + 一条内弧」的环形带，节点数降一个数量级，曲线也更顺。

重新生成上传文件与分批文件夹：

```bash
cd iconfont/_build
node prepare-upload.js   # 生成 upload/ 下的 66 个 SVG，并刷新 batches/批次1~6
```

## 想改图 / 加图标

改 `_build/icons.js`（每个图标就是一个函数，用 `disc / seg / pl / loop / arc / rrRing` 拼），然后：

```bash
cd iconfont/_build
node build.js        # 重出 SVG + 字体 + CSS + 预览页
node verify-font.js  # 出一张字体渲染校验图
```

新增图标会按字母序自动分配 unicode（`\e001` 起），已有序号可能整体后移，所以**加完图标要重新上传一次 iconfont 项目**。

## 批次 7：搜索页 5 个图标重绘（2026-12-07）

参考搜索页截图后，发现 `artist / genre / rank / recognize / audiobook` 五个图标与实际 App 不符
（原先是线性描边，实际是实心；`rank` 原为三根柱子，实际是「1CO」字形），已全部重画：

| 图标 | 实际图形 |
| --- | --- |
| `artist` 歌手 | 实心圆头 + 上圆下方的肩，肩中央钥匙孔镂空 |
| `genre` 曲风 | 实心八瓣花，中心镂空一个八分音符 |
| `rank` 排行榜 | 「1」+ 开口朝右的「C」+ 圆环「O」 |
| `recognize` 识曲 | 实心话筒 + U 形托架 + 短杆 |
| `audiobook` 听书 | 实心书壳（顶部 V 缺口、底部书脊）+ 三条书缝 |

上传文件在 `batches/批次7_搜索页图标/`（5 个 svg + 上传说明）。

### 踩坑：nonzero 绕数与镂空

`icons.js` 用 `fill-rule="nonzero"` 把多个图元并成一条路径，因此：

1. **重叠的加法图元绕数是 +2**，此时挖洞（-1）只能抵消一层，洞会被重新填实。
   → 花朵这类「多个圆叠加」的图形，改用 `silhouette()` 按角度采样出**单一外轮廓**，再挖洞。
2. **两处镂空相互重叠时绕数为 -2**，nonzero 判定非零，同样会被填实。
   → 音符拆成「符头圆 + 符干矩形 + 符尾三角」，三块**只相切不重叠**。
3. **镂空超出外形边界时**，外部区域绕数为 -1，会被反向填实。
   → 顶部 V 缺口这类开口，直接写进外轮廓路径，不要用外部图形去挖。
