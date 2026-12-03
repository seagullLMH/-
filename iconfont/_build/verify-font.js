const { Resvg } = require('@resvg/resvg-js');
const fs = require('fs');
const path = require('path');
const ICONS = require('./icons.js');

const names = Object.keys(ICONS).filter(k => typeof ICONS[k] === 'function' && !k.startsWith('__')).sort();
const START = 0xe001;
const cols = 8, cell = 96, size = 54;
const rows = Math.ceil(names.length / cols);
const w = cols * cell, h = rows * cell + 40;

let body = '';
names.forEach((n, i) => {
  const x = (i % cols) * cell + cell / 2;
  const y = Math.floor(i / cols) * cell + cell / 2 + 18;
  body += `<text x="${x}" y="${y}" font-family="lvmohan_iconfont" font-size="${size}" text-anchor="middle" fill="#111">${String.fromCharCode(START + i)}</text>`;
});

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
<rect width="${w}" height="${h}" fill="#fff"/>
<g stroke="#eee">${Array.from({length: cols+1}, (_,c)=>`<line x1="${c*cell}" y1="0" x2="${c*cell}" y2="${h}"/>`).join('')}</g>
${body}</svg>`;

const png = new Resvg(svg, {
  background: '#fff',
  font: {
    loadSystemFonts: false,
    fontFiles: [path.resolve(__dirname, '..', 'lvmohan_iconfont.ttf')],
    defaultFontFamily: 'lvmohan_iconfont'
  }
}).render().asPng();
fs.writeFileSync('out/font-check.png', png);
console.log('字体渲染检查图已生成', png.length, 'bytes');
