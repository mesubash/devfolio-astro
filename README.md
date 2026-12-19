<p align="center">
  <a href="https://devfolio-astro.vercel.app">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset=".github/readme/dark.webp">
      <img src=".github/readme/light.webp" width="100%" alt="Home page with a large name, a short intro and a GitHub contribution graph">
    </picture>
  </a>
</p>

<h1 align="center">devfolio-astro</h1>

<p align="center">
  A clean, type-led developer portfolio. Static, light and dark, and ready to make your own.
</p>

<p align="center">
  <a href="https://devfolio-astro.vercel.app"><b>Live demo</b></a> ·
  <a href="https://github.com/mesubash/devfolio-astro/generate"><b>Use this template</b></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Astro_7-272c30?style=flat-square&logo=astro&logoColor=white" alt="Astro 7">
  <img src="https://img.shields.io/badge/Tailwind_CSS_4-272c30?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4">
  <img src="https://img.shields.io/badge/TypeScript-272c30?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/license-MIT-272c30?style=flat-square" alt="MIT license">
</p>

## What you get

- **Projects as files.** Add an `.mdx` file and the home page picks it up.
- **GitHub contribution graph.** Read at build time, with no token.
- **Contact form.** Checks the input as people type and sends through Formspree. With no form ID, it opens their email app.
- **Light and dark themes.** Follows the system setting and remembers a manual choice.
- **No UI framework.** Plain Astro and a little JavaScript.

![Project section with a large project number, description and stack](.github/readme/work.webp)

## Quick start

Needs Node.js 22.12 or newer.

```sh
npm install
npm run dev       # http://localhost:4321
```

## Make it yours

The demo uses my details. Replace them before you publish:

| Change | Where |
|---|---|
| Name, intro, experience, research | `src/pages/index.astro` |
| Projects | `src/content/projects/*.mdx` |
| GitHub username for the graph | `src/components/HeroSignal.astro` |
| Social links, logo, Buy Me Momo button | `src/components/Footer.astro`, `src/components/Header.astro` |
| Email address | `src/pages/contact.astro`, `src/components/Footer.astro` |
| Search and social metadata | `src/layouts/BaseLayout.astro`, `public/site.webmanifest` |
| 404 page text | `src/pages/404.astro` |
| Domain | `site` in `astro.config.mjs` |
| Resume | `public/resume/resume.pdf` (a placeholder) |
| Icons and social image | Edit `scripts/gen-social-assets.mjs`, then `npm run assets` |

A project file looks like this:

```yaml
---
order: 1
title: Project name
subtitle: Short category
description: What it does, in a sentence or two.
result: How it turned out, or one decision you are proud of.
href: https://example.com
sourceHref: https://github.com/you/project   # optional
stack:
  - Spring Boot
  - PostgreSQL
details:            # two to four
  - First highlight
  - Second highlight
---
```

## Settings

Both are optional. Copy `.env.example` to `.env`:

| Variable | What it does |
|---|---|
| `PUBLIC_FORMSPREE_FORM_ID` | Sends the contact form through Formspree |
| `PUBLIC_ABSTRACT_EMAIL_API_KEY` | Checks that an email address can receive mail |

Both end up in the browser bundle, so treat them as public.

## Deploy

Run `npm run build` and host the `dist/` folder anywhere static. `vercel.json` adds security headers on Vercel.

The contribution graph updates on each deploy. For a daily refresh, add a deploy hook URL as a repository secret named `DEPLOY_HOOK`. Without it, the scheduled job does nothing.

<details>
<summary>All commands</summary>

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run check` | Check Astro and TypeScript files |
| `npm run build` | Build to `dist/` |
| `npm run preview` | Preview the build |
| `npm run test:contact` | Test the contact form rules |
| `npm run test:contributions` | Test the contribution graph parser |
| `npm run assets` | Regenerate icons and the social image |

`satteri` is pinned to `0.10.3` because the `0.10.4` Apple Silicon package was missing from npm.

</details>

## License

[MIT](LICENSE) for the code. Please swap out my name, bio and project text.

More templates: [notebook-dev-folio](https://github.com/mesubash/notebook-dev-folio) (handwritten) · [my-portfolio](https://github.com/mesubash/my-portfolio) (dark, 3D)
