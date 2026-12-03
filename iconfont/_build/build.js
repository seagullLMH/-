/**
 * 图标构建脚本
 *   node build.js
 * 产出：
 *   ../svg/*.svg            单个图标源文件（可直接批量上传 iconfont.cn）
 *   ../lvmohan_iconfont.ttf / .woff2 / .woff
 *   ../lvmohan_iconfont.css
 *   ../lvmohan_iconfont.json  （iconfont.cn 兼容的 unicode 映射）
 *   ../lvmohan_iconfont_preview.html
 *   ./out/contact-sheet.png  自检用的图标总览图
 */
const fs = require('fs');
const path = require('path');
const { Readable } = require('stream');
const { SVGIcons2SVGFontStream } = require('svgicons2svgfont');
const svg2ttf = require('svg2ttf');
const ttf2woff2mod = require('ttf2woff2');
const ttf2woff2 = ttf2woff2mod.default || ttf2woff2mod;

const ICONS = require('./icons.js');

const OUT_ROOT = path.resolve(__dirname, '..');
const SVG_DIR = path.join(OUT_ROOT, 'svg');
const FONT_NAME = 'lvmohan_iconfont';
const PREFIX = 'lvmohan';
const START_CODE = 0xe001;

const NAMES = Object.keys(ICONS)
  .filter((k) => typeof ICONS[k] === 'function' && !k.startsWith('__'))
  .sort();
const WRITE_W = 1000; // 字体 em

function svgDocument(d) {
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">' +
    `<path fill="currentColor" fill-rule="nonzero" d="${d}"/></svg>`
  );
}

/* ---------- 1. 输出 SVG ---------- */
fs.mkdirSync(SVG_DIR, { recursive: true });
fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });

const glyphs = NAMES.map((name, i) => ({
  name,
  code: START_CODE + i,
  d: ICONS[name]()
}));

glyphs.forEach((g) => {
  fs.writeFileSync(path.join(SVG_DIR, `${PREFIX}-${g.name.replace(/_/g, '-')}.svg`), svgDocument(g.d));
});

/* ---------- 2. 生成字体 ---------- */
function buildFont() {
  return new Promise((resolve, reject) => {
    const chunks = [];
    const fontStream = new SVGIcons2SVGFontStream({
      fontName: FONT_NAME,
      fontHeight: WRITE_W,
      normalize: false,
      fixedWidth: true,
      centerHorizontally: true,
      log: () => {}
    });
    fontStream
      .on('data', (d) => chunks.push(String(d)))
      .on('end', () => resolve(chunks.join('')))
      .on('error', reject);

    glyphs.forEach((g) => {
      const stream = Readable.from([
        '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">' +
          `<path fill="#000" fill-rule="nonzero" d="${g.d}"/></svg>`
      ]);
      stream.metadata = {
        unicode: [String.fromCharCode(g.code)],
        name: `${PREFIX}-${g.name.replace(/_/g, '-')}`
      };
      fontStream.write(stream);
    });
    fontStream.end();
  });
}

(async () => {
  const svgFont = await buildFont();
  const ttf = svg2ttf(svgFont.toString(), {
    description: 'NetEase Cloud Music style icon font for the high-level web design course project',
    version: '1.0'
  });
  const ttfBuf = Buffer.from(ttf.buffer);

  const woff2 = ttf2woff2(ttfBuf);
  fs.writeFileSync(path.join(OUT_ROOT, `${FONT_NAME}.ttf`), ttfBuf);
  fs.writeFileSync(path.join(OUT_ROOT, `${FONT_NAME}.woff2`), woff2);
  // svg2ttf 也能顺带产出 woff，这里用 ttf 转 woff 保持体积可控
  const ttf2woff = (() => {
    try {
      return require('ttf2woff');
    } catch (e) {
      return null;
    }
  })();
  if (ttf2woff) {
    fs.writeFileSync(path.join(OUT_ROOT, `${FONT_NAME}.woff`), Buffer.from(ttf2woff(ttfBuf).buffer));
  }

  /* ---------- 3. CSS ---------- */
  const classLines = glyphs
    .map(
      (g) =>
        `.lvmohan-icon-${g.name.replace(/_/g, '-')}:before { content: "\\${g.code
          .toString(16)
          .padStart(4, '0')}"; }`
    )
    .join('\n');

  const css = `/*!
 * ${FONT_NAME} v1.0
 * 网易云音乐 App 界面图标（高保真临摹），24×24 网格，单色可染色
 * 生成工具：iconfont/_build/build.js
 */

@font-face {
  font-family: "${FONT_NAME}";
  src: url("./${FONT_NAME}.woff2") format("woff2"),
       url("./${FONT_NAME}.ttf") format("truetype");
  font-weight: normal;
  font-style: normal;
  font-display: block;
}

.lvmohan-icon {
  font-family: "${FONT_NAME}" !important;
  font-size: 16px;
  font-style: normal;
  line-height: 1;
  display: inline-block;
  vertical-align: -0.125em;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  speak: none;
}

${classLines}
`;
  fs.writeFileSync(path.join(OUT_ROOT, `${FONT_NAME}.css`), css);

  /* ---------- 4. iconfont.cn 兼容的 unicode 映射 ---------- */
  const map = {};
  glyphs.forEach((g) => {
    map[`${PREFIX}-${g.name.replace(/_/g, '-')}`] = {
      font_class: `${PREFIX}-${g.name.replace(/_/g, '-')}`,
      unicode: g.code.toString(16),
      unicode_decimal: g.code
    };
  });
  fs.writeFileSync(
    path.join(OUT_ROOT, `${FONT_NAME}.json`),
    JSON.stringify({ font_family: FONT_NAME, glyphs: map }, null, 2)
  );

  /* ---------- 5. 预览页 ---------- */
  const cards = glyphs
    .map(
      (g) => `      <div class="cell">
        <div class="box"><i class="lvmohan-icon lvmohan-icon-${g.name.replace(/_/g, '-')}"></i></div>
        <code>${PREFIX}-${g.name.replace(/_/g, '-')}</code>
      </div>`
    )
    .join('\n');

  const preview = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<title>${FONT_NAME} 图标总览</title>
<link rel="stylesheet" href="./${FONT_NAME}.css">
<style>
  body { margin: 0; padding: 32px; background: #16161a; color: #e8e8ea;
         font-family: -apple-system, "Segoe UI", "Microsoft YaHei", sans-serif; }
  h1 { font-size: 19px; margin: 0 0 6px; font-weight: 600; }
  p  { color: #8b8b93; font-size: 13px; margin: 0 0 26px; }
  .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(108px, 1fr)); gap: 12px; }
  .cell { background: #1e1e24; border: 1px solid #2b2b33; border-radius: 12px; padding: 16px 8px 11px;
          display: flex; flex-direction: column; align-items: center; gap: 10px; }
  .box { width: 40px; height: 40px; display: grid; place-items: center; color: #e8e8ea; }
  .box .lvmohan-icon { font-size: 28px; }
  code { font-size: 10.5px; color: #7d7d87; letter-spacing: -.2px; }
  .row { display: flex; gap: 20px; margin-top: 30px; align-items: center; color: #d33; }
  .row .lvmohan-icon { font-size: 26px; }
</style>
</head>
<body>
  <h1>${FONT_NAME} · ${glyphs.length} 个图标</h1>
  <p>24×24 网格 / 单色可染色 / 与 font-family 同源，字形与 SVG 完全一致</p>
  <div class="grid">
${cards}
  </div>
  <div class="row">
    <i class="lvmohan-icon lvmohan-icon-heart"></i>
    <i class="lvmohan-icon lvmohan-icon-play"></i>
    <i class="lvmohan-icon lvmohan-icon-search"></i>
    <span style="color:#8b8b93;font-size:13px">字体渲染效果（font-size: 26px）</span>
  </div>
</body>
</html>`;
  fs.writeFileSync(path.join(OUT_ROOT, `${FONT_NAME}_preview.html`), preview);

  /* ---------- 6. 自检总览图 ---------- */
  try {
    const { Resvg } = require('@resvg/resvg-js');
    const cols = 8;
    const cell = 90;
    const rows = Math.ceil(glyphs.length / cols);
    const w = cols * cell;
    const h = rows * cell;
    let grid = '';
    for (let c = 0; c <= cols; c++) grid += `<line x1="${c * cell}" y1="0" x2="${c * cell}" y2="${h}"/>`;
    for (let r = 0; r <= rows; r++) grid += `<line x1="0" y1="${r * cell}" x2="${w}" y2="${r * cell}"/>`;
    let body = '';
    glyphs.forEach((g, i) => {
      const x = (i % cols) * cell;
      const y = Math.floor(i / cols) * cell;
      body +=
        `<g transform="translate(${x + 21},${y + 14}) scale(2)">` +
        `<path fill="#111" fill-rule="nonzero" d="${g.d}"/></g>`;
    });
    const finalSvg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
      `<rect width="${w}" height="${h}" fill="#fff"/>` +
      `<g stroke="#eee" stroke-width="1">${grid}</g>` +
      body +
      `</svg>`;
    const png = new Resvg(finalSvg, { background: '#ffffff' }).render().asPng();
    fs.writeFileSync(path.join(__dirname, 'out', 'contact-sheet.png'), png);
    console.log('总览图：iconfont/_build/out/contact-sheet.png');
  } catch (e) {
    console.log('（跳过总览图：' + e.message.split('\n')[0] + '）');
  }

  console.log(`图标数：${glyphs.length}`);
  console.log(`TTF  ${(fs.statSync(path.join(OUT_ROOT, FONT_NAME + '.ttf')).size / 1024).toFixed(1)} KB`);
  console.log(`WOFF2 ${(fs.statSync(path.join(OUT_ROOT, FONT_NAME + '.woff2')).size / 1024).toFixed(1)} KB`);
})().catch((e) => {
  console.error('构建失败：', e);
  process.exit(1);
});
