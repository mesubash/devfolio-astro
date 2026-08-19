# Devfolio Astro

Personal portfolio for Subash Singh Dhami, a software engineer based in Kathmandu, Nepal.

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
| `npm run test:contact` | Run the contact-form validation checks |

Before pushing a change, run:

```bash
npm run check && npm run test:contact && npm run build
```

## Environment variables

Copy `.env.example` to `.env` and fill it in. `.env` is gitignored; `.env.example` is the tracked template.

| Variable | Required | Purpose |
| --- | --- | --- |
| `PUBLIC_FORMSPREE_FORM_ID` | No | Formspree form ID (the part after `/f/`). Unset, the contact form falls back to opening the visitor's mail app. |
| `PUBLIC_ABSTRACT_EMAIL_API_KEY` | No | AbstractAPI email-validation key for the live "does this mailbox exist" check. Unset, only the offline format and disposable-domain checks run. |

Both are read at build time, so the host must have them set before `npm run build` — changing them in a dashboard requires a redeploy.

**These values are not secret.** This is a static site: Astro inlines every `PUBLIC_*` variable into the shipped JavaScript, where anyone can read it. `.env` keeps them out of git and makes rotation a one-line change; it does not hide them. The Formspree ID is public by design. The AbstractAPI key is quota-limited and fails open, so the worst case is a stranger burning the quota — rotate it in the AbstractAPI dashboard if that happens. To make it genuinely private, add a server adapter, move the fetch into `src/pages/api/`, and drop the `PUBLIC_` prefix.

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
- Environment variables: see the table above; set them in the host dashboard before building

These settings work with Cloudflare Pages, Vercel, Netlify, or any static host.

## Dependency note

`satteri` is pinned to `0.10.3` because the `0.10.4` Apple Silicon native package is currently unavailable from npm. Remove the direct pin and override after the complete upstream release is published and the build passes on all target platforms.
