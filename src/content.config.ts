import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lessons = defineCollection({
  loader: glob({ base: './src/data/lessons', pattern: '*.json' }),
  schema: z.object({
    nav: z.string(), time: z.string(), kicker: z.string(), title: z.string(), intro: z.string(),
    activity: z.enum(['demi-tons','intervalles','triades']).optional(),
    legend: z.array(z.string()), takeaway: z.string(),
    steps: z.array(z.object({
      title: z.string(), text: z.string(),
      namePath: z.array(z.string()).optional(),
      notes: z.array(z.tuple([z.string().regex(/^[A-G](bb|b|#|x)?-?\d+$/), z.union([z.literal(0), z.literal(1), z.literal(2)]), z.number().nonnegative(), z.number().positive()])),
      caption: z.object({main:z.string(),sub:z.string()}).optional(),
    })).min(1),
    resources: z.array(z.tuple([z.string(), z.url(), z.string()])),
  }),
});

export const collections = { lessons };
