import { describe, expect, it } from 'vitest';
import { PlayerController, advancePlayer, shouldCaptureGameplayKey } from './player';

function resetWalkingPlayer() {
  const player = new PlayerController();
  player.reset({ position: [0, 1.6, 0], yaw: 0, pitch: 0, crouching: false });
  player.keys.add('KeyW');
  return player;
}

describe('Uncle Bay player input', () => {
  it('accumulates mouse movement in both yaw directions before the next frame', () => {
    const player = new PlayerController();
    player.queueLook(40, 0, 1);
    player.queueLook(20, 0, 1);
    player.update(.016, [], true);
    const turnedRight = player.yaw;
    expect(turnedRight).toBeLessThan(0);

    player.queueLook(-60, 0, 1);
    player.update(.016, [], true);
    expect(player.yaw).toBeCloseTo(0, 10);
  });

  it('captures the first movement key even while a menu button keeps focus', () => {
    expect(shouldCaptureGameplayKey('KeyW', true)).toBe(true);
    expect(shouldCaptureGameplayKey('KeyE', true)).toBe(false);
    expect(shouldCaptureGameplayKey('KeyW', false)).toBe(true);
  });

  it('catches up a frame-time spike with bounded movement steps', () => {
    const caughtUp = resetWalkingPlayer();
    const stepped = resetWalkingPlayer();

    const steps = advancePlayer(caughtUp, .2, [], true);
    for (let i = 0; i < 4; i++) stepped.update(.05, [], true);

    expect(steps).toBe(4);
    expect(caughtUp.camera.position.x).toBeCloseTo(stepped.camera.position.x, 10);
    expect(caughtUp.camera.position.z).toBeCloseTo(stepped.camera.position.z, 10);
  });
});
