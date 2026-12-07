const { Resvg } = require('@resvg/resvg-js');
const fs = require('fs'), path = require('path');
const dir = path.resolve(__dirname, '..', 'upload');
const list = process.argv.slice(2);
const cell = 300, S = 11;
let body = '';
list.forEach((n, i) => {
  const raw = fs.readFileSync(path.join(dir, n + '.svg'), 'utf8');
  const d = raw.match(/ d="([^"]+)"/)[1];
  body += `<g transform="translate(${i * cell + 20},20) scale(${S})"><path fill="#111" d="${d}"/></g>`;
});
const w = list.length * cell, h = cell + 20;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#fff"/>${body}</svg>`;
fs.writeFileSync('out/zoom-big.png', new Resvg(svg, { background: '#fff' }).render().asPng());
console.log('ok');
