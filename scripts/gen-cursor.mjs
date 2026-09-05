// Derives the dark-theme cursor from the light-theme art, and reports the
// hotspot so the CSS can be kept in step.
//
// The supplied arrows are solid dark on transparent, which disappears against
// the dark palette, so the dark variant is the same shape with RGB inverted
// and alpha untouched. Re-run after replacing public/cursor-light*.png:
//   npx -y playwright@1 ... node scripts/gen-cursor.mjs
//
// Playwright is a one-off tool here, not a project dependency.
import { chromium } from 'playwright';
import { readFile, writeFile } from 'node:fs/promises';

const VARIANTS = [
  ['public/cursor-light.png', 'public/cursor-dark.png', 32],
  ['public/cursor-light@2x.png', 'public/cursor-dark@2x.png', 64],
];

const browser = await chromium.launch();
const page = await browser.newPage();

for (const [source, target, size] of VARIANTS) {
  const data = `data:image/png;base64,${(await readFile(source)).toString('base64')}`;
  const result = await page.evaluate(
    async ({ data, size }) => {
      const img = new Image();
      img.src = data;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      const pixels = ctx.getImageData(0, 0, size, size);
      const d = pixels.data;

      // Topmost, then leftmost opaque pixel: the point of the arrow, which is
      // what the hotspot has to sit on. The art carries transparent padding,
      // so this is not the canvas corner.
      let tipY = null;
      let tipX = null;
      for (let y = 0; y < size && tipY === null; y++) {
        for (let x = 0; x < size; x++) {
          if (d[(y * size + x) * 4 + 3] > 40) {
            tipY = y;
            tipX = x;
            break;
          }
        }
      }

      for (let i = 0; i < d.length; i += 4) {
        d[i] = 255 - d[i];
        d[i + 1] = 255 - d[i + 1];
        d[i + 2] = 255 - d[i + 2];
      }
      ctx.putImageData(pixels, 0, 0);
      return { tipX, tipY, png: canvas.toDataURL('image/png') };
    },
    { data, size },
  );

  await writeFile(target, Buffer.from(result.png.split(',')[1], 'base64'));
  const scale = size / 32;
  console.log(
    `${target}  hotspot in CSS px: ${Math.round(result.tipX / scale)} ${Math.round(result.tipY / scale)}`,
  );
}

await browser.close();
console.log('Keep the hotspot in global.css in step with the values above.');
