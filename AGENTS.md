# AGENTS.md

## 项目结构与技术栈

- 前端：`frontend/` 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录；`fonts/` 存放 iconfont 图标文件（如果有）
- 后端：`backend/` 目录，Node.js + Express，RESTful + MVC 风格，
  所有接口以 `/api/` 为前缀，端口固定为 `9119`，
  并以 `express.static` 托管 `frontend/` 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 `cnpm i 包名`；失败或超时则使用 `npm i 包名`
- 数据库：MySQL（用户名 root、密码 root）
- 数据库凭据写入 `backend/.env`（变量名：`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`），不得出现在代码或 AGENTS.md 中；`.env` 同时加入 `.gitignore`
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释

- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）一律以 `lvmohan_` 开头
- 每个文件头部包含注释块：

  姓名：【吕墨涵】 | 学号：【24005240119】 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）

- `24005240119-吕墨涵-prompt.md`（项目根目录）：每次向 AI 发出开发指令后，追加记录：时间 | 提示词全文 | 大模型名称
- `24005240119-吕墨涵-interface.md`（项目根目录）：每次创建或修改接口后，追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
- `24005240119-吕墨涵-database.md`（项目根目录）：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），要求仅凭此文件即可在新机器上完整重建数据库
- `24005240119-吕墨涵.sql`（项目根目录）：数据库导出文件，可直接导入重建
- 统一 JSON 响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功，非 0 表示失败

## 前端约定

- 页面形态：移动端 App（375×812 手机壳 `.lvmohan_phone`），禁止 PC 端布局作为前台页面
- 公共层固定复用，不得重写：`css/lvmohan_common.css`、`js/lvmohan_icon.js`、`js/lvmohan_request.js`（`lvmohan_api`）、`js/lvmohan_ui.js`（`lvmohan_ui`）、`js/lvmohan_player.js`（`lvmohan_player`）
- 每个页面独立一个 `css/lvmohan_<页面>.css` 与 `js/lvmohan_<页面>.js`；脚本加载顺序：icon → request → ui → player → 页面脚本
- 服务器返回的数据和错误信息输出到浏览器控制台（`console.log` / `console.error`）
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；文件名包含 `detail` 的页面除外
- 项目总导航页为 `frontend/about.html`（`index.html` 为发现首页，不再承担导航职责）

## 图标约定（iconfont）

- 所有图标只能来自 **iconfont.cn 阿里巴巴矢量图标库** 的图标项目，不得使用手写 SVG、图片图标或第三方图标库
- 图标工程位于 `iconfont/`：`_build/icons.js` 为图形源，`node _build/build.js` 生成 SVG、字体（woff2/ttf）、CSS 与预览页
- 产物复制到 `frontend/fonts/`（`lvmohan_iconfont.woff2`、`.ttf`、`.css`），页面 `<head>` 中先引入该 CSS
- 页面里只写占位 `<span data-lvmohan-icon="home"></span>`，由 `js/lvmohan_icon.js` 统一渲染；
  新增图标时在该文件 `lvmohan_ICON_MAP` 中登记「逻辑名 → iconfont 类名」，禁止在页面里直接拼接图标类名
