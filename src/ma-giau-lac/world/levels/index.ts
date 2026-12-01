import type { LevelBuilder } from './context';
import type { LevelId } from './layout';
import { buildLevel01 } from './01-cong-tre';
import { buildLevel02 } from './02-gieng';
import { buildLevel03 } from './03-san-dinh';
import { buildLevel04 } from './04-ngo-sau-dinh';
import { buildLevel05 } from './05-nha-ben-ao';
import { buildLevel06 } from './06-ben-ao';
import { buildLevel07 } from './07-mieu';
import { buildLevel08 } from './08-loi-ra';

export const CAMPAIGN_LEVELS_ROOT_NAME = 'campaign-levels';

export const LEVEL_BUILDERS: Readonly<Record<LevelId, LevelBuilder>> = {
  'level-01': buildLevel01,
  'level-02': buildLevel02,
  'level-03': buildLevel03,
  'level-04': buildLevel04,
  'level-05': buildLevel05,
  'level-06': buildLevel06,
  'level-07': buildLevel07,
  'level-08': buildLevel08,
};

export { buildLevelApron } from './apron';
export type { LevelBuilder, LevelContext, LevelPalette, SurfacePattern } from './context';
export * from './layout';
