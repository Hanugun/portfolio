# Leonid Tsoy — Portfolio

A bilingual portfolio for backend engineer Leonid Tsoy. Built with Astro and TypeScript, with English at `/` and Korean at `/ko/`.

The eight-project directory lives at `/work/` and `/ko/work/`. Every study has an English and Korean overview; the five original engineering notebooks remain in English, with explicit links from their Korean overviews. Work summaries and navigation order are maintained in `src/work/catalog.ts`, using the source project metadata in `src/ink/projects.ts` and `src/studio/products.ts`.

## Development

Use Node.js 22 (see `.nvmrc`).

```bash
npm ci
npm run dev
```

## Build and preview

```bash
npm run build
npm run preview
```

The static build is written to `dist/`.
