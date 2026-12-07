/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：生成「iconfont.cn 上传专用」的 SVG。
 *       与 svg/ 目录的区别（都是为了绕开平台解析器的坑）：
 *         1. fill="currentColor" → fill="#000000"（平台不认 currentColor，常见上传失败原因）
 *         2. 弧线 A 命令 → 三次贝塞尔 C 命令（部分解析器处理 A 会报错或画错）
 *         3. 去掉 fill-rule 等多余属性，只留 xmlns / width / height / viewBox
 *         4. 坐标保留 2 位小数，体积更小
 *       并按平台单次上传 20 个的限制分批打包。
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const svgpath = require('svgpath');
const ICONS = require('./icons.js');

const OUT = path.resolve(__dirname, '..', 'upload');
const BATCH = 12;

const names = Object.keys(ICONS)
  .filter((k) => typeof ICONS[k] === 'function' && !k.startsWith('__'))
  .sort();

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const written = [];
names.forEach((name) => {
  const d = svgpath(ICONS[name]()).unarc().round(2).toString();
  const file = path.join(OUT, `lvmohan-${name.replace(/_/g, '-')}.svg`);
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24">' +
    `<path fill="#000000" d="${d}"/></svg>`;
  fs.writeFileSync(file, svg);
  written.push(file);
});

console.log(`已生成 ${written.length} 个上传用 SVG → iconfont/upload/`);

// 分批打包
const batches = [];
for (let i = 0; i < written.length; i += BATCH) {
  batches.push(written.slice(i, i + BATCH));
}

// 分批：不再打 zip（平台上传框只收 .svg 文件，压缩包拖不进去），
// 改为在 ../batches/ 下按批次建文件夹，供「进文件夹 → Ctrl+A → 拖拽」。
// 直接调用 make-batches.js 完成分文件夹。
require('./make-batches.js');

console.log('完成。');
