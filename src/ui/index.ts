import type { GameUI, Settings, StoryDocument, UiCallbacks, UiSnapshot } from '../contracts';
import './styles.css';

type LocalPanel = 'settings' | 'controls' | 'confirm' | null;

/** DOM presentation only. The runtime owns progression, pause, input and settings persistence. */
export function createUI(container: HTMLElement, callbacks: UiCallbacks): GameUI {
  const root = document.createElement('div');
  root.className = 'tfd-ui';
  root.setAttribute('aria-label', 'Game interface');
  root.innerHTML = `
    <section class="tfd-menu" data-ui="menu" aria-label="Title menu">
      <div class="tfd-menu-copy">
        <p class="tfd-eyebrow">A mystery in twelve chapters</p>
        <div class="tfd-door-mark" aria-hidden="true"><i></i><i></i><i></i></div>
        <h1 aria-label="THE TWELVE FINAL DOORS"><span>THE TWELVE</span><span>FINAL DOORS</span></h1>
        <p class="tfd-tagline">The city is empty.<br>The clock has stopped.<br>One door is waiting.</p>
        <nav class="tfd-menu-actions" aria-label="Main menu">
          <button type="button" class="tfd-primary" data-action="start">Begin story <span aria-hidden="true">↗</span></button>
          <button type="button" data-action="continue" data-ui="continue" disabled>Continue</button>
          <button type="button" data-action="settings">Settings</button>
          <button type="button" data-action="controls">How to play</button>
        </nav>
        <p class="tfd-small" data-ui="save-caption">Your progress is saved at chapter checkpoints.</p>
      </div>
      <div class="tfd-menu-clock" aria-label="Pocket watch stopped at 03:17"><span>03:17</span><small>STILL WAITING</small></div>
      <footer class="tfd-menu-footer"><span>THE TWELVE FINAL DOORS · 0.2.0</span><span>Headphones recommended · Offline play</span></footer>
    </section>
    <section class="tfd-hud" data-ui="hud" aria-label="Heads-up display" hidden>
      <header class="tfd-objective-block">
        <p class="tfd-eyebrow" data-ui="chapter-label">THE TOWER</p>
        <p class="tfd-objective" data-ui="objective" role="status" aria-live="polite"></p>
        <p class="tfd-small" data-ui="progress"></p>
      </header>
      <div class="tfd-watch" aria-label="Pocket watch 03:17">03<span>:</span>17</div>
      <div class="tfd-reticle" aria-hidden="true"></div>
      <div class="tfd-prompt-wrap"><button type="button" class="tfd-prompt" data-ui="prompt-button" data-action="interact" hidden><kbd>E</kbd><span data-ui="prompt"></span></button></div>
      <div class="tfd-status-stack">
        <div class="tfd-meter-row"><span>Stamina</span><meter data-ui="stamina" aria-label="Stamina" min="0" max="1" value="1"></meter></div>
        <div class="tfd-meter-row tfd-danger" data-ui="danger-row" hidden><span data-ui="danger-label">Danger</span><meter data-ui="danger" aria-label="Danger" min="0" max="1" value="0"></meter></div>
        <div class="tfd-meter-row" data-ui="resource-row" hidden><span data-ui="resource-label"></span><meter data-ui="resource" min="0" max="1" value="1"></meter><small data-ui="resource-value"></small></div>
        <span class="tfd-state-label" data-ui="crouch" hidden>CROUCHING</span>
      </div>
      <div class="tfd-tools"><span class="tfd-physical-tools" data-ui="physical-tools" hidden><button type="button" aria-label="Jump" data-action="jump"><kbd>Space</kbd> Jump</button><button type="button" aria-label="Climb" data-action="climb"><kbd>E</kbd> Climb</button><button type="button" aria-label="Toggle gravity" data-action="gravity" data-ui="gravity"><kbd>G</kbd> Gravity <b data-ui="gravity-state">NORMAL</b></button></span><button type="button" data-action="memory" data-ui="memory"><kbd>Q</kbd> Lens <span data-ui="memory-state">OFF</span></button><span class="tfd-tool-label"><kbd>F</kbd> Torch <b data-ui="torch-state">ON</b></span><button type="button" data-action="journal"><kbd>J</kbd> Journal</button><span class="tfd-tool-label"><kbd>Esc</kbd> Pause</span></div>
    </section>
    <aside class="tfd-controls-hint" data-ui="controls-hint" hidden><p data-ui="controls-hint-text"></p><button type="button" data-ui="essential-interact" data-action="essential-interact" hidden></button></aside>
    <div class="tfd-letterbox" data-ui="letterbox" aria-hidden="true" hidden></div>
    <button type="button" class="tfd-skip" data-ui="skip" data-action="skip" hidden>Skip cinematic <span aria-hidden="true">→</span></button>
    <div class="tfd-ending-cue" data-ui="ending-cue" hidden><span data-ui="ending-cue-label"></span></div>
    <section class="tfd-credits" data-ui="credits" aria-label="Credits" hidden><div class="tfd-credits-copy"><p class="tfd-eyebrow">THE TWELVE FINAL DOORS · 0.2.0</p><h2>Credits</h2><div class="tfd-credit-lines" data-ui="credit-lines"></div><progress data-ui="credits-progress" aria-label="Credits progress" max="20" value="0"></progress><button type="button" data-action="skip-credits" data-ui="skip-credits">Skip credits</button><p class="tfd-small">The story continues after the credits.</p></div></section>
    <section class="tfd-postcredit" data-ui="postcredit" aria-label="After the credits" hidden><p class="tfd-postcredit-message" data-ui="postcredit-message" role="status" aria-live="polite" aria-atomic="true"></p><p class="tfd-postcredit-notice" data-ui="postcredit-notice"></p></section>
    <div class="tfd-subtitle" data-ui="subtitle" role="status" aria-live="polite" aria-atomic="true" hidden><span data-ui="speaker"></span><p data-ui="line"></p></div>
    <div class="tfd-toast" data-ui="toast" role="status" aria-live="polite" hidden></div>
    <dialog class="tfd-dialog" data-ui="dialog" aria-label="Game menu">
      <section data-panel="pause" hidden>
        <p class="tfd-eyebrow">Take a breath</p><h2>Paused</h2><p class="tfd-muted" data-ui="pause-objective"></p>
        <div class="tfd-actions"><button type="button" class="tfd-primary" data-action="resume">Resume</button><button type="button" data-action="journal">Journal</button><button type="button" data-action="settings">Settings</button><button type="button" data-action="controls">How to play</button><button type="button" data-action="hint" data-ui="hint-button">Show a hint</button><button type="button" data-action="restart">Restart chapter</button><button type="button" data-action="menu">Return to title</button></div>
        <p class="tfd-hint" data-ui="hint" hidden></p>
      </section>
      <section data-panel="settings" hidden>
        <p class="tfd-eyebrow">Make room for the dark</p><h2>Settings</h2>
        <p class="tfd-muted">Changes apply immediately. Your place in the story is kept.</p>
        <label class="tfd-setting"><span>Volume <output data-ui="volume-output">60%</output></span><input type="range" aria-label="Volume" data-setting="volume" min="0" max="1" step="0.01" value="0.6"></label>
        <label class="tfd-setting"><span>Brightness <output data-ui="brightness-output">100%</output></span><input type="range" aria-label="Brightness" data-setting="brightness" min="0.5" max="1.8" step="0.05" value="1"></label>
        <p class="tfd-small">Raise brightness until you can distinguish shapes in shadow.</p>
        <label class="tfd-setting"><span>Mouse sensitivity <output data-ui="sensitivity-output">1.00×</output></span><input type="range" aria-label="Mouse sensitivity" data-setting="sensitivity" min="0.2" max="3" step="0.05" value="1"></label>
        <label class="tfd-checkbox"><input type="checkbox" data-setting="reducedMotion" aria-label="Reduce motion"><span>Reduce motion<small>Disable camera bob and shake.</small></span></label>
        <button type="button" data-action="back">Back</button>
      </section>
      <section data-panel="controls" hidden>
        <p class="tfd-eyebrow">Find your way</p><h2>How to play</h2>
        <p class="tfd-muted">Your story begins in the empty city. Let the opening breathe, then follow the prompt to stand up. Click the scene to look around, or drag if mouse capture is unavailable.</p>
        <dl class="tfd-controls"><dt>W A S D / Arrows</dt><dd>Walk</dd><dt>Mouse / Drag</dt><dd>Look</dd><dt>Shift</dt><dd>Run</dd><dt>Ctrl / C</dt><dd>Crouch</dd><dt>Space</dt><dd>Jump</dd><dt>E</dt><dd>Interact / climb a nearby ledge</dd><dt>G</dt><dd>Toggle gravity when unlocked</dd><dt>Q</dt><dd>Memory lens / reflection</dd><dt>F</dt><dd>Flashlight</dd><dt>J / Tab</dt><dd>Journal & objectives</dd><dt>Esc</dt><dd>Pause</dd></dl>
        <p class="tfd-small">Water changes reachable paths. Gravity needs visible support. Look for differences in repeating corridors. Collected documents and pause-menu hints can help.</p><button type="button" data-action="back">Back</button>
      </section>
      <section data-panel="journal" hidden>
        <p class="tfd-eyebrow">Only what you have found</p><h2>Journal</h2><p class="tfd-muted" data-ui="journal-objective"></p>
        <p class="tfd-small" data-ui="journal-count"></p><div class="tfd-journal-list" data-ui="journal-list"></div>
        <p class="tfd-muted" data-ui="journal-empty">No documents collected yet. Look for pages and recordings as you explore.</p><button type="button" data-action="resume">Close journal</button>
      </section>
      <section data-panel="document" hidden><p class="tfd-eyebrow">Recovered document</p><h2 data-ui="document-title"></h2><article class="tfd-document-text" data-ui="document-text"></article><button type="button" data-action="back">Back</button></section>
      <section data-panel="choice" hidden><p class="tfd-eyebrow">Your response</p><h2 data-ui="choice-title"></h2><p class="tfd-choice-text" data-ui="choice-text"></p><div class="tfd-choice-list" data-ui="choices"></div><button type="button" data-action="resume" class="tfd-quiet">Step away</button></section>
      <section data-panel="dead" hidden><p class="tfd-eyebrow">The story is not over</p><h2>Lost in the silence</h2><p class="tfd-muted">Return to this chapter's checkpoint. Earlier chapters remain saved. Evidence found since this checkpoint will need to be recovered again.</p><div class="tfd-actions"><button type="button" data-action="retry" class="tfd-primary">Retry chapter</button><button type="button" data-action="menu">Return to title</button></div></section>
      <section data-panel="ending" hidden><p class="tfd-eyebrow">THE END</p><h2 data-ui="ending-title"></h2><p class="tfd-ending-text" data-ui="ending-text"></p><div class="tfd-actions"><button type="button" data-action="continue-loop" data-ui="continue-loop" class="tfd-primary" hidden>Return to the city</button><button type="button" data-action="menu">Return to title</button><button type="button" data-action="start">Begin a new story</button></div><p class="tfd-small" data-ui="loop-notice" hidden>Continue the loop with your history, evidence and settings intact. Beginning a new story clears this journey's history.</p></section>
      <section data-panel="confirm" hidden><p class="tfd-eyebrow">Before you go</p><h2 data-ui="confirm-title"></h2><p class="tfd-muted" data-ui="confirm-text"></p><div class="tfd-actions"><button type="button" data-action="back">Keep my place</button><button type="button" data-action="confirm" class="tfd-warning">Confirm</button></div></section>
    </dialog>`;
  container.append(root);
  const controller = new AbortController();
  const { signal } = controller;
  const originalTabIndex = container.getAttribute('tabindex');
  if (originalTabIndex === null) container.tabIndex = -1;
  const get = <T extends HTMLElement = HTMLElement>(name: string): T => {
    const found = root.querySelector<T>(`[data-ui="${name}"]`);
    if (!found) throw new Error(`Missing UI element: ${name}`);
    return found;
  };
  const dialog = get<HTMLDialogElement>('dialog');
  const sections = [...dialog.querySelectorAll<HTMLElement>('[data-panel]')];
  const inputs = [...root.querySelectorAll<HTMLInputElement>('[data-setting]')];
  const refs = Object.fromEntries([...root.querySelectorAll<HTMLElement>('[data-ui]')].map(el => [el.dataset.ui!, el]));
  let snapshot: UiSnapshot | null = null;
  let localPanel: LocalPanel = null;
  let selectedDocument: StoryDocument | null = null;
  let pendingConfirm: 'start' | 'restart' | null = null;
  let activeRoute: string | null = null;
  let opener: HTMLElement | null = null;
  let panelOpener: HTMLElement | null = null;
  let destroyed = false;
  let hasSubtitle = false;
  let hasToast = false;
  let creditsKey = '';
  let creditsSkipSent = false;
  let loopSent = false;
  let cinematicSkipSent = false;
  let cinematicEvent = '';
  let cinematicTime = -1;
  let essentialWasVisible = false;
  let hintVisible = false;
  let journalKey = '';
  let choicesKey = '';
  let snapshotSettingsKey = '';
  let toastTimer: ReturnType<typeof setTimeout> | undefined;
  let settings: Settings = { volume: .6, brightness: 1, sensitivity: 1, reducedMotion: false };
  const setText = (el: HTMLElement, text: string) => { if (el.textContent !== text) el.textContent = text; };
  const text = (name: string, value: string) => setText(refs[name], value);
  const clamp = (value: number, min = 0, max = 1) => Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;
  const meter = (name: string, value: number) => {
    const el = refs[name] as HTMLMeterElement;
    const next = clamp(value);
    if (el.value !== next) el.value = next;
  };

  function focusPanel() {
    const section = sections.find(el => !el.hidden);
    const first = section?.querySelector<HTMLElement>('button:not(:disabled), input, [tabindex="0"]');
    (first ?? dialog).focus({ preventScroll: true });
  }

  function renderRoute() {
    if (destroyed) return;
    const phase = snapshot?.phase;
    const route = localPanel ?? (selectedDocument ? 'document' : phase === 'paused' ? 'pause' :
      phase && ['journal', 'choice', 'dead', 'ending'].includes(phase) ? phase : null);
    if (route === activeRoute) return;
    activeRoute = route;
    for (const section of sections) section.hidden = section.dataset.panel !== route;
    if (route) {
      if (!dialog.open) {
        opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        if (document.pointerLockElement) document.exitPointerLock();
        dialog.showModal();
      }
      dialog.setAttribute('aria-label', route === 'pause' ? 'Paused' : route[0].toUpperCase() + route.slice(1));
      focusPanel();
    } else if (dialog.open) {
      dialog.close();
      if (opener?.isConnected && opener.getClientRects().length) opener.focus({ preventScroll: true });
      else container.focus({ preventScroll: true });
      opener = null;
    }
  }

  function renderSettings() {
    for (const input of inputs) {
      const key = input.dataset.setting as keyof Settings;
      if (key === 'reducedMotion') input.checked = settings.reducedMotion;
      else if (input.value !== String(settings[key])) input.value = String(settings[key]);
    }
    text('volume-output', `${Math.round(settings.volume * 100)}%`);
    text('brightness-output', `${Math.round(settings.brightness * 100)}%`);
    text('sensitivity-output', `${settings.sensitivity.toFixed(2)}×`);
    root.dataset.reducedMotion = String(settings.reducedMotion);
  }

  function renderJournal() {
    if (!snapshot) return;
    // Never read chapter.documents: a chapter definition can contain undiscovered evidence.
    const collected = new Set(snapshot.save.collected);
    const documents = snapshot.journal.filter(doc => collected.has(doc.id));
    const key = JSON.stringify(documents.map(doc => [doc.id, doc.title, doc.text]));
    if (key === journalKey) return;
    journalKey = key;
    const list = refs['journal-list'];
    list.replaceChildren();
    for (const doc of documents) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'tfd-journal-entry';
      button.dataset.document = doc.id;
      button.textContent = doc.title;
      button.setAttribute('aria-label', doc.title);
      list.append(button);
    }
    refs['journal-empty'].hidden = documents.length > 0;
    text('journal-count', `${documents.length} recovered ${documents.length === 1 ? 'document' : 'documents'}`);
  }

  function renderChoices() {
    const choice = snapshot?.choice;
    text('choice-title', choice?.title ?? 'Choose your response');
    text('choice-text', choice?.text ?? 'There is no response available. You can step away.');
    const key = JSON.stringify(choice?.options ?? []);
    if (key === choicesKey) return;
    choicesKey = key;
    const list = refs.choices;
    const existing = new Map([...list.querySelectorAll<HTMLButtonElement>('button')].map(button => [button.dataset.choice, button]));
    const focused = document.activeElement;
    for (const [index, option] of (choice?.options ?? []).entries()) {
      let button = existing.get(option.id);
      if (!button) {
        button = document.createElement('button');
        button.type = 'button';
        button.className = 'tfd-choice';
        button.dataset.choice = option.id;
        button.append(document.createElement('span'));
      }
      existing.delete(option.id);
      button.setAttribute('aria-label', option.label);
      setText(button.querySelector('span')!, option.label);
      let description = button.querySelector('small');
      if (option.description) {
        if (!description) { description = document.createElement('small'); button.append(description); }
        setText(description, option.description);
      } else description?.remove();
      if (list.children[index] !== button) list.insertBefore(button, list.children[index] ?? null);
    }
    for (const button of existing.values()) button.remove();
    if (activeRoute === 'choice' && dialog.open && focused instanceof HTMLElement && !focused.isConnected) focusPanel();
  }

  function openDocument(doc: StoryDocument) {
    panelOpener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    selectedDocument = doc;
    localPanel = null;
    text('document-title', doc.title);
    text('document-text', doc.text);
    renderRoute();
  }

  function back() {
    const restore = panelOpener;
    if (localPanel) { localPanel = null; pendingConfirm = null; renderRoute(); }
    else if (selectedDocument) {
      selectedDocument = null;
      text('document-text', '');
      renderRoute();
      if (snapshot?.phase !== 'journal') callbacks.onResume();
    } else if (snapshot && ['paused', 'journal', 'choice'].includes(snapshot.phase)) callbacks.onResume();
    if (restore?.isConnected && restore.getClientRects().length && (!dialog.open || dialog.contains(restore))) restore.focus({ preventScroll: true });
    panelOpener = null;
  }

  function confirm(kind: 'start' | 'restart') {
    panelOpener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    pendingConfirm = kind;
    localPanel = 'confirm';
    text('confirm-title', kind === 'start' ? 'Begin a new story?' : 'Restart this chapter?');
    text('confirm-text', kind === 'start' ? 'This replaces your saved journey. Settings will be kept.' : 'Current chapter progress will return to its checkpoint. Earlier chapters remain saved.');
    renderRoute();
  }

  function onClick(event: MouseEvent) {
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('button') : null;
    if (!button || button.disabled || !root.contains(button)) return;
    event.stopPropagation();
    if (button.dataset.choice !== undefined) { callbacks.onChoice(button.dataset.choice); return; }
    if (button.dataset.document !== undefined) {
      const current = snapshot;
      const doc = current?.journal.find(item => item.id === button.dataset.document && current.save.collected.includes(item.id));
      if (doc) openDocument(doc);
      return;
    }
    switch (button.dataset.action) {
      case 'start':
        if (snapshot?.canContinue) confirm('start');
        else callbacks.onStart();
        break;
      case 'continue': if (snapshot?.canContinue) callbacks.onContinue(); break;
      case 'resume': selectedDocument = null; callbacks.onResume(); break;
      case 'retry': callbacks.onRestartChapter(); break;
      case 'restart': confirm('restart'); break;
      case 'menu': callbacks.onMenu(); break;
      case 'interact': if (snapshot?.prompt) callbacks.onInteract(); break;
      case 'essential-interact':
        if (snapshot && ((snapshot.awaitingWake && snapshot.controlsHint) || (!snapshot.awaitingWake && snapshot.hideHUD && snapshot.phase === 'playing' && snapshot.prompt))) callbacks.onInteract();
        break;
      case 'jump': callbacks.onJump(); break;
      case 'climb': callbacks.onClimb(); break;
      case 'gravity': callbacks.onToggleGravity(); break;
      case 'memory': callbacks.onToggleMemory(); break;
      case 'journal': callbacks.onJournal(); break;
      case 'skip':
        if (snapshot?.phase === 'cinematic' && !snapshot.awaitingWake && !cinematicSkipSent) { cinematicSkipSent = true; (refs.skip as HTMLButtonElement).disabled = true; callbacks.onSkipCinematic(); }
        break;
      case 'skip-credits':
        if (snapshot?.phase === 'credits' && !creditsSkipSent) { creditsSkipSent = true; (refs['skip-credits'] as HTMLButtonElement).disabled = true; callbacks.onSkipCredits(); }
        break;
      case 'continue-loop':
        if (snapshot?.phase === 'ending' && snapshot.ending?.id === 'loop' && !loopSent) { loopSent = true; (refs['continue-loop'] as HTMLButtonElement).disabled = true; callbacks.onContinueLoop(); }
        break;
      case 'settings': panelOpener = button; localPanel = 'settings'; renderRoute(); break;
      case 'controls': panelOpener = button; localPanel = 'controls'; renderRoute(); break;
      case 'hint':
        hintVisible = !hintVisible;
        refs.hint.hidden = !hintVisible;
        text('hint-button', hintVisible ? 'Hide hint' : 'Show a hint');
        break;
      case 'back': back(); break;
      case 'confirm': {
        const action = pendingConfirm;
        pendingConfirm = null;
        localPanel = null;
        renderRoute();
        if (action === 'start') callbacks.onStart();
        else if (action === 'restart') callbacks.onRestartChapter();
        break;
      }
    }
  }

  root.addEventListener('click', onClick, { signal });
  root.addEventListener('input', event => {
    if (!(event.target instanceof HTMLInputElement)) return;
    const key = event.target.dataset.setting;
    if (key === 'reducedMotion') settings = { ...settings, reducedMotion: event.target.checked };
    else if (key === 'volume' || key === 'brightness' || key === 'sensitivity') {
      const limits = key === 'volume' ? [0, 1] : key === 'brightness' ? [.5, 1.8] : [.2, 3];
      settings = { ...settings, [key]: clamp(Number(event.target.value), limits[0], limits[1]) };
    } else return;
    renderSettings();
    callbacks.onSettings({ ...settings });
  }, { signal });
  root.addEventListener('keydown', event => {
    if (!dialog.open && snapshot?.phase !== 'menu') {
      // Native button activation must not also reach the runtime's Space/Enter shortcut.
      if ((event.key === 'Enter' || event.code === 'Space') && event.target instanceof Element && event.target.closest('button')) event.stopPropagation();
      return;
    }
    event.stopPropagation();
    if (event.key === 'Escape') { event.preventDefault(); back(); }
  }, { signal });
  root.addEventListener('keyup', event => { if (dialog.open || snapshot?.phase === 'menu') event.stopPropagation(); }, { signal });
  for (const type of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'wheel'] as const) {
    root.addEventListener(type, event => event.stopPropagation(), { signal });
  }
  dialog.addEventListener('cancel', event => { event.preventDefault(); back(); }, { signal });

  return {
    update(next) {
      if (destroyed) return;
      const phaseChanged = snapshot?.phase !== next.phase;
      if (phaseChanged) {
        localPanel = null;
        pendingConfirm = null;
        if (next.phase !== 'journal') selectedDocument = null;
        hintVisible = false;
        refs.hint.hidden = true;
        text('hint-button', 'Show a hint');
        creditsSkipSent = false;
        loopSent = false;
      }
      if (phaseChanged || (next.cinematic?.event ?? '') !== cinematicEvent || (next.cinematic?.time ?? -1) < cinematicTime) cinematicSkipSent = false;
      cinematicEvent = next.cinematic?.event ?? '';
      cinematicTime = next.cinematic?.time ?? -1;
      snapshot = next;
      root.dataset.phase = next.phase;
      root.dataset.ending = next.ending?.id ?? (['erase', 'sacrifice', 'loop'].includes(next.cinematic?.event ?? '') ? next.cinematic!.event : '');
      refs.menu.hidden = next.phase !== 'menu';
      refs.hud.hidden = next.hideHUD || Boolean(next.awaitingWake) || !['playing', 'hub'].includes(next.phase);
      refs.letterbox.hidden = next.phase !== 'cinematic';
      refs.skip.hidden = next.phase !== 'cinematic' || Boolean(next.awaitingWake);
      (refs.skip as HTMLButtonElement).disabled = cinematicSkipSent;
      refs.subtitle.hidden = !hasSubtitle || !['hub', 'playing', 'cinematic'].includes(next.phase);
      refs.toast.hidden = !hasToast || next.hideHUD || !['hub', 'playing'].includes(next.phase);
      const showHint = Boolean(next.controlsHint) && ['playing', 'hub', 'cinematic'].includes(next.phase);
      const essential = Boolean((next.awaitingWake && showHint) || (!next.awaitingWake && next.hideHUD && next.phase === 'playing' && next.prompt));
      refs['controls-hint'].hidden = !showHint && !essential;
      refs['controls-hint-text'].hidden = !showHint;
      refs['essential-interact'].hidden = !essential;
      text('controls-hint-text', next.controlsHint ?? '');
      text('essential-interact', next.prompt.replace(/^\s*E\s*[·:]\s*/i, '') || 'Stand up');
      refs['physical-tools'].hidden = next.chapter?.theme !== 'temple';
      text('gravity-state', next.chapterState.gravity ? 'INVERTED' : 'NORMAL');
      refs.gravity.setAttribute('aria-pressed', String(next.chapterState.gravity));
      const finalEvent = next.phase === 'cinematic' && ['erase', 'sacrifice', 'loop'].includes(next.cinematic?.event ?? '');
      refs['ending-cue'].hidden = !finalEvent;
      text('ending-cue-label', next.cinematic?.event === 'erase' ? 'A · ERASE' : next.cinematic?.event === 'sacrifice' ? 'B · SACRIFICE' : 'C · LOOP');
      refs.credits.hidden = next.phase !== 'credits';
      refs.postcredit.hidden = next.phase !== 'postcredit';
      if (next.credits) {
        const key = JSON.stringify(next.credits.lines);
        if (key !== creditsKey) {
          creditsKey = key;
          refs['credit-lines'].replaceChildren(...next.credits.lines.map(line => { const p = document.createElement('p'); p.textContent = line; return p; }));
        }
        const progress = refs['credits-progress'] as HTMLProgressElement;
        progress.max = Math.max(.1, next.credits.duration);
        progress.value = clamp(next.credits.elapsed, 0, progress.max);
      }
      (refs['skip-credits'] as HTMLButtonElement).disabled = creditsSkipSent;
      if (next.postcredit) {
        refs.postcredit.dataset.stage = String(next.postcredit.stage);
        text('postcredit-message', next.postcredit.message);
        const localVideo = /^(blob:|data:video\/)/i.test(next.postcredit.videoUrl ?? '');
        text('postcredit-notice', localVideo ? 'Local gameplay recording' : next.postcredit.fallback || 'Gameplay recording unavailable — reconstructed local scene.');
        refs['postcredit-notice'].hidden = next.cinematic?.event === 'postcredit-off';
      }
      refs['continue-loop'].hidden = next.ending?.id !== 'loop';
      refs['loop-notice'].hidden = next.ending?.id !== 'loop';
      (refs['continue-loop'] as HTMLButtonElement).disabled = loopSent;
      const continueButton = refs.continue as HTMLButtonElement;
      continueButton.disabled = !next.canContinue;
      text('save-caption', next.canContinue ? 'A saved journey is waiting. Continue from your chapter checkpoint.' : 'Your progress is saved at chapter checkpoints.');
      const chapter = next.chapter && next.chapter.id <= next.save.unlocked ? next.chapter : null;
      text('chapter-label', chapter ? `CHAPTER ${chapter.roman} · ${chapter.title}` : 'A JOURNEY IN TWELVE CHAPTERS');
      text('objective', next.objective);
      text('pause-objective', next.objective);
      text('journal-objective', next.objective);
      const total = Math.max(0, Math.floor(next.total));
      text('progress', total > 0 ? `${Math.min(total, Math.max(0, Math.floor(next.progress)))} / ${total} steps` : 'Explore at your own pace');
      text('prompt', next.prompt.replace(/^\s*E\s*[·:]\s*/i, ''));
      refs['prompt-button'].hidden = !next.prompt;
      text('memory-state', next.memory ? 'ON' : 'OFF');
      refs.memory.setAttribute('aria-pressed', String(next.memory));
      text('torch-state', next.flashlight ? 'ON' : 'OFF');
      refs.crouch.hidden = !next.crouching;
      meter('stamina', next.stamina);
      meter('danger', next.danger);
      refs['danger-row'].hidden = next.danger <= .02;
      text('danger-label', next.danger > .7 ? 'DANGER' : 'Unease');
      refs['resource-row'].hidden = !next.resource;
      if (next.resource) {
        text('resource-label', next.resource.label);
        meter('resource', next.resource.value);
        refs.resource.setAttribute('aria-label', next.resource.label);
        text('resource-value', `${Math.round(clamp(next.resource.value) * 100)}%`);
      }
      text('hint', next.hint ?? 'Look closely at the environment and the documents you have collected.');
      text('ending-title', next.ending?.title ?? 'Beyond the door');
      text('ending-text', next.ending?.text ?? 'Your journey has reached its end.');
      const key = JSON.stringify(next.settings);
      if (key !== snapshotSettingsKey) {
        snapshotSettingsKey = key;
        settings = { volume: clamp(next.settings.volume), brightness: clamp(next.settings.brightness, .5, 1.8), sensitivity: clamp(next.settings.sensitivity, .2, 3), reducedMotion: Boolean(next.settings.reducedMotion) };
        renderSettings();
      }
      renderJournal();
      renderChoices();
      renderRoute();
      if (phaseChanged && next.phase === 'credits') refs['skip-credits'].focus({ preventScroll: true });
      if (essential && !essentialWasVisible && !refs['essential-interact'].hidden && !dialog.open) refs['essential-interact'].focus({ preventScroll: true });
      essentialWasVisible = essential;
    },
    subtitle(line) {
      if (destroyed) return;
      hasSubtitle = Boolean(line);
      refs.subtitle.hidden = !line || Boolean(snapshot && !['hub', 'playing', 'cinematic'].includes(snapshot.phase));
      text('speaker', line?.speaker ?? '');
      text('line', line?.text ?? '');
    },
    toast(message) {
      if (destroyed) return;
      clearTimeout(toastTimer);
      hasToast = Boolean(message);
      text('toast', message);
      refs.toast.hidden = !message || Boolean(snapshot?.hideHUD);
      toastTimer = setTimeout(() => { hasToast = false; refs.toast.hidden = true; }, 4500);
    },
    showDocument(doc) { if (!destroyed) openDocument(doc); },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      clearTimeout(toastTimer);
      controller.abort();
      if (dialog.open) dialog.close();
      root.remove();
      if (originalTabIndex === null) container.removeAttribute('tabindex');
      else container.setAttribute('tabindex', originalTabIndex);
    },
  };
}
