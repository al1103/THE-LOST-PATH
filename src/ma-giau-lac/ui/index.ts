import './style.css';
import type { CutsceneId, GameUI, InteractionAction, UICallbacks, UISnapshot } from '../contracts';
import { CUTSCENE_SUBTITLES } from '../content/narrative';

const ACTION_LABELS: Record<InteractionAction, string> = {
  inspect: 'Quan sát',
  open: 'Mở cửa',
  close: 'Đóng cửa',
  use: 'Sử dụng',
};

const CUTSCENE_LABELS: Record<CutsceneId, string> = {
  cs1: 'Cổng tre',
  cs2: 'Giếng đá',
  cs3: 'Sân đình',
  cs4: 'Ngõ sau đình',
  cs5: 'Nhà bên ao',
  cs6: 'Bến ao',
  cs7: 'Miếu nhỏ',
  cs8: 'Lối ra',
};

const CUTSCENE_SUBTITLE_LINE_MS = 4200;

const MARKUP = `
  <section class="mgl-screen mgl-menu" data-panel="menu" aria-labelledby="mgl-title" hidden>
    <div class="mgl-menu-card">
      <p class="mgl-eyebrow"><span class="mgl-mark" aria-hidden="true"></span> HỒ SƠ ĐÊM · 01</p>
      <h1 id="mgl-title">MA GIẤU — LẠC</h1>
      <p class="mgl-lede">Con đường lạ dừng lại bên cổng tre. Trong xóm vắng, có tiếng trẻ con đang đếm.</p>
      <div class="mgl-menu-actions" role="group" aria-label="Bắt đầu hoặc tiếp tục trò chơi">
        <button class="mgl-button mgl-button-primary" type="button" data-ui-action="start">Bắt đầu</button>
        <button class="mgl-button mgl-button-secondary" type="button" data-ui-action="continue" aria-describedby="mgl-continue-hint">Tiếp tục</button>
      </div>
      <p class="mgl-button-hint" id="mgl-continue-hint" data-value="continue-hint">Chưa có điểm kiểm tra để tiếp tục.</p>
      <div class="mgl-menu-rule" aria-hidden="true"></div>
      <p class="mgl-controls-title">ĐIỀU KHIỂN</p>
      <p class="mgl-controls-copy">WASD di chuyển <span aria-hidden="true">·</span> Chuột nhìn quanh <span aria-hidden="true">·</span> Shift chạy <span aria-hidden="true">·</span> E tương tác</p>
      <p class="mgl-controls-copy">F bật/tắt đèn pin <span aria-hidden="true">·</span> Q hé cửa <span aria-hidden="true">·</span> R thay pin <span aria-hidden="true">·</span> J nhật ký <span aria-hidden="true">·</span> Esc tạm dừng</p>
      <p class="mgl-offline-note">TRẢI NGHIỆM NGOẠI TUYẾN</p>
    </div>
  </section>

  <section class="mgl-hud" data-panel="playing" aria-label="Thông tin trong trò chơi" hidden>
    <header class="mgl-objective" aria-labelledby="mgl-objective-label">
      <p class="mgl-eyebrow" id="mgl-objective-label">MỤC TIÊU HIỆN TẠI</p>
      <p class="mgl-objective-text" data-value="objective"></p>
    </header>
    <div class="mgl-hud-topline" aria-hidden="true"><span data-value="title">MA GIẤU — LẠC</span><span class="mgl-live-mark">ĐANG THEO DÕI</span></div>
    <div class="mgl-prompt" data-value="prompt" aria-live="polite" aria-atomic="true" hidden>
      <p class="mgl-prompt-label" data-value="target-label"></p>
      <div class="mgl-prompt-actions" data-value="prompt-actions"></div>
    </div>
    <aside class="mgl-controls" aria-label="Phím điều khiển">
      <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> Di chuyển</span>
      <span>Chuột nhìn quanh</span>
      <span><kbd>Shift</kbd> Chạy</span>
      <span><kbd>E</kbd> Tương tác</span>
      <span><kbd>Q</kbd> Hé cửa khi đang nhìn cửa</span>
      <span><kbd>F</kbd> Đèn pin</span>
      <span><kbd>Esc</kbd> Tạm dừng</span>
    </aside>
    <button class="mgl-pause-button" type="button" data-ui-action="pause" aria-label="Tạm dừng trò chơi">Tạm dừng</button>
    <p class="mgl-message" data-value="message" role="status" aria-live="polite" aria-atomic="true" hidden></p>
  </section>

  <section class="mgl-screen mgl-dialog-screen" data-panel="paused" aria-labelledby="mgl-pause-title" hidden>
    <div class="mgl-dialog">
      <p class="mgl-eyebrow"><span class="mgl-mark" aria-hidden="true"></span> TẠM DỪNG</p>
      <h2 id="mgl-pause-title">Làng vẫn im lặng.</h2>
      <p class="mgl-dialog-copy">Tiến độ được giữ tại điểm kiểm tra gần nhất.</p>
      <div class="mgl-dialog-actions" role="group" aria-label="Tùy chọn tạm dừng">
        <button class="mgl-button mgl-button-primary" type="button" data-ui-action="resume">Tiếp tục chơi</button>
        <button class="mgl-button mgl-button-secondary" type="button" data-ui-action="retry">Chơi lại từ điểm kiểm tra</button>
        <button class="mgl-button mgl-button-quiet" type="button" data-ui-action="menu">Về màn hình chính</button>
      </div>
      <p class="mgl-button-hint">Nhấn Esc để tiếp tục.</p>
      <div class="mgl-menu-rule" aria-hidden="true"></div>
      <p class="mgl-controls-title" id="mgl-replay-title">XEM LẠI ĐOẠN PHIM</p>
      <div class="mgl-replay-list" data-value="replay-list" role="group" aria-labelledby="mgl-replay-title"></div>
    </div>
  </section>

  <section class="mgl-screen mgl-dialog-screen" data-panel="dead" aria-labelledby="mgl-dead-title" hidden>
    <div class="mgl-dialog" role="alert">
      <p class="mgl-eyebrow mgl-eyebrow-danger"><span class="mgl-mark" aria-hidden="true"></span> BỊ TÌM THẤY</p>
      <h2 id="mgl-dead-title">Đêm chưa kết thúc.</h2>
      <p class="mgl-dialog-copy" data-value="death-reason"></p>
      <div class="mgl-dialog-actions" role="group" aria-label="Thử lại hoặc thoát">
        <button class="mgl-button mgl-button-primary" type="button" data-ui-action="retry">Chơi lại từ điểm kiểm tra</button>
        <button class="mgl-button mgl-button-quiet" type="button" data-ui-action="menu">Về màn hình chính</button>
      </div>
    </div>
  </section>

  <section class="mgl-screen mgl-dialog-screen" data-panel="ending" aria-labelledby="mgl-ending-title" hidden>
    <div class="mgl-dialog">
      <p class="mgl-eyebrow"><span class="mgl-mark" aria-hidden="true"></span> TRỜI SẮP SÁNG</p>
      <h2 id="mgl-ending-title">Con đường đã mở.</h2>
      <p class="mgl-dialog-copy">Đêm giữ lại những điều An đã tìm thấy.</p>
      <button class="mgl-button mgl-button-primary" type="button" data-ui-action="menu">Về màn hình chính</button>
    </div>
  </section>

  <p class="mgl-toast" data-value="toast" role="status" aria-live="polite" aria-atomic="true" hidden></p>

  <section class="mgl-cutscene" data-panel="cutscene" aria-label="Đoạn phim cắt cảnh" hidden>
    <div class="mgl-cutscene-bar mgl-cutscene-bar-top" aria-hidden="true"></div>
    <div class="mgl-cutscene-middle" aria-hidden="true"></div>
    <div class="mgl-cutscene-bar mgl-cutscene-bar-bottom">
      <p class="mgl-cutscene-subtitle" data-value="cutscene-subtitle" aria-live="polite" aria-atomic="true"></p>
    </div>
    <button class="mgl-button mgl-button-secondary mgl-cutscene-skip" type="button" data-ui-action="skip-cutscene" aria-label="Bỏ qua đoạn phim. Phím tắt: Space hoặc Enter">Bỏ qua</button>
  </section>
`;

export function createUI(container: HTMLElement, callbacks: UICallbacks): GameUI {
  const root = document.createElement('div');
  root.className = 'mgl-ui';
  root.innerHTML = MARKUP;
  container.append(root);

  const panel = (name: string) => root.querySelector<HTMLElement>(`[data-panel="${name}"]`)!;
  const value = (name: string) => root.querySelector<HTMLElement>(`[data-value="${name}"]`)!;
  const panels = {
    menu: panel('menu'),
    playing: panel('playing'),
    paused: panel('paused'),
    dead: panel('dead'),
    ending: panel('ending'),
  };
  const continueButton = root.querySelector<HTMLButtonElement>('[data-ui-action="continue"]')!;
  const actionContainer = value('prompt-actions');
  const cutscenePanel = panel('cutscene');
  const cutsceneSubtitle = value('cutscene-subtitle');
  const cutsceneSkipButton = root.querySelector<HTMLButtonElement>('[data-ui-action="skip-cutscene"]')!;
  const replayList = value('replay-list');
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  let lastPhase: UISnapshot['state']['phase'] | undefined;
  let lastPromptSignature: string | null = null;
  let activeCutscene: CutsceneId | null = null;
  let cutsceneStartedAt: number | null = null;
  let lastReplaySignature: string | null = null;
  let pendingReplayFocus = false;

  function handleClick(event: MouseEvent) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>('button[data-ui-action]');
    if (!button || button.disabled) return;
    switch (button.dataset.uiAction) {
      case 'start': callbacks.onStart(); break;
      case 'continue': callbacks.onContinue(); break;
      case 'resume': callbacks.onResume(); break;
      case 'pause': callbacks.onPause(); break;
      case 'retry': callbacks.onRetry(); break;
      case 'menu': callbacks.onMenu(); break;
      case 'skip-cutscene': callbacks.onSkipCutscene(); break;
      case 'replay-cutscene': {
        const id = button.dataset.cutsceneId as CutsceneId | undefined;
        if (id && Object.hasOwn(CUTSCENE_LABELS, id)) {
          pendingReplayFocus = true;
          callbacks.onReplayCutscene(id);
        }
        break;
      }
      case 'interact': {
        const action = button.dataset.interactionAction as InteractionAction | undefined;
        if (action && Object.hasOwn(ACTION_LABELS, action)) callbacks.onInteract(action);
        break;
      }
    }
  }

  root.addEventListener('click', handleClick);

  return {
    update(snapshot: UISnapshot) {
      const phase = snapshot.state.phase;
      const cutscene = snapshot.activeCutscene ?? null;
      root.dataset.phase = phase;
      for (const name of Object.keys(panels) as (keyof typeof panels)[]) panels[name].hidden = !!cutscene || phase !== name;

      if (!cutscene && phase !== lastPhase && phase !== 'playing') {
        panels[phase].querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true });
      }
      lastPhase = phase;

      continueButton.disabled = !snapshot.canContinue;
      continueButton.setAttribute('aria-disabled', String(!snapshot.canContinue));
      value('continue-hint').textContent = snapshot.canContinue
        ? 'Tiếp tục sẽ mở điểm kiểm tra đã lưu.'
        : 'Chưa có điểm kiểm tra để tiếp tục.';
      value('title').textContent = snapshot.title.trim() || 'MA GIẤU — LẠC';
      value('objective').textContent = snapshot.objective.trim() || 'Quan sát con đường phía trước.';
      const prompt = snapshot.prompt;
      value('prompt').hidden = !prompt;
      value('target-label').textContent = prompt?.label ?? '';
      const promptSignature = prompt ? JSON.stringify([prompt.target, prompt.label, prompt.actions]) : null;
      if (promptSignature !== lastPromptSignature) {
        lastPromptSignature = promptSignature;
        actionContainer.replaceChildren();
        for (const action of prompt?.actions ?? []) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = 'mgl-interact-button';
          button.dataset.uiAction = 'interact';
          button.dataset.interactionAction = action;
          button.setAttribute('aria-label', `${prompt?.label ?? 'Mục tiêu'}: ${ACTION_LABELS[action]} (E)`);
          button.innerHTML = `<kbd aria-hidden="true">E</kbd><span>${ACTION_LABELS[action]}</span>`;
          actionContainer.append(button);
        }
      }

      value('death-reason').textContent = snapshot.state.deathReason || 'Lần này chưa thoát được. Hãy thử lại từ điểm kiểm tra.';
      const message = value('message');
      message.textContent = snapshot.message ?? '';
      message.hidden = !snapshot.message;

      if (cutscene !== activeCutscene) {
        activeCutscene = cutscene;
        if (cutscene) {
          cutsceneStartedAt = performance.now();
          cutscenePanel.hidden = false;
          cutsceneSkipButton.focus({ preventScroll: true });
        } else {
          cutsceneStartedAt = null;
          cutscenePanel.hidden = true;
        }
      }
      if (pendingReplayFocus && !cutscene) {
        pendingReplayFocus = false;
        if (phase === 'paused') panels.paused.querySelector<HTMLButtonElement>('[data-ui-action="resume"]')?.focus({ preventScroll: true });
      }
      if (cutscene) {
        const lines = CUTSCENE_SUBTITLES[cutscene] ?? [];
        const elapsedMs = cutsceneStartedAt !== null ? Math.max(0, performance.now() - cutsceneStartedAt) : 0;
        const lineIndex = Math.min(lines.length - 1, Math.floor(elapsedMs / CUTSCENE_SUBTITLE_LINE_MS));
        cutsceneSubtitle.textContent = lines[lineIndex] ?? '';
      }

      const seenCutscenes = Array.isArray(snapshot.state.seenCutscenes) ? snapshot.state.seenCutscenes : [];
      const replaySignature = seenCutscenes.join(',');
      if (replaySignature !== lastReplaySignature) {
        lastReplaySignature = replaySignature;
        replayList.replaceChildren();
        if (!seenCutscenes.length) {
          const empty = document.createElement('p');
          empty.className = 'mgl-button-hint';
          empty.textContent = 'Chưa có đoạn phim nào được xem.';
          replayList.append(empty);
        } else {
          for (const id of seenCutscenes) {
            const label = CUTSCENE_LABELS[id] ?? id;
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'mgl-button mgl-button-quiet mgl-replay-button';
            button.dataset.uiAction = 'replay-cutscene';
            button.dataset.cutsceneId = id;
            button.setAttribute('aria-label', `Xem lại đoạn phim: ${label}`);
            button.textContent = label;
            replayList.append(button);
          }
        }
      }
    },

    toast(message: string) {
      const toast = value('toast');
      toast.textContent = message;
      toast.hidden = !message;
      if (toastTimer) clearTimeout(toastTimer);
      if (message) toastTimer = setTimeout(() => { toast.hidden = true; }, 4200);
    },

    dispose() {
      root.removeEventListener('click', handleClick);
      if (toastTimer) clearTimeout(toastTimer);
      root.remove();
    },
  };
}
