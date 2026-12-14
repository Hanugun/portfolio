# Leonid Tsoy — Portfolio

A bilingual portfolio for backend engineer Leonid Tsoy. Built with Astro and TypeScript, with English at `/` and Korean at `/ko/`.

The project directory lives at `/work/` and `/ko/work/`. Case studies are currently in English; their language switch returns to the Korean project directory. Project summaries and navigation order are maintained in `src/ink/projects.ts`.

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
