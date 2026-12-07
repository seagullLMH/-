/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：iconfont.cn 的上传框只认单个 .svg 文件，压缩包拖不进去。
 *       因此按批次建文件夹，每批 12 个 SVG，方便「进文件夹 → Ctrl+A → 拖去上传」。
 *       输入：../upload/  （prepare-upload.js 生成的 66 个上传版 SVG）
 *       输出：../batches/batch1 … batch7（目录与文件一律英文命名）
 */
const fs = require('fs');
const path = require('path');

const SRC = path.resolve(__dirname, '..', 'upload');
const DST = path.resolve(__dirname, '..', 'batches');
const BATCH = 12;

const names = fs
  .readdirSync(SRC)
  .filter((f) => f.endsWith('.svg'))
  .sort();

if (!names.length) {
  console.error('upload/ 里没有 SVG，请先运行 node prepare-upload.js');
  process.exit(1);
}

fs.rmSync(DST, { recursive: true, force: true });
fs.mkdirSync(DST, { recursive: true });

const batches = [];
for (let i = 0; i < names.length; i += BATCH) {
  batches.push(names.slice(i, i + BATCH));
}

const lines = [];
batches.forEach((files, i) => {
  const dir = path.join(DST, `batch${i + 1}`);
  fs.mkdirSync(dir, { recursive: true });
  let kb = 0;
  files.forEach((f) => {
    fs.copyFileSync(path.join(SRC, f), path.join(dir, f));
    kb += fs.statSync(path.join(dir, f)).size;
  });
  console.log(`batch${i + 1}：${files.length} 个，${(kb / 1024).toFixed(1)} KB`);
  lines.push(`batch${i + 1}（${files.length} 个）`);
  files.forEach((f) => lines.push('  ' + f));
  lines.push('');
});

const total = (fs.statSync(path.join(DST, 'batch1')).isDirectory() ? names.length : 0);
fs.writeFileSync(
  path.join(DST, 'upload_notes.txt'),
  [
    'iconfont.cn 只接受单个 .svg 文件，压缩包拖不进去。',
    '',
    '做法：按顺序打开 batch1 → batch7，每个文件夹里 Ctrl+A 全选，',
    '把它们拖进「上传图标至项目」的框里，一批传完再传下一批。',
    '',
    '若某批失败，看下面清单定位是哪 12 个文件，再逐个试。',
    '',
    '----------------------------------------',
    ''
  ]
    .concat(lines)
    .join('\n')
);

console.log(`\n共 ${names.length} 个图标，分 ${batches.length} 批 → iconfont/batches/`);
