// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  // Without this the build writes media queries and code that iPhones before iOS 16.4 can't read.
  vite: { build: { target: ['chrome105', 'edge105', 'firefox110', 'safari15.4', 'ios15.4'] } },
  // Live address, so canonical and language links are absolute
  site: 'https://leonid-tsoy.pages.dev',
  // Older résumés link to the list of projects, which is now on the first page. Cloudflare follows public/_redirects first.
  redirects: { '/work': '/#work', '/ko/work': '/ko/#work' },
  i18n: {
    locales: ['en', 'ko'],
    defaultLocale: 'en',
    // English lives at /, Korean at /ko/
    routing: { prefixDefaultLocale: false },
  },
});
