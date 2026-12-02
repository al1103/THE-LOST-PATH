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

for (const label of ['MA GIẤU — LẠC', 'Bắt đầu', 'Tiếp tục', 'Tạm dừng', 'Tiếp tục chơi', 'Chơi lại từ điểm kiểm tra', 'Về màn hình chính', 'MỤC TIÊU', 'WASD', 'Chuột', 'Shift', 'E', 'F', 'R', 'J', 'Esc', 'Bỏ qua', 'Xem lại đoạn mở đầu']) {
  check(ui.includes(label), `Missing visible Vietnamese UI label or control hint: ${label}`);
}

for (const callback of ['onStart', 'onContinue', 'onResume', 'onPause', 'onInteract', 'onRetry', 'onMenu', 'onSkipPresentation', 'onReplayOpening']) {
  check(new RegExp(`callbacks\\.${callback}\\s*\\(`).test(ui), `UI action is not wired to callbacks.${callback}()`);
}

for (const phase of ['menu', 'playing', 'paused', 'dead', 'ending']) {
  check(ui.includes(`'${phase}'`), `Missing UI state handling for phase '${phase}'`);
}

for (const contractField of ['snapshot.canContinue', 'snapshot.title', 'snapshot.objective', 'snapshot.prompt', 'prompt?.label', 'prompt?.actions', 'snapshot.state.deathReason', 'snapshot.presentation', 'snapshot.canReplayOpening', 'snapshot.settings.reducedMotion']) {
  check(ui.includes(contractField), `UI does not render contract field ${contractField}`);
}

for (const action of ['start', 'continue', 'resume', 'pause', 'retry', 'menu', 'skip-presentation', 'replay-opening']) {
  check(ui.includes(`data-ui-action="${action}"`), `Missing semantic button for ${action}`);
}
check(ui.includes('data-interaction-action="') || ui.includes('dataset.interactionAction = action'), 'Prompt actions must be rendered as named interaction buttons');

for (const semantic of ['aria-labelledby', 'aria-live="polite"', 'type="button"', 'aria-label']) {
  check(ui.includes(semantic), `Missing accessible UI semantics: ${semantic}`);
}

const skipMarkup = ui.match(/<button\b[^>]*data-ui-action="skip-presentation"[^>]*>/)?.[0] ?? '';
check(/type="button"/.test(skipMarkup) && /aria-label="Bỏ qua"/.test(skipMarkup), 'Skip needs the exact semantic hook and accessible name Bỏ qua');
check(/function isPresentationReady\(\)(?::\s*boolean)?\s*\{/.test(ui), 'UI must expose a real presentation readiness query');
check(!/function isPresentationReady\(\)(?::\s*boolean)?\s*\{\s*return\s+(?:true|false);?\s*\}/.test(ui), 'Presentation readiness must not be a constant stub');
for (const readinessPart of ['clickHandlerBound', 'mountedSessionId', 'entryFocusSucceeded', 'root.isConnected', 'skipButton.isConnected', 'getComputedStyle', 'getBoundingClientRect']) {
  check(ui.includes(readinessPart), `Missing presentation readiness bookkeeping or live check: ${readinessPart}`);
}
check(/let clickHandlerBound = false;/.test(ui), 'Delegated click installation must start unbound');
check(/root\.addEventListener\('click', handleClick\);\s*clickHandlerBound = true;/.test(ui), 'Delegated click installation bookkeeping must follow installation');
check(/clickHandlerBound = false;\s*root\.removeEventListener\('click', handleClick\);/.test(ui), 'Delegated click bookkeeping must clear before removal');
check(/\.mgl-presentation\s*\{[^}]*background:\s*transparent;/.test(css), 'Presentation must leave the native 3D world visible');
check(/\.mgl-presentation-skip\s*\{[^}]*min-width:\s*44px;[^}]*min-height:\s*44px;/.test(css), 'Skip target must be at least 44 by 44 CSS pixels');
check(css.includes('[data-reduced-motion="true"]'), 'Presentation must respect the stored reduced-motion setting');

check(/:focus-visible\s*\{/.test(css), 'Keyboard focus must have a visible focus-visible style');
check(/prefers-reduced-motion/.test(css), 'CSS must respect reduced-motion preference');
check(/@media\s*\(max-width:\s*\d+px\)/.test(css), 'UI needs a narrow viewport layout');
check(!/@import|https?:\/\//i.test(`${ui}\n${css}`), 'UI must not load remote styles, fonts or assets');
check(!/\p{Extended_Pictographic}/u.test(`${ui}\n${css}`), 'Use controlled vector/CSS shapes instead of emoji icons');

console.log('MA GIẤU — LẠC UI static contract checks passed (labels, phase and presentation hooks, accessibility and offline styling; not runtime or visual acceptance).');
