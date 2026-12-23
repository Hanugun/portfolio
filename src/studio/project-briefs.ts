import type { DeskKey } from './desk-copy';
import type { Copy } from './project-workflows';

interface ProjectBrief {
  name: string;
  org: Copy;
  headline: Copy;
  purpose: Copy;
  built: Copy;
  contributions: Copy[];
  evidence: Copy;
  action: Copy;
  stack: string;
}

// Summaries of the résumé and existing case studies. Evidence is a documented
// output or usage fact, never a made-up performance or adoption claim.
export const projectBriefs: Record<DeskKey, ProjectBrief> = {
  orta: {
    name: 'Orta', org: ['Independent product', '개인 제품'],
    headline: ['Sales don’t stop when the internet does.', '인터넷이 끊겨도, 판매는 계속.'],
    purpose: ['Wholesale clothing shops tracked sales, stock and customer debt on paper, and had to keep selling when the internet dropped.', '의류 도매 매장이 판매·재고·고객 미수금을 종이 장부로 관리했고, 인터넷이 끊겨도 판매를 이어가야 했습니다.'],
    built: ['Offline sales, stock movements, customer balances and retry-safe sync with an auditable accounting model.', '오프라인 판매·재고 이동·고객 잔액과 재시도에 안전한 동기화, 추적 가능한 회계 모델을 개발했습니다.'],
    contributions: [
      ['Offline sales and retry-safe sync', '오프라인 판매와 재시도에 안전한 동기화'],
      ['Stock movements and customer balances', '재고 이동과 고객 잔액 관리'],
      ['Auditable accounting model', '추적 가능한 회계 모델'],
    ],
    evidence: ['Shipped in three weeks. In daily use in Tashkent: 300+ sales on an average day, up to 1,000 per shop on busy days.', '3주 만에 출시. 타슈켄트에서 매일 사용 중이며 평소 하루 300건 이상, 바쁜 날 매장당 최대 1,000건의 판매를 기록합니다.'],
    action: ['Follow a sale through partial payment', '판매부터 부분 결제까지 따라가기'],
    stack: 'React · Fastify · PostgreSQL · Capacitor · Cloudflare',
  },
  curizm: {
    name: 'Curizm', org: ['Mesis · 2024–2025', 'Mesis · 2024–2025'],
    headline: ['One artwork. Audio, captions and answers.', '하나의 작품을, 오디오·자막·대화로.'],
    purpose: ['Museum visitors listen to artwork guides, read captions and ask a contextual AI guide.', '미술관 관람객이 작품 해설을 듣고 자막을 읽으며 AI 가이드에게 질문하는 서비스입니다.'],
    built: ['Data model, APIs and access control; an AI description → narration → subtitle pipeline and AWS infrastructure.', '데이터 모델·API·접근 제어, AI 설명 → 내레이션 → 자막 파이프라인과 AWS 인프라를 구축했습니다.'],
    contributions: [
      ['Data model, APIs and access control', '데이터 모델·API·접근 제어'],
      ['AI descriptions, narration and timed subtitles', 'AI 설명·내레이션·타임코드 자막'],
      ['AWS infrastructure', 'AWS 인프라 구축'],
    ],
    evidence: ['About 300 artists and 3,000 artworks on the platform.', '작가 약 300명, 작품 약 3,000점 규모의 플랫폼입니다.'],
    action: ['Explore the guide, captions and Curi', '해설·자막·Curi 살펴보기'],
    stack: 'NestJS · Prisma · PostgreSQL · OpenAI · CLOVA · AWS',
  },
  patron: {
    name: 'Patron', org: ['Nodamen · 2021–2024', 'Nodamen · 2021–2024'],
    headline: ['A phone remote. A gallery on the wall.', '휴대폰은 리모컨, TV는 갤러리.'],
    purpose: ['Connect a TV, choose digital art on a phone and control what plays on the big screen.', 'TV를 연결하고 휴대폰에서 디지털 작품을 골라 큰 화면의 재생을 제어합니다.'],
    built: ['The Java/Spring Boot backend: OAuth2 authentication, WebSocket display control and CDN media delivery. Reworked the core schema, tuned slow queries and added Redis caching.', 'Java/Spring Boot 백엔드: OAuth2 인증, WebSocket 실시간 디스플레이 제어, CDN 미디어 전송. 핵심 스키마를 재설계하고 느린 쿼리를 튜닝했으며 Redis 캐싱을 적용했습니다.'],
    contributions: [
      ['OAuth2 authentication', 'OAuth2 인증'],
      ['Real-time display control over WebSocket', 'WebSocket 실시간 디스플레이 제어'],
      ['CDN media delivery', 'CDN 미디어 전송'],
    ],
    evidence: ['Made for KT GiGA Genie TVs, with about 100,000 users.', 'KT 기가지니 TV용 서비스로, 이용자는 약 10만 명입니다.'],
    action: ['Follow TV pairing and phone control', 'TV 연결과 휴대폰 제어 살펴보기'],
    stack: 'Java · Spring Boot · JPA · OAuth2 · WebSocket · Redis',
  },
  mindsight: {
    name: 'Mindsight', org: ['Nodamen · 2021–2024', 'Nodamen · 2021–2024'],
    headline: ['AI conversations with practical boundaries.', '사용 한도와 결제를 갖춘 AI 대화.'],
    purpose: ['A wellness app combining conversations with Jia, guided activities and mood reflection.', 'Jia와의 대화·활동과 감정 회고를 연결하는 웰니스 앱입니다.'],
    built: ['Per-user message limits, moderation, conversation history, Stripe subscriptions and one-time payments.', '사용자별 메시지 한도·모더레이션·대화 이력과 Stripe 구독·단건 결제를 개발했습니다.'],
    contributions: [
      ['Per-user message limits and moderation', '사용자별 메시지 한도와 모더레이션'],
      ['Conversation history', '대화 이력 관리'],
      ['Stripe subscriptions and one-time payments', 'Stripe 구독·단건 결제'],
    ],
    evidence: ['Built for UNHCR, the UN Refugee Agency.', '유엔난민기구(UNHCR) 프로젝트로 개발했습니다.'],
    action: ['Explore Jia’s limits and the reflection flow', 'Jia 사용 한도와 감정 회고 살펴보기'],
    stack: 'NestJS · Prisma · OpenAI · Stripe · AWS',
  },
  codehelper: {
    name: 'CodeHelper', org: ['Personal project', '개인 프로젝트'],
    headline: ['Choose topics. Draw a random question. Start solving.', '주제를 고르고, 무작위 문제로 연습하기.'],
    purpose: ['Choose the topics you want to practise, then draw a random interview question. A local coding tool with weighted selection and deliberate hint costs.', '연습할 주제를 고르고 무작위 면접 문제를 뽑습니다. 가중치 선택과 힌트 비용으로 스스로 생각하도록 돕는 로컬 코딩 도구입니다.'],
    built: ['Product specifications and API contracts; directed Codex and Claude through backend and frontend implementation.', '제품 명세와 API 계약을 작성하고 Codex·Claude의 백엔드·프론트엔드 구현을 지휘했습니다.'],
    contributions: [
      ['Product specifications', '제품 명세 작성'],
      ['API contracts', 'API 계약 설계'],
      ['Directed Codex and Claude implementation', 'Codex·Claude의 구현 지휘'],
    ],
    evidence: ['Choose from 16 topics and 3 difficulties, then draw from the real 75-problem bank in my actual frontend.', '실제 프론트엔드에서 주제 16개·난이도 3개를 고르고 내장 문제 75개 중 하나를 뽑아보세요.'],
    action: ['Choose topics → draw a random question', '주제 선택 → 무작위 문제 뽑기'],
    stack: 'React · FastAPI · SQLite · Local AI',
  },
  film: {
    name: 'History of Esports', org: ['Personal project', '개인 프로젝트'],
    headline: ['An AI production pipeline. Published films.', 'AI 제작 파이프라인, 공개된 다큐멘터리.'],
    purpose: ['An agent-driven documentary studio that researches, narrates and edits player stories on one PC.', '한 대의 PC에서 에이전트가 선수 이야기를 조사하고 내레이션·편집을 진행하는 다큐멘터리 제작 시스템입니다.'],
    built: ['Production rules and agent workflows; choose each story, direct production and review the finished film.', '제작 규칙과 에이전트 워크플로를 설계하고, 이야기를 골라 제작을 지휘하며 완성본을 검토합니다.'],
    contributions: [
      ['Production rules and agent workflows', '제작 규칙과 에이전트 워크플로 설계'],
      ['Story selection and production direction', '이야기 선정과 제작 지휘'],
      ['Finished-film review before publication', '공개 전 완성본 검토'],
    ],
    evidence: ['Explore the production workflow alongside the published TenZ, Sacy and Crashies documentaries.', '리서치부터 공개까지 제작 흐름을 살펴보고 TenZ·Sacy·Crashies의 실제 다큐멘터리를 감상하세요.'],
    action: ['Explore the filmmaking process and finished films', '제작 과정과 완성된 영화 살펴보기'],
    stack: 'AI agents · Python · FFmpeg · Local models',
  },
};
