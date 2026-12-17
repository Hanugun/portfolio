# Leonid Tsoy — Portfolio

A bilingual portfolio for backend engineer Leonid Tsoy. Built with Astro and TypeScript, with English at `/` and Korean at `/ko/`.

The recruiter path starts at `/work/` and `/ko/work/`. Each case is a readable page with problem, contribution, evidence, stack and engineering notes; `#notes` is shareable and survives a locale switch. Pattern Table and Vsya Korea have independent archive pages. Native `#bio`, `#career` and `#contact` sections work without JavaScript.

The room remains an optional tour. Each primary case links to a `/walkthrough/` page where the camera zooms into the object's actual place in the room. Workflows use original product captures, not re-created application UI or generated artwork. Marked areas open a readable source-image viewer. The walkthrough links back to its canonical reading page rather than rewriting that page's URL or metadata.

`robots.txt` and the generated `sitemap.xml` advertise canonical EN/KO reading pages, not the optional walkthroughs. Cloudflare Pages uses the top-level `404.html` for unknown paths instead of its SPA fallback; `/en/` and `/ru/` are deliberately unsupported and should return 404. Verify status and MIME headers on the Pages preview before merging. Wanted Sans's original Unicode subsets are self-hosted under `public/fonts/` with the upstream OFL license; browsers request only the subsets the page uses.

## Original-screen workflows

- Orta: the supplied phone-only sequence from empty order → product picker → one pack → two packs → checkout → partial payment → recorded completion, plus owner report, a separate customer ledger, cargo and goods receipt. Screenshot text is translated into English/Korean for the matching portfolio route; captured layout, figures and privacy masks remain intact. The app itself is unchanged. The separate customer ledger is never joined to the sale, and the cargo sequence stops before confirmation.
- Curizm: six direct Figma exports covering player → full transcript → captions on/off → Curi entry → captured answer. Source artwork and sample text differ between some frames; these differences are disclosed rather than edited or invented. No new narration or AI answer is generated.
- Patron: original TV pairing code → gallery home → artwork detail → TV/phone playback → upcoming-artwork queue → collection. Added TV captures come directly from the supplied TV planning PDF (JPEG image objects 437, 426, 534 and 549); the additional phone player is Web/Mobile image object 572. Different sample artworks are explicitly identified rather than presented as synchronized playback.
- Mindsight: eight direct Figma exports covering Insight, Jia waiting at 9/10, exhausted daily limit at 0/10, history, session completion, post-activity mood wheel, selected changes and a separate activity card. Original sample copy remains unchanged; these are not presented as one live session.
- CodeHelper: a labelled public slice runs directly in the laptop, not in a modal; compact layouts unfold it into the page for readable text. It draws from the supplied 75-problem bank using the real interview weights, 16 topic filters and difficulty filters. It excludes questions already drawn this visit and provides original prompts, constraints, examples and a session-only Python scratchpad. Previous/next draws preserve drafts. The original Top K Frequent Elements capture remains in the source archive with score and timer masked. The local app's execution, hidden tests and progressive AI help are explained, never simulated. EN/KO controls retain original English problem text.
- History of Esports: original published TenZ, Sacy and Crashies documentaries in the native video player. No edit-plan animation is passed off as documentary footage.

Source mapping and bilingual screen annotations live in `src/studio/project-workflows.ts`; the export index is `public/workflows/sources.md`. Each Figma capture links to its exact original node. Product interactions are captured walkthroughs, not live production accounts, payments or AI services.

Task selection, progress, Back/Next and restart live beside the device, not in the project dossier. The dossier explains the product, Leonid's contribution and source evidence. Completing a task opens a named next task only when clicked, at its first stage; the last task wraps to the first. Directly selecting a task still restores its remembered place.

Public boundaries: use the Orta product name, never its private repository name, landing/APK addresses, identifying customer or shop details, or family-business context. Name Curizm without linking its production website. Never publish CodeHelper personal scores or history.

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

## Workflow checks

```bash
npm test
```

Node's built-in TypeScript support checks per-object state isolation, source-image crop geometry, the CodeHelper bank's public-only fields, weighted picker boundaries, topic/difficulty filtering, no-repeat exhaustion and the supplied history-weight formula with neutral defaults. UI verification is separate.
