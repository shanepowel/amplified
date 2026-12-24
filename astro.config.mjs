import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
// Vercel supplies the project's main address, so links and share images follow it when amplified.co.uk is attached.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL || 'amplified.co.uk';
export default defineConfig({ site: `https://${host}`, trailingSlash: 'always', integrations: [sitemap()], devToolbar: { enabled: false } });
