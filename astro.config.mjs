// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import data from './site.json';
import siteChecks from './src/integrations/site-checks.ts';

export default defineConfig({
  // Canonical URLs, the sitemap, and schema all come from site.json "site.url".
  site: data.site.url,
  // Every page builds to <path>/index.html, so URLs look like /services/panel-upgrades/.
  build: { format: 'directory' },
  // The dev toolbar sits over the mobile call dock, so it is off. Turn it back on here if you want it.
  devToolbar: { enabled: false },
  server: { port: 4322 },
  // Tailwind v4 runs as a Vite plugin. Theme tokens live in src/styles/global.css.
  vite: { plugins: [tailwindcss()] },
  // After each build: copy checks (em dashes, banned phrases, fonts), size budget, and the launch checklist.
  integrations: [siteChecks()],
});
