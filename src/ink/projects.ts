import type { Lang } from './content';

// Summaries use only facts already documented in the individual case studies.
export const projects = [
  {
    id: 'orta',
    name: 'Orta',
    ink: 'gold',
    category: { en: 'Sales & inventory', ko: '판매·재고 관리' },
    summary: {
      en: 'An offline-first sales and inventory system used every day by wholesale clothing shops in Tashkent. Sales keep going when the internet drops; every balance traces back to its sales and payments.',
      ko: '타슈켄트 의류 도매 매장에서 매일 사용하는 오프라인 우선 판매·재고 관리 시스템입니다. 인터넷이 끊겨도 판매를 계속하고, 모든 잔액을 판매와 결제 내역까지 추적할 수 있습니다.',
    },
    evidence: { en: 'From paper to daily use in three weeks', ko: '3주 만에 종이 장부를 대체' },
    tools: ['React', 'Capacitor', 'Fastify', 'PostgreSQL', 'Cloudflare'],
  },
  {
    id: 'pattern-table',
    name: 'Pattern Table',
    ink: 'blue',
    category: { en: 'Interview practice', ko: '코딩 인터뷰 연습' },
    summary: {
      en: 'A coding-interview course in one web page: learn a pattern, watch real code run, then write it from memory. Progress is saved on the device, with optional sync and an offline Android app.',
      ko: '패턴을 배우고, 실제 코드 실행을 보고, 기억해서 직접 작성하는 코딩 인터뷰 코스입니다. 웹 페이지 하나로 동작하고 학습 기록은 기기에 저장되고 원하면 동기화할 수 있습니다. 오프라인 Android 앱도 있습니다.',
    },
    evidence: { en: '16 topics · 60 patterns · 481 problems', ko: '16개 주제 · 60개 패턴 · 481개 문제' },
    tools: ['TypeScript', 'Preact', 'Android'],
  },
  {
    id: 'codehelper',
    name: 'CodeHelper',
    ink: 'red',
    category: { en: 'Interview practice', ko: '코딩 인터뷰 연습' },
    summary: {
      en: 'Interview practice on my PC with a local AI interviewer. Help costs points, and generated problems are kept only when a fast solution and a brute force agree on every test.',
      ko: '제 PC에서 로컬 AI 면접관과 함께하는 코딩 인터뷰 연습 앱입니다. 도움을 받으면 점수가 줄고, AI가 만든 문제는 효율적인 풀이와 완전 탐색 풀이가 모든 테스트에서 일치해야 저장됩니다.',
    },
    evidence: { en: '75 built-in problems · no cloud services', ko: '기본 문제 75개 · 클라우드 서비스 불필요' },
    tools: ['Python', 'FastAPI', 'React', 'Monaco', 'Ollama'],
  },
  {
    id: 'history-of-esports',
    name: 'History of Esports',
    ink: 'gold',
    category: { en: 'AI video production', ko: 'AI 영상 제작' },
    summary: {
      en: 'A documentary studio on one PC. AI agents research, narrate, edit and check films about pro esports players; sourced facts and a review of each finished film keep the work grounded.',
      ko: 'PC 한 대로 운영하는 다큐멘터리 스튜디오입니다. AI 에이전트가 프로게이머 영화의 리서치, 내레이션, 편집, 검수를 맡습니다. 사실마다 출처를 확인하고 완성된 영화는 제가 직접 검토합니다.',
    },
    evidence: { en: 'Local GPU crew · 34 review measurements', ko: '로컬 GPU 작업 · 34개 검수 항목' },
    tools: ['Claude', 'Codex', 'Ollama', 'Whisper', 'FFmpeg'],
  },
  {
    id: 'vsya-korea',
    name: 'Vsya Korea',
    ink: 'red',
    category: { en: 'AI video production', ko: 'AI 영상 제작' },
    summary: {
      en: 'A local pipeline built for a news channel’s owner, turning posts about South Korea into Russian-language videos. A Telegram bot runs the workflow, with Remotion for editing and ComfyUI for images.',
      ko: '한 뉴스 채널 운영자를 위해 만든 로컬 영상 제작 파이프라인입니다. 한국 뉴스 게시물로 러시아어 영상을 만듭니다. Telegram 봇으로 운영하며 편집은 Remotion, 이미지는 ComfyUI로 처리합니다.',
    },
    evidence: { en: 'From a news post to a reviewed video', ko: '뉴스 게시물에서 검수를 거친 영상까지' },
    tools: ['Remotion', 'ComfyUI', 'Telegram', 'Claude', 'Gemini'],
  },
] as const;

export type ProjectId = (typeof projects)[number]['id'];
export const projectPath = (id: ProjectId) => `/work/${id}/`;
export const workPath = (lang: Lang) => (lang === 'ko' ? '/ko/work/' : '/work/');

export const projectCopy = {
  en: {
    title: 'Projects | Leonid Tsoy',
    description: 'Explore five engineering projects by Leonid Tsoy: offline-first sales software, coding-interview tools and local AI video studios.',
    eyebrow: 'Selected work / 01—05',
    heading: 'Projects',
    intro: 'From software used on the shop floor to tools I built for myself. Five projects, with the decisions and trade-offs behind each one.',
    jump: 'Jump to a project',
    read: 'Read the case study',
    languageNote: 'Case studies are in English.',
    all: 'Explore all projects',
    nextHeading: 'Keep exploring',
    previous: 'Previous project',
    next: 'Next project',
    contact: 'Want to work together?',
    contactLink: 'Get in touch',
  },
  ko: {
    title: '프로젝트 | Leonid Tsoy',
    description: 'Leonid Tsoy의 다섯 가지 엔지니어링 프로젝트: 오프라인 우선 판매 시스템, 코딩 인터뷰 도구, 로컬 AI 영상 스튜디오를 소개합니다.',
    eyebrow: '주요 프로젝트 / 01—05',
    heading: '프로젝트',
    intro: '매장에서 매일 사용하는 소프트웨어부터 저를 위해 만든 도구까지. 다섯 프로젝트의 설계 결정과 트레이드오프를 소개합니다.',
    jump: '프로젝트 바로가기',
    read: '자세히 보기 (영어)',
    languageNote: '프로젝트 상세 글은 영어로 제공됩니다.',
    all: '모든 프로젝트 보기',
    nextHeading: '다른 프로젝트',
    previous: '이전 프로젝트',
    next: '다음 프로젝트',
    contact: '함께 일하고 싶으신가요?',
    contactLink: '연락하기',
  },
} as const;
