import type { APIRoute } from 'astro';

// Built to /robots.txt. Lives here rather than in public/ so the domain comes
// from `site` in astro.config.mjs instead of being hardcoded a second time.
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap.xml', site)}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
