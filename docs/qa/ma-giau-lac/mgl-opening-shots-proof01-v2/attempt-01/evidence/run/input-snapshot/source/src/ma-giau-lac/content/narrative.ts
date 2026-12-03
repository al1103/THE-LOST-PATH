import type { ClueDefinition, NameChoiceDefinition, StoryClueId } from '../contracts';

export const CLUES = {
  'clue-well-youngest': {
    id: 'clue-well-youngest',
    landmark: 'well',
    text: [
      'Cò là út, được trốn trước.',
      'Anh đếm đủ rồi phải tìm em.',
    ],
    journal: 'Cò là em út. Nó vẫn đợi người đi tìm.',
  },
  'clue-yard-household': {
    id: 'clue-yard-household',
    landmark: 'communal-yard',
    text: [
      'Tìm thằng Cò, con nhà họ Trần, ở bên ao.',
      'Nhà họ Lê đã đủ người. Nhà họ Trần còn thiếu một đứa.',
    ],
    journal: 'Cò thuộc nhà họ Trần, ở bên ao. Tờ tìm trẻ vẫn còn đó.',
  },
  'clue-pond-brothers': {
    id: 'clue-pond-brothers',
    landmark: 'pond',
    text: [
      'Văn Lộc, nhớ trông em Văn Lâm.',
      'Nước lên thì dắt em đi cùng, đừng để em ở lại.',
    ],
    journal: 'Văn Lộc là anh, Văn Lâm là em. Cò là em út nhà họ Trần.',
  },
} as const satisfies Readonly<Record<StoryClueId, ClueDefinition>>;

export const NAME_CHOICES = [
  { id: 'name-tran-van-lam', label: 'Trần Văn Lâm' },
  { id: 'name-tran-van-loc', label: 'Trần Văn Lộc' },
  { id: 'name-le-van-lam', label: 'Lê Văn Lâm' },
] as const satisfies readonly NameChoiceDefinition[];

export const NARRATIVE_COPY = {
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
} as const;
