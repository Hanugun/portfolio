// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Set this to the live address once the Cloudflare Pages project exists,
  // so canonical and language links are absolute.
  // site: 'https://example.pages.dev',
  i18n: {
    locales: ['en', 'ko'],
    defaultLocale: 'en',
    // English lives at /, Korean at /ko/
    routing: { prefixDefaultLocale: false },
  },
});
