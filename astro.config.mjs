import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://atelier-des-notes.pages.dev',
  output: 'static',
  trailingSlash: 'always',
  integrations: [react(), mdx()],
});
