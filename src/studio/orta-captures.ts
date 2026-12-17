import type { Lang } from '../ink/content';

// The portfolio translates only the supplied screenshots, not the Orta app.
// Both locales share the same capture geometry and privacy redactions.
export const ortaCapture = (key: string, lang: Lang) => `/workflows/${lang}/orta-${key}.webp`;
