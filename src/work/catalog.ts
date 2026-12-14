// Editorial summaries of the existing engineering notebooks and supplied product designs.
// No inferred traffic, performance, adoption, or business metrics.
import type { ImageMetadata } from 'astro';
import type { Lang } from '../ink/content';
import { projects } from '../ink/projects';
import { productFor, productKeys, type ProductKey } from '../studio/products';
import sale from '../ink/assets/orta-sale.png';
import today from '../ink/assets/orta-today.png';
import customer from '../ink/assets/orta-customer.png';
import cargo from '../ink/assets/orta-cargo.png';
import map from '../ink/assets/pattern-table/map.jpg';
import problem from '../ink/assets/pattern-table/problem.jpg';
import code from '../ink/assets/codehelper/problem.jpg';
import film from '../ink/assets/film-tenz.jpg';
import patronConnect from '../ink/assets/patron-mobile-connect.jpg';
import patronControl from '../ink/assets/patron-mobile-control.jpg';

export type WorkId = typeof projects[number]['id'] | ProductKey;
export type Group = 'product' | 'learning' | 'video';
export interface Capture { image: ImageMetadata; label: string; alt: string; note: string }
export interface Study {
  id: WorkId; name: string; group: Group; category: string; summary: string;
  evidence: string; role: string; period: string; stack: string[]; desk: string;
  flow: string[]; principle: string; captures: Capture[]; source: string;
}
export const workIds: WorkId[] = ['orta', 'curizm', 'mindsight', 'patron', 'pattern-table', 'codehelper', 'history-of-esports', 'vsya-korea'];
export const workUrl = (id: WorkId, lang: Lang) => `${lang === 'ko' ? '/ko' : ''}/work/${id}/`;
export const directoryUrl = (lang: Lang) => `${lang === 'ko' ? '/ko' : ''}/work/`;
export const isProduct = (id: WorkId): id is ProductKey => productKeys.includes(id as ProductKey);
export const groups = {
  en: { all: 'All work', product: 'Products', learning: 'Learning tools', video: 'Video systems' },
  ko: { all: '전체', product: '제품', learning: '학습 도구', video: '영상 시스템' },
};

export function studyFor(id: WorkId, lang: Lang): Study {
  const ko = lang === 'ko';
  if (isProduct(id)) {
    const p = productFor(id, lang);
    return {
      id, name: p.name, group: 'product', category: p.eyebrow, summary: p.intro,
      evidence: id === 'curizm' ? (ko ? '4인 스타트업의 유일한 엔지니어' : 'The only engineer in a four-person startup') : (ko ? '프론트엔드 3명·디자이너 2명과 협업한 유일한 백엔드 엔지니어' : 'Sole backend engineer, alongside three frontend engineers and two designers'),
      // Commas inside a parenthesized service family belong to the same tag.
      role: p.role, period: id === 'curizm' ? '2024–2025' : '2021–2024', stack: p.stack.split(/, (?![^()]*\))/), desk: p.deskKey,
      flow: p.flow, principle: p.review,
      captures: id === 'patron' ? [...p.screens,
        { image: patronConnect, label: ko ? 'TV 연결' : 'Connect TV', alt: ko ? 'Patron 모바일 TV 연결 화면' : 'Patron mobile screen for connecting a TV', note: ko ? '제공된 제품 기획서의 TV 연결 디자인입니다. 실제 연결 기능이 아닙니다.' : 'TV connection design from the supplied product plan, not a live connection.' },
        { image: patronControl, label: ko ? '모바일 제어' : 'Mobile remote', alt: ko ? 'Patron 모바일 작품 재생 제어 화면' : 'Patron mobile remote for controlling artwork playback', note: ko ? '휴대폰에서 작품 재생을 제어하는 제품 디자인입니다.' : 'The product design for controlling artwork playback from a phone.' },
      ] : p.screens,
      source: p.screenNote,
    };
  }
  const p = projects.find(project => project.id === id)!;
  const details = {
    orta: {
      group: 'product', desk: 'orta', period: '2026 —',
      role: ko ? '기획부터 앱, 백엔드, 배포까지 맡은 단독 제품 엔지니어.' : 'Sole product engineer, from product decisions to the app, backend and releases.',
      flow: ko ? ['React · Capacitor 앱', 'IndexedDB 명령 큐', 'Fastify · 중복 적용 방지', 'PostgreSQL 원장'] : ['React · Capacitor app', 'IndexedDB command queue', 'Fastify · idempotent writes', 'PostgreSQL ledger'],
      principle: ko ? '연결이 돌아오면 명령을 순서대로 전송합니다. 같은 키의 명령은 한 번만 반영하고, 클라이언트는 커서 기반 변경 로그로 동기화합니다.' : 'On reconnection, queued commands replay in order. An idempotency key prevents duplicate writes; a cursor-based change log brings the client up to date.',
      captures: [
        { image: sale, label: ko ? '판매' : 'Sale', alt: ko ? '데모 데이터로 표시한 Orta 판매 화면' : 'Orta sale screen with demo data', note: ko ? '현금과 외상으로 나눈 판매. 화면의 값은 데모 데이터입니다.' : 'A sale split between cash and debt. The amounts shown are demo data.' },
        { image: today, label: ko ? '오늘' : 'Today', alt: ko ? '오늘의 판매와 외상 내역을 보여주는 Orta 화면' : 'Orta daily overview of sales and debt', note: ko ? '판매 기록과 결제에서 계산되는 하루의 흐름입니다.' : 'The day’s totals derive from sales and payment records.' },
        { image: customer, label: ko ? '고객' : 'Customer', alt: ko ? '판매별 외상 잔액이 표시된 Orta 고객 화면' : 'Orta customer balance traced to individual sales', note: ko ? '잔액을 원래 판매와 결제로 추적합니다.' : 'Trace a balance back to the sales and payments behind it.' },
        { image: cargo, label: ko ? '입고' : 'Purchasing', alt: ko ? '운송 중인 화물을 보여주는 Orta 구매 화면' : 'Orta purchasing screen with cargo in transit', note: ko ? '공급자 통화와 운송비, 운송 중인 상품을 관리합니다.' : 'Supplier currencies, cargo costs and goods in transit.' },
      ],
      source: ko ? '실제 앱의 데모 데이터 화면입니다. 러시아어는 매장에서 사용하는 언어입니다.' : 'Real app screens with demo data. Russian is the language used in the shops.',
    },
    'pattern-table': {
      group: 'learning', desk: 'patterns', period: '2026',
      role: ko ? '코스 설계와 모든 제품 결정을 맡고 Claude를 코딩 에이전트로 활용했습니다.' : 'Course design and every product decision, with Claude as the coding agent.',
      flow: ko ? ['코스와 TypeScript 소스', '단일 HTML 빌드', '브라우저에서 코드 실행', '기기에 저장되는 학습 기록'] : ['Course + TypeScript sources', 'Single HTML build', 'Code runs in the browser', 'Progress stays on device'],
      principle: ko ? '백엔드 없이 동작합니다. 백업 코드는 기록을 덮어쓰지 않고 병합하며, 같은 페이지를 오프라인 Android 앱으로도 제공합니다.' : 'No backend to run. Backup codes merge progress instead of replacing it; the same page is also packaged as an offline Android app.',
      captures: [
        { image: map, label: ko ? '학습 지도' : 'Course map', alt: ko ? 'Pattern Table의 주제별 학습 지도' : 'Pattern Table course map organized by topic', note: ko ? '16개 주제, 60개 패턴, 테스트가 있는 481개 문제.' : '16 topics, 60 patterns and 481 problems, each with tests.' },
        { image: problem, label: ko ? '연습 문제' : 'Practice', alt: ko ? 'Pattern Table의 코드 연습 문제 화면' : 'Pattern Table coding practice screen', note: ko ? '패턴을 배우고, 실행을 보고, 기억해서 직접 작성합니다.' : 'Learn the pattern, watch it run, then write it from memory.' },
      ],
      source: ko ? '실제 공개 앱의 화면입니다. 개인 학습 기록은 표시하지 않습니다.' : 'Screens from the public app; personal practice history is not shown.',
    },
    codehelper: {
      group: 'learning', desk: 'code', period: '2026',
      role: ko ? '제품, 명세, API 계약을 설계했습니다. Codex가 백엔드, Claude가 프론트엔드를 구현했습니다.' : 'Product design, specification and API contract. Codex built the backend and Claude the frontend from my briefs.',
      flow: ko ? ['Ollama가 문제 생성', '독립적인 두 풀이', '모든 테스트 결과 비교', '일치한 문제만 저장'] : ['Ollama generates a problem', 'Two independent solutions', 'Compare every test result', 'Keep only agreeing problems'],
      principle: ko ? '정답은 모델의 계산이 아니라 실제 코드 실행에서 얻습니다. 독립적으로 만든 두 풀이가 모든 테스트에서 일치해야 문제를 저장합니다.' : 'Expected answers come from executing code, not a model’s arithmetic. A reference solution and an independent brute-force solution must agree on every test.',
      captures: [{ image: code, label: ko ? '코딩 연습' : 'Practice desk', alt: ko ? 'CodeHelper의 문제와 코드 편집기' : 'CodeHelper problem statement and coding editor', note: ko ? '로컬 앱의 실제 화면입니다. 개인 점수와 연습 시간은 표시하지 않습니다.' : 'The app running locally. Personal scores and practice time are not shown.' }],
      source: ko ? 'PC에서 실행한 로컬 앱 화면입니다. 계정이나 클라우드 서비스가 필요하지 않습니다.' : 'A capture of the local app. No account or cloud service is required.',
    },
    'history-of-esports': {
      group: 'video', desk: 'film', period: '2026 —',
      role: ko ? '기획자이자 감독. 제작 규칙을 정하고, 완성된 영화를 검토합니다. AI 에이전트가 제작을 수행합니다.' : 'Creator and director. I set the rules and review the finished film; AI agents carry out production.',
      flow: ko ? ['출처가 있는 리서치', '대본과 내레이션', 'FFmpeg 편집과 로컬 사운드', '34개 검수 항목 · 사람의 리뷰'] : ['Source-backed research', 'Script + narration', 'FFmpeg edit + local sound', '34 checks + human review'],
      principle: ko ? '출처에서 인용문을 찾을 수 없는 사건은 제외합니다. 비공개로 업로드한 후 저작권 확인을 마쳐야 공개합니다.' : 'Events whose quotes cannot be found in their sources are dropped. Films upload unlisted and go public only after YouTube’s copyright checks are clear.',
      captures: [{ image: film, label: ko ? '공개된 작품' : 'Published film', alt: ko ? 'History of Esports의 TenZ 다큐멘터리 표지' : 'Cover of the History of Esports TenZ documentary', note: ko ? '공개된 TenZ 다큐멘터리의 표지입니다. 스튜디오 앱 화면이 아닙니다.' : 'Cover of the published TenZ documentary, not a studio application screen.' }],
      source: ko ? '공개된 영화의 표지입니다. 조회 수나 성과 수치는 표시하지 않습니다.' : 'A published film cover. No view counts or audience-performance claims.',
    },
    'vsya-korea': {
      group: 'video', desk: 'news', period: '2026 —',
      role: ko ? '채널 운영자를 위해 파이프라인과 운영 규칙을 설계했습니다. 코드 대부분은 AI 코딩 에이전트가 작성했습니다.' : 'Designed the pipeline and operating rules for the channel’s owner. AI coding agents wrote most of the code.',
      flow: ko ? ['Telegram 뉴스 게시물', '계획 · 다른 모델의 사실 검증', '음성 · 이미지 · Remotion', '샷 검수 후 업로드'] : ['Telegram news post', 'Plan + cross-model fact check', 'Voice · images · Remotion', 'Shot review, then upload'],
      principle: ko ? '계획을 작성한 모델과 다른 계열의 모델이 사실을 검증합니다. 두 영상 스튜디오는 하나의 GPU 작업 큐를 공유합니다.' : 'The model that writes a plan never fact-checks it; a second model family does. Both video studios share a single GPU queue.',
      captures: [],
      source: ko ? '비공개 프로젝트입니다. 채널, 화면, 영상 프레임은 공개하지 않으며 아래 도식은 문서화된 흐름만 보여줍니다.' : 'Private project. No channel, screens or video frames are published here; the diagram shows only the documented workflow.',
    },
  }[id];
  return { id, name: p.name, category: p.category[lang], summary: p.summary[lang], evidence: p.evidence[lang], stack: [...p.tools], ...details } as Study;
}
