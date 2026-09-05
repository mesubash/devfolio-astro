import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Absolute base for canonical URLs, Open Graph images, and sitemap.xml.
  // Change this one line if the site deploys to a different domain.
  site: 'https://www.subashsdhami.com.np',
  integrations: [mdx()],
  vite: {
    plugins: [tailwindcss()],
  },
});
