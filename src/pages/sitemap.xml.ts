import type { APIRoute } from 'astro';

// Indexable routes. 404 is deliberately absent. Add a line when a route lands.
const routes: Array<[path: string, priority: string]> = [
  ['/', '1.0'],
  ['/contact/', '0.8'],
];

export const GET: APIRoute = ({ site }) => {
  const urls = routes
    .map(([path, priority]) => `  <url>\n    <loc>${new URL(path, site)}</loc>\n    <priority>${priority}</priority>\n  </url>`)
    .join('\n');

  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
