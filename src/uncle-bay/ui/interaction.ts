import { NIGHTS, VOICE_LINES } from '../content';
import type { ActionId, DoorId, TargetId, UISnapshot } from '../contracts';

export const ACTIONS: Record<ActionId, string> = { inspect: 'Xem kỹ', take: 'Nhặt lấy', open: 'Mở cửa', close: 'Đóng cửa', lock: 'Khóa cửa', unlock: 'Mở khóa', switch: 'Bật / tắt đèn', search: 'Lục tìm', listen: 'Lắng nghe', peek: 'Nhìn qua khe', respect: 'Kính lễ', answer: 'Nhấc máy', tune: 'Dò đài', use: 'Sử dụng', rest: 'Nghỉ ngơi', shine: 'Chiếu đèn', extinguish: 'Tắt đèn pin', relight: 'Bật lại đèn pin', turn: 'Quay lại', wait: 'Chờ đợi' };
export const SHORTCUTS: Partial<Record<ActionId, string>> = { use: 'U', rest: 'B' };

export function actionLabel(action: ActionId, target: TargetId): string {
  if (action === 'open' || action === 'close') {
    const verb = action === 'open' ? 'Mở' : 'Đóng';
    if (target === 'drawer') return `${verb} ngăn kéo`;
    if (target === 'cabinet') return `${verb} tủ`;
  }
  return ACTIONS[action];
}

/** Presentation of the authored step only: core still validates and performs every action/reveal. */
export function interactionFeedback(snapshot: UISnapshot) {
  const { state, prompt } = snapshot, night = NIGHTS.find(item => item.id === state.night), step = night?.steps[state.stage];
  const door = prompt ? state.doors[prompt.target as DoorId] : undefined;
  const allowed = (prompt?.actions ?? []).filter(action => !door || (action !== 'open' || !door.open) && (action !== 'close' || door.open) && (action !== 'lock' || !door.open && !door.locked) && (action !== 'unlock' || door.locked));
  // Mirror core defaultAction so the E label describes what the existing input actually does.
  let primary: ActionId | undefined = door?.locked ? 'unlock' : prompt && step?.target === prompt.target && step.trigger !== 'observe' && allowed.includes(step.action) ? step.action : door ? door.open ? 'close' : 'open' : allowed[0];
  if (primary && !allowed.includes(primary)) primary = allowed[0];
  const hold = Math.max(0, ...(step?.requires ?? []).map(condition => 'seconds' in condition ? condition.seconds ?? 0 : 0));
  const duration = hold ? ` Giữ yên ${hold.toLocaleString('vi-VN')} giây.` : '';
  let missionHint = 'Đến gần và hướng tâm nhìn vào vật. Lời nhắc dưới tâm nhìn ghi rõ hành động của E.';
  if (step?.action === 'rest') missionHint = 'Đến gần giường, nhìn vào giường rồi nhấn E hoặc B để nghỉ.';
  else if (step?.action === 'use') missionHint = 'Nhìn đúng vật trong nhiệm vụ; nhấn E hoặc U để sử dụng khi lời nhắc hiện lên.';
  else if (step?.trigger === 'observe') {
    if (step.action === 'shine' || step.action === 'relight') missionHint = `Nhấn F nếu đèn đang tắt, căn chùm sáng vào vật trong nhiệm vụ.${duration} Không cần nhấn E.`;
    else if (step.action === 'extinguish') missionHint = `Nhấn F để tắt đèn, tiếp tục nhìn đúng chỗ.${duration}`;
    else missionHint = `Làm theo hướng quan sát trong nhiệm vụ.${duration} Không cần nhấn E.`;
    if (step.target === 'door-gap' && (step.action === 'shine' || step.action === 'relight')) missionHint += ' Nếu chùm sáng chỉ gặp gỗ, lùi nhẹ và căn lại vào khe.';
  }
  let observation = '';
  if (state.phase === 'playing' && state.night === 1 && snapshot.settings.subtitles) {
    if (state.flags['ub-saw-inside']) observation = night?.steps.find(item => item.id === 'ub-n01-turn')?.subtitle ?? '';
    else if (state.flags['ub-empty-porch']) observation = night?.steps.find(item => item.id === 'ub-n01-on')?.subtitle ?? '';
    else if (state.flags['ub-saw-outside']) {
      const voice = VOICE_LINES.find(item => item.id === night?.steps.find(item => item.id === 'ub-n01-shine')?.voice);
      if (voice) observation = `Qua khe cửa · ${voice.speaker}: “${voice.text}”`;
    }
  }
  return { allowed, primary, missionHint, observation };
}
