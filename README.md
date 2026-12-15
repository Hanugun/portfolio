# Leonid Tsoy — Portfolio

A bilingual portfolio for backend engineer Leonid Tsoy. Built with Astro and TypeScript, with English at `/` and Korean at `/ko/`.

The shared close-up lives at `/work/` and `/ko/work/`, with direct URLs for all six objects in both languages. The camera zooms into each object's actual place in the room. Workflows use the original product captures, not re-created application UI or generated artwork. Marked areas open a readable source-image viewer. Full engineering write-ups remain in the field-notes sheet; the older English originals are explicitly labeled on Korean pages. Pattern Table and Vsya Korea retain their original URLs.

## Original-screen workflows

- Orta: wholesale order → daily sales → customer balance → incoming cargo. These supplied captures contain different sample records; navigation never pretends to execute a sale or join them into one fabricated transaction.
- Curizm: original guide, subtitle and Curi designs from the supplied Figma. The Curi capture concerns a different artwork. No new narration or AI answer is generated.
- Patron: original TV pairing code → gallery home → artwork detail → TV/phone playback → upcoming-artwork queue → collection. Added TV captures come directly from the supplied TV planning PDF (JPEG image objects 437, 426, 534 and 549); the additional phone player is Web/Mobile image object 572. Different sample artworks are explicitly identified rather than presented as synchronized playback.
- Mindsight: original Insight, Jia conversation with its captured 9/10 counter, and post-activity mood reflection. The existing mood-wheel capture is not mislabeled as an initial check-in.
- CodeHelper: only the original Top K Frequent Elements capture is currently supplied. Detail views magnify its problem, Python editor, tests and help prices. There are no invented test results or replacement JavaScript editor; additional real workflow captures require the locally running product.
- History of Esports: original published TenZ, Sacy and Crashies documentaries in the native video player. No edit-plan animation is passed off as documentary footage.

Source mapping and bilingual screen annotations live in `src/studio/project-workflows.ts`. Product interactions are captured walkthroughs, not live production accounts, payments or AI services.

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

Node 22's built-in TypeScript support checks per-object state isolation, broken navigation, invalid selections and exact source-image crop geometry. UI verification is separate.
