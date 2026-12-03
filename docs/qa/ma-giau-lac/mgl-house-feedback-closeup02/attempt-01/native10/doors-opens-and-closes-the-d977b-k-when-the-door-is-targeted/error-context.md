# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: doors.spec.ts >> opens and closes the village gate with E and teaches Q peek when the door is targeted
- Location: tests/e2e/ma-giau-lac/doors.spec.ts:4:1

# Error details

```
Error: Runtime, WebGL and offline-network checks

expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 3

- Array []
+ Array [
+   "requestfailed: http://127.0.0.1:5174/ma-giau-lac-icon.svg net::ERR_ABORTED",
+ ]
```

# Page snapshot

```yaml
- generic:
  - main "MA GIẤU — LẠC":
    - generic:
      - generic:
        - region "Thông tin trong trò chơi":
          - generic "MỤC TIÊU HIỆN TẠI":
            - paragraph: MỤC TIÊU HIỆN TẠI
            - paragraph: Xem tờ họa đồ giấy dó trên chiếc xe kéo gỗ gãy bên cổng tre rồi lần theo đèn dầu vào xóm.
          - generic [aria-hidden]:
            - generic: MA GIẤU — LẠC
            - generic: ĐANG THEO DÕI
          - complementary "Phím điều khiển":
            - generic:
              - generic: W
              - generic: A
              - generic: S
              - generic: D
              - text: Di chuyển
            - generic: Chuột nhìn quanh
            - generic:
              - generic: Shift
              - text: Chạy
            - generic:
              - generic: E
              - text: Tương tác
            - generic:
              - generic: Q
              - text: Hé cửa khi đang nhìn cửa
            - generic:
              - generic: F
              - text: Đèn pin
            - generic:
              - generic: Esc
              - text: Tạm dừng
          - button "Tạm dừng trò chơi" [ref=f1e2] [cursor=pointer]: Tạm dừng
```

# Test source

```ts
  1  | import { expect, test as base, type Page } from '@playwright/test';
  2  | 
  3  | const graphicsFailure = /GL_INVALID|INVALID_FRAMEBUFFER|framebuffer.*(?:incomplete|not complete|same size)|context (?:lost|creation failed)|WebGL: too many errors|cloneUniforms|Textures of render targets cannot be cloned/i;
  4  | const graphicsWarning = /WebGL|GL Driver Message|THREE\./i;
  5  | const harmlessGraphicsWarnings = [
  6  |   /GL Driver Message.*GPU stall due to ReadPixels/i,
  7  |   /Automatic fallback to software WebGL has been deprecated/i,
  8  | ];
  9  | 
  10 | export const test = base.extend<{ runtimeFaults: string[] }>({
  11 |   runtimeFaults: [async ({ page, baseURL }, use) => {
  12 |     const faults: string[] = [];
  13 |     const allowedOrigin = baseURL ? new URL(baseURL).origin : null;
  14 |     page.on('pageerror', error => faults.push(`pageerror: ${error.message}`));
  15 |     page.on('console', message => {
  16 |       const text = message.text();
  17 |       if (message.type() === 'error' || graphicsFailure.test(text)) {
  18 |         faults.push(`console.${message.type()}: ${text}`);
  19 |       } else if (message.type() === 'warning' && graphicsWarning.test(text)
  20 |         && !harmlessGraphicsWarnings.some(pattern => pattern.test(text))) {
  21 |         faults.push(`graphics warning: ${text}`);
  22 |       }
  23 |     });
  24 |     page.on('requestfailed', request => faults.push(`requestfailed: ${request.url()} ${request.failure()?.errorText ?? ''}`));
  25 |     page.on('request', request => {
  26 |       const url = new URL(request.url());
  27 |       if (url.protocol === 'blob:' || url.protocol === 'data:') return;
  28 |       if ((url.protocol === 'http:' || url.protocol === 'https:') && url.origin !== allowedOrigin) {
  29 |         faults.push(`external request: ${url.href}`);
  30 |       }
  31 |     });
  32 |     await use(faults);
> 33 |     expect(faults, 'Runtime, WebGL and offline-network checks').toEqual([]);
     |                                                                 ^ Error: Runtime, WebGL and offline-network checks
  34 |   }, { auto: true }],
  35 | });
  36 | 
  37 | export { expect };
  38 | 
  39 | export async function settleRendering(page: Page) {
  40 |   await page.evaluate(() => new Promise<void>(resolve => {
  41 |     requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  42 |   }));
  43 |   await page.waitForTimeout(200);
  44 | }
  45 | 
  46 | export async function sampleLitScene(page: Page) {
  47 |   return page.locator('canvas').evaluate(async element => {
  48 |     if (!(element instanceof HTMLCanvasElement)) throw new Error('Gameplay canvas missing');
  49 |     const gl = element.getContext('webgl2');
  50 |     if (!gl) throw new Error('WebGL2 context unavailable');
  51 |     return new Promise<{ contextLost: boolean; width: number; height: number; mean: number; peak: number; brightSamples: number; sampleCount: number }>(resolve => {
  52 |       requestAnimationFrame(() => {
  53 |         const width = gl.drawingBufferWidth;
  54 |         const height = gl.drawingBufferHeight;
  55 |         let total = 0;
  56 |         let peak = 0;
  57 |         let brightSamples = 0;
  58 |         let sampleCount = 0;
  59 |         const pixel = new Uint8Array(4);
  60 |         for (const y of [0.35, 0.43, 0.51, 0.59]) {
  61 |           for (const x of [0.36, 0.40, 0.44, 0.48, 0.52, 0.56, 0.60, 0.64]) {
  62 |             gl.readPixels(Math.floor(width * x), Math.floor(height * y), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
  63 |             const luma = pixel[0] * 0.2126 + pixel[1] * 0.7152 + pixel[2] * 0.0722;
  64 |             total += luma;
  65 |             peak = Math.max(peak, luma);
  66 |             brightSamples += Number(luma >= 64);
  67 |             sampleCount++;
  68 |           }
  69 |         }
  70 |         resolve({ contextLost: gl.isContextLost(), width, height, mean: total / sampleCount, peak, brightSamples, sampleCount });
  71 |       });
  72 |     });
  73 |   });
  74 | }
  75 | 
  76 | export async function readEarnedSave(page: Page) {
  77 |   return page.evaluate(() => {
  78 |     const value = localStorage.getItem('ma-giau-lac-save-v1');
  79 |     return value ? JSON.parse(value) : null;
  80 |   });
  81 | }
  82 | 
```