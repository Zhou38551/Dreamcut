import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const FORBIDDEN = [
  /from\s+['"]node:(fs|path|os|child_process|http|https|net|crypto)['"]/,
  /from\s+['"](fs|path|os|child_process|http|https|net|crypto)['"]/,
  /require\(\s*['"](node:)?(fs|path|os|child_process)['"]\s*\)/,
  /from\s+['"]electron['"]/,
  /require\(\s*['"]electron['"]\s*\)/,
  /\bwindow\./,
  /\bdocument\./,
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (name.endsWith('.ts')) out.push(full);
  }
  return out;
}

const root = new URL('../src', import.meta.url).pathname;
const files = walk(root);
const errors = [];

for (const file of files) {
  const src = readFileSync(file, 'utf8');
  const lines = src.split('\n');
  lines.forEach((line, i) => {
    if (line.trim().startsWith('//')) return;
    for (const rule of FORBIDDEN) {
      if (rule.test(line)) {
        errors.push(`${file}:${i + 1}  ${line.trim()}`);
      }
    }
  });
}

if (errors.length > 0) {
  console.error('✗ packages/core 出现平台依赖，必须改为 port 注入：');
  errors.forEach((e) => console.error('  ' + e));
  process.exit(1);
}

console.log(`✓ 纯度检查通过（${files.length} 个文件，零平台依赖）`);