import './style.css';
import type { GameUI, InteractionAction, UICallbacks, UISnapshot } from '../contracts';

const ACTION_LABELS: Record<InteractionAction, string> = {
  inspect: 'Quan sát',
  open: 'Mở cửa',
  close: 'Đóng cửa',
  use: 'Sử dụng',
};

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
        <button class="mgl-button mgl-button-secondary" type="button" data-ui-action="replay-opening" hidden>Xem lại đoạn mở đầu</button>
        <button class="mgl-button mgl-button-quiet" type="button" data-ui-action="menu">Về màn hình chính</button>
      </div>
      <p class="mgl-button-hint">Nhấn Esc để tiếp tục.</p>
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

  <section class="mgl-presentation" data-panel="presentation" aria-label="Đoạn mở đầu" hidden>
    <button class="mgl-button mgl-button-secondary mgl-presentation-skip" type="button" data-ui-action="skip-presentation" aria-label="Bỏ qua" aria-keyshortcuts="Escape">Bỏ qua</button>
    <div class="mgl-presentation-cues">
      <p data-value="presentation-subtitle" aria-label="Phụ đề" aria-live="polite" aria-atomic="true" hidden></p>
      <p data-value="presentation-caption" aria-label="Âm thanh trong cảnh" aria-live="polite" aria-atomic="true" hidden></p>
    </div>
  </section>

  <p class="mgl-toast" data-value="toast" role="status" aria-live="polite" aria-atomic="true" hidden></p>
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
  const presentationPanel = panel('presentation');
  const skipButton = root.querySelector<HTMLButtonElement>('[data-ui-action="skip-presentation"]')!;
  const replayButton = root.querySelector<HTMLButtonElement>('[data-ui-action="replay-opening"]')!;
  const subtitle = value('presentation-subtitle');
  const caption = value('presentation-caption');
  let disposed = false;
  let clickHandlerBound = false;
  let presentationActive = false;
  let currentSessionId: string | null = null;
  let entrySessionId: string | null = null;
  let mountedSessionId: string | null = null;
  let entryFocusSucceeded = false;
  let replayAvailable = false;
  let subtitleSignature: string | null = null;
  let captionSignature: string | null = null;
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  let lastPhase: UISnapshot['state']['phase'] | undefined;
  let lastPromptSignature: string | null = null;

  function accessibleName(button: HTMLButtonElement): string {
    const labelledBy = button.getAttribute('aria-labelledby')?.trim();
    if (labelledBy) {
      return labelledBy.split(/\s+/).map(id => button.ownerDocument.getElementById(id)?.textContent ?? '').join(' ').trim();
    }
    const label = button.getAttribute('aria-label')?.trim();
    return label || button.textContent?.trim() || '';
  }

  function isPresentationReady(): boolean {
    if (disposed || !clickHandlerBound || !presentationActive || !entryFocusSucceeded
      || !currentSessionId || mountedSessionId !== currentSessionId
      || !container.isConnected || !root.isConnected || !container.contains(root)
      || !presentationPanel.isConnected || !root.contains(presentationPanel)
      || !skipButton.isConnected || !presentationPanel.contains(skipButton)
      || skipButton.disabled || skipButton.matches(':disabled') || skipButton.getAttribute('aria-disabled') === 'true'
      || skipButton.type !== 'button' || skipButton.tabIndex < 0 || !accessibleName(skipButton)
      || typeof callbacks.onSkipPresentation !== 'function') return false;
    const view = root.ownerDocument.defaultView;
    if (!view) return false;
    for (let element: HTMLElement | null = skipButton; element; element = element.parentElement) {
      if (element.hidden || element.hasAttribute('inert') || element.getAttribute('aria-hidden') === 'true') return false;
      const style = view.getComputedStyle(element);
      if (style.display === 'none' || style.visibility === 'hidden' || style.visibility === 'collapse') return false;
    }
    const rect = skipButton.getBoundingClientRect();
    return rect.width >= 44 && rect.height >= 44;
  }

  function handleClick(event: MouseEvent) {
    if (disposed || !clickHandlerBound || !root.isConnected) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest<HTMLButtonElement>('button[data-ui-action]');
    if (!button || !root.contains(button) || button.disabled || button.hidden) return;
    if (button === skipButton) {
      event.preventDefault();
      event.stopPropagation();
      if (presentationActive && currentSessionId && mountedSessionId === currentSessionId
        && typeof callbacks.onSkipPresentation === 'function') callbacks.onSkipPresentation();
      return;
    }
    if (presentationActive) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    switch (button.dataset.uiAction) {
      case 'start': callbacks.onStart(); break;
      case 'continue': callbacks.onContinue(); break;
      case 'resume': callbacks.onResume(); break;
      case 'pause': callbacks.onPause(); break;
      case 'retry': callbacks.onRetry(); break;
      case 'replay-opening': {
        if (replayAvailable && button === replayButton && typeof callbacks.onReplayOpening === 'function') {
          button.focus({ preventScroll: true });
          callbacks.onReplayOpening();
        }
        break;
      }
      case 'menu': callbacks.onMenu(); break;
      case 'interact': {
        const action = button.dataset.interactionAction as InteractionAction | undefined;
        if (action && Object.hasOwn(ACTION_LABELS, action)) callbacks.onInteract(action);
        break;
      }
    }
  }

  root.addEventListener('click', handleClick);
  clickHandlerBound = true;

  return {
    update(snapshot: UISnapshot) {
      if (disposed) return;
      const phase = snapshot.state.phase;
      const presentation = snapshot.presentation;
      const hadPresentation = presentationActive;
      presentationActive = presentation !== undefined;
      currentSessionId = typeof presentation?.sessionId === 'string' && presentation.sessionId.trim()
        ? presentation.sessionId : null;
      root.dataset.phase = phase;
      root.dataset.reducedMotion = String(snapshot.settings.reducedMotion);
      for (const name of Object.keys(panels) as (keyof typeof panels)[]) panels[name].hidden = presentationActive || phase !== name;
      presentationPanel.hidden = !presentationActive;
      replayAvailable = !presentationActive && phase === 'paused' && snapshot.canReplayOpening === true
        && typeof callbacks.onReplayOpening === 'function';
      replayButton.hidden = !replayAvailable;

      if (presentationActive) {
        const toast = value('toast');
        toast.hidden = true;
        if (toastTimer) clearTimeout(toastTimer);
        toastTimer = undefined;
        if (entrySessionId !== currentSessionId) {
          entrySessionId = currentSessionId;
          mountedSessionId = null;
          entryFocusSucceeded = false;
          if (currentSessionId) {
            skipButton.focus({ preventScroll: true });
            entryFocusSucceeded = root.ownerDocument.activeElement === skipButton;
            if (entryFocusSucceeded) mountedSessionId = currentSessionId;
          }
        }
      } else {
        entrySessionId = null;
        mountedSessionId = null;
        entryFocusSucceeded = false;
        if (!hadPresentation && phase !== lastPhase && phase !== 'playing') {
          panels[phase].querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus({ preventScroll: true });
        }
      }
      lastPhase = phase;

      const nextSubtitle = presentation?.subtitle;
      const nextSubtitleSignature = nextSubtitle ? JSON.stringify([nextSubtitle.cueId, nextSubtitle.text]) : null;
      if (nextSubtitleSignature !== subtitleSignature) {
        subtitleSignature = nextSubtitleSignature;
        subtitle.textContent = nextSubtitle?.text ?? '';
        subtitle.hidden = !nextSubtitle?.text;
      }
      const nextCaption = presentation?.caption;
      const nextCaptionSignature = nextCaption ? JSON.stringify([nextCaption.cueId, nextCaption.text]) : null;
      if (nextCaptionSignature !== captionSignature) {
        captionSignature = nextCaptionSignature;
        caption.textContent = nextCaption?.text ?? '';
        caption.hidden = !nextCaption?.text;
      }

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
    },

    isPresentationReady,

    toast(message: string) {
      if (disposed || presentationActive) return;
      const toast = value('toast');
      toast.textContent = message;
      toast.hidden = !message;
      if (toastTimer) clearTimeout(toastTimer);
      if (message) toastTimer = setTimeout(() => { toast.hidden = true; }, 4200);
    },

    dispose() {
      if (disposed) return;
      disposed = true;
      clickHandlerBound = false;
      root.removeEventListener('click', handleClick);
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = undefined;
      presentationActive = false;
      currentSessionId = null;
      entrySessionId = null;
      mountedSessionId = null;
      entryFocusSucceeded = false;
      replayAvailable = false;
      subtitleSignature = null;
      captionSignature = null;
      root.remove();
    },
  };
}
