/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：用 iconfont.cn 下载回来的 TTF 渲染全部 66 个字形，确认码位与图标一一对应。
 */
const { Resvg } = require('@resvg/resvg-js');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const css = fs.readFileSync(path.join(ROOT, 'lvmohan_iconfont.css'), 'utf8');
const list = [];
const re = /\.lvmohan-icon-([a-z0-9-]+):before\s*\{\s*content:\s*"\\([0-9a-f]+)"/g;
let m;
while ((m = re.exec(css))) list.push({ cls: m[1], code: parseInt(m[2], 16) });

const cols = 9;
const cell = 92;
const size = 50;
const rows = Math.ceil(list.length / cols);
const w = cols * cell;
const h = rows * cell + 20;

let body = '';
list.forEach((it, i) => {
  const x = (i % cols) * cell + cell / 2;
  const y = Math.floor(i / cols) * cell + cell / 2 + 10;
  body +=
    `<text x="${x}" y="${y}" font-family="lvmohan_iconfont" font-size="${size}" ` +
    `text-anchor="middle" fill="#111">${String.fromCodePoint(it.code)}</text>`;
});

const grid = [];
for (let c = 0; c <= cols; c++) grid.push(`<line x1="${c * cell}" y1="0" x2="${c * cell}" y2="${h}"/>`);
for (let r = 0; r <= rows; r++) grid.push(`<line x1="0" y1="${r * cell}" x2="${w}" y2="${r * cell}"/>`);

const svg =
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
  `<rect width="${w}" height="${h}" fill="#fff"/>` +
  `<g stroke="#eee">${grid.join('')}</g>${body}</svg>`;

const png = new Resvg(svg, {
  background: '#fff',
  font: {
    loadSystemFonts: false,
    fontFiles: [path.join(ROOT, 'lvmohan_iconfont.ttf')],
    defaultFontFamily: 'lvmohan_iconfont'
  }
})
  .render()
  .asPng();
fs.writeFileSync(path.join(__dirname, 'out', 'download-check.png'), png);
console.log(`用下载的 TTF 渲染 ${list.length} 个字形 → out/download-check.png`);
