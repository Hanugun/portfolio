import type { Lang } from './lang';

// The portfolio translates only the supplied screenshots, not the Orta app.
// Both locales share the same capture geometry and privacy redactions.
export const ortaCapture = (key: string, lang: Lang) => `/screens/${lang}/orta-${key}.webp`;
