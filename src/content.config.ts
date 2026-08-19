import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
    order: z.number().int().positive(),
    title: z.string(),
    subtitle: z.string(),
    description: z.string(),
    result: z.string(),
    href: z.url(),
    stack: z.array(z.string()).min(1),
  }),
});

export const collections = { projects };
