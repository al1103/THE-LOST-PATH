import { spawnSync } from 'node:child_process';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';

const CHECKS = [
  { id: 'typecheck', label: 'Kiểu TypeScript', args: ['run', 'typecheck'] },
  { id: 'art', label: 'Phong cách cel-shading + viền mực', args: ['run', 'check:art'] },
  { id: 'unit', label: 'Unit test (vitest)', args: ['run', 'test'] },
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
  const run = spawnSync(npm, check.args, { stdio: 'inherit', shell: false });
  results.push({ ...check, code: run.status ?? 1 });
}

console.log('\n════ GATE CHECKLIST ════');
for (const r of results) console.log(`  ${r.code === 0 ? '✅' : '❌'}  ${r.label}`);

const failed = results.filter(r => r.code !== 0);
if (failed.length) {
  console.error(`\n❌ GATE CHƯA SẠCH: ${failed.length}/${results.length} check lỗi — KHÔNG được báo hoàn tất.`);
  process.exit(1);
}
console.log(`\n✅ GATE SẠCH: ${results.length}/${results.length} check Exit 0. Đính kèm log này vào handoff.`);
