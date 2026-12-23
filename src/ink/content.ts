// Copy for the "Three inks" mockups.
// English follows build_resume.py and build_portfolio.py; Korean follows build_resume_ko.py and build_portfolio.py.
// Lines marked NEW were written for the site and need Leonid's check (Korean ones need a native reader).

export type Lang = 'en' | 'ko';

// Months of each stretch, November 2020 to December 2026, for the career bar
export const careerBar = [
  { id: 'vectorsis', months: 8, ink: 'tint' },
  { id: 'nodamen', months: 38, ink: 'blue' },
  { id: 'gap', months: 3, ink: 'none' },
  { id: 'mesis', months: 11, ink: 'red' },
  { id: 'gap', months: 4, ink: 'none' },
  { id: 'orta', months: 10, ink: 'gold' },
] as const;
export const careerMonths = 74;
// Month index of each January on that bar
export const careerYears = [
  { y: 2021, at: 2 },
  { y: 2022, at: 14 },
  { y: 2023, at: 26 },
  { y: 2024, at: 38 },
  { y: 2025, at: 50 },
  { y: 2026, at: 62 },
];

export const links = {
  linkedin: 'https://www.linkedin.com/in/leo-tsoy/',
  patternTable: 'https://pattern-table.pages.dev',
  email: 'hanugun@gmail.com',
  // Résumé PDFs for download, built without the phone number (python build_resumes.py --public website/public/resume).
  // A résumé button is hidden while its path is empty.
  resume: { en: '/resume/Leonid_Tsoy_Resume.pdf', ko: '/resume/Leonid_Tsoy_Resume_KR.pdf' } as Record<Lang, string>,
};

type SideItem = { name: string; text: string; href?: string; cta?: string };

const en = {
  htmlLang: 'en',
  title: 'Leonid Tsoy, backend engineer',
  description:
    'Backend engineer in South Korea. TypeScript/Node.js, Java/Spring Boot, PostgreSQL, AWS. Built Orta, an offline-first sales and inventory system.',
  nav: { work: 'Work', career: 'Career', contact: 'Contact', other: '한국어', otherLang: 'ko' },
  hero: {
    role: 'Backend engineer',
    intro:
      "I'm a backend engineer in South Korea. For five years I've built applications in TypeScript/Node.js and Java/Spring Boot, from requirements through deployment. Most recently I built Orta, a sales and inventory system that wholesale clothing shops in Tashkent use every day.",
    seeWork: 'See the work',
    resume: 'Résumé (PDF)',
    portraitAlt: 'Portrait of Leonid Tsoy',
    facts: [
      ['Based in', 'South Korea'],
      ['Visa', 'F‑4, no sponsorship required'],
      ['Languages', 'Russian (native), English (fluent), Korean (intermediate)'],
      ['Works in', 'TypeScript/Node.js, Java/Spring Boot, PostgreSQL, AWS'],
    ],
  },
  bar: {
    label: 'Career, November 2020 to now',
    now: 'now',
    names: { vectorsis: 'Vectorsis', nodamen: 'Nodamen', mesis: 'Mesis', orta: 'Orta' },
  },
  work: {
    heading: 'Work',
    orta: {
      name: 'Orta',
      kind: 'Offline-first sales and inventory system',
      meta: 'Product engineer, March 2026 to now. Independent product, in daily use in Tashkent, Uzbekistan.',
      body: 'Wholesale clothing shops kept sales, stock and customer debt on paper. I replaced the paper in three weeks. Sellers keep selling when the internet drops, and every balance can be traced back to the sales and payments behind it.',
      figures: [
        ['3 weeks', 'from the start to replacing paper records'],
        ['300+', 'completed sales on an average day'],
        ['1,000', 'sales per shop on a busy day'],
      ],
      stack: 'React, Capacitor, Fastify, PostgreSQL, Cloudflare',
      cta: 'Read the Orta case study',
      deckLabel: 'Orta screens. Press a screen to bring it to the front.',
      screens: [
        'Sale screen: a wholesale order being rung up',
        'Today screen: sales, cash received and new debt',
        'Customer screen: balance and history',
      ],
      screensNote: 'Real demo captures with text translated into English. Layout, amounts and privacy masks are preserved.',
    },
    curizm: {
      name: 'Curizm',
      kind: 'Multi-tenant art platform',
      meta: 'Full-stack engineer at Mesis, December 2024 to October 2025.',
      body: [
        'An art platform with about 300 artists and 3,000 artworks. I built the data model, APIs, authentication and role-based access, and managed AWS infrastructure with Terraform.',
        'An admin starts an AI pipeline for an artwork. OpenAI writes a Korean description from the image, title and artist name, CLOVA narrates it, and OpenAI turns the audio into subtitles. Admins can review and edit the result.',
      ],
      stack: 'NestJS, Prisma, PostgreSQL, OpenAI, CLOVA, Toss Payments, AWS (RDS, S3, CloudFront), Terraform',
      steps: ['Image, title, artist', 'Korean description', 'Narration', 'Subtitles'],
      stepTools: ['from the admin', 'OpenAI', 'CLOVA', 'OpenAI, as VTT'],
      review: 'Admin reviews and edits',
      figureAlt:
        'Diagram of the Curizm pipeline: an artwork image, title and artist name become a Korean description, then narration, then subtitles, which an admin reviews and edits.',
    },
    nodamen: {
      meta: 'Software engineer at Nodamen, July 2021 to August 2024.',
      patron: {
        name: 'Patron',
        kind: 'Digital art for KT GiGA Genie TVs',
        body: 'A digital art service for KT GiGA Genie TVs with about 100,000 users. I built the backend in Java/Spring Boot with JPA/Hibernate, OAuth2 and CDN media delivery. A WebSocket service lets phones and web clients control what plays on the TV.',
        stack: 'Java, Spring Boot, JPA/Hibernate, OAuth2, WebSocket',
      },
      mindsight: {
        name: 'Mindsight',
        kind: 'Wellness app for UNHCR',
        body: 'A wellness platform built for UNHCR. I built the backend from scratch with NestJS and Prisma. Stripe handles subscriptions and one-time payments. The chat assistant runs on OpenAI behind a moderation filter and a per-user quota.',
        stack: 'NestJS, Prisma, Stripe, OpenAI',
        flow: ['Message', 'Filter', 'Quota', 'OpenAI', 'Reply'],
        flowAlt: 'A chat message passes a moderation filter and a per-user quota before it reaches OpenAI.',
      },
      toy: {
        hint: 'Try it: press Next on the phone.',
        phone: 'Phone',
        screen: 'Display screen',
        next: 'Next',
        link: 'WebSocket',
        now: (n: number, total: number) => `Artwork ${n} of ${total}`,
        note: 'An illustration of the idea, not the product.',
      },
    },
  },
  career: {
    heading: 'Career',
    cols: ['When', 'Where', 'Role'],
    rows: [
      {
        id: 'orta',
        ink: 'gold',
        when: 'Mar 2026 to now',
        where: 'Orta',
        role: 'Product engineer',
        note: 'Shipped an offline-first Android app and PWA in three weeks, replacing paper records at wholesale clothing shops. Now records 300+ sales on an average day. Built offline sync, an append-only accounting ledger and signed OTA updates with rollback.',
      },
      {
        id: 'mesis',
        ink: 'red',
        when: 'Dec 2024 to Oct 2025',
        where: 'Mesis Inc., Seoul',
        role: 'Full-stack engineer',
        note: 'Built Curizm’s data models, APIs, authentication and role-based access for about 300 artists and 3,000 artworks. Developed AI descriptions, narration and subtitles, integrated Toss Payments, and managed AWS infrastructure with Terraform.',
      },
      {
        id: 'nodamen',
        ink: 'blue',
        when: 'Jul 2021 to Aug 2024',
        where: 'Nodamen, Seoul',
        role: 'Software engineer',
        note: 'Built the backends for Patron, a digital art service for KT GiGA Genie TVs with about 100,000 users, and Mindsight, a wellness platform for UNHCR. Reworked the core schema, tuned slow queries and added Redis caching. Built real-time display playback control, Stripe subscriptions and payments, and an AI chat assistant with per-user quotas and moderation.',
      },
      {
        id: 'vectorsis',
        ink: 'tint',
        when: 'Nov 2020 to Jun 2021',
        where: 'Vectorsis Inc.',
        role: 'Assistant research engineer',
        note: '',
      },
    ],
    educationHeading: 'Education',
    education: 'B.S. Computer Engineering, Sejong University, Seoul. 2015 to 2019. GPA 3.96 / 4.50.',
    toolsHeading: 'Tools',
    tools: [
      ['Backend', 'TypeScript, Node.js (Fastify, NestJS), Java, Spring Boot, REST APIs, WebSocket'],
      ['Frontend and mobile', 'React, Capacitor (Android), PWA, IndexedDB (Dexie)'],
      ['Data', 'PostgreSQL (row-level security, triggers), MySQL, Redis, Drizzle, Prisma, JPA/Hibernate'],
      ['Cloud and CI/CD', 'AWS (RDS, S3, CloudFront), Terraform, Docker, GitHub Actions, Azure DevOps, Cloudflare Workers/R2'],
      ['AI', 'Claude Code, Codex, GitHub Copilot, OpenAI API, CLOVA'],
      ['Payments', 'Stripe, Toss Payments'],
    ],
  },
  side: {
    // NEW: written for the site. Leonid named these projects for the portfolio on 2026-12-13.
    heading: 'Built for myself',
    items: [
      {
        name: 'History of Esports, a film studio on my PC',
        text: 'AI agents research, narrate, edit and check documentaries about pro esports players. Extracted facts must match text in their source. Local models on my own GPU do most of the work, and I review each finished film.',
        href: '/work/history-of-esports/',
        cta: 'How the studio works',
      },
      {
        name: 'Vsya Korea, a news video pipeline',
        text: 'Russian-language videos about news from South Korea, made on my PC for a news channel: Remotion for the edit, ComfyUI for the pictures and a Telegram bot to run it.',
        href: '/work/vsya-korea/',
        cta: 'How the pipeline works',
      },
      {
        name: 'Pattern Table',
        text: 'A coding-interview course in one web page: 16 topics, 60 patterns and 481 problems, with tests that run in the browser. Also an offline Android app.',
        href: '/work/pattern-table/',
        cta: 'How it works',
      },
      {
        name: 'CodeHelper',
        text: 'Interview practice that runs only on my PC: FastAPI, React, a Monaco editor and a local model through Ollama. A problem the AI writes is kept only when its fast solution and a brute force agree on every test.',
        href: '/work/codehelper/',
        cta: 'How it works',
      },
    ] as SideItem[],
  },
  contact: {
    heading: 'Contact',
    // NEW
    line: 'Open to backend or product engineering roles. F‑4 visa, no sponsorship required.',
    linkedin: 'LinkedIn',
    resume: 'Résumé (PDF)',
  },
  footer: {
    // NEW
    note: 'Printed in your browser, in three inks.',
    top: 'Back to top',
  },
};

const ko: typeof en = {
  htmlLang: 'ko',
  title: 'Leonid Tsoy, 백엔드 엔지니어',
  description:
    'TypeScript/Node.js, Java/Spring Boot, PostgreSQL, AWS 기반의 대한민국 거주 백엔드 엔지니어입니다. 오프라인 우선 판매·재고 관리 시스템 Orta를 개발했습니다.',
  nav: { work: '프로젝트', career: '경력', contact: '연락처', other: 'English', otherLang: 'en' },
  hero: {
    role: '백엔드 엔지니어',
    intro:
      'TypeScript/Node.js와 Java/Spring Boot로 요구사항 정의부터 배포까지 애플리케이션을 개발해 온 5년 차 백엔드 엔지니어입니다. 타슈켄트 의류 도매 매장에서 매일 사용하는 판매·재고 관리 시스템 Orta를 개발했습니다.',
    seeWork: '프로젝트 보기',
    resume: '이력서 (PDF)',
    portraitAlt: 'Leonid Tsoy의 사진',
    facts: [
      ['거주지', '대한민국'],
      ['비자', 'F‑4, 별도 비자 스폰서십 불필요'],
      ['언어', '러시아어(모국어), 영어(유창), 한국어(중급)'],
      ['기술', 'TypeScript/Node.js, Java/Spring Boot, PostgreSQL, AWS'],
    ],
  },
  bar: {
    label: '경력, 2020년 11월부터 현재까지',
    now: '현재',
    names: { vectorsis: 'Vectorsis', nodamen: 'Nodamen', mesis: 'Mesis', orta: 'Orta' },
  },
  work: {
    heading: '프로젝트',
    orta: {
      name: 'Orta',
      kind: '오프라인 우선 판매·재고 관리 시스템',
      meta: 'Product Engineer, 2026년 3월부터 현재. 개인 제품 개발, 우즈베키스탄 타슈켄트에서 매일 운영 중.',
      body: '의류 도매 매장들이 판매, 재고, 고객 미수금을 종이로 관리하고 있었습니다. 3주 만에 종이 장부를 대체했습니다. 인터넷이 끊겨도 판매를 계속할 수 있고, 모든 잔액은 판매·수금 내역으로 추적할 수 있습니다.',
      figures: [
        ['3주', '개발 시작부터 종이 장부 대체까지'],
        ['300건+', '평소 하루 판매 완료 건수'],
        ['1,000건', '바쁜 날 매장당 판매 건수'],
      ],
      stack: 'React, Capacitor, Fastify, PostgreSQL, Cloudflare',
      cta: 'Orta 사례 보기',
      deckLabel: 'Orta 화면. 화면을 누르면 앞으로 나옵니다.',
      screens: ['판매 화면: 도매 주문 입력', '오늘 화면: 판매, 수금, 신규 미수금', '고객 화면: 잔액과 거래 내역'],
      screensNote: '실제 데모 캡처의 텍스트를 한국어 번역했습니다. 배치·금액·개인정보 가림은 유지했습니다.',
    },
    curizm: {
      name: 'Curizm',
      kind: '멀티테넌트 아트 플랫폼',
      meta: 'Mesis의 Full-Stack Engineer, 2024년 12월부터 2025년 10월.',
      body: [
        '작가 약 300명, 작품 3,000점 규모의 아트 플랫폼입니다. 데이터 모델, API, 인증 및 역할 기반 접근 제어를 구축하고 Terraform으로 AWS 인프라를 관리했습니다.',
        '관리자가 작품별로 AI 파이프라인을 실행합니다. OpenAI가 작품 이미지, 제목, 작가명으로 한국어 작품 설명을 생성하고, CLOVA가 내레이션 음성을 만들고, OpenAI가 음성을 VTT 자막으로 변환합니다. 생성된 콘텐츠는 관리자가 검수·편집할 수 있습니다.',
      ],
      stack: 'NestJS, Prisma, PostgreSQL, OpenAI, CLOVA, 토스페이먼츠, AWS (RDS, S3, CloudFront), Terraform',
      steps: ['이미지, 제목, 작가명', '한국어 작품 설명', '내레이션', '자막'],
      stepTools: ['관리자 입력', 'OpenAI', 'CLOVA', 'OpenAI, VTT'],
      review: '관리자 검수·편집',
      figureAlt:
        'Curizm 파이프라인 도식: 작품 이미지, 제목, 작가명이 한국어 작품 설명, 내레이션, 자막으로 이어지고, 관리자가 검수·편집합니다.',
    },
    nodamen: {
      meta: 'Nodamen의 Software Engineer, 2021년 7월부터 2024년 8월.',
      patron: {
        name: 'Patron',
        kind: 'KT 기가지니 TV용 디지털 아트 서비스',
        body: '이용자 약 10만 명 규모의 KT 기가지니 TV용 디지털 아트 서비스입니다. Java/Spring Boot, JPA/Hibernate, OAuth2, CDN 미디어 전송 기반으로 백엔드를 구축했습니다. 휴대폰·웹 클라이언트에서 TV 재생을 제어하는 WebSocket 서비스를 개발했습니다.',
        stack: 'Java, Spring Boot, JPA/Hibernate, OAuth2, WebSocket',
      },
      mindsight: {
        name: 'Mindsight',
        kind: '유엔난민기구(UNHCR) 웰니스 앱',
        body: '유엔난민기구(UNHCR) 프로젝트로 개발한 웰니스 플랫폼입니다. NestJS/Prisma로 백엔드를 처음부터 구축했습니다. Stripe 정기 구독·단건 결제를 연동하고, 사용자별 사용량 제한과 유해 콘텐츠 필터를 갖춘 OpenAI 채팅 어시스턴트를 개발했습니다.',
        stack: 'NestJS, Prisma, Stripe, OpenAI',
        flow: ['메시지', '필터', '사용량 제한', 'OpenAI', '응답'],
        flowAlt: '채팅 메시지는 유해 콘텐츠 필터와 사용자별 사용량 제한을 거친 뒤 OpenAI로 전달됩니다.',
      },
      toy: {
        hint: '휴대폰의 다음 버튼을 눌러 보세요.',
        phone: '휴대폰',
        screen: '디스플레이 화면',
        next: '다음',
        link: 'WebSocket',
        now: (n: number, total: number) => `작품 ${n} / ${total}`,
        note: '원리를 보여 주는 그림이며 실제 제품 화면이 아닙니다.',
      },
    },
  },
  career: {
    heading: '경력',
    cols: ['기간', '회사', '직무'],
    rows: [
      {
        id: 'orta',
        ink: 'gold',
        when: '2026.03 - 현재',
        where: 'Orta',
        role: 'Product Engineer',
        note: '오프라인 우선 Android 앱과 PWA를 3주 만에 출시해 의류 도매 매장의 종이 장부를 대체했습니다. 현재 하루 평균 300건 이상의 판매를 기록합니다. 오프라인 동기화, 추가 전용 회계 원장, 롤백 가능한 서명된 OTA 업데이트를 구축했습니다.',
      },
      {
        id: 'mesis',
        ink: 'red',
        when: '2024.12 - 2025.10',
        where: 'Mesis Inc., 서울',
        role: 'Full-Stack Engineer',
        note: '작가 약 300명, 작품 3,000점 규모의 Curizm에서 데이터 모델, API, 인증 및 역할 기반 접근 제어를 구축했습니다. AI 작품 설명·내레이션·자막과 토스페이먼츠 결제를 구현하고 Terraform으로 AWS 인프라를 관리했습니다.',
      },
      {
        id: 'nodamen',
        ink: 'blue',
        when: '2021.07 - 2024.08',
        where: 'Nodamen, 서울',
        role: 'Software Engineer',
        note: '이용자 약 10만 명의 KT 기가지니 TV용 디지털 아트 서비스 Patron과 유엔난민기구(UNHCR) 웰니스 플랫폼 Mindsight의 백엔드를 개발했습니다. 핵심 스키마 재설계, 느린 쿼리·인덱스 튜닝, Redis 캐싱을 적용했습니다. TV 실시간 재생 제어, Stripe 구독·결제, 사용자별 사용량 제한과 유해 콘텐츠 필터를 갖춘 AI 채팅 어시스턴트를 개발했습니다.',
      },
      {
        id: 'vectorsis',
        ink: 'tint',
        when: '2020.11 - 2021.06',
        where: 'Vectorsis Inc.',
        role: 'Assistant Research Engineer',
        note: '',
      },
    ],
    educationHeading: '학력',
    education: '세종대학교 컴퓨터공학과 학사, 서울. 2015 - 2019. 학점 3.96 / 4.50.',
    toolsHeading: '기술',
    tools: [
      ['백엔드', 'TypeScript, Node.js (Fastify, NestJS), Java, Spring Boot, REST API, WebSocket'],
      ['프론트엔드·모바일', 'React, Capacitor (Android), PWA, IndexedDB (Dexie)'],
      ['데이터', 'PostgreSQL (행 수준 보안, 트리거), MySQL, Redis, Drizzle, Prisma, JPA/Hibernate'],
      ['클라우드·CI/CD', 'AWS (RDS, S3, CloudFront), Terraform, Docker, GitHub Actions, Azure DevOps, Cloudflare Workers/R2'],
      ['AI', 'Claude Code, Codex, GitHub Copilot, OpenAI API, CLOVA'],
      ['결제', 'Stripe, 토스페이먼츠'],
    ],
  },
  side: {
    // NEW: needs a native reader, and Leonid's OK before it goes public
    heading: '개인 프로젝트',
    items: [
      {
        name: 'History of Esports, PC 한 대로 돌리는 영상 스튜디오',
        text: 'AI 에이전트가 프로게이머 다큐멘터리의 리서치, 내레이션, 편집, 검수를 맡습니다. 추출한 사실은 출처의 문장과 대조합니다. 작업 대부분은 제 GPU의 로컬 모델이 처리하고, 완성된 영상은 제가 직접 검토합니다.',
        href: '/work/history-of-esports/',
        cta: '스튜디오 작동 방식 (영어)',
      },
      {
        name: 'Vsya Korea, 뉴스 영상 파이프라인',
        text: '한 뉴스 채널을 위해 한국 뉴스를 다루는 러시아어 영상을 제 PC에서 제작합니다. 편집은 Remotion, 이미지는 ComfyUI, 운영은 Telegram 봇으로 합니다.',
        href: '/work/vsya-korea/',
        cta: '파이프라인 작동 방식 (영어)',
      },
      {
        name: 'Pattern Table',
        text: '코딩 인터뷰 대비 코스를 웹 페이지 하나에 담았습니다. 16개 주제, 60개 패턴, 481개 문제와 브라우저에서 실행되는 테스트. 오프라인 Android 앱도 있습니다.',
        href: '/work/pattern-table/',
        cta: 'Pattern Table 소개 (영어)',
      },
      {
        name: 'CodeHelper',
        text: '제 PC에서만 실행되는 코딩 인터뷰 연습 앱입니다. FastAPI, React, Monaco 에디터, Ollama 로컬 모델 기반. AI가 만든 문제는 서로 다른 두 풀이가 모든 테스트에서 일치할 때만 저장합니다.',
        href: '/work/codehelper/',
        cta: 'CodeHelper 소개 (영어)',
      },
    ] as SideItem[],
  },
  contact: {
    heading: '연락처',
    // NEW
    line: '백엔드·프로덕트 엔지니어 포지션을 찾고 있습니다. F‑4 비자, 별도 비자 스폰서십 불필요.',
    linkedin: 'LinkedIn',
    resume: '이력서 (PDF)',
  },
  footer: {
    // NEW
    note: '브라우저에서 세 가지 잉크로 인쇄했습니다.',
    top: '맨 위로',
  },
};

export const copy = { en, ko };
export type Copy = typeof en;
