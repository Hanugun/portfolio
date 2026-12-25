import type { Lang } from './lang';

/** The same words in both languages. */
export type Copy = readonly [en: string, ko: string];
export type WorkKey = 'orta' | 'patron' | 'curizm' | 'mindsight' | 'codehelper' | 'film' | 'pattern-table' | 'vsya-korea';

interface WorkItem {
  key: WorkKey;
  slug: string;
  name: string;
  what: Copy;
  result: Copy;
  mine: Copy;
}

// One line per project: what it is, the strongest documented fact about it, and what I did or what checks it.
export const productWork: WorkItem[] = [
  { key: 'orta', slug: 'orta', name: 'Orta', what: ['Sales and stock for clothing shops, even without internet', '의류 도매 매장용 판매·재고 관리 앱(오프라인 사용 가능)'], result: ['300+ sales on an average day', '하루 평균 판매 300건 이상'],
    mine: ['The app, the server and the rules for money. I build it with AI agents and test it on a real database.', '앱과 서버, 정산 규칙까지 맡고 있습니다. AI 에이전트와 함께 개발하고, 실제 데이터베이스에서 검증합니다.'] },
  { key: 'patron', slug: 'patron', name: 'Patron', what: ['Digital art, with your phone as the remote', '휴대폰을 리모컨으로 쓰는 디지털 아트'], result: ['Made for KT GiGA Genie TVs', 'KT 기가지니 TV용 서비스'],
    mine: ['I built the backend in Java and Spring Boot. I redesigned the core schema, tuned slow queries and added Redis, and I made the WebSocket service that lets a phone control the TV.', 'Java와 Spring Boot로 백엔드를 개발했습니다. 핵심 스키마를 다시 설계하고, 느린 쿼리를 개선하고, Redis 캐시를 넣었습니다. 휴대폰으로 TV를 조작하는 WebSocket 서비스도 만들었습니다.'] },
  { key: 'curizm', slug: 'curizm', name: 'Curizm', what: ['Museum audio guides with AI narration', 'AI 내레이션이 있는 미술관 오디오 가이드'], result: ['About 300 artists, 3,000 artworks', '작가 약 300명, 작품 약 3,000점'],
    mine: ['Data model, APIs and role-based access in NestJS, a coin wallet with Toss Payments, and AWS with Terraform.', 'NestJS로 데이터 모델, API, 역할 기반 접근 제어를 만들었습니다. 토스페이먼츠로 결제하는 코인 지갑과 Terraform 기반 AWS 인프라도 맡았습니다.'] },
  { key: 'mindsight', slug: 'mindsight', name: 'Mindsight', what: ['Wellness app with an AI companion', 'AI와 대화하는 웰니스 앱'], result: ['Built for UNHCR', '유엔난민기구(UNHCR) 프로젝트'],
    mine: ['Our new CTO asked for TypeScript, so I learned NestJS within a month and built the whole backend: Stripe payments, and an AI chat with a filter and a daily limit.', '새로 온 CTO가 TypeScript로 개발하자고 해서 한 달 안에 NestJS를 익히고 백엔드 전체를 개발했습니다. Stripe 결제를 연동했고, 필터와 하루 한도가 있는 AI 채팅을 만들었습니다.'] },
];
export const personalWork: WorkItem[] = [
  { key: 'codehelper', slug: 'codehelper', name: 'CodeHelper', what: ['Coding interview practice with a local AI', '로컬 AI로 연습하는 코딩 면접'], result: ['75 built-in problems', '내장 문제 75개'],
    mine: ['A problem the AI writes is kept only if a fast solution and a brute-force one agree on every test.', 'AI가 만든 문제는 빠른 풀이와 완전 탐색 풀이의 답이 모든 테스트에서 같을 때만 저장합니다.'] },
  { key: 'film', slug: 'history-of-esports', name: 'History of Esports', what: ['A documentary studio run by AI agents', 'AI 에이전트가 운영하는 다큐멘터리 스튜디오'], result: ['5 published documentaries', '공개 다큐멘터리 5편'],
    mine: ['A fact the agents find has to match the words of its source. I review the finished film.', '에이전트가 찾은 사실은 출처의 문장과 일치해야 합니다. 완성된 영상은 제가 검토합니다.'] },
  { key: 'pattern-table', slug: 'pattern-table', name: 'Pattern Table', what: ['A coding interview course in the browser', '브라우저에서 배우는 코딩 면접 강좌'], result: ['481 tested problems', '자동 채점 문제 481개'],
    mine: ['A wrong answer is used in a lesson only after a test proves it wrong. There are 9,794 of them.', '오답 보기는 테스트에서 실제로 틀린 코드만 씁니다. 그렇게 확인한 오답이 9,794개입니다.'] },
  { key: 'vsya-korea', slug: 'vsya-korea', name: 'Vsya Korea', what: ['A pipeline that turns news posts into videos', '뉴스 게시물을 영상으로 만드는 파이프라인'], result: ['Made for a Russian-language news channel', '러시아어 뉴스 채널용'],
    mine: ['A second model checks the facts. If it can’t, the video isn’t published on its own.', '팩트 체크는 다른 모델이 맡고, 이 확인을 거치지 못한 영상은 자동으로 게시되지 않습니다.'] },
];
export const allWork = [...productWork, ...personalWork];
export const workPath = (slug: string, lang: Lang) => `${lang === 'ko' ? '/ko' : ''}/work/${slug}/`;
