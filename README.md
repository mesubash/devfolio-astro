# Devfolio Astro

Personal portfolio for Subash Singh Dhami, a backend software engineer based in Kathmandu, Nepal.

The site is intentionally static-first: Astro renders the portfolio to HTML, Tailwind provides the CSS toolchain, and a small native script handles the persistent color theme. Project content lives in a typed MDX collection.

## Stack

- Astro 7
- TypeScript (strict mode)
- Tailwind CSS 4
- MDX content collections
- Native JavaScript for the theme toggle

React is not installed because the current interface does not need a client-side component runtime. Add an Astro React integration only when a genuinely stateful feature requires it.

## Local development

Requires Node.js 22.12 or newer. Node.js 24 LTS is recommended.

```bash
npm install
npm run dev
```

The development server runs at `http://localhost:4321` by default.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Astro development server |
| `npm run check` | Validate Astro and TypeScript files |
| `npm run build` | Generate the production site in `dist/` |
| `npm run preview` | Preview the production build locally |

Before pushing a change, run:

```bash
npm run check && npm run build
```

## Project structure

```text
src/
├── components/       Reusable Astro components
├── content/projects/ Project entries written in MDX
├── layouts/          Shared document layout and metadata
├── pages/            File-based routes
├── styles/           Tailwind entry point and design system
└── content.config.ts Typed content collection schema
```

## Updating projects

Add or edit an `.mdx` file in `src/content/projects/`. Each entry must match the schema in `src/content.config.ts`:

```yaml
---
order: 1
title: Project name
subtitle: Short category
description: One concise project description.
stack:
  - Spring Boot
  - PostgreSQL
---
```

The home page loads and orders these entries automatically.

## Deployment

This is a static Astro site and does not require a server adapter.

- Build command: `npm run build`
- Output directory: `dist`
- Recommended Node.js version: `24`

These settings work with Cloudflare Pages, Vercel, Netlify, or any static host.

## Dependency note

`satteri` is pinned to `0.10.3` because the `0.10.4` Apple Silicon native package is currently unavailable from npm. Remove the direct pin and override after the complete upstream release is published and the build passes on all target platforms.
