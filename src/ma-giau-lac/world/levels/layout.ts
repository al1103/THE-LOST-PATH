export const LEVEL_IDS = [
  'level-01',
  'level-02',
  'level-03',
  'level-04',
  'level-05',
  'level-06',
  'level-07',
  'level-08',
] as const;

export type LevelId = typeof LEVEL_IDS[number];

export interface GroundRect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface LevelZone {
  id: LevelId;
  order: number;
  slug: string;
  title: string;
  rootName: string;
  origin: readonly [number, number, number];
  halfExtentX: number;
  halfExtentZ: number;
}

export const MIN_WALKABLE_CLEARANCE = 0.9;
export const HAMLET_GROUND_TOP_Y = -0.065;
export const LEVEL_GROUND_PAD_THICKNESS = 0.12;
export const LEVEL_GROUND_PAD_CENTER_Y = HAMLET_GROUND_TOP_Y + LEVEL_GROUND_PAD_THICKNESS / 2;

export const LEVEL_ZONES: readonly LevelZone[] = [
  {
    id: 'level-01',
    order: 1,
    slug: 'cong-tre',
    title: 'Cổng tre',
    rootName: 'level01-cong-tre',
    origin: [6.4, 0, 2.6],
    halfExtentX: 3.2,
    halfExtentZ: 3.2,
  },
  {
    id: 'level-02',
    order: 2,
    slug: 'gieng',
    title: 'Giếng',
    rootName: 'level02-gieng',
    origin: [-9.4, 0, -3.4],
    halfExtentX: 2.8,
    halfExtentZ: 3.0,
  },
  {
    id: 'level-03',
    order: 3,
    slug: 'san-dinh',
    title: 'Sân đình',
    rootName: 'level03-san-dinh',
    origin: [16.4, 0, -5.4],
    halfExtentX: 3.8,
    halfExtentZ: 4.2,
  },
  {
    id: 'level-04',
    order: 4,
    slug: 'ngo-sau-dinh',
    title: 'Ngõ sau đình',
    rootName: 'level04-ngo-sau-dinh',
    origin: [16.4, 0, -13.6],
    halfExtentX: 3.8,
    halfExtentZ: 2.8,
  },
  {
    id: 'level-05',
    order: 5,
    slug: 'nha-ben-ao',
    title: 'Nhà bên ao',
    rootName: 'level05-nha-ben-ao',
    origin: [-16.1, 0, -10.55],
    halfExtentX: 3.5,
    halfExtentZ: 3.05,
  },
  {
    id: 'level-06',
    order: 6,
    slug: 'ben-ao',
    title: 'Bến ao',
    rootName: 'level06-ben-ao',
    origin: [-16.1, 0, -17.1],
    halfExtentX: 3.5,
    halfExtentZ: 2.5,
  },
  {
    id: 'level-07',
    order: 7,
    slug: 'mieu',
    title: 'Miếu',
    rootName: 'level07-mieu',
    origin: [-16.1, 0, -23.3],
    halfExtentX: 3.5,
    halfExtentZ: 2.7,
  },
  {
    id: 'level-08',
    order: 8,
    slug: 'loi-ra',
    title: 'Lối ra',
    rootName: 'level08-loi-ra',
    origin: [0, 0, -27.6],
    halfExtentX: 5.0,
    halfExtentZ: 1.2,
  },
];

export const LEVEL_ZONE_BY_ID = LEVEL_ZONES.reduce((map, zone) => {
  map[zone.id] = zone;
  return map;
}, {} as Record<LevelId, LevelZone>) as Readonly<Record<LevelId, LevelZone>>;

export function levelZoneRect(zone: LevelZone): GroundRect {
  return {
    minX: zone.origin[0] - zone.halfExtentX,
    maxX: zone.origin[0] + zone.halfExtentX,
    minZ: zone.origin[2] - zone.halfExtentZ,
    maxZ: zone.origin[2] + zone.halfExtentZ,
  };
}

export function rectClearance(rect: GroundRect): number {
  return Math.min(rect.maxX - rect.minX, rect.maxZ - rect.minZ);
}

export function rectsOverlap(a: GroundRect, b: GroundRect): boolean {
  return a.minX < b.maxX && b.minX < a.maxX && a.minZ < b.maxZ && b.minZ < a.maxZ;
}

export type LevelLinkNode = LevelId | 'hamlet-lane';

export interface LevelLink {
  name: string;
  from: LevelLinkNode;
  to: LevelLinkNode;
  segments: readonly GroundRect[];
}

export const HAMLET_LANE_RECT: GroundRect = { minX: -1.9, maxX: 1.9, minZ: -26.0, maxZ: 5.0 };

export const LEVEL_LINKS: readonly LevelLink[] = [
  {
    name: 'lane-shoulder-to-gate-yard',
    from: 'hamlet-lane',
    to: 'level-01',
    segments: [{ minX: 1.7, maxX: 3.4, minZ: 0.4, maxZ: 3.8 }],
  },
  {
    name: 'lane-west-spur-to-well',
    from: 'hamlet-lane',
    to: 'level-02',
    segments: [{ minX: -6.8, maxX: -1.7, minZ: -4.6, maxZ: -2.2 }],
  },
  {
    name: 'stepping-stones-to-communal-yard',
    from: 'hamlet-lane',
    to: 'level-03',
    segments: [{ minX: 1.7, maxX: 12.8, minZ: -3.2, maxZ: -2.0 }],
  },
  {
    name: 'communal-yard-to-back-alley',
    from: 'level-03',
    to: 'level-04',
    segments: [{ minX: 14.0, maxX: 18.6, minZ: -11.2, maxZ: -9.2 }],
  },
  {
    name: 'back-alley-west-return-to-lane',
    from: 'level-04',
    to: 'hamlet-lane',
    segments: [{ minX: 1.7, maxX: 13.0, minZ: -16.2, maxZ: -14.6 }],
  },
  {
    name: 'lane-west-crossing-to-pond-house',
    from: 'hamlet-lane',
    to: 'level-05',
    segments: [
      { minX: -13.2, maxX: -1.7, minZ: -16.2, maxZ: -14.8 },
      { minX: -13.8, maxX: -12.4, minZ: -15.0, maxZ: -13.4 },
    ],
  },
  {
    name: 'pond-house-back-path-to-landing',
    from: 'level-05',
    to: 'level-06',
    segments: [{ minX: -18.2, maxX: -14.0, minZ: -15.2, maxZ: -13.4 }],
  },
  {
    name: 'landing-bank-path-to-shrine',
    from: 'level-06',
    to: 'level-07',
    segments: [{ minX: -18.2, maxX: -14.0, minZ: -21.4, maxZ: -19.2 }],
  },
  {
    name: 'shrine-north-track-to-exit',
    from: 'level-07',
    to: 'level-08',
    segments: [{ minX: -17.0, maxX: -4.0, minZ: -27.8, maxZ: -25.8 }],
  },
  {
    name: 'lane-head-to-exit',
    from: 'hamlet-lane',
    to: 'level-08',
    segments: [{ minX: -1.9, maxX: 1.9, minZ: -27.4, maxZ: -25.8 }],
  },
];
