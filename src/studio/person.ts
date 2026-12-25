// Who I am, in both languages: the home page's facts and experience.
import type { Lang } from './lang';

interface Person {
  title: string;
  description: string;
  about: string[];
  facts: [string, string][];
  career: { when: string; length: string; role: string; note: string }[];
  tools: [string, string][];
}

export const person: Record<Lang, Person> = {
  en: {
    title: 'Leonid Tsoy, backend engineer in Seoul',
    description: 'I build software that keeps working when things go wrong. Five years of backends in Node.js/TypeScript and Java/Spring Boot. Cross out a line of the code and see what breaks.',
    about: [
      'I studied in Seoul and have built backends here for five years, from the first requirements to deployment.',
      'I work closely with designers and frontend developers, and I say what an idea will cost before we build it.',
      'I use Claude Code and Codex every day, so I also build the checks that don’t trust the code: tests against a real database and, for the simulation on this site, a search for the order of events that breaks it.',
    ],
    facts: [
      ['Based in', 'Seoul'],
      ['Visa', 'F-4, no sponsorship needed'],
      ['Languages', 'Russian (native), English (fluent), Korean (intermediate,\u00a0B1)'],
      ['Education', 'B.S. Computer Engineering, Sejong University, 2015–\u20602019. GPA 3.96 / 4.5'],
    ],
    career: [
      { when: 'Mar 2026 – now', length: '', role: 'Orta, my own product', note: 'Sales and stock for wholesale clothing shops. It replaced their paper books three weeks after I started and now records 300+ sales on an average day.' },
      { when: 'Dec 2024 – Oct 2025', length: '11 months', role: 'Full-stack engineer, Mesis', note: 'Curizm: data model, APIs and role-based access in NestJS, AI descriptions and narration, Toss Payments, AWS with Terraform.' },
      { when: 'Jul 2021 – Aug 2024', length: '3 years 2 months', role: 'Software engineer, Nodamen', note: 'Patron in Java and Spring Boot, for KT GiGA Genie TVs: schema redesign, slow queries and indexes, Redis, WebSocket control of the TV. Mindsight in NestJS, for UNHCR: Stripe, and an AI chat with a filter and limits.' },
      { when: 'Nov 2020 – Jun 2021', length: '8 months', role: 'Assistant research engineer, Vectorsis', note: '' },
    ],
    tools: [
      ['Backend', 'TypeScript, Node.js (NestJS, Fastify), Java, Spring Boot, WebSocket'],
      ['Data', 'PostgreSQL, MySQL, Redis, JPA/Hibernate, Prisma, Drizzle'],
      ['Cloud', 'AWS (RDS, S3, CloudFront), Terraform, Docker, GitHub Actions, Azure DevOps, Cloudflare'],
      ['App', 'React, Capacitor (Android), PWA, IndexedDB'],
    ],
  },
  ko: {
    title: '레오니드 최, 서울의 백엔드 엔지니어',
    description: '문제가 생겨도 멈추지 않는 소프트웨어를 만듭니다. Java/Spring Boot와 Node.js/TypeScript로 5년간 백엔드를 개발했습니다. 코드 한 줄을 지우고 무엇이 잘못되는지 직접 확인해 보세요.',
    about: [
      '서울에서 대학을 졸업하고 5년 동안 백엔드를 개발했습니다. 요구사항 정의부터 배포까지 맡아 왔습니다.',
      '디자이너, 프론트엔드 개발자와 함께 일하며, 아이디어는 만들기 전에 비용부터 따져 의견을 냅니다.',
      '매일 Claude Code와 Codex로 일합니다. 그래서 코드를 그대로 믿지 않고 검증 장치도 함께 만듭니다. 실제 데이터베이스에서 테스트하고, 이 사이트의 시뮬레이션에서는 어떤 순서로 실행될 때 장부가 어긋나는지까지 찾아냅니다.',
    ],
    facts: [
      ['이름', '레오니드 최 (Leonid Tsoy)'],
      ['거주지', '서울'],
      ['비자', 'F-4, 비자 지원 불필요'],
      ['언어', '러시아어(모국어), 영어(유창), 한국어(중급,\u00a0B1)'],
      ['학력', '세종대학교 컴퓨터공학과 학사, 2015–\u20602019. 학점 3.96 / 4.5'],
    ],
    career: [
      { when: '2026.03 – 현재', length: '', role: 'Orta, 직접 만들어 운영하는 제품', note: '의류 도매 매장용 판매·재고 관리 앱입니다. 개발을 시작한 지 3주 만에 종이 장부를 대체했고, 지금은 하루 평균 300건 이상의 판매를 기록합니다.' },
      { when: '2024.12 – 2025.10', length: '11개월', role: 'Mesis, 풀스택 엔지니어', note: 'Curizm: NestJS 데이터 모델·API·역할 기반 접근 제어, AI 작품 설명과 내레이션, 토스페이먼츠 결제, Terraform 기반 AWS 인프라.' },
      { when: '2021.07 – 2024.08', length: '3년 2개월', role: 'Nodamen, 소프트웨어 엔지니어', note: 'Patron(Java, Spring Boot, KT 기가지니 TV용 서비스): 스키마 재설계, 느린 쿼리와 인덱스 개선, Redis 캐시, WebSocket 기반 TV 제어. Mindsight(NestJS, 유엔난민기구 프로젝트): Stripe 결제, 필터와 사용량 제한을 갖춘 AI 채팅.' },
      { when: '2020.11 – 2021.06', length: '8개월', role: 'Vectorsis, Assistant Research Engineer', note: '' },
    ],
    tools: [
      ['백엔드', 'Java, Spring Boot, TypeScript, Node.js (NestJS, Fastify), WebSocket'],
      ['데이터', 'PostgreSQL, MySQL, Redis, JPA/Hibernate, Prisma, Drizzle'],
      ['클라우드', 'AWS (RDS, S3, CloudFront), Terraform, Docker, GitHub Actions, Azure DevOps, Cloudflare'],
      ['앱', 'React, Capacitor (Android), PWA, IndexedDB'],
    ],
  },
};
