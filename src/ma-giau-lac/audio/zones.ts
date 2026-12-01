import { LEVEL_ZONES, type LevelId } from '../world/levels/layout';
import * as textures from './textures';

export interface ZoneAcoustic {
  id: LevelId;
  origin: readonly [number, number, number];
  radius: number;
  peak: number;
  hush: boolean;
}

const ZONE_PEAK: Record<LevelId, number> = {
  'level-01': .05,
  'level-02': .06,
  'level-03': .055,
  'level-04': .012,
  'level-05': .05,
  'level-06': .058,
  'level-07': .05,
  'level-08': .045,
};

export const ZONE_ACOUSTICS: readonly ZoneAcoustic[] = LEVEL_ZONES.map(zone => ({
  id: zone.id,
  origin: zone.origin,
  radius: Math.max(zone.halfExtentX, zone.halfExtentZ) + 7,
  peak: ZONE_PEAK[zone.id],
  hush: zone.id === 'level-04',
}));

export interface AudioGraphOwner {
  own<T extends AudioNode>(node: T): T;
  finishWhenEnded(source: AudioScheduledSourceNode, owned: AudioNode[]): void;
}

function loopingSource(context: AudioContext, owner: AudioGraphOwner, buffer: AudioBuffer, into: AudioNode) {
  const source = owner.own(context.createBufferSource());
  source.buffer = buffer;
  source.loop = true;
  source.connect(into);
  owner.finishWhenEnded(source, [source]);
  source.start();
  return source;
}

export function buildZoneLayer(context: AudioContext, owner: AudioGraphOwner, zoneId: LevelId): GainNode {
  const gain = owner.own(context.createGain());
  gain.gain.value = 0;
  switch (zoneId) {
    case 'level-01': {
      const filter = owner.own(context.createBiquadFilter());
      filter.type = 'bandpass'; filter.frequency.value = 820; filter.Q.value = .6;
      filter.connect(gain);
      loopingSource(context, owner, textures.makeBambooCreak(context, 0x1a2b31), filter);
      break;
    }
    case 'level-02': {
      const filter = owner.own(context.createBiquadFilter());
      filter.type = 'lowpass'; filter.frequency.value = 2600;
      filter.connect(gain);
      loopingSource(context, owner, textures.makeWaterDrip(context, 0x2bc419), filter);
      break;
    }
    case 'level-03': {
      const filter = owner.own(context.createBiquadFilter());
      filter.type = 'bandpass'; filter.frequency.value = 540; filter.Q.value = .5;
      filter.connect(gain);
      loopingSource(context, owner, textures.makeRoofWindGust(context, 0x3fa207), filter);
      break;
    }
    case 'level-04': {
      const filter = owner.own(context.createBiquadFilter());
      filter.type = 'lowpass'; filter.frequency.value = 180;
      filter.connect(gain);
      loopingSource(context, owner, textures.makeEerieDrone(context), filter);
      break;
    }
    case 'level-05': {
      const lapFilter = owner.own(context.createBiquadFilter());
      lapFilter.type = 'lowpass'; lapFilter.frequency.value = 420;
      lapFilter.connect(gain);
      loopingSource(context, owner, textures.makePondLap(context, 0x51e833), lapFilter);
      const creakGain = owner.own(context.createGain());
      creakGain.gain.value = .6;
      creakGain.connect(gain);
      loopingSource(context, owner, textures.makeWoodCreak(context, 0x51e834), creakGain);
      break;
    }
    case 'level-06': {
      const lapFilter = owner.own(context.createBiquadFilter());
      lapFilter.type = 'lowpass'; lapFilter.frequency.value = 460;
      lapFilter.connect(gain);
      loopingSource(context, owner, textures.makePondLap(context, 0x60af52), lapFilter);
      const creakGain = owner.own(context.createGain());
      creakGain.gain.value = .3;
      creakGain.connect(gain);
      loopingSource(context, owner, textures.makeWoodCreak(context, 0x60af53), creakGain);
      break;
    }
    case 'level-07': {
      const crackleGain = owner.own(context.createGain());
      crackleGain.gain.value = .5;
      crackleGain.connect(gain);
      loopingSource(context, owner, textures.makeIncenseCrackle(context, 0x7c16d4), crackleGain);
      const bellFilter = owner.own(context.createBiquadFilter());
      bellFilter.type = 'lowpass'; bellFilter.frequency.value = 1400;
      bellFilter.connect(gain);
      loopingSource(context, owner, textures.makeTempleBell(context), bellFilter);
      break;
    }
    case 'level-08': {
      const filter = owner.own(context.createBiquadFilter());
      filter.type = 'highpass'; filter.frequency.value = 650;
      filter.connect(gain);
      loopingSource(context, owner, textures.makeLightBreeze(context, 0x8e3a91), filter);
      break;
    }
  }
  return gain;
}
