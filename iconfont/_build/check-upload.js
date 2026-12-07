const { Resvg } = require('@resvg/resvg-js');
const fs = require('fs'), path = require('path');
const dir = path.resolve(__dirname, '..', 'upload');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.svg')).sort();
const cols = 9, cell = 80, S = 2.6;
const rows = Math.ceil(files.length / cols);
const w = cols * cell, h = rows * cell;
let body = '';
files.forEach((f, i) => {
  const raw = fs.readFileSync(path.join(dir, f), 'utf8');
  const d = raw.match(/ d="([^"]+)"/)[1];
  const x = (i % cols) * cell + 12, y = Math.floor(i / cols) * cell + 8;
  body += `<g transform="translate(${x},${y}) scale(${S})"><path fill="#111" d="${d}"/></g>`;
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#fff"/><g stroke="#eee">${Array.from({length:cols+1},(_,c)=>`<line x1="${c*cell}" y1="0" x2="${c*cell}" y2="${h}"/>`).join('')}${Array.from({length:rows+1},(_,r)=>`<line x1="0" y1="${r*cell}" x2="${w}" y2="${r*cell}"/>`).join('')}</g>${body}</svg>`;
fs.writeFileSync(path.join(__dirname, 'out', 'upload-check.png'), new Resvg(svg, { background: '#fff' }).render().asPng());
console.log('校验图已生成，共', files.length, '个');
