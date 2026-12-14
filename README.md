# Leonid Tsoy — Portfolio

A bilingual portfolio for backend engineer Leonid Tsoy. Built with Astro and TypeScript, with English at `/` and Korean at `/ko/`.

The shared interactive Desk Close-Up lives at `/work/` and `/ko/work/`, with direct URLs for all six objects in both languages. Room objects zoom into the same surface. Pick up each receipt to read the complete engineering field notes; the older independent-project write-ups retain their original English text, explicitly labeled on Korean pages. Pattern Table and Vsya Korea remain accessible in the field-notes drawer and at their original URLs.

Desk interactions are local demonstrations, not live product connections. Orta demo commands and acknowledgement IDs stay in browser storage; retrying the same command never appends a second sale. Curizm, Patron and Mindsight browse supplied product screens; CodeHelper and the film slate show labeled illustrative output.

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
