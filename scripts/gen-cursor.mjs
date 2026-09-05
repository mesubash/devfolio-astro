// Renders the pointer cursor PNGs. Drawn here rather than sourced from an icon
// pack so the shape is ours, matches the ink/paper tokens, and carries no
// licence. Run when the shape changes:
//   npx -y playwright@1 ... node scripts/gen-cursor.mjs
import { chromium } from 'playwright';

const INK = '#272c30';
const PAPER = '#ffffff';

// Rounded pointer, tip at the top left so the hotspot sits at 2,2.
const ARROW =
  'M3 2.2 L3 21.5 Q3 23.2 4.5 22.2 L9.4 18.6 L12.4 25.6 Q13 27 14.4 26.4 L17 25.3 ' +
  'Q18.4 24.7 17.8 23.3 L14.9 16.5 L21 16.2 Q22.9 16.1 21.6 14.7 L5.2 1.4 Q3.8 0.3 3 2.2 Z';

const page = (size, fill, stroke) => `<!doctype html><html><head><style>
  *{margin:0;padding:0}
  html,body{width:${size}px;height:${size}px;background:transparent}
  svg{display:block}
</style></head><body>
  <svg width="${size}" height="${size}" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
    <path d="${ARROW}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"
          stroke-linejoin="round" />
  </svg>
</body></html>`;

const browser = await chromium.launch();
for (const [name, fill, stroke] of [
  ['light', INK, PAPER],
  ['dark', PAPER, INK],
]) {
  for (const [size, suffix] of [[32, ''], [64, '@2x']]) {
    const file = `public/cursor-${name}${suffix}.png`;
    const p = await browser.newPage({ viewport: { width: size, height: size } });
    await p.setContent(page(size, fill, stroke), { waitUntil: 'domcontentloaded' });
    await p.screenshot({ path: file, omitBackground: true });
    await p.close();
    console.log('wrote', file);
  }
}
await browser.close();
