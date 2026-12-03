import { expect, type Page } from '@playwright/test';

type MousePoint = { x: number; y: number };

export async function startWithNativeMouseOrigin(page: Page): Promise<MousePoint> {
  const start = page.getByRole('button', { name: 'Bắt đầu', exact: true });
  await expect(start).toBeVisible();
  await expect(start).toBeEnabled();
  const bounds = await start.boundingBox();
  if (!bounds) throw new Error('Start button has no public DOM bounding box');
  const origin = {
    x: Math.round(bounds.x + bounds.width / 2),
    y: Math.round(bounds.y + bounds.height / 2),
  };
  await page.mouse.click(origin.x, origin.y);
  return origin;
}

export async function aimAtOpenGateLeaf(page: Page, origin: MousePoint): Promise<() => Promise<void>> {
  const closePrompt = page.getByRole('button', { name: /Cổng phên tre đầu xóm: Đóng cửa/ });
  await expect(closePrompt).toBeHidden();
  const viewport = page.viewportSize();
  if (!viewport || origin.x < 8 || origin.x >= viewport.width - 8
    || origin.y < 8 || origin.y >= viewport.height - 8) {
    throw new Error('Native mouse origin must be inside the fixed gameplay viewport');
  }
  const visited: MousePoint[] = [origin];
  const move = async (point: MousePoint) => {
    expect(await page.evaluate(() => document.pointerLockElement === document.querySelector('canvas')),
      'Native aiming requires the real gameplay canvas pointer lock').toBe(true);
    await page.mouse.move(point.x, point.y);
    await page.evaluate(() => new Promise<void>(resolve => {
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
    }));
    expect(await page.evaluate(() => document.pointerLockElement === document.querySelector('canvas')),
      'Pointer lock must remain active through native aiming').toBe(true);
  };
  const restore = async () => {
    for (let index = visited.length - 2; index >= 0; index--) await move(visited[index]);
    visited.length = 1;
  };
  try {
    const maxSteps = Math.min(32, Math.floor((origin.x - 8) / 20));
    for (let step = 1; step <= maxSteps; step++) {
      const point = { x: origin.x - step * 20, y: origin.y };
      await move(point);
      visited.push(point);
      if (await closePrompt.isVisible()) return restore;
    }
    throw new Error(`No real gate leaf action found within ${maxSteps} native mouse steps`);
  } catch (error) {
    await restore();
    throw error;
  }
}
