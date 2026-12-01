import fs from 'node:fs';
import path from 'node:path';
import type { Page } from '@playwright/test';
import type { Camera, Material, Mesh, Object3D, PerspectiveCamera, Scene, SpotLight } from 'three';
import { expect, readEarnedSave, test } from './test-support';

const QA_DIR = 'docs/qa/ma-giau-lac/cam02-lifecycle';
const artifactPrefix = process.env.MGL_LIGHT_QA_PREFIX ?? '16-light-red';
if (!/^[a-zA-Z0-9-]+$/.test(artifactPrefix)) throw new Error('Invalid light QA artifact prefix');

async function renderedFrames(page: Page, count = 3) {
  await page.evaluate(frames => new Promise<void>(resolve => {
    const next = () => { if (--frames <= 0) resolve(); else requestAnimationFrame(next); };
    requestAnimationFrame(next);
  }), count);
}

async function probeFlashlight(page: Page, stage: string) {
  return page.evaluate(label => {
    const profile = (window as unknown as {
      __mglProfile?: { scene: Scene; camera: PerspectiveCamera; composer: { passes: object[] } };
    }).__mglProfile;
    if (!profile) throw new Error('Existing read-only profile is unavailable');
    const all: Object3D[] = [];
    profile.scene.traverse(object => all.push(object));
    const unique = (name: string) => {
      const matches = all.filter(object => object.name === name);
      if (matches.length !== 1) throw new Error(`${name}: expected one scene object, got ${matches.length}`);
      return matches[0];
    };
    const rig = unique('mgl-right-hand-torch-rig');
    const lens = unique('torch-lens-origin');
    const light = unique('torch-lens-spotlight') as SpotLight;
    const target = unique('torch-aim-target');
    const beam = unique('torch-dust-beam') as Mesh;
    if (!light.isSpotLight || !beam.isMesh) throw new Error('Named flashlight objects have unexpected types');
    const materialsOf = (mesh: Mesh): Material[] => Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const beamMaterials = materialsOf(beam);
    if (beamMaterials.length !== 1) throw new Error('Expected one independent beam material');
    const beamMaterial = beamMaterials[0] as Material & { uniforms: Record<string, { value: number }> };
    const ancestors = (object: Object3D) => {
      const result: { uuid: string; name: string; type: string; visible: boolean }[] = [];
      for (let node: Object3D | null = object; node; node = node.parent) {
        result.push({ uuid: node.uuid, name: node.name, type: node.type, visible: node.visible });
      }
      return result;
    };
    const visible = (object: Object3D) => ancestors(object).every(node => node.visible);
    const pose = (object: Object3D) => {
      // Decompose the published matrix into clones; never update or mutate the scene/profile.
      const position = object.position.clone();
      const quaternion = object.quaternion.clone();
      const scale = object.scale.clone();
      object.matrixWorld.decompose(position, quaternion, scale);
      return { position: position.toArray(), quaternion: quaternion.toArray(), scale: scale.toArray() };
    };
    const ownedMaterials = new Map<string, { uuid: string; type: string; visible: boolean; users: string[] }>();
    const geometry: { uuid: string; name: string; meshVisible: boolean; effectiveVisible: boolean; materialUuids: string[]; renderEnabled: boolean }[] = [];
    rig.traverse(object => {
      if (object === beam || !(object as Mesh).isMesh) return;
      const mesh = object as Mesh;
      if (!mesh.name || all.filter(item => item.name === mesh.name).length !== 1) {
        throw new Error(`Owned geometry name is empty or ambiguous: ${mesh.name}`);
      }
      const materials = materialsOf(mesh);
      if (materials.some(material => material.uuid === beamMaterial.uuid)) throw new Error('Beam material is shared with FPS geometry');
      for (const material of materials) {
        const record = ownedMaterials.get(material.uuid) ?? { uuid: material.uuid, type: material.type, visible: material.visible, users: [] };
        record.users.push(mesh.name);
        ownedMaterials.set(material.uuid, record);
      }
      geometry.push({
        uuid: mesh.uuid, name: mesh.name, meshVisible: mesh.visible, effectiveVisible: visible(mesh),
        materialUuids: materials.map(material => material.uuid), renderEnabled: visible(mesh) && materials.some(material => material.visible),
      });
    });
    const renderPasses = profile.composer.passes.filter(pass => 'scene' in pass && 'camera' in pass) as { scene: Scene; camera: Camera }[];
    if (renderPasses.length !== 1 || renderPasses[0].scene !== profile.scene) throw new Error('Actual composer scene/render camera is ambiguous');
    const renderCamera = renderPasses[0].camera as PerspectiveCamera;
    return {
      stage: label,
      phase: document.querySelector('[data-phase]')?.getAttribute('data-phase'),
      movieVisible: !document.querySelector<HTMLElement>('[data-panel="cutscene"]')?.hidden,
      rig: { uuid: rig.uuid, parentUuid: rig.parent?.uuid, visible: rig.visible, effectiveVisible: visible(rig), pose: pose(rig) },
      lens: { uuid: lens.uuid, pose: pose(lens) },
      light: { uuid: light.uuid, visible: light.visible, effectiveVisible: visible(light), intensity: light.intensity, physicalPower: light.power, pose: pose(light), ancestors: ancestors(light) },
      target: { uuid: target.uuid, pose: pose(target) },
      beam: { uuid: beam.uuid, visible: beam.visible, effectiveVisible: visible(beam), materialUuid: beamMaterial.uuid, materialVisible: beamMaterial.visible, length: beamMaterial.uniforms.uLength.value, power: beamMaterial.uniforms.uPower.value, time: beamMaterial.uniforms.uTime.value, pose: pose(beam), ancestors: ancestors(beam) },
      ownedMaterials: [...ownedMaterials.values()].sort((a, b) => a.uuid.localeCompare(b.uuid)),
      geometry: geometry.sort((a, b) => a.uuid.localeCompare(b.uuid)),
      playerCamera: { uuid: profile.camera.uuid, fov: profile.camera.fov, aspect: profile.camera.aspect, pose: pose(profile.camera) },
      renderCamera: { uuid: renderCamera.uuid, fov: renderCamera.fov, aspect: renderCamera.aspect, pose: pose(renderCamera) },
    };
  }, stage);
}

type LightProbe = Awaited<ReturnType<typeof probeFlashlight>>;

function expectPosePreserved(actual: LightProbe, before: LightProbe) {
  for (const key of ['rig', 'lens', 'light', 'target', 'playerCamera'] as const) {
    for (const field of ['position', 'quaternion'] as const) {
      actual[key].pose[field].forEach((value, index) => {
        expect.soft(value, `${actual.stage}: ${key} world ${field}[${index}]`).toBeCloseTo(before[key].pose[field][index], 7);
      });
    }
  }
  expect.soft(actual.rig.parentUuid, 'Light rig stays on the real player camera').toBe(before.playerCamera.uuid);
}

function expectPresentation(actual: LightProbe, before: LightProbe, torchOn: boolean) {
  expect.soft(actual.phase).toBe('paused');
  expect.soft(actual.movieVisible).toBe(true);
  expect.soft(actual.renderCamera.uuid, 'Movie is using the actual cinematic camera through the game composer').not.toBe(actual.playerCamera.uuid);
  expect.soft(actual.light.visible, 'Earned torch state is preserved: presenting must not turn the real spotlight off').toBe(torchOn);
  expect.soft(actual.light.effectiveVisible, 'Spotlight must also remain visible through every ancestor when torch is on').toBe(torchOn);
  expect.soft(actual.light.intensity, 'Paused replay preserves actual spotlight intensity').toBeCloseTo(before.light.intensity, 7);
  expect.soft(actual.light.physicalPower).toBeCloseTo(before.light.physicalPower, 7);
  expect.soft(actual.beam.visible).toBe(torchOn && before.beam.length > 0.08);
  expect.soft(actual.beam.effectiveVisible).toBe(torchOn && before.beam.length > 0.08);
  expect.soft(actual.beam.materialVisible, 'Real beam material must not be hidden with FPS geometry').toBe(before.beam.materialVisible);
  expect.soft(actual.beam.power, 'Paused replay retains beam power from the real charge').toBeCloseTo(before.beam.power, 7);
  expect.soft(actual.beam.length, 'Beam clipping length is preserved during paused presentation').toBeCloseTo(before.beam.length, 6);
  expect.soft(actual.ownedMaterials.map(material => material.uuid)).toEqual(before.ownedMaterials.map(material => material.uuid));
  expect.soft(actual.ownedMaterials.every(material => !material.visible), 'Only owned FPS geometry materials are hidden during the movie').toBe(true);
  expect.soft(actual.geometry.map(mesh => [mesh.uuid, mesh.meshVisible]), 'Do not overwrite individual mesh flags to hide the rig').toEqual(before.geometry.map(mesh => [mesh.uuid, mesh.meshVisible]));
  expect.soft(actual.geometry.every(mesh => !mesh.renderEnabled), 'FPS geometry rendering is disabled during the movie').toBe(true);
  expectPosePreserved(actual, before);
}

function expectRestored(actual: LightProbe, before: LightProbe) {
  expect.soft(actual.phase).toBe('paused');
  expect.soft(actual.movieVisible).toBe(false);
  expect.soft(actual.renderCamera.uuid).toBe(actual.playerCamera.uuid);
  expect.soft(actual.light.visible).toBe(before.light.visible);
  expect.soft(actual.light.effectiveVisible).toBe(before.light.effectiveVisible);
  expect.soft(actual.light.intensity).toBeCloseTo(before.light.intensity, 7);
  expect.soft(actual.beam.visible).toBe(before.beam.visible);
  expect.soft(actual.beam.effectiveVisible).toBe(before.beam.effectiveVisible);
  expect.soft(actual.beam.power).toBeCloseTo(before.beam.power, 7);
  expect.soft(actual.beam.length).toBeCloseTo(before.beam.length, 6);
  expect.soft(actual.ownedMaterials, 'Restore each original material flag exactly after presentation').toEqual(before.ownedMaterials);
  expect.soft(actual.geometry, 'Restore rendering without changing individual mesh flags').toEqual(before.geometry);
  expectPosePreserved(actual, before);
}

test('preserves the earned flashlight light and beam during paused CS1 replay while only hiding FPS geometry', async ({ page }) => {
  test.setTimeout(90_000);
  const probes: LightProbe[] = [];
  const capture = async (stage: string) => {
    await renderedFrames(page);
    const value = await probeFlashlight(page, stage);
    probes.push(value);
    return value;
  };
  const movie = page.locator('[data-panel="cutscene"]');
  const paused = page.locator('[data-panel="paused"]');
  const skip = page.locator('[data-ui-action="skip-cutscene"]');
  const resume = page.getByRole('button', { name: 'Tiếp tục chơi', exact: true });
  try {
    await page.goto('/?profile=1');
    await page.waitForFunction(() => Boolean((window as unknown as { __mglProfile?: unknown }).__mglProfile));
    await page.getByRole('button', { name: 'Bắt đầu', exact: true }).click();
    await expect(movie).toBeVisible();
    await skip.click();
    await expect(page.locator('canvas')).toBeFocused();
    await page.locator('canvas').click({ position: { x: 640, y: 400 } });
    await page.keyboard.press('KeyF');
    await expect.poll(async () => (await probeFlashlight(page, 'wait-for-real-F-on')).light.intensity).toBeGreaterThan(0);
    await page.keyboard.press('Escape');
    await expect(paused).toBeVisible();
    const onBefore = await capture('torch-on-before-paused-replay');
    expect(onBefore.light.effectiveVisible).toBe(true);
    expect(onBefore.beam.effectiveVisible).toBe(true);
    expect(onBefore.beam.length).toBeGreaterThan(0.08);
    expect(onBefore.ownedMaterials.length).toBeGreaterThan(0);
    expect(onBefore.geometry.length).toBeGreaterThan(0);
    expect(onBefore.ownedMaterials.every(material => material.visible)).toBe(true);
    const onSave = await readEarnedSave(page);
    expect(onSave.state.seenCutscenes).toContain('cs1');

    await paused.locator('[data-cutscene-id="cs1"]').click();
    await expect(movie).toBeVisible();
    const onMovie = await capture('torch-on-during-paused-replay');
    await page.screenshot({ path: path.join(QA_DIR, `${artifactPrefix}-movie-torch-on.png`) });
    expectPresentation(onMovie, onBefore, true);
    expect.soft(await readEarnedSave(page), 'Replay must not write earned progress').toEqual(onSave);
    await skip.click();
    await expect(paused).toBeVisible();
    await expect(resume).toBeFocused();
    const onAfter = await capture('torch-on-restored-paused');
    expectRestored(onAfter, onBefore);
    expect.soft(await readEarnedSave(page)).toEqual(onSave);

    await resume.click();
    await expect(page.locator('canvas')).toBeFocused();
    await page.locator('canvas').click({ position: { x: 640, y: 400 } });
    await page.keyboard.press('KeyF');
    await expect.poll(async () => (await probeFlashlight(page, 'wait-for-real-F-off')).light.intensity).toBe(0);
    await page.keyboard.press('Escape');
    await expect(paused).toBeVisible();
    const offBefore = await capture('torch-off-before-paused-replay');
    expect(offBefore.light.visible).toBe(false);
    expect(offBefore.beam.power).toBe(0);
    const offSave = await readEarnedSave(page);
    await paused.locator('[data-cutscene-id="cs1"]').click();
    await expect(movie).toBeVisible();
    const offMovie = await capture('torch-off-during-paused-replay');
    await page.screenshot({ path: path.join(QA_DIR, `${artifactPrefix}-movie-torch-off.png`) });
    expectPresentation(offMovie, offBefore, false);
    await skip.click();
    await expect(paused).toBeVisible();
    await expect(resume).toBeFocused();
    const offAfter = await capture('torch-off-restored-paused');
    expectRestored(offAfter, offBefore);
    expect.soft(await readEarnedSave(page)).toEqual(offSave);
    await resume.click();
    await expect(page.locator('canvas')).toBeFocused();
    await renderedFrames(page);
    await page.screenshot({ path: path.join(QA_DIR, `${artifactPrefix}-restored-gameplay.png`) });
  } finally {
    fs.mkdirSync(QA_DIR, { recursive: true });
    const evidence = { purpose: 'Actual earned CS1 replay; existing profile reads only, no state/torch/save mutation or renderer calls', artifactPrefix, probes };
    fs.writeFileSync(path.join(QA_DIR, `${artifactPrefix}-probes.json`), JSON.stringify(evidence, null, 2) + '\n');
    await test.info().attach('read-only-flashlight-probes', { body: JSON.stringify(evidence, null, 2), contentType: 'application/json' });
  }
});
