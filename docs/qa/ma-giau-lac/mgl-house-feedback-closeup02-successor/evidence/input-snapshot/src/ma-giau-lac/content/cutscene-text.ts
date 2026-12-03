import {
  CAMPAIGN_INTRO_IDS, type CampaignIntroId, type CampaignProgress, type CutsceneTextBoard,
} from '../contracts';
import { getCampaignReplayIds } from '../core/campaign-intros';
import { validateCampaignProgress } from '../core/campaign-progress';

const boards: Readonly<Record<CampaignIntroId, CutsceneTextBoard>> = {
  cs1: {
    introId: 'cs1',
    cues: [
      { id: 'cs-text-01-opening-a', speaker: 'an-thought', voiceText: 'Mình lạc đường rồi.', subtitleText: '[An nghĩ] Mình lạc đường rồi.' },
      { id: 'cs-text-01-opening-b', speaker: 'an-thought', voiceText: 'Chẳng biết hỏi ai.', subtitleText: '[An nghĩ] Chẳng biết hỏi ai.' },
      { id: 'cs-text-01-a', speaker: 'an-thought', voiceText: 'Ai còn ở trong xóm thế này?', subtitleText: '[An nghĩ] Ai còn ở trong xóm thế này?' },
    ],
  },
  cs2: { introId: 'cs2', cues: [] },
  cs3: { introId: 'cs3', cues: [] },
  cs4: {
    introId: 'cs4',
    cues: [{ id: 'cs-text-04-a', speaker: 'an-thought', voiceText: 'Tường sập rồi.', subtitleText: '[An nghĩ] Tường sập rồi.' }],
  },
  cs5: { introId: 'cs5', cues: [] },
  cs6: {
    introId: 'cs6',
    cues: [
      { id: 'cs-text-06-a', speaker: 'adult-memory', voiceText: 'Đưa mọi người ra đình trước đã.', subtitleText: '[Ký ức] Đưa mọi người ra đình trước đã.' },
      { id: 'cs-text-06-b', speaker: 'adult-memory', voiceText: 'Tưởng hai anh em nó đi cùng nhau rồi...', subtitleText: '[Ký ức] Tưởng hai anh em nó đi cùng nhau rồi...' },
      { id: 'cs-text-06-c', speaker: 'an-thought', voiceText: 'Còn em... vẫn trốn, vẫn chờ người tìm.', subtitleText: '[An nghĩ] Còn em... vẫn trốn, vẫn chờ người tìm.' },
    ],
  },
  cs7: { introId: 'cs7', cues: [] },
  cs8: {
    introId: 'cs8',
    cues: [{ id: 'cs-text-08-a', speaker: 'an-thought', voiceText: 'Cổng mở rồi.', subtitleText: '[An nghĩ] Cổng mở rồi.' }],
  },
};

function isCampaignIntroId(value: unknown): value is CampaignIntroId {
  return typeof value === 'string' && CAMPAIGN_INTRO_IDS.some(id => id === value);
}

export function getUnlockedCutsceneText(
  progress: Readonly<CampaignProgress>, introId: unknown,
): CutsceneTextBoard | null {
  if (!isCampaignIntroId(introId)) return null;
  const canonical = validateCampaignProgress(progress);
  if (!canonical || !getCampaignReplayIds(canonical).includes(introId)) return null;
  const board = boards[introId];
  return {
    introId: board.introId,
    cues: board.cues.map(cue => ({
      id: cue.id, speaker: cue.speaker, voiceText: cue.voiceText, subtitleText: cue.subtitleText,
    })),
  };
}
