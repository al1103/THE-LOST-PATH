import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function checkAgentReviews() {
  const reviewDir = resolve(process.cwd(), 'docs/reviews/ma-giau-lac');
  if (!existsSync(reviewDir)) {
    console.error('  ❌ Thiếu thư mục biên bản kiểm định: docs/reviews/ma-giau-lac/');
    return 1;
  }
  const files = readdirSync(reviewDir);
  const spatialFiles = files.filter(name => /^spatial-audit-.*\.md$/.test(name)).sort();
  const milestoneFiles = files.filter(name => /^milestone-.*-review\.md$/.test(name)).sort();
  let ok = true;

  if (!spatialFiles.length) {
    console.error('  ❌ Chưa có báo cáo kiểm toán hình học của Agent 07 (spatial-audit-*.md).');
    ok = false;
  } else {
    const latestSpatial = spatialFiles[spatialFiles.length - 1];
    const body = readFileSync(resolve(reviewDir, latestSpatial), 'utf8');
    if (!/\bCLEARED\b/.test(body) || /\bNEEDS_FIX\b/.test(body)) {
      console.error(`  ❌ Báo cáo Agent 07 (${latestSpatial}) chưa đạt trạng thái CLEARED.`);
      ok = false;
    } else {
      console.log(`  ✅ Agent 07 (${latestSpatial}): CLEARED`);
    }
  }

  if (!milestoneFiles.length) {
    console.error('  ❌ Chưa có biên bản cổng mốc của Agent 08 (milestone-*-review.md).');
    ok = false;
  } else {
    const latestMilestone = milestoneFiles[milestoneFiles.length - 1];
    const body = readFileSync(resolve(reviewDir, latestMilestone), 'utf8');
    if (!/\bPASS\b/.test(body) || /\bBLOCKED\b/.test(body)) {
      console.error(`  ❌ Biên bản Agent 08 (${latestMilestone}) chưa đạt trạng thái PASS.`);
      ok = false;
    } else {
      console.log(`  ✅ Agent 08 (${latestMilestone}): PASS`);
    }
  }

  return ok ? 0 : 1;
}

function checkNarrativeGuards() {
  const reviewDir = resolve(process.cwd(), 'docs/reviews/ma-giau-lac');
  let ok = true;

  if (existsSync(reviewDir)) {
    const debates = readdirSync(reviewDir).filter(name => /^narrative-debate-.*\.md$/.test(name)).sort();
    for (const file of debates) {
      const body = readFileSync(resolve(reviewDir, file), 'utf8');
      const rounds = body.match(/^#{2,3}\s*(Vòng|Round)\s+\d+/gmi) ?? [];
      if (rounds.length > 2) {
        console.error(`  ❌ ${file} vượt giới hạn tối đa 2 vòng phản biện (${rounds.length} vòng) — 00/người dùng phải chốt ngay.`);
        ok = false;
      } else {
        console.log(`  ✅ ${file}: ${rounds.length}/2 vòng hợp lệ.`);
      }
    }
  }

  const hudFiles = [resolve(process.cwd(), 'src/ma-giau-lac/main.ts')];
  const contentDir = resolve(process.cwd(), 'src/ma-giau-lac/content');
  if (existsSync(contentDir)) {
    for (const entry of readdirSync(contentDir)) {
      if (entry.endsWith('.ts') && !entry.endsWith('.test.ts')) hudFiles.push(resolve(contentDir, entry));
    }
  }

  const maxHudChars = 160;
  for (const file of hudFiles) {
    if (!existsSync(file)) continue;
    const text = readFileSync(file, 'utf8');
    const matches = [...text.matchAll(/(?:_OBJECTIVE\s*=\s*|ui\.toast\()\s*(['"`])((?:\\.|(?!\1).)*)\1/g)];
    for (const match of matches) {
      const value = match[2];
      if (value.length > maxHudChars) {
        console.error(`  ❌ Chuỗi HUD/toast quá dài (${value.length} > ${maxHudChars} ký tự) trong ${file}: "${value.slice(0, 60)}..."`);
        ok = false;
      }
    }
  }

  if (ok) console.log(`  ✅ Độ dài HUD/toast đạt chuẩn (≤ ${maxHudChars} ký tự) và không vượt trần 2 vòng phản biện.`);
  return ok ? 0 : 1;
}

const CHECKS = [
  { id: 'typecheck', label: 'Kiểu TypeScript (02/chung)', command: 'npm run typecheck' },
  { id: 'unit', label: 'Unit test & Test chéo 02×03 (vitest)', command: 'npm test' },
  { id: 'ui', label: 'Hợp đồng UI tiếng Việt (04)', command: 'node src/ma-giau-lac/ui/check-ui.mjs' },
  { id: 'narrative', label: 'Giới hạn vòng phản biện 01×09 & độ dài HUD', run: checkNarrativeGuards },
  { id: 'e2e', label: 'Hành trình E2E thật (05)', command: 'npm run test:e2e' },
  { id: 'reviews', label: 'Biên bản kiểm toán 07 & cổng mốc 08', run: checkAgentReviews },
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
  const code = check.run
    ? check.run()
    : (spawnSync(check.command, { stdio: 'inherit', shell: true }).status ?? 1);
  results.push({ ...check, code });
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
