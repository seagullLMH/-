const { Resvg } = require('@resvg/resvg-js');
const fs = require('fs');
const ICONS = require('./icons.js');
const list = process.argv.slice(2);
const cell = 200, S = 7;
let body = '';
list.forEach((n, i) => {
  if (!ICONS[n]) return;
  body += `<g transform="translate(${i * cell + 16},16) scale(${S})"><path fill="#111" fill-rule="nonzero" d="${ICONS[n]()}"/></g>`;
});
const w = list.length * cell, h = cell + 12;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#fff"/>${body}</svg>`;
fs.writeFileSync('out/zoom.png', new Resvg(svg, { background: '#fff' }).render().asPng());
console.log('ok', list.join(','));
