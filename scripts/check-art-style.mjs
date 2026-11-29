import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const runtimeRoot = path.resolve(fileURLToPath(new URL('../src/ma-giau-lac', import.meta.url)));

const FORBIDDEN = [
  { pattern: /MeshStandardMaterial/, reason: 'PBR tả thực — phải thay bằng MeshToonMaterial.' },
  { pattern: /MeshPhysicalMaterial/, reason: 'PBR tả thực — phải thay bằng MeshToonMaterial.' },
  { pattern: /ACESFilmicToneMapping/, reason: 'Tone mapping làm mượt chuyển sắc — phải dùng NoToneMapping.' },
];

const REQUIRED = [
  { pattern: /MeshToonMaterial/, hint: 'Vật liệu cel-shading (bắt buộc).' },
  { pattern: /gradientMap/, hint: 'Bậc màu phẳng cho MeshToonMaterial.' },
  { pattern: /OutlineEffect/, hint: 'Viền mực đen (OutlineEffect bundle offline).' },
  { pattern: /NoToneMapping/, hint: 'Tắt tone mapping thực tế.' },
];

const isRuntimeSource = file =>
  /\.tsx?$/.test(file) && !/\.(test|spec)\.tsx?$/.test(file);

const entries = await readdir(runtimeRoot, { recursive: true, withFileTypes: true });
const files = entries
  .filter(entry => entry.isFile() && isRuntimeSource(entry.name))
  .map(entry => path.join(entry.parentPath ?? entry.path, entry.name));

const violations = [];
const requiredSeen = new Set();

for (const file of files) {
  const rel = path.relative(process.cwd(), file);
  const lines = (await readFile(file, 'utf8')).split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const rule of FORBIDDEN) {
      if (rule.pattern.test(line)) {
        violations.push({ file: rel, line: index + 1, token: rule.pattern.source, reason: rule.reason });
      }
    }
    for (const rule of REQUIRED) {
      if (rule.pattern.test(line)) requiredSeen.add(rule.pattern.source);
    }
  });
}

const missingRequired = REQUIRED.filter(rule => !requiredSeen.has(rule.pattern.source));
const failed = violations.length > 0 || missingRequired.length > 0;

if (violations.length) {
  console.error(`\n❌ ${violations.length} chỗ dùng mẫu BỊ CẤM (phong cách tả thực):`);
  for (const v of violations) console.error(`   ${v.file}:${v.line}  [${v.token}] — ${v.reason}`);
}
if (missingRequired.length) {
  console.error(`\n❌ Thiếu ${missingRequired.length} mẫu BẮT BUỘC của cel-shading + viền mực:`);
  for (const r of missingRequired) console.error(`   [${r.pattern.source}] — ${r.hint}`);
}

if (failed) {
  console.error('\n→ CHƯA ĐẠT phong cách bắt buộc (AGENTS.md Mục 4). Sửa xong chạy lại: npm run check:art\n');
  process.exit(1);
}

console.log(`✅ Phong cách cel-shading + viền mực đạt chuẩn — đã quét ${files.length} tệp runtime, 0 mẫu cấm, đủ ${REQUIRED.length} mẫu bắt buộc.`);
