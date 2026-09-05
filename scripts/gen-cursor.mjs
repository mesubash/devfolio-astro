// Builds the cursor PNGs the site ships, from the source art in public/.
//
// For each cursor: a 1x and 2x light variant at a sane on-screen size, plus a
// dark variant with RGB inverted and alpha untouched, because the source art
// is solid dark and would vanish against the dark palette. Also reports the
// hotspot it measured so the CSS can be kept in step.
//
// Re-run after replacing any source art:
//   npx -y playwright@1 ... node scripts/gen-cursor.mjs
// Playwright is a one-off tool here, not a project dependency.
import { chromium } from 'playwright';
import { readFile, writeFile } from 'node:fs/promises';

const DIR = 'public/cursors';

const JOBS = [
  // The pointer art is already cursor sized, so it passes through untouched.
  { source: `${DIR}/pointer-light.png`, out: 'pointer-light', size: 32, hotspot: 'tip' },
  { source: `${DIR}/pointer-light@2x.png`, out: 'pointer-light@2x', size: 64, hotspot: 'tip' },
  // The I-beam source is 50px, where a native one is nearer 20. Scaled down so
  // it sits over text without dominating it.
  { source: `${DIR}/text-source.png`, out: 'text-light', size: 24, hotspot: 'centre' },
  { source: `${DIR}/text-source.png`, out: 'text-light@2x', size: 48, hotspot: 'centre' },
  // The hand art came at 32px only, so there is no 2x for it. The supplied
  // white variant had a transparent interior, which read as an outline on the
  // dark palette, so the dark one is inverted from the black art like the rest.
  // Outlined, because a cursor has to read against whatever is under it, not
  // just against the page. A solid hand disappears over black body text and
  // over an ink filled button; the halo is what every OS cursor uses.
  { source: `${DIR}/link-source.png`, out: 'link-light', size: 32, hotspot: 'finger', outline: 2 },
  { source: `${DIR}/link-source.png`, out: 'link-light@2x', size: 64, hotspot: 'finger', outline: 4 },
];

const browser = await chromium.launch();
const page = await browser.newPage();

for (const job of JOBS) {
  const data = `data:image/png;base64,${(await readFile(job.source)).toString('base64')}`;
  const result = await page.evaluate(
    async ({ data, size, hotspot, outline }) => {
      const img = new Image();
      img.src = data;
      await img.decode();

      // Paints the silhouette in one flat colour.
      const tint = (source, colour) => {
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const g = c.getContext('2d');
        g.drawImage(source, 0, 0, size, size);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = colour;
        g.fillRect(0, 0, size, size);
        return c;
      };

      // Ring of offset copies behind the shape, so the halo follows its edge.
      const halo = (shape, colour, radius) => {
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const g = c.getContext('2d');
        const ring = tint(shape, colour);
        for (let a = 0; a < 16; a++) {
          const t = (a / 16) * Math.PI * 2;
          g.drawImage(ring, Math.cos(t) * radius, Math.sin(t) * radius);
        }
        return c;
      };

      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      if (outline) {
        ctx.drawImage(halo(img, '#ffffff', outline), 0, 0);
        ctx.drawImage(tint(img, '#000000'), 0, 0);
      } else {
        ctx.drawImage(img, 0, 0, size, size);
      }

      const pixels = ctx.getImageData(0, 0, size, size);
      const d = pixels.data;
      const alpha = (x, y) => d[(y * size + x) * 4 + 3];

      let minX = size, maxX = 0, minY = size, maxY = 0;
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          if (alpha(x, y) > 40) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      // The point of an arrow is its topmost then leftmost pixel. An I-beam
      // points from its middle, where the caret lands. A hand points from the
      // tip of its finger: the middle of the topmost row it occupies.
      let hx, hy;
      if (hotspot === 'centre') {
        hx = Math.round((minX + maxX) / 2);
        hy = Math.round((minY + maxY) / 2);
      } else if (hotspot === 'finger') {
        const row = [];
        for (let x = 0; x < size; x++) if (alpha(x, minY) > 40) row.push(x);
        hx = Math.round((row[0] + row.at(-1)) / 2);
        hy = minY;
      } else {
        hy = minY;
        hx = minX;
        for (let x = 0; x < size; x++) {
          if (alpha(x, minY) > 40) { hx = x; break; }
        }
      }

      const light = canvas.toDataURL('image/png');
      for (let i = 0; i < d.length; i += 4) {
        d[i] = 255 - d[i];
        d[i + 1] = 255 - d[i + 1];
        d[i + 2] = 255 - d[i + 2];
      }
      ctx.putImageData(pixels, 0, 0);
      return { hx, hy, light, dark: canvas.toDataURL('image/png') };
    },
    { data, size: job.size, hotspot: job.hotspot, outline: job.outline ?? 0 },
  );

  const write = (name, url) =>
    writeFile(`${DIR}/${name}.png`, Buffer.from(url.split(',')[1], 'base64'));

  await write(job.out, result.light);
  await write(job.out.replace('-light', '-dark'), result.dark);

  const density = job.out.includes('@2x') ? 2 : 1;
  console.log(
    `${job.out.padEnd(18)} hotspot ${result.hx} ${result.hy}` +
      `  (CSS px: ${Math.round(result.hx / density)} ${Math.round(result.hy / density)})`,
  );
}

await browser.close();
console.log('\nKeep the hotspots in global.css in step with the CSS px values above.');
