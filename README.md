# Leonid Tsoy

My portfolio, in English and Korean: [leonid-tsoy.pages.dev](https://leonid-tsoy.pages.dev/)

[![The rules hold](https://github.com/Hanugun/portfolio/actions/workflows/rules.yml/badge.svg?branch=main)](https://github.com/Hanugun/portfolio/actions/workflows/rules.yml)

<img src="docs/cross-out.webp" width="400" alt="A red pen crosses out two lines of a shop’s code. One answer gets lost, the phone sends the sale again, and the customer owes double.">

On the first screen you can cross out a rule in a shop’s code and see the shop’s book go wrong. Your browser runs the code in this repository, without the lines you crossed out.

## Where to look

[`src/lab/shop.ts`](src/lab/shop.ts) is what a phone and a server do with one sale. Five rules keep the book right. Their lines are marked with `rule:`.

- **Save first.** The sale is on the phone’s disk before the screen says “Sold”.
- **Send it again.** No answer means that the phone sends the same sale again, also after a restart.
- **One key.** A sale that arrives again gets the same answer and is not written again.
- **All or nothing.** The sale, the shelf and the customer’s debt are written together or not at all.
- **One at a time.** The server finishes one sale before it starts the next, so the last shirt is in the book only once.

[`src/lab/search.ts`](src/lab/search.ts) looks for a day that breaks them. It is an exhaustive search: two phones of one shop sell one shirt each, no new shirts come in, up to two things go wrong, and every order of events that can matter is tried. The things that go wrong: a request or an answer is lost, a phone gives up waiting or dies, the server stops between two statements or before it answers. With every rule in place the search goes through 82,152 situations and none of them ends badly. Without any one of the rules it finds one that does. [A test](src/lab/lab.test.ts) deletes the other lines as well, one at a time, except a few that only serve a rule, to look for a rule that is missing. Another one puts eleven mistakes into the code, from [`mistakes.ts`](src/lab/mistakes.ts), and the search has to find each of them.

[`src/lab/database.ts`](src/lab/database.ts) plays the part of PostgreSQL in that search. It could be wrong, so [`src/lab/postgres.check.ts`](src/lab/postgres.check.ts) plays 600 random days in this stand-in and in a real PostgreSQL 18, side by side: 100 with every rule, and 100 without each of them. Every answer, every wait for a lock and the book at the end of the day have to match.

The simulation trusts the phone’s disk: what is saved stays saved. On a real phone that took work of its own. [What a power cut did to Orta’s data](https://leonid-tsoy.pages.dev/work/orta/#power-cut) is on the site.

This code was made for the site, with Claude Code. It follows the rules of Orta, the sales app I built and run for clothing shops. Orta’s own code is private.

## Run it

You need Node.js 22.22 or newer.

```bash
npm ci
npm run dev
npm run types
npm test
npm run build && npm run check
```

`npm test` runs the whole search several times and takes about two minutes. `npm run check` looks through the built site for dead links and missing pictures.

The PostgreSQL checks need `psql` and a server, version 16 or newer. They work in a schema of their own and remove it at the end. `PGUSER` is a role that may create one. If it has a password, set `PGPASSWORD` too.

```bash
PGHOST=127.0.0.1 PGUSER=postgres npm run test:postgres
```

GitHub runs all of it on every pull request.

## Folders

| Folder | What is in it |
| --- | --- |
| `src/lab` | The shop’s code, the search, and the checks against PostgreSQL |
| `src/studio/rules` | The pages that let you cross out a rule |
| `src/studio/places` | One drawing for each project, as SVG in code |
| `src/studio/cases` | The project pages |
| `src/studio/tour` | Click-through tours made of the products’ screens |
| `src/studio/room` | A drawing of my desk that you can play with |
| `src/pages` | Addresses only: English at `/`, Korean at `/ko/` |

It is a static site built with [Astro](https://astro.build/) and served by Cloudflare Pages. The pages can be read without JavaScript.

## What the pictures are

- **Orta:** screens of the app’s demo version, with sample data. Names are covered, and the text was translated afterwards.
- **Patron, Curizm, Mindsight:** the products’ own design files, with their sample content. The name of a member is taken out of the Patron screens.
- **CodeHelper:** the program itself. Its public part works on the site. Running code and the AI help need the program on my computer.
- **Pattern Table:** one screen of the course itself.
- **History of Esports:** the films’ real covers.
- Everything else on the pages, except the photo of me, is drawn for this site. Simulations and made-up data say so next to them.

## 한국어

백엔드 엔지니어 레오니드 최의 포트폴리오입니다: [leonid-tsoy.pages.dev/ko](https://leonid-tsoy.pages.dev/ko/)

먼저 [`src/lab/shop.ts`](src/lab/shop.ts)를 봐 주세요. 휴대폰과 서버가 판매 한 건을 처리하는 코드입니다. 규칙 다섯 가지가 장부를 지킵니다. 사이트에서 규칙을 하나 지우면 브라우저가 그 줄을 뺀 코드를 실행해 장부가 어긋나는 시나리오를 찾아 보여 줍니다.

같은 매장의 휴대폰 두 대에서 셔츠를 한 장씩 팔고, 새로 입고되는 셔츠는 없고, 사고가 두 번까지 나는 경우를 빠짐없이 탐색합니다. 규칙이 모두 있으면 82,152가지 상황 가운데 잘못 끝나는 경우가 없습니다. 일부러 넣은 실수 열한 가지도 모두 찾아냅니다. 탐색에는 데이터베이스를 흉내 낸 코드를 쓰기 때문에, 그 코드가 맞는지도 확인했습니다. 무작위로 만든 시나리오 600개를 흉내 낸 데이터베이스와 실제 PostgreSQL 18에서 똑같이 실행해 결과를 비교했습니다. 이 코드는 사이트용으로 Claude Code와 함께 새로 만들었고, 제가 만들어 운영하는 의류 매장용 판매 앱 Orta의 규칙을 따릅니다. Orta의 코드는 비공개입니다.
