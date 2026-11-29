import { spawnSync } from 'node:child_process';

const CHECKS = [
  { id: 'typecheck', label: 'Kiểu TypeScript', command: 'npm run typecheck' },
  { id: 'unit', label: 'Unit test (vitest)', command: 'npm run test' },
];

const only = process.argv.slice(2);
const selected = only.length ? CHECKS.filter(c => only.includes(c.id)) : CHECKS;
if (!selected.length) {
  console.error(`Không có check nào khớp: ${only.join(', ')}. Hợp lệ: ${CHECKS.map(c => c.id).join(', ')}`);
  process.exit(2);
}

const results = [];
for (const check of selected) {
  console.log(`\n──▶ ${check.label}`);
  const run = spawnSync(check.command, { stdio: 'inherit', shell: true });
  results.push({ ...check, code: run.status ?? 1 });
}

console.log('\n════ GATE CHECKLIST (kiểm máy) ════');
for (const r of results) console.log(`  ${r.code === 0 ? '✅' : '❌'}  ${r.label}`);

const failed = results.filter(r => r.code !== 0);
if (failed.length) {
  console.error(`\n❌ GATE CHƯA SẠCH: ${failed.length}/${results.length} check lỗi — KHÔNG được báo hoàn tất.`);
  process.exit(1);
}

console.log(`\n✅ GATE MÁY SẠCH: ${results.length}/${results.length} check Exit 0.`);
console.log('⚠  CHƯA XONG: phong cách hình ảnh là đích THỊ GIÁC — bắt buộc chụp màn hình gameplay');
console.log('   và so cạnh từng khung trong docs/art-reference/ (AGENTS.md Mục 4), có xác nhận của 08/05/người dùng.');
