import type { ActionId, EvidenceDefinition, GameUI, Settings, UICallbacks, UISnapshot } from '../contracts';
import { actionLabel, interactionFeedback, SHORTCUTS } from './interaction';
import './style.css';

export function createUI(container: HTMLElement, callbacks: UICallbacks): GameUI {
  const root = document.createElement('div'); root.className = 'ub-ui'; root.lang = 'vi';
  root.innerHTML = `
    <section class="ub-menu" data-ui="menu"><div class="ub-cover"><p class="ub-kicker">MỘT CĂN NHÀ · MƯỜI HAI ĐÊM</p><h1>CHÚ BẢY</h1><p class="ub-subtitle-title">MƯỜI HAI ĐÊM</p><div class="ub-rule"></div><p class="ub-premise">Hai giờ sáng.<br>Có người gọi tên Tú ngoài cửa.</p><nav aria-label="Màn hình đầu"><button type="button" class="ub-primary" data-action="start">Bắt đầu</button><button type="button" data-action="continue" data-ui="continue" disabled>Tiếp tục</button><button type="button" data-action="settings">Thiết lập</button><button type="button" data-action="controls">Điều khiển</button></nav><p class="ub-small">Một câu chuyện hư cấu.<br>Nên dùng tai nghe · Chơi ngoại tuyến</p></div><span class="ub-version">CHÚ BẢY · 0.3.0</span></section>
    <section class="ub-hud" data-ui="hud" aria-label="Thông tin đêm" hidden><header class="ub-goal"><p class="ub-kicker" data-ui="night"></p><p data-ui="objective" role="status" aria-live="polite"></p><p class="ub-mission-hint" data-ui="mission-hint"></p><p class="ub-observation" data-ui="observation" role="status" aria-live="polite" aria-atomic="true" hidden></p></header><div class="ub-battery"><span data-ui="torch-status"></span><meter min="0" max="1" value="1" aria-label="Mức pin đèn" data-ui="charge"></meter><span data-ui="battery-label"></span><small><kbd>F</kbd> Đèn · <kbd>R</kbd> Thay pin</small></div><div class="ub-reticle" aria-hidden="true"></div><div class="ub-interaction" data-ui="interaction" hidden><button type="button" class="ub-target" data-action="interact" aria-keyshortcuts="E"><kbd>E</kbd> <span data-ui="target-label"></span></button><div class="ub-actions" data-ui="actions" aria-label="Hành động có thể thực hiện"></div></div><button type="button" class="ub-pause" data-action="pause" aria-label="Tạm dừng"><kbd>Esc</kbd> Tạm dừng</button><p class="ub-hint" data-ui="controls-hint"></p></section>
    <div class="ub-subtitles" data-ui="subtitle" role="status" aria-live="polite" aria-atomic="true" hidden><b data-ui="speaker"></b><p data-ui="spoken-text"></p></div><div class="ub-toast" data-ui="toast" role="status" aria-live="polite" hidden></div>
    <dialog class="ub-dialog" data-ui="dialog" aria-label="Trò chơi">
      <section data-panel="paused" hidden><p class="ub-kicker">NGHỈ MỘT CHÚT</p><h2>Tạm dừng</h2><p class="ub-muted" data-ui="pause-objective"></p><div class="ub-menu-buttons"><button type="button" class="ub-primary" data-action="resume">Tiếp tục chơi</button><button type="button" data-action="journal">Sổ ghi chép</button><button type="button" data-action="settings">Thiết lập</button><button type="button" data-action="controls">Điều khiển</button><button type="button" data-action="menu">Về màn hình đầu</button></div></section>
      <section data-panel="settings" hidden><p class="ub-kicker">THEO CÁCH BẠN THẤY THOẢI MÁI</p><h2>Thiết lập</h2><label class="ub-setting"><span>Âm lượng <output data-ui="volume-value"></output></span><input type="range" min="0" max="1" step=".01" value=".6" aria-label="Âm lượng" data-setting="volume"></label><label class="ub-check"><input type="checkbox" aria-label="Tắt tiếng" data-setting="muted">Tắt tiếng</label><label class="ub-setting"><span>Độ nhạy chuột <output data-ui="sensitivity-value"></output></span><input type="range" min=".2" max="3" step=".05" value="1" aria-label="Độ nhạy chuột" data-setting="sensitivity"></label><label class="ub-check"><input type="checkbox" aria-label="Giảm chuyển động" data-setting="reducedMotion"><span>Giảm chuyển động<small>Giảm lắc tay khi di chuyển; không đổi hướng nhìn.</small></span></label><label class="ub-check"><input type="checkbox" aria-label="Hiện phụ đề" data-setting="subtitles" checked>Hiện phụ đề</label><button type="button" data-action="back">Quay lại</button></section>
      <section data-panel="controls" hidden><p class="ub-kicker">LẮNG NGHE VÀ QUAN SÁT</p><h2>Điều khiển</h2><p>Nhấp vào cảnh để dùng chuột nhìn quanh. Nếu không giữ được con trỏ, kéo chuột trong cảnh.</p><dl><dt>W A S D</dt><dd>Di chuyển</dd><dt>Shift</dt><dd>Chạy</dd><dt>C</dt><dd>Cúi người</dd><dt>E</dt><dd>Thực hiện hành động ghi trên lời nhắc của vật đang nhìn</dd><dt>U</dt><dd>Sử dụng vật khi lời nhắc có Sử dụng</dd><dt>B</dt><dd>Nghỉ ở giường khi lời nhắc có Nghỉ ngơi</dd><dt>F</dt><dd>Bật, tắt đèn pin; giữ chùm sáng vào chỗ cần quan sát</dd><dt>R</dt><dd>Thay một viên pin đã nhặt</dd><dt>J</dt><dd>Sổ ghi chép</dd><dt>Esc</dt><dd>Tạm dừng</dd></dl><p class="ub-small">Đèn pin và đèn trong nhà hoạt động độc lập. Đọc lời nhắc trước khi mở cửa ngoài. Tiến độ được lưu theo mốc đã đạt.</p><button type="button" data-action="back">Quay lại</button></section>
      <section data-panel="inspect" class="ub-inspect" hidden><p class="ub-kicker">NHÌN THẬT KỸ</p><h2 data-ui="inspect-title"></h2><article data-ui="inspect-text"></article><button type="button" data-action="close">Cất lại</button></section>
      <section data-panel="journal" hidden><p class="ub-kicker">NHỮNG ĐIỀU TÚ ĐÃ TÌM THẤY</p><h2>Sổ ghi chép</h2><p class="ub-muted" data-ui="journal-objective"></p><div class="ub-journal-list" data-ui="journal"></div><p class="ub-muted" data-ui="journal-empty">Chưa có ghi chép nào. Hãy xem kỹ ảnh, giấy tờ và những vật để lại trong nhà.</p><button type="button" data-action="close">Đóng sổ</button></section>
      <section data-panel="night-complete" hidden><p class="ub-kicker">BÊN NGOÀI ĐÃ BỚT TỐI</p><h2>Đêm đã qua</h2><p data-ui="night-conclusion"></p><button type="button" class="ub-primary" data-action="next-night" data-ui="next-night">Sang đêm tiếp theo</button></section>
      <section data-panel="dead" hidden><p class="ub-kicker">CÂU CHUYỆN CHƯA KẾT THÚC</p><h2>Đêm chưa kết thúc</h2><p data-ui="death-reason"></p><p class="ub-small">Thử lại từ mốc đã lưu của đêm này. Những đêm đã vượt qua vẫn được giữ.</p><div class="ub-menu-buttons"><button type="button" class="ub-primary" data-action="retry">Thử lại đêm này</button><button type="button" data-action="menu">Về màn hình đầu</button></div></section>
      <section data-panel="ending" hidden><p class="ub-kicker">KHI TRỜI SÁNG</p><h2 data-ui="ending-title">Sau mười hai đêm</h2><p data-ui="ending-text"></p><div class="ub-menu-buttons"><button type="button" data-action="menu">Về màn hình đầu</button><button type="button" data-action="start">Bắt đầu câu chuyện mới</button></div></section>
      <section data-panel="confirm" hidden><p class="ub-kicker">TRƯỚC KHI BƯỚC VÀO</p><h2>Bắt đầu lại?</h2><p>Câu chuyện mới sẽ thay tiến độ đã lưu của Chú Bảy. Thiết lập vẫn được giữ.</p><div class="ub-menu-buttons"><button type="button" data-action="back">Giữ tiến độ hiện tại</button><button type="button" data-action="confirm-start">Bắt đầu lại từ đêm đầu</button></div></section>
    </dialog>`;
  container.append(root);
  const abort = new AbortController(), options = { signal: abort.signal };
  const refs = Object.fromEntries([...root.querySelectorAll<HTMLElement>('[data-ui]')].map(node => [node.dataset.ui!, node]));
  const dialog = refs.dialog as HTMLDialogElement, panels = [...dialog.querySelectorAll<HTMLElement>('[data-panel]')];
  const inputs = [...root.querySelectorAll<HTMLInputElement>('[data-setting]')];
  let snapshot: UISnapshot | null = null, local: 'settings' | 'controls' | 'confirm' | null = null, selected: EvidenceDefinition | null = null;
  let route: string | null = null, opener: HTMLElement | null = null, panelOpener: HTMLElement | null = null, disposed = false, pending = false;
  let lastPhase: UISnapshot['state']['phase'] | undefined;
  let journalKey = '', settingsKey = '', toastTimer: ReturnType<typeof setTimeout> | undefined;
  const oldTabIndex = container.getAttribute('tabindex'); if (oldTabIndex === null) container.tabIndex = -1;
  const text = (name: string, value: string) => { if (refs[name].textContent !== value) refs[name].textContent = value; };
  const focusPanel = () => (panels.find(panel => !panel.hidden)?.querySelector<HTMLElement>('button:not(:disabled),input') ?? dialog).focus({ preventScroll: true });
  function renderRoute() {
    const phase = snapshot?.state.phase;
    const next = local ?? (selected ? 'inspect' : phase && ['paused','inspect','journal','night-complete','dead','ending'].includes(phase) ? phase : null);
    if (next === route) return; route = next;
    for (const panel of panels) panel.hidden = panel.dataset.panel !== next;
    if (next) {
      if (!dialog.open) { opener = document.activeElement instanceof HTMLElement ? document.activeElement : null; if (document.pointerLockElement) document.exitPointerLock(); dialog.showModal(); }
      const heading = panels.find(panel => !panel.hidden)?.querySelector('h2'); dialog.setAttribute('aria-label', heading?.textContent || 'Trò chơi'); focusPanel();
    } else if (dialog.open) { dialog.close(); if (opener?.isConnected && opener.getClientRects().length) opener.focus({preventScroll:true}); else container.focus({preventScroll:true}); opener = null; }
  }
  function close() {
    const restore = panelOpener; panelOpener = null;
    if (local) { local = null; renderRoute(); }
    else if (selected) { selected = null; renderDocument(); renderRoute(); }
    else if (snapshot?.state.phase === 'paused') callbacks.onResume();
    else if (snapshot && ['journal','inspect'].includes(snapshot.state.phase)) callbacks.onClose();
    if (restore?.isConnected && restore.getClientRects().length && (!dialog.open || dialog.contains(restore))) restore.focus({preventScroll:true});
  }
  function renderDocument() { const document = selected ?? snapshot?.inspection; text('inspect-title', document?.title ?? 'Vật đã tìm thấy'); text('inspect-text', document?.text ?? ''); }
  function interact(action?: ActionId) { if (action === undefined) callbacks.onInteract(); else callbacks.onInteract(action); if (!dialog.open) container.focus({preventScroll:true}); }
  function renderJournal() {
    if (!snapshot) return;
    const documents = snapshot.journal.filter(item => snapshot!.state.evidence.includes(item.id));
    const key = JSON.stringify(documents); if (key === journalKey) return; journalKey = key;
    refs.journal.replaceChildren(...documents.map(item => { const button = document.createElement('button'); button.type = 'button'; button.dataset.evidence = item.id; button.textContent = item.title; return button; }));
    refs['journal-empty'].hidden = documents.length > 0;
  }
  function renderActions() {
    const prompt = snapshot?.prompt, feedback = snapshot ? interactionFeedback(snapshot) : undefined;
    refs.interaction.hidden = !prompt || snapshot?.state.phase !== 'playing';
    text('target-label', prompt ? `${feedback?.primary ? actionLabel(feedback.primary, prompt.target) + ' · ' : ''}${prompt.label}` : '');
    (refs.interaction.querySelector('[data-action="interact"]') as HTMLButtonElement).disabled = !feedback?.primary;
    text('mission-hint', feedback?.missionHint ?? ''); text('observation', feedback?.observation ?? ''); refs.observation.hidden = !feedback?.observation;
    const allowed = feedback?.allowed ?? [];
    const keys = allowed.filter(action => SHORTCUTS[action]).map(action => `${SHORTCUTS[action]} ${actionLabel(action, prompt!.target)}`);
    text('controls-hint', `${snapshot?.controlsHint ?? 'WASD Di chuyển · Chuột Nhìn · E Tương tác · J Sổ'}${keys.length ? ' · ' + keys.join(' · ') : ''}`);
    const existing = new Map([...refs.actions.querySelectorAll<HTMLButtonElement>('button')].map(button => [button.dataset.interact, button]));
    for (const [index, action] of allowed.entries()) {
      let button = existing.get(action); if (!button) { button = document.createElement('button'); button.type = 'button'; button.dataset.interact = action; }
      existing.delete(action); const key = SHORTCUTS[action], label = actionLabel(action, prompt!.target) + (key ? ` [${key}]` : '');
      if (button.textContent !== label) button.textContent = label;
      if (key) button.setAttribute('aria-keyshortcuts', key); else button.removeAttribute('aria-keyshortcuts');
      if (refs.actions.children[index] !== button) refs.actions.insertBefore(button, refs.actions.children[index] ?? null);
    }
    for (const button of existing.values()) button.remove();
  }
  root.addEventListener('click', event => {
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('button') : null;
    if (!button || button.disabled || !root.contains(button)) return; event.stopPropagation();
    if (button.dataset.interact && snapshot?.prompt?.actions.includes(button.dataset.interact as ActionId)) { interact(button.dataset.interact as ActionId); return; }
    if (button.dataset.evidence) { const current = snapshot; const found = current?.journal.find(item => item.id === button.dataset.evidence && current.state.evidence.includes(item.id)); if (found) { panelOpener = button; selected = found; renderDocument(); renderRoute(); } return; }
    switch (button.dataset.action) {
      case 'start': if (snapshot?.canContinue) { panelOpener = button; local = 'confirm'; renderRoute(); } else callbacks.onStart(); break;
      case 'confirm-start': local = null; callbacks.onStart(); break;
      case 'continue': if (snapshot?.canContinue) callbacks.onContinue(); break;
      case 'interact': if (snapshot?.prompt) interact(); break;
      case 'pause': callbacks.onPause(); break;
      case 'resume': callbacks.onResume(); break;
      case 'retry': callbacks.onRetry(); break;
      case 'menu': callbacks.onMenu(); break;
      case 'journal': if (snapshot?.state.phase === 'paused') callbacks.onResume(); callbacks.onJournal(); break;
      case 'next-night': if (!pending && snapshot?.state.phase === 'night-complete') { pending = true; button.disabled = true; callbacks.onNextNight(); } break;
      case 'settings': panelOpener = button; local = 'settings'; renderRoute(); break;
      case 'controls': panelOpener = button; local = 'controls'; renderRoute(); break;
      case 'close': case 'back': close(); break;
    }
  }, options);
  root.addEventListener('input', event => {
    if (!(event.target instanceof HTMLInputElement)) return; const input = event.target, key = input.dataset.setting; const patch: Partial<Settings> = {};
    if (key === 'volume') patch.volume = Math.min(1, Math.max(0, Number(input.value)));
    else if (key === 'sensitivity') patch.sensitivity = Math.min(3, Math.max(.2, Number(input.value)));
    else if (key === 'muted' || key === 'reducedMotion' || key === 'subtitles') patch[key] = input.checked;
    else return; callbacks.onSettings(patch);
  }, options);
  root.addEventListener('keydown', event => {
    if (dialog.open || snapshot?.state.phase === 'menu') { event.stopPropagation(); if (event.key === 'Escape') { event.preventDefault(); close(); } }
    else if ((event.key === 'Enter' || event.code === 'Space') && event.target instanceof Element && event.target.closest('button')) event.stopPropagation();
  }, options);
  root.addEventListener('keyup', event => { if (dialog.open || snapshot?.state.phase === 'menu') event.stopPropagation(); }, options);
  window.addEventListener('keydown', event => {
    if (event.repeat || event.defaultPrevented || event.ctrlKey || event.altKey || event.metaKey || dialog.open || snapshot?.state.phase !== 'playing') return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest('input,select,textarea,[contenteditable="true"]')) return;
    if (event.code === 'KeyE' && snapshot.prompt && target && root.contains(target) && target.closest('[data-action="interact"],[data-interact]')) {
      event.preventDefault(); interact(); return;
    }
    const action = event.code === 'KeyU' ? 'use' : event.code === 'KeyB' ? 'rest' : undefined;
    if (action && snapshot && interactionFeedback(snapshot).allowed.includes(action)) { event.preventDefault(); interact(action); }
  }, options);
  for (const kind of ['mousedown','mouseup','pointerdown','pointerup','wheel'] as const) root.addEventListener(kind, event => event.stopPropagation(), options);
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); }, options);
  return {
    update(next) {
      if (disposed) return;
      if (lastPhase !== next.state.phase) { local = null; selected = null; pending = false; }
      lastPhase = next.state.phase;
      snapshot = next; root.dataset.phase = next.state.phase; root.dataset.reducedMotion = String(next.settings.reducedMotion);
      refs.menu.hidden = next.state.phase !== 'menu'; refs.hud.hidden = next.state.phase !== 'playing';
      (refs.continue as HTMLButtonElement).disabled = !next.canContinue;
      text('night', `ĐÊM ${String(next.state.night).padStart(2,'0')} / 12 · ${next.title}`); text('objective', next.objective); text('pause-objective', next.objective); text('journal-objective', next.objective);
      const charge = Number.isFinite(next.state.torch.charge) ? Math.min(1, Math.max(0, next.state.torch.charge)) : 0;
      (refs.charge as HTMLMeterElement).value = charge; root.dataset.lowBattery = String(charge < .15);
      text('torch-status', next.state.torch.on && charge > 0 ? 'Đèn pin bật' : 'Đèn pin tắt'); text('battery-label', `${Math.round(charge * 100)}%${charge < .15 ? ' · Pin yếu' : ''} · ${next.state.torch.cells} pin dự phòng`);
      text('night-conclusion', next.objective); text('death-reason', next.state.deathReason ?? 'Có điều gì đó đã xảy ra ngoài cửa.'); text('ending-title', next.title || 'Sau mười hai đêm'); text('ending-text', next.objective);
      (refs['next-night'] as HTMLButtonElement).disabled = pending;
      refs.subtitle.hidden = !next.settings.subtitles || !next.subtitle || next.state.phase === 'menu'; text('speaker', next.subtitle?.speaker ?? ''); text('spoken-text', next.subtitle?.text ?? '');
      const key = JSON.stringify(next.settings);
      if (key !== settingsKey) { settingsKey = key; for (const input of inputs) { const setting = input.dataset.setting as keyof Settings; if (setting === 'volume' || setting === 'sensitivity') { if (input.value !== String(next.settings[setting])) input.value = String(next.settings[setting]); } else input.checked = next.settings[setting]; } text('volume-value', `${Math.round(next.settings.volume * 100)}%`); text('sensitivity-value', `${next.settings.sensitivity.toFixed(2)}×`); }
      renderActions(); renderJournal(); renderDocument(); renderRoute();
    },
    toast(message) { if (disposed) return; clearTimeout(toastTimer); text('toast', message); refs.toast.hidden = !message; toastTimer = setTimeout(() => { refs.toast.hidden = true; }, 4500); },
    dispose() { if (disposed) return; disposed = true; clearTimeout(toastTimer); abort.abort(); if (dialog.open) dialog.close(); root.remove(); if (oldTabIndex === null) container.removeAttribute('tabindex'); else container.setAttribute('tabindex', oldTabIndex); },
  };
}
