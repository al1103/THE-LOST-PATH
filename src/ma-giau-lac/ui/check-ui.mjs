import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
assert.ok(existsSync(resolve(here, 'index.ts')), 'UI contract file is not implemented yet');
assert.ok(existsSync(resolve(here, 'style.css')), 'UI stylesheet is not implemented yet');
const ui = readFileSync(resolve(here, 'index.ts'), 'utf8');
const css = readFileSync(resolve(here, 'style.css'), 'utf8');

function check(condition, message) {
  assert.ok(condition, message);
}

for (const label of ['MA GIẤU — LẠC', 'Bắt đầu', 'Tiếp tục', 'Tạm dừng', 'Tiếp tục chơi', 'Chơi lại từ điểm kiểm tra', 'Về màn hình chính', 'MỤC TIÊU', 'WASD', 'Chuột', 'Shift', 'E', 'F', 'R', 'J', 'Esc']) {
  check(ui.includes(label), `Missing visible Vietnamese UI label or control hint: ${label}`);
}

for (const callback of ['onStart', 'onContinue', 'onResume', 'onPause', 'onInteract', 'onRetry', 'onMenu']) {
  check(new RegExp(`callbacks\\.${callback}\\s*\\(`).test(ui), `UI action is not wired to callbacks.${callback}()`);
}

for (const phase of ['menu', 'playing', 'paused', 'dead', 'ending']) {
  check(ui.includes(`'${phase}'`), `Missing UI state handling for phase '${phase}'`);
}

for (const contractField of ['snapshot.canContinue', 'snapshot.title', 'snapshot.objective', 'snapshot.prompt', 'prompt?.label', 'prompt?.actions', 'snapshot.state.deathReason']) {
  check(ui.includes(contractField), `UI does not render contract field ${contractField}`);
}

for (const action of ['start', 'continue', 'resume', 'pause', 'retry', 'menu']) {
  check(ui.includes(`data-ui-action="${action}"`), `Missing semantic button for ${action}`);
}
check(ui.includes('data-interaction-action="') || ui.includes('dataset.interactionAction = action'), 'Prompt actions must be rendered as named interaction buttons');

for (const semantic of ['aria-labelledby', 'aria-live="polite"', 'type="button"', 'aria-label']) {
  check(ui.includes(semantic), `Missing accessible UI semantics: ${semantic}`);
}

check(/:focus-visible\s*\{/.test(css), 'Keyboard focus must have a visible focus-visible style');
check(/prefers-reduced-motion/.test(css), 'CSS must respect reduced-motion preference');
check(/@media\s*\(max-width:\s*\d+px\)/.test(css), 'UI needs a narrow viewport layout');
check(!/@import|https?:\/\//i.test(`${ui}\n${css}`), 'UI must not load remote styles, fonts or assets');
check(!/\p{Extended_Pictographic}/u.test(`${ui}\n${css}`), 'Use controlled vector/CSS shapes instead of emoji icons');

console.log('MA GIẤU — LẠC UI contract checks passed (labels, phase actions, snapshot fields, accessibility and offline styling).');
