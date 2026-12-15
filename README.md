# Leonid Tsoy — Portfolio

A bilingual portfolio for backend engineer Leonid Tsoy. Built with Astro and TypeScript, with English at `/` and Korean at `/ko/`.

The shared interactive close-up lives at `/work/` and `/ko/work/`, with direct URLs for all six objects in both languages. The camera zooms into each object's actual place in the room. Each close-up offers a hands-on reconstruction and access to the original screens and complete engineering field notes. The older independent-project write-ups retain their original English text, explicitly labeled on Korean pages. Pattern Table and Vsya Korea remain accessible in the field-notes drawer and at their original URLs.

Interactions are local browser models, not live product connections:
- Orta has a quantity-based cart, inventory, cash/credit sales, persisted append-only ledger, connection queue, idempotent replay and reversing entries for returns.
- Curizm connects sample artworks to a bilingual timed guide, optional browser speech and artwork-specific scripted Curi answers.
- Patron's remote changes the wall TV's artwork, power, mat and slideshow. Disconnecting control does not stop already-playing media.
- Mindsight links mood check-ins and a session journal to guided replies, moderation-before-generation, quotas and a simulated subscription. No payment or AI call is made.
- CodeHelper executes two JavaScript algorithms against locked acceptance cases and custom integer inputs. A real index-reuse bug fails before the patch and passes after it; hints have a visible demo score cost. The original product uses Python/Ollama.
- History of Esports has a timed edit-plan preview, an unplanned cut, an actual cut-plan validator and a human-review fix. It is not documentary footage; a link opens the real public film.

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

## Model checks

```bash
npm test
```

Node 22's built-in TypeScript support runs the invariant tests without additional dependencies: offline/replay/return accounting, moderation and quota ordering, executable algorithm outcomes and edit-plan validation. UI verification is separate.
