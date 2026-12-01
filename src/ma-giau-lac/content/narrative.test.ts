import { describe, expect, it } from 'vitest';
import { LANDMARK_CLUES, NAME_CHOICE_IDS, STORY_CLUE_IDS } from '../contracts';
import { LEVEL_IDS } from '../world/levels/layout';
import * as narrative from './narrative';
import { CLUES, CUTSCENE_SUBTITLES, LEVEL_INTROS, NAME_CHOICES, NARRATIVE_COPY } from './narrative';

const EXPECTED_CLUES = {
  'clue-well-youngest': {
    id: 'clue-well-youngest',
    landmark: 'well',
    text: ['Cò là út, được trốn trước.', 'Anh đếm đủ rồi phải tìm em.'],
    journal: 'Cò là em út. Nó vẫn đợi người đi tìm.',
  },
  'clue-yard-household': {
    id: 'clue-yard-household',
    landmark: 'communal-yard',
    text: ['Tìm thằng Cò, con nhà họ Trần, ở bên ao.', 'Nhà họ Lê đã đủ người. Nhà họ Trần còn thiếu một đứa.'],
    journal: 'Cò thuộc nhà họ Trần, ở bên ao. Tờ tìm trẻ vẫn còn đó.',
  },
  'clue-pond-brothers': {
    id: 'clue-pond-brothers',
    landmark: 'pond',
    text: ['Văn Lộc, nhớ trông em Văn Lâm.', 'Nước lên thì dắt em đi cùng, đừng để em ở lại.'],
    journal: 'Văn Lộc là anh, Văn Lâm là em. Cò là em út nhà họ Trần.',
  },
};

const EXPECTED_NAMES = [
  { id: 'name-tran-van-lam', label: 'Trần Văn Lâm' },
  { id: 'name-tran-van-loc', label: 'Trần Văn Lộc' },
  { id: 'name-le-van-lam', label: 'Lê Văn Lâm' },
];

const EXPECTED_COPY = {
  map: {
    text: 'Qua cổng tre, men lối có vải buộc mà tới giếng đá.',
  },
  hud: {
    beforeMap: 'Xem tờ họa đồ trên chiếc xe kéo cạnh cổng.',
    afterMap: 'Theo dải vải tới giếng đá cuối ngõ.',
    atWell: 'Soi dưới gờ giếng để tìm mảnh giấy.',
    afterWell: 'Theo đèn dầu tới sân đình, tìm tờ giấy dưới mái hiên.',
    afterYard: 'Tới căn nhà bên ao, tìm lời nhắn trong gian trong.',
    afterPond: 'Theo dải vải tới miếu, gọi đúng tên đứa trẻ.',
    wrongNameHunt: 'Rời miếu, giữ khoảng cách và quan sát những lối nó có thể tới.',
    afterWrongNameHunt: 'Trở lại miếu, đọc lại ba vật chứng trước khi gọi tên.',
    afterCorrectName: 'Theo ngọn đèn dầu tới cổng, ra khỏi xóm.',
  },
  feedback: {
    clueCollected: 'Đã ghi lại lời trên giấy.',
    clueRepeated: 'Đã ghi lại rồi. Có thể xem lại lời trên giấy.',
    yardTooEarly: 'Mình còn bỏ sót dấu ở giếng. Phải quay lại xem trước.',
    pondTooEarly: 'Chưa biết đây là nhà ai. Hãy tìm dấu ở sân đình trước.',
    allCluesCollected: 'Ba mảnh đã đủ. Cần gọi tên ở miếu.',
  },
  tutorial: {
    childLine: 'Cò trốn kỹ lắm.',
    lookInstruction: 'Nhìn thẳng vào nó để chặn bước tiến. Nhìn lâu, nó sẽ tìm đường lùi.',
  },
  hunt: {
    warningSubtitle: '[Tiếng chân dừng ngoài khoảng tối]',
    warningHint: 'Nó đang tới. Tìm khoảng trống để lùi.',
    retreatSubtitle: '[Tiếng chân lùi xa]',
    ended: 'Tiếng chân đã xa. Có thể trở lại lối cũ.',
  },
  shrine: {
    missingClues: 'Chưa đủ dấu để biết tên. Hãy lần tiếp những gì đã tìm thấy.',
    prompt: 'Đứa đang trốn tên là gì?',
    deferAction: 'Để sau',
    notReady: 'Chưa thể gọi tên lúc này. Hãy lùi ra lối thoáng rồi trở lại.',
    wrongName: 'Không phải tên em.',
    huntActive: 'Nó còn ở gần. Chưa thể gọi tên lần nữa.',
    correctNameLine: 'Trần Văn Lâm. Tôi tìm thấy em rồi.',
    resolved: 'Tiếng đếm đã dứt. Cổng ra khỏi xóm đã mở.',
  },
  ending: {
    caught: 'Nó tới gần khi khuất khỏi tầm mắt.',
    retryAction: 'Thử lại',
    menuAction: 'Về màn đầu',
    retry: 'Trở lại dấu mốc vừa qua. Những gì đã tìm thấy vẫn còn.',
    exitLine: 'Lần này... có người tìm em.',
    title: 'MA GIẤU — LẠC',
    body: 'An đã ra khỏi xóm. Tiếng đếm không theo sang bên kia cổng.',
  },
};

const copyStrings = Object.values(NARRATIVE_COPY).flatMap(group => Object.values(group));
const allStrings = [
  ...Object.values(CLUES).flatMap(clue => [...clue.text, clue.journal]),
  ...NAME_CHOICES.map(choice => choice.label),
  ...copyStrings,
  ...Object.values(LEVEL_INTROS),
];

describe('MA GIẤU — LẠC approved narrative data', () => {
  it('exports only the five approved data collections', () => {
    expect(Object.keys(narrative).sort()).toEqual([
      'CLUES',
      'CUTSCENE_SUBTITLES',
      'LEVEL_INTROS',
      'NAME_CHOICES',
      'NARRATIVE_COPY',
    ]);
  });

  it('provides a non-empty intro line for every one of the eight levels', () => {
    expect(Object.keys(LEVEL_INTROS)).toEqual([...LEVEL_IDS]);
    for (const id of LEVEL_IDS) {
      expect(LEVEL_INTROS[id].trim().length).toBeGreaterThan(0);
    }
  });

  it('keeps level intros free of the three approved name choices and the answer name', () => {
    for (const intro of Object.values(LEVEL_INTROS)) {
      for (const choice of NAME_CHOICES) {
        expect(intro).not.toContain(choice.label);
      }
      expect(intro).not.toMatch(/Trần Văn Lâm|Trần Văn Lộc|Lê Văn Lâm/u);
    }
  });

  it('preserves every paper line and journal entry verbatim', () => {
    expect(CLUES).toEqual(EXPECTED_CLUES);
  });

  it('maps exactly three unique story clues to their contracted landmarks', () => {
    const entries = Object.entries(CLUES);
    expect(entries.map(([id]) => id)).toEqual([...STORY_CLUE_IDS]);
    expect(new Set(entries.map(([, clue]) => clue.id)).size).toBe(3);
    expect(CLUES).not.toHaveProperty('paper-map');
    for (const [id, clue] of entries) {
      expect(Object.keys(clue).sort()).toEqual(['id', 'journal', 'landmark', 'text']);
      expect(clue.id).toBe(id);
      expect(LANDMARK_CLUES[clue.landmark]).toBe(id);
      expect(clue.text).toHaveLength(2);
    }
  });

  it('does not give the full answer on any individual paper', () => {
    for (const clue of Object.values(CLUES)) {
      expect(clue.text.join(' ')).not.toContain('Trần Văn Lâm');
    }
  });

  it('keeps each paper within its approved revelation boundary', () => {
    const well = CLUES['clue-well-youngest'].text.join(' ');
    const yard = CLUES['clue-yard-household'].text.join(' ');
    const pond = CLUES['clue-pond-brothers'].text.join(' ');
    expect(well).not.toMatch(/Trần|Lê|Văn|Lâm|Lộc|nước|lũ|bên ao/iu);
    expect(yard).not.toMatch(/Văn Lâm|Văn Lộc|nước lên/iu);
    expect(pond).not.toMatch(/(?<!\p{L})(?:Trần|Lê)(?!\p{L})/iu);
  });

  it('does not put the full name or future given names in the first two journals', () => {
    for (const id of ['clue-well-youngest', 'clue-yard-household'] as const) {
      expect(CLUES[id].journal).not.toMatch(/Trần Văn Lâm|Văn Lâm|Văn Lộc/iu);
    }
    expect(CLUES['clue-well-youngest'].journal).not.toMatch(/Trần|Lê|nước|bên ao/iu);
  });

  it('keeps exactly three ordered name choices without answer flags', () => {
    expect(NAME_CHOICES).toEqual(EXPECTED_NAMES);
    expect(NAME_CHOICES.map(choice => choice.id)).toEqual([...NAME_CHOICE_IDS]);
    expect(new Set(NAME_CHOICES.map(choice => choice.id)).size).toBe(3);
    for (const choice of NAME_CHOICES) {
      expect(Object.keys(choice).sort()).toEqual(['id', 'label']);
    }
  });

  it('preserves all approved copy and keys including eight shrine fields', () => {
    expect(NARRATIVE_COPY).toEqual(EXPECTED_COPY);
    expect(Object.keys(NARRATIVE_COPY)).toEqual(['map', 'hud', 'feedback', 'tutorial', 'hunt', 'shrine', 'ending']);
    expect(Object.keys(NARRATIVE_COPY.shrine)).toHaveLength(8);
  });

  it('keeps exactly nine HUD objectives below twenty-two words', () => {
    const objectives = Object.values(NARRATIVE_COPY.hud);
    expect(objectives).toHaveLength(9);
    for (const objective of objectives) {
      expect(objective.trim().split(/\s+/u).length).toBeLessThan(22);
    }
  });

  it('keeps every short copy field within 140 Unicode characters', () => {
    for (const text of copyStrings) {
      expect([...text].length).toBeLessThanOrEqual(140);
    }
  });

  it('stores Vietnamese text in NFC form', () => {
    for (const text of allStrings) {
      expect(text).toBe(text.normalize('NFC'));
    }
  });

  it('keeps the opening map and objectives free of later story revelations', () => {
    const opening = [NARRATIVE_COPY.map.text, NARRATIVE_COPY.hud.beforeMap, NARRATIVE_COPY.hud.afterMap, NARRATIVE_COPY.hud.atWell];
    for (const text of opening) {
      expect(text).not.toMatch(/Trần|Lê|Lâm|Lộc|nước|miếu/iu);
    }
  });

  it('provides one shared single-sentence paper collection toast', () => {
    expect(Object.keys(NARRATIVE_COPY.feedback).filter(key => key.startsWith('clueCollected'))).toEqual(['clueCollected']);
    expect(NARRATIVE_COPY.feedback.clueCollected).toBe('Đã ghi lại lời trên giấy.');
    expect(NARRATIVE_COPY.feedback.clueCollected.match(/[.!?]+/gu)).toEqual(['.']);
    expect(Object.values(CLUES).every(clue => !Object.hasOwn(clue, 'toast'))).toBe(true);
  });

  it('preserves dialogue punctuation and omits speaker prefixes', () => {
    expect(NARRATIVE_COPY.ending.exitLine).toBe('Lần này... có người tìm em.');
    expect(NARRATIVE_COPY.ending.exitLine).not.toContain('…');
    for (const line of [NARRATIVE_COPY.tutorial.childLine, NARRATIVE_COPY.shrine.correctNameLine, NARRATIVE_COPY.ending.exitLine]) {
      expect(line).not.toMatch(/^(An|Trẻ):/u);
    }
  });

  it('provides non-empty NFC subtitle lines for all eight cutscenes', () => {
    expect(Object.keys(CUTSCENE_SUBTITLES)).toEqual(['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6', 'cs7', 'cs8']);
    for (const lines of Object.values(CUTSCENE_SUBTITLES)) {
      expect(lines.length).toBeGreaterThan(0);
      for (const line of lines) {
        expect(line.trim().length).toBeGreaterThan(0);
        expect(line).toBe(line.normalize('NFC'));
      }
    }
  });

  it('keeps cs6 as three independent close-up lines in A/B/C order', () => {
    expect(CUTSCENE_SUBTITLES.cs6).toHaveLength(3);
  });

  it('never reveals the full answer name before cs8', () => {
    for (const id of ['cs1', 'cs2', 'cs3', 'cs4', 'cs5', 'cs6', 'cs7'] as const) {
      const joined = CUTSCENE_SUBTITLES[id].join(' ');
      expect(joined).not.toMatch(/Trần Văn Lâm|Trần Văn Lộc|Lê Văn Lâm/u);
    }
  });

  it('keeps cs1 to cs4 free of the brothers\' given names and future landmarks', () => {
    for (const id of ['cs1', 'cs2', 'cs3', 'cs4'] as const) {
      const joined = CUTSCENE_SUBTITLES[id].join(' ');
      expect(joined).not.toMatch(/Văn Lộc|Văn Lâm/u);
    }
    for (const id of ['cs1', 'cs2'] as const) {
      const joined = CUTSCENE_SUBTITLES[id].join(' ');
      expect(joined).not.toMatch(/Trần|Lê|nước|bên ao|miếu/iu);
    }
  });

  it('keeps cs3 limited to information already known from the well paper', () => {
    const joined = CUTSCENE_SUBTITLES.cs3.join(' ');
    expect(joined).not.toMatch(/Trần|Lê|bên ao|miếu/iu);
  });

  it('keeps cs5 and cs6 from naming the brothers or quoting the third paper', () => {
    for (const id of ['cs5', 'cs6'] as const) {
      const joined = CUTSCENE_SUBTITLES[id].join(' ');
      expect(joined).not.toMatch(/Văn Lộc|Văn Lâm/u);
      expect(joined).not.toMatch(/thuyền|sơ tán/iu);
    }
  });

  it('keeps cs7 free of names and of the three name choices', () => {
    const joined = CUTSCENE_SUBTITLES.cs7.join(' ');
    expect(joined).not.toMatch(/Trần|Lê|Văn Lộc|Văn Lâm/u);
    for (const choice of NAME_CHOICES) {
      expect(joined).not.toContain(choice.label);
    }
  });

  it('keeps cs8 from announcing the ending or ghost line', () => {
    const joined = CUTSCENE_SUBTITLES.cs8.join(' ');
    expect(joined).not.toMatch(/đã thoát|MA GIẤU|Tôi tìm thấy em rồi/u);
  });
});
