import type { Lang } from './i18n';

type Story = {
  category: string; tagline: string; summary: string; context: string;
  built: string[]; decisions: { title: string; body: string }[];
  outcome: string; metric: string; metricLabel: string;
};
export type Project = {
  slug: string; name: string; company: string; period: string; stack: string[];
  text: Record<Lang, Story>;
};

// Professional case studies use only claims in the supplied resume.
// Orta and employer projects intentionally have no source-code links.
export const projects: Project[] = [
  {
    slug: 'orta', name: 'Orta', company: 'Independent product', period: '2026 — present',
    stack: ['TypeScript', 'React / Capacitor', 'Fastify', 'PostgreSQL', 'Cloudflare R2'],
    text: {
      en: {
        category: 'Offline-first retail', tagline: 'The sale goes on. Even when the network doesn’t.',
        summary: 'An Android app and PWA replacing paper sales and inventory records for wholesale clothing shops in Tashkent.',
        context: 'Sellers needed a practical alternative to paper records — one that would not stop working during network outages. I took Orta from requirements to an Android app and PWA in three weeks.',
        built: ['Sales, inventory, customer debt, and payments in one product.', 'An offline command queue with reliable server synchronization.', 'An append-only accounting ledger and recoverable app releases.'],
        decisions: [
          { title: 'Offline is a first-class state', body: 'Commands queue in IndexedDB. API idempotency keys prevent duplicate application, while clients pull a versioned change log by cursor. The server rejects stale edits rather than silently overwriting newer data.' },
          { title: 'Keep the financial history intact', body: 'Finalized sales are immutable. Returns, voids, and corrections create new or compensating records. Stock derives from movements and debt from sales and payments. Database triggers enforce financial-table immutability.' },
          { title: 'Treat releases as part of the product', body: 'Tested migration rules and a minimum app-version gate protect compatibility. Signed over-the-air updates use Cloudflare R2, with automatic rollback on failed health checks. Vitest and real-PostgreSQL integration tests run in GitHub Actions.' },
        ],
        outcome: 'Shipped in three weeks and now in daily use, recording 300+ completed sales on an average day and up to 1,000 per store on busy days.',
        metric: '300+', metricLabel: 'completed sales on an average day',
      },
      ko: {
        category: '오프라인 우선 판매·재고 관리', tagline: '네트워크가 끊겨도, 판매는 계속됩니다.',
        summary: '타슈켄트 의류 도매 매장의 종이 판매·재고 기록을 대체하는 Android 앱과 PWA입니다.',
        context: '판매자에게는 네트워크 장애에도 멈추지 않는 종이 기록의 대안이 필요했습니다. 요구사항 정의부터 Android 앱과 PWA 출시까지 3주 만에 진행했습니다.',
        built: ['판매, 재고, 고객 미수금, 결제를 하나로 관리하는 제품.', '오프라인 명령 큐와 신뢰할 수 있는 서버 동기화.', '추가 전용 회계 원장과 복구를 고려한 앱 배포.'],
        decisions: [
          { title: '오프라인을 기본 사용 환경으로', body: '명령은 IndexedDB에 대기하며 API 멱등성 키로 중복 적용을 방지합니다. 클라이언트는 커서 기반 버전 변경 로그를 받아오고 서버는 오래된 수정을 거부합니다.' },
          { title: '재무 이력을 보존하는 설계', body: '확정된 판매는 변경할 수 없습니다. 반품·취소·정정은 새 기록이나 보상 기록을 추가합니다. 재고는 입출고 내역, 미수금은 판매·결제 내역에서 계산하며 데이터베이스 트리거로 불변성을 보장합니다.' },
          { title: '배포도 제품의 일부', body: '테스트된 마이그레이션 규칙과 최소 앱 버전 제한으로 호환성을 관리합니다. Cloudflare R2로 서명된 OTA 업데이트를 배포하며 상태 검사 실패 시 자동 롤백합니다. GitHub Actions에서 Vitest와 실제 PostgreSQL 통합 테스트를 실행합니다.' },
        ],
        outcome: '3주 만에 출시한 후 매일 사용되고 있습니다. 하루 평균 300건 이상의 판매가 완료되며 바쁜 날에는 매장당 최대 1,000건을 기록합니다.',
        metric: '300+', metricLabel: '하루 평균 완료된 판매 건수',
      },
    },
  },
  {
    slug: 'curizm', name: 'Curizm', company: 'Mesis Inc.', period: '2024 — 2025',
    stack: ['NestJS', 'Prisma', 'PostgreSQL', 'OpenAI / CLOVA', 'AWS / Terraform'],
    text: {
      en: {
        category: 'Art & AI', tagline: 'Making art more accessible, at scale.',
        summary: 'A multi-tenant art platform, with an AI pipeline for descriptions, narration, and subtitles.',
        context: 'At Mesis, I owned the backend and infrastructure for Curizm, an art platform with about 2,000 artists and 10,000 artworks.',
        built: ['The NestJS, Prisma, and PostgreSQL data model, APIs, authentication, and role-based access.', 'An admin-triggered AI content pipeline with review and editing.', 'Toss Payments, a role-aware coin wallet, and Terraform-managed AWS infrastructure.'],
        decisions: [
          { title: 'A content pipeline with human review', body: 'OpenAI generates Korean descriptions from images, titles, and artist names. CLOVA narrates them, and OpenAI converts the audio to VTT subtitles. Admins can review and edit generated content.' },
          { title: 'Separate storage from delivery', body: 'Generated assets live in S3 and are served through CloudFront. Terraform manages AWS infrastructure including RDS, S3, and CloudFront.' },
        ],
        outcome: 'The AI pipeline processed 10,000 artworks, connecting written descriptions, audio narration, and subtitles in an admin-managed workflow.',
        metric: '10,000', metricLabel: 'artworks processed by the AI pipeline',
      },
      ko: {
        category: '아트 & AI', tagline: '더 많은 작품을, 더 가까이.',
        summary: '작품 설명, 음성, 자막을 생성하는 AI 파이프라인을 갖춘 멀티테넌트 아트 플랫폼입니다.',
        context: 'Mesis에서 약 2,000명의 작가와 10,000점의 작품을 보유한 Curizm의 백엔드와 인프라를 담당했습니다.',
        built: ['NestJS·Prisma·PostgreSQL 기반 데이터 모델, API, 인증, 역할 기반 접근 제어.', '관리자 검토·수정 기능을 포함한 AI 콘텐츠 생성 파이프라인.', 'Toss Payments, 역할별 코인 지갑, Terraform 기반 AWS 인프라.'],
        decisions: [
          { title: '관리자가 검토하는 AI 파이프라인', body: 'OpenAI가 이미지·제목·작가명으로 한국어 설명을 생성하고 CLOVA가 음성으로 변환합니다. OpenAI가 음성에서 VTT 자막을 생성하며 관리자는 결과를 검토하고 수정할 수 있습니다.' },
          { title: '저장과 전달의 분리', body: '생성된 자산은 S3에 저장하고 CloudFront로 제공합니다. RDS, S3, CloudFront를 포함한 AWS 인프라는 Terraform으로 관리했습니다.' },
        ],
        outcome: 'AI 파이프라인으로 10,000점의 작품을 처리하며 설명·음성·자막을 관리자 중심의 워크플로로 연결했습니다.',
        metric: '10,000', metricLabel: 'AI 파이프라인으로 처리한 작품',
      },
    },
  },
  {
    slug: 'patron', name: 'Patron', company: 'Nodamen', period: '2021 — 2024',
    stack: ['Java', 'Spring Boot', 'JPA / Hibernate', 'WebSocket', 'Redis / AWS'],
    text: {
      en: {
        category: 'Connected TV', tagline: 'Art on the big screen. Control in your hand.',
        summary: 'A digital art service for KT GiGA Genie TVs, with real-time playback control from phone and web.',
        context: 'At Nodamen, I owned the backend, database, and AWS infrastructure for Patron, a digital art service for KT GiGA Genie TVs with about 100,000 users.',
        built: ['Java and Spring Boot services with JPA/Hibernate and OAuth2.', 'A WebSocket service for phone and web clients to control TV playback.', 'Schema improvements, query and index tuning, and Redis caching.'],
        decisions: [
          { title: 'Connect the phone to the screen', body: 'A WebSocket service carries playback controls from phone and web clients to GiGA Genie TVs, alongside CDN-based media delivery.' },
          { title: 'Improve the data underneath', body: 'I reworked the core database schema and tuned slow queries and indexes to speed up key APIs and reduce duplicate and inconsistent records. Frequently read data is cached in Redis.' },
        ],
        outcome: 'Supported a digital art service with about 100,000 users, spanning backend APIs, media delivery, and connected-device playback control.',
        metric: '~100k', metricLabel: 'users of the digital art service',
      },
      ko: {
        category: '커넥티드 TV', tagline: '큰 화면으로 감상하고, 손안에서 제어합니다.',
        summary: '휴대폰·웹에서 실시간 재생을 제어하는 KT GiGA Genie TV용 디지털 아트 서비스입니다.',
        context: 'Nodamen에서 약 10만 사용자의 KT GiGA Genie TV용 아트 서비스 Patron의 백엔드, 데이터베이스, AWS 인프라를 담당했습니다.',
        built: ['JPA/Hibernate·OAuth2를 활용한 Java·Spring Boot 서비스.', '휴대폰·웹에서 TV 재생을 제어하는 WebSocket 서비스.', '핵심 스키마 개선, 쿼리·인덱스 튜닝, Redis 캐싱.'],
        decisions: [
          { title: '휴대폰과 TV를 연결', body: 'WebSocket으로 휴대폰·웹 클라이언트의 재생 명령을 GiGA Genie TV에 전달하고 미디어는 CDN으로 제공합니다.' },
          { title: '데이터 기반부터 개선', body: '핵심 데이터베이스 스키마를 재설계하고 느린 쿼리와 인덱스를 튜닝해 주요 API 성능과 데이터 일관성을 개선했습니다. 자주 조회되는 데이터에는 Redis 캐싱을 적용했습니다.' },
        ],
        outcome: '약 10만 사용자의 서비스를 위해 백엔드 API, 미디어 전달, 기기 간 재생 제어를 지원했습니다.',
        metric: '~100k', metricLabel: '디지털 아트 서비스 사용자',
      },
    },
  },
  {
    slug: 'mindsight', name: 'Mindsight', company: 'Nodamen', period: '2021 — 2024',
    stack: ['NestJS', 'Prisma', 'Stripe', 'OpenAI'],
    text: {
      en: {
        category: 'Wellness', tagline: 'A thoughtful backend for wellbeing.',
        summary: 'A wellness platform built for UNHCR, with payments and a quota-controlled AI assistant.',
        context: 'At Nodamen, I built Mindsight’s backend from scratch for a wellness platform developed for UNHCR.',
        built: ['A NestJS and Prisma backend built from the ground up.', 'Stripe subscriptions and one-time payments.', 'An OpenAI chat assistant with per-user quotas and a moderation filter.'],
        decisions: [
          { title: 'Support different payment needs', body: 'Stripe handles both recurring subscriptions and one-time payments within the backend.' },
          { title: 'Put boundaries around AI usage', body: 'The OpenAI chat assistant includes per-user quotas and a moderation filter, making usage controls part of the integration rather than an afterthought.' },
        ],
        outcome: 'Delivered the backend foundation for a wellness platform, bringing payments and an AI-assisted experience into one system.',
        metric: '0 → 1', metricLabel: 'backend built from the ground up',
      },
      ko: {
        category: '웰니스', tagline: '마음을 돌보는 서비스의 기반.',
        summary: '결제와 사용량 제한이 적용된 AI 어시스턴트를 갖춘 UNHCR용 웰니스 플랫폼입니다.',
        context: 'Nodamen에서 UNHCR용 웰니스 플랫폼 Mindsight의 백엔드를 처음부터 개발했습니다.',
        built: ['NestJS·Prisma 기반 백엔드 신규 구축.', 'Stripe 정기 구독 및 일회성 결제.', '사용자별 할당량과 모더레이션 필터를 갖춘 OpenAI 채팅 어시스턴트.'],
        decisions: [
          { title: '다양한 결제 방식 지원', body: 'Stripe를 통합해 정기 구독과 일회성 결제를 모두 지원했습니다.' },
          { title: 'AI 사용에 경계 설정', body: '사용자별 사용량 제한과 모더레이션 필터를 적용해 사용 제어를 AI 통합 설계의 일부로 다뤘습니다.' },
        ],
        outcome: '결제와 AI 지원 경험을 하나의 시스템으로 연결하는 웰니스 플랫폼의 백엔드 기반을 구축했습니다.',
        metric: '0 → 1', metricLabel: '처음부터 구축한 백엔드',
      },
    },
  },
];

export const projectPath = (slug: string, lang: Lang) => `${lang === 'ko' ? '/ko' : ''}/work/${slug}/`;
export const experience = [
  { company: 'Orta', role: { en: 'Product Engineer', ko: '프로덕트 엔지니어' }, period: 'Mar 2026 — present' },
  { company: 'Mesis Inc.', role: { en: 'Full-Stack Engineer', ko: '풀스택 엔지니어' }, period: 'Dec 2024 — Oct 2025' },
  { company: 'Nodamen', role: { en: 'Software Engineer', ko: '소프트웨어 엔지니어' }, period: 'Jul 2021 — Aug 2024' },
  { company: 'Vectorsis Inc.', role: { en: 'Assistant Research Engineer', ko: '연구 보조 엔지니어' }, period: 'Nov 2020 — Jun 2021' },
];

export const experiments = [
  { name: 'Aquawetrix', url: 'https://github.com/Hanugun/BlockGame', type: '01 / Game', en: 'A Wetrix-inspired web game with a deterministic core simulation.', ko: '결정론적 시뮬레이션 코어를 갖춘 Wetrix 스타일 웹 게임.' },
  { name: 'Fruit Box Multiplayer', url: 'https://github.com/Hanugun/fruit_box_multiplayer', type: '02 / Game', en: 'A multiplayer fruit-box game experiment.', ko: '멀티플레이어 과일 상자 게임 실험.' },
  { name: 'Pelikan Map', url: 'https://github.com/Hanugun/pelikan-map', type: '03 / Map', en: 'A mobile-friendly store locator for Tashkent, built with React and Leaflet.', ko: 'React와 Leaflet으로 만든 타슈켄트 매장 지도.' },
  { name: 'Word Rush Voice', url: 'https://github.com/Hanugun/translategame', type: '04 / Voice', en: 'A camera-first vocabulary game with spoken answers and shareable recordings.', ko: '음성으로 답하고 플레이 영상을 공유하는 카메라 기반 단어 게임.' },
  { name: 'Chrono Sigil', url: 'https://github.com/Hanugun/turnbased-roguelite', type: '05 / Game', en: 'A turn-based roguelite deckbuilder with branching maps and local or online co-op.', ko: '분기형 맵과 로컬·온라인 협동 플레이를 갖춘 턴제 로그라이트 덱빌딩 게임.' },
];
