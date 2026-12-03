# lvmohan_iconfont · 网易云音乐界面图标

从 App 截图逐屏比对后重新绘制的 24×24 单色图标集，共 **54 个**。同一份源同时产出 SVG 与字体文件，所以「网页里看到的」和「iconfont 项目里的」是同一套图形。

## 目录说明

| 路径 | 用途 |
|---|---|
| `svg/` | 54 个图标源文件（24×24，纯 `path` 填充，可直接批量上传 iconfont.cn） |
| `lvmohan_iconfont_svg.zip` | 上面这些 SVG 的压缩包，专为 iconfont.cn 批量上传准备 |
| `lvmohan_iconfont.woff2` / `.ttf` | 本地字体，离线可用 |
| `lvmohan_iconfont.css` | `@font-face` + 54 个 `.lvmohan-icon-xxx` 类 |
| `lvmohan_iconfont.json` | unicode 映射表（iconfont.cn 格式） |
| `lvmohan_iconfont_preview.html` | 图标总览页，鼠标移上去看类名 |
| `_build/` | 构建脚本（`icons.js` 是图形源，`build.js` 出字体） |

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

## 怎么搬到 iconfont.cn（你要手动做的 5 步）

1. 登录 [iconfont.cn](https://www.iconfont.cn)，右上角「资源管理 → 我的项目 → 新建项目」，项目名填 `lvmohan_music`，字体类前缀填 `lvmohan-icon-`。
2. 进项目点「上传图标至项目」，把 `lvmohan_iconfont_svg.zip` 解压后的 54 个 SVG 全选拖进去（支持批量）。
3. 上传时图标名会带 `lvmohan-` 前缀，如 `lvmohan-play`，可保留，避免和平台已有图标重名。
4. 点「下载至本地」，得到 `iconfont.css` / `.woff2` / `.ttf`。
5. 把下载的 `iconfont.css` 里的 `@font-face` 那几行替换掉本项目 `lvmohan_iconfont.css` 顶部的 `@font-face`，并把字体文件覆盖进来。类名结构一致，**页面代码一行都不用改**。

这样项目里每个图标都是「从你自己的 iconfont 项目里生成」的，答辩时可以直接打开项目页面对应。

> 说明：图标依据 App 截图重绘，用于课程作业。不要公开发布或商用。

## 想改图 / 加图标

改 `_build/icons.js`（每个图标就是一个函数，用 `disc / seg / pl / loop / arc / rrRing` 拼），然后：

```bash
cd iconfont/_build
node build.js        # 重出 SVG + 字体 + CSS + 预览页
node verify-font.js  # 出一张字体渲染校验图
```

新增图标会按字母序自动分配 unicode（`\e001` 起），已有序号可能整体后移，所以**加完图标要重新上传一次 iconfont 项目**。
