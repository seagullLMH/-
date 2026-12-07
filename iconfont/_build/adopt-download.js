/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：把 iconfont.cn 下载回来的字体包「接管」进项目。
 *
 * 背景：iconfont 的「FontClass 前缀」有长度上限，`lvmohan-icon-` 存不进去，
 *       会被截断成畸形类名（.lvmohalvmohan-user）。所以不采用平台生成的类名，
 *       而是只从它的 css 里取「图标名 → 码位」的映射，重新生成本项目风格的类名：
 *         .lvmohan-icon         基础类（字体族、字形平滑）
 *         .lvmohan-icon-play    具体图标
 *       字体文件（woff2 / ttf）直接复制过来，字形与码位保持平台原样。
 *
 * 输入：../iconfont_download/iconfont.css + iconfont.woff2 + iconfont.ttf
 * 输出：../lvmohan_iconfont.css / .woff2 / .ttf / .json
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DL = path.join(ROOT, 'iconfont_download');

const css = fs.readFileSync(path.join(DL, 'iconfont.css'), 'utf8');

// 取「图标名 → 码位」，忽略畸形前缀的影响（正则只认 lvmohan- 开头的那段）
const entries = [];
const re = /\.(?:[a-z0-9-]*?)(lvmohan-[a-z0-9-]+):before\s*\{\s*content:\s*"\\([0-9a-fA-F]+)"\s*;?\s*\}/g;
let m;
while ((m = re.exec(css))) {
  entries.push({ name: m[1], code: m[2].toLowerCase() });
}

if (!entries.length) {
  console.error('没解析到任何图标，检查 iconfont_download/iconfont.css');
  process.exit(1);
}

// 与本地图标源比对，确保数量与名称一致（防止上传时漏了或多了）
const ICONS = require('./icons.js');
const localNames = Object.keys(ICONS)
  .filter((k) => typeof ICONS[k] === 'function' && !k.startsWith('__'))
  .map((k) => 'lvmohan-' + k.replace(/_/g, '-'))
  .sort();
const remoteNames = entries.map((e) => e.name).sort();

const missing = localNames.filter((n) => !remoteNames.includes(n));
const extra = remoteNames.filter((n) => !localNames.includes(n));
console.log(`下载字体里共 ${entries.length} 个图标；本地源 ${localNames.length} 个`);
if (missing.length) console.log('  平台缺失：', missing.join(', '));
if (extra.length) console.log('  平台多出：', extra.join(', '));

// 复制字体文件（覆盖本地自制版本，从此以平台字体为准）
['iconfont.woff2', 'iconfont.ttf'].forEach((f) => {
  fs.copyFileSync(path.join(DL, f), path.join(ROOT, f === 'iconfont.woff2' ? 'lvmohan_iconfont.woff2' : 'lvmohan_iconfont.ttf'));
});

// 生成项目 CSS
const rules = entries
  .slice()
  .sort((a, b) => a.name.localeCompare(b.name))
  .map((e) => `.lvmohan-icon-${e.name.replace('lvmohan-', '')}:before {\n  content: "\\${e.code}";\n}`)
  .join('\n\n');

const out = `/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：本项目图标字体。字体文件由 iconfont.cn 项目 lvmohan_music 导出，
 *       类名统一为 .lvmohan-icon-xxx（平台前缀字段有长度上限，故未使用平台生成的类名）。
 *
 * 用法：<i class="lvmohan-icon lvmohan-icon-play"></i>
 */

@font-face {
  font-family: "lvmohan_iconfont";
  src: url("./lvmohan_iconfont.woff2") format("woff2"),
       url("./lvmohan_iconfont.ttf") format("truetype");
  font-weight: normal;
  font-style: normal;
  font-display: block;
}

.lvmohan-icon {
  font-family: "lvmohan_iconfont" !important;
  font-size: 16px;
  font-style: normal;
  font-weight: normal;
  line-height: 1;
  display: inline-block;
  speak: none;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

${rules}
`;

fs.writeFileSync(path.join(ROOT, 'lvmohan_iconfont.css'), out);

// 同步一份 json（iconfont 格式），供前端脚本查名字用
fs.writeFileSync(
  path.join(ROOT, 'lvmohan_iconfont.json'),
  JSON.stringify(
    {
      font_family: 'lvmohan_iconfont',
      css_prefix: 'lvmohan-icon-',
      glyphs: entries
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((e) => ({
          font_class: 'lvmohan-icon-' + e.name.replace('lvmohan-', ''),
          name: e.name,
          unicode: e.code,
          unicode_decimal: parseInt(e.code, 16)
        }))
    },
    null,
    2
  ) + '\n'
);

console.log(`已生成 lvmohan_iconfont.css（${entries.length} 条规则）与 json，字体文件已覆盖。`);
