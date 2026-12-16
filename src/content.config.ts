import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    duration: z.string(),
    kicker: z.string(),
    intro: z.string(),
    takeaway: z.string(),
    /** Noms des rôles de couleur : [corail, violet, vert]. */
    legend: z.array(z.string()),
    /** Nombre d'étapes de l'onglet Découvrir (sert au calcul de la progression). */
    steps: z.number(),
    /** Vue affichée par défaut sur mobile : clock, staff, keyboard ou roll. */
    mainView: z.enum(['clock', 'staff', 'keyboard', 'roll']).default('clock'),
    /** Scène de la leçon : les quatre vues des notes, ou la frise du rythme. */
    stage: z.enum(['notes', 'rythme']).default('notes'),
    /** « distance » tant que les intervalles n'ont pas été vus : la lecture ne donne que les demi-tons. */
    readingMode: z.enum(['distance', 'intervalle']).default('intervalle'),
    resources: z.array(z.object({ title: z.string(), url: z.string().url(), note: z.string().optional() })),
    source: z.object({ title: z.string(), url: z.string().url() }),
  }),
});

export const collections = { lessons };
