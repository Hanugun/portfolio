# Original workflow sources

These are supplied product captures, not rebuilt interfaces. WebP files are lossless encodings of the exported or supplied pixels, except Orta's translated text and identifying-field masks, and the CodeHelper score/timer masks. Orta phone captures are resized to 800px wide. Figma exports preserve the source node's configured export size.

## Curizm

Exported directly from [Curizm-Leo](https://www.figma.com/design/eucClkkNkW6affg7tGTd1V/Curizm-Leo), on 15 December 2026.

| File | Original Figma node |
| --- | --- |
| curizm-player.webp | [2594:14344 — player](https://www.figma.com/design/eucClkkNkW6affg7tGTd1V/Curizm-Leo?node-id=2594-14344) |
| curizm-transcript.webp | [2594:14373 — full transcript](https://www.figma.com/design/eucClkkNkW6affg7tGTd1V/Curizm-Leo?node-id=2594-14373) |
| curizm-subtitles.webp | [2719:20990 — full-screen entry](https://www.figma.com/design/eucClkkNkW6affg7tGTd1V/Curizm-Leo?node-id=2719-20990) |
| curizm-artwork.webp | [2719:15332 — captions disabled](https://www.figma.com/design/eucClkkNkW6affg7tGTd1V/Curizm-Leo?node-id=2719-15332) |
| curizm-question.webp | [199:1753 — question entry](https://www.figma.com/design/eucClkkNkW6affg7tGTd1V/Curizm-Leo?node-id=199-1753) |
| curizm-answer.webp | [1912:8701 — captured answer](https://www.figma.com/design/eucClkkNkW6affg7tGTd1V/Curizm-Leo?node-id=1912-8701) |

The transcript, carriage player and Curi conversation contain different source artwork/text examples. Original sample copy is preserved. No prototype interactions were attached to the source page; the portfolio's navigation is a guided source-image walkthrough, not a live prototype, audio player or AI service.

## Mindsight

Exported directly from [Mindsight](https://www.figma.com/design/u47cPeRWA53S47kRl6DoCi/mindsight), on 15 December 2026.

| File | Original Figma node |
| --- | --- |
| mindsight-insight.webp | [1:15496 — Insight](https://www.figma.com/design/u47cPeRWA53S47kRl6DoCi/mindsight?node-id=1-15496) |
| mindsight-jia.webp | [1:20066 — reply pending](https://www.figma.com/design/u47cPeRWA53S47kRl6DoCi/mindsight?node-id=1-20066) |
| mindsight-limit.webp | [1:20121 — daily limit](https://www.figma.com/design/u47cPeRWA53S47kRl6DoCi/mindsight?node-id=1-20121) |
| mindsight-history.webp | [1:19914 — history](https://www.figma.com/design/u47cPeRWA53S47kRl6DoCi/mindsight?node-id=1-19914) |
| mindsight-reflection.webp | [1:19002 — completed sessions](https://www.figma.com/design/u47cPeRWA53S47kRl6DoCi/mindsight?node-id=1-19002) |
| mindsight-wheel.webp | [1:18887 — post-session mood](https://www.figma.com/design/u47cPeRWA53S47kRl6DoCi/mindsight?node-id=1-18887) |
| mindsight-feeling.webp | [1:18781 — selected changes](https://www.figma.com/design/u47cPeRWA53S47kRl6DoCi/mindsight?node-id=1-18781) |
| mindsight-journal.webp | [1:18373 — activity card](https://www.figma.com/design/u47cPeRWA53S47kRl6DoCi/mindsight?node-id=1-18373) |

Conversation, reflection and activity-card examples are not represented as one session. Original placeholder replies, counters, dates and statistics are preserved, not newly generated. The wheel follows activity completion, not an initial check-in.

## Orta

Supplied sequential phone demo captures:

`sale-0-empty.png` → `sale-1-picker.png` → `sale-2-line.png` → `sale-3-two-packs.png` → `sale-4-finalize.png` → `sale-5-part.png` → `sale-6-done.png`.

The related report is `owner-report.png`. `app-customer.png` is a separate customer record, not this sale's customer. The purchasing sequence is `purchase-1-cargo.png` → `purchase-2-receive.png` and stops before receipt confirmation. Published derivatives use `orta-` prefixes and `.webp` extensions. Identifying names and phone numbers are covered with opaque masks; amounts and product controls are unchanged. The older field-note captures are redacted too, and their unredacted public derivatives are removed.

English and Korean pages use `en/orta-*.webp` and `ko/orta-*.webp`, respectively, including room thumbnails, inspection views and field notes. These are **text translations of the supplied captures**, not screenshots of a localized application. Product/color/category labels and demo notes are translated as well as interface labels; dates, figures, product sizes and existing supplier text are preserved. Existing opaque privacy blocks are replaced by muted “Hidden” / “비공개” labels on their original surfaces, never by restored names or invented customer details. `UZS` replaces the Russian currency label for the same Uzbek-som amounts, without conversion. Original redacted Russian captures remain unchanged at the unsuffixed paths for provenance.

`node scripts/translate-orta.mjs` regenerates all 22 translated derivatives from those redacted sources using the reviewed text and redaction rectangles in `scripts/orta-translations.mjs`. It uses Sharp (already supplied by Astro), Noto Sans and Noto Sans KR variable fonts pinned to Google Fonts revision `2984c575fdce412ee02b2baaba67672b9a9434d8`, retaining regular, semibold and bold weights separately. The generator verifies that every pixel outside approved label and existing-redaction rectangles is unchanged. Where an old privacy mask overlapped the navigation, the existing selected-tab background is retained and matching calendar-icon pixels are reused from the supplied opening-sale capture; no navigation or product state is added. No capture is generated from app code, and no Orta application code or downloadable résumé is modified.

## CodeHelper

`codehelper-problem.webp` is the intentionally selected original `problem.jpg` problem page, with its score and timer masked. All four detail-camera views use this one original. No personal history or additional run/result screenshots are published.

The interactive experience uses Leo's supplied React frontend source (16 December 2026): its original Home/topic-chip markup, ProblemPage layout, styles, icons, Markdown renderer and Monaco editor. A public-only adapter connects it to `src/studio/codehelper-bank.json`, the supplied sanitized export of 75 real built-in problems. Its only fields are id, title, difficulty, topic, tags, interview_weight, kind, description_md, constraints, examples and starter_code. Problem text and example values remain as supplied in English; controls are bilingual. Private history, scores, attempts and reference solutions are not rendered or loaded. The original Home lead describes the full local product; history-based adjustments are neutral in this public walkthrough.

`codehelper-picker.ts` ports the supplied picker formula: interview weight × mastery factor × topic factor × recent factor. Because no personal history is supplied to the public demo, all history factors are neutral. Sixteen-topic and difficulty filters apply before weighted selection; ids drawn this visit are excluded until the visitor resets the pool. Drafts and draw navigation live only in page memory. The real editor never executes or submits code here: native execution/help controls explain the corresponding local-app capability without generating a result. The frontend is isolated at `/codehelper-preview/`, loaded only when selected; the editor is lazy-loaded on the first problem. No CodeHelper backend connection is made.

## Patron and documentaries

Patron TV pairing/detail/playback/queue exports are original supplied TV-plan image objects 437, 426, 534 and 549; the phone player is Web/Mobile image object 572. TV and phone contain different sample artworks. Documentaries are the actual published TenZ, Sacy and Crashies videos, not invented editing footage.

The documentary production chapters use the supplied `film-steps.json` sequence: Research & story; Script & checks; Footage, voice & scoring; Picture & assembly; Packaging & Shorts. Quality-check and tool details are grounded in the original History of Esports case study. This is an interactive explanation of the studio, not a live or fabricated production run.
