// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Live address, so canonical and language links are absolute
  site: 'https://leonid-tsoy.pages.dev',
  trailingSlash: 'always',
  i18n: {
    locales: ['en', 'ko'],
    defaultLocale: 'en',
    // English lives at /, Korean at /ko/
    routing: { prefixDefaultLocale: false },
  },
});
