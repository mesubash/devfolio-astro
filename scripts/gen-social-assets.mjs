// Renders the PNG icons and the social preview card from HTML, so they use the
// same font and palette as the site. Run after changing the mark or palette:
//   npm run assets
// Playwright is a one-off tool here, not a project dependency — install it
// on demand: npx playwright install chromium && npx -y playwright@1 ...
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const INK = '#272c30';
const PAPER = '#ffffff';
const FONT =
  'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;600;700&display=swap';

const page = (body, css) => `<!doctype html><html><head>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${FONT}" rel="stylesheet">
<style>
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:'Inter Tight',Arial,sans-serif;-webkit-font-smoothing:antialiased}
  ${css}
</style></head><body>${body}</body></html>`;

const icon = (size) =>
  page(
    `<div class="i"><span class="s">S</span><span class="d"></span></div>`,
    `.i{width:${size}px;height:${size}px;background:${INK};display:flex;align-items:center;
        justify-content:center;gap:${size * 0.06}px;border-radius:${size * 0.125}px}
     .s{color:${PAPER};font-size:${size * 0.66}px;font-weight:700;letter-spacing:-0.06em;line-height:1}
     .d{width:${size * 0.16}px;height:${size * 0.16}px;background:${PAPER};border-radius:50%;
        align-self:flex-end;margin-bottom:${size * 0.17}px}`,
  );

const og = page(
  `<div class="c">
     <p class="eyebrow">Software Engineer &middot; Kathmandu, Nepal</p>
     <h1>Subash<br>Singh<br>Dhami.</h1>
     <p class="foot"><span>Java &middot; Spring Boot &middot; PostgreSQL &middot; Flutter &middot; React</span><span class="url">subashsdhami.com.np</span></p>
   </div>`,
  `.c{width:1200px;height:630px;background:${INK};color:${PAPER};padding:64px 72px;
      display:flex;flex-direction:column;justify-content:space-between}
   .eyebrow{font-size:20px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;opacity:0.72}
   h1{font-size:118px;font-weight:600;letter-spacing:-0.075em;line-height:0.86}
   .foot{display:flex;justify-content:space-between;align-items:baseline;font-size:21px;
         font-weight:600;letter-spacing:0.04em;opacity:0.78;border-top:1px solid rgba(255,255,255,0.26);padding-top:24px}
   .url{opacity:1}`,
);

const browser = await chromium.launch();
await mkdir('public', { recursive: true });

for (const [size, file] of [
  [32, 'public/favicon-32.png'],
  [180, 'public/apple-touch-icon.png'],
]) {
  const p = await browser.newPage({ viewport: { width: size, height: size }, deviceScaleFactor: 1 });
  await p.setContent(icon(size), { waitUntil: 'networkidle' });
  await p.screenshot({ path: file, omitBackground: true });
  await p.close();
  console.log('wrote', file);
}

const p = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await p.setContent(og, { waitUntil: 'networkidle' });
await p.screenshot({ path: 'public/og-image.png' });
await p.close();
console.log('wrote public/og-image.png');

await browser.close();
