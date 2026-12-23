import { copy, type Lang } from '../ink/content';
import { koreanNotes, type KoreanNoteKey } from './korean-notes';
import type { WorkKey } from './work-data';

type Pairs = readonly (readonly string[])[];
interface CaseFacts { facts: Pairs; figures?: Pairs }

// English facts for the longer case studies. The Korean ones live with their notes.
const english: Record<KoreanNoteKey, CaseFacts> = {
  'orta': { facts: [
    ['Role', 'Product engineer'],
    ['Period', 'March 2026 to now'],
    ['Where', 'In daily use in Tashkent, Uzbekistan'],
    ['Built with', 'React, Capacitor, Fastify, PostgreSQL, Cloudflare'],
  ], figures: copy.en.work.orta.figures },
  'codehelper': { facts: [
    ['Role', 'Product design, the spec and the API contract. From my briefs, Codex built most of the backend; Claude built the frontend and one backend feature.'],
    ['Period', 'November 2026'],
    ['Runs on', 'My PC only. No account, nothing online.'],
    ['Built with', 'Python 3.12, FastAPI, SQLite, React, TypeScript, Monaco, Ollama with gpt-oss:20b'],
  ], figures: [
    ['75', 'built-in problems, written in our own words'],
    ['16', 'topics'],
    ['8', 'written briefs for Codex'],
    ['0', 'accounts or cloud services'],
  ] },
  'film': { facts: [
    ['Role', 'Creator and director. I set the rules; AI agents do the work.'],
    ['Period', 'November 2026 to now'],
    ['Output', 'Documentary films with Korean, Spanish and Portuguese subtitles, and Shorts in English'],
    ['Runs on', 'One PC with an RTX 4080, plus Claude Code and Codex'],
  ], figures: [
    ['5', 'published documentaries'],
    ['34', 'automated measurements of each finished film'],
    ['21', 'of them can stop a film'],
  ] },
  'pattern-table': { facts: [
    ['Role', 'Course design and every product decision. The code was written with Claude as the coding agent.'],
    ['Period', 'Autumn 2026'],
    ['Runs on', 'One HTML page on Cloudflare Pages, and an offline Android app'],
    ['Built with', 'TypeScript, Preact, a small custom code editor, the TypeScript compiler running in the browser'],
  ], figures: [
    ['16', 'topics'],
    ['60', 'patterns'],
    ['481', 'problems, each with tests'],
    ['9,794', 'wrong versions of the code, each proven wrong by a test'],
  ] },
  'vsya-korea': { facts: [
    ['Role', 'I designed the pipeline and its rules and built it for the channel’s owner. AI coding agents wrote most of the code.'],
    ['Period', 'December 2026 to now'],
    ['Output', 'Russian-language Shorts (9:16) and longer videos (16:9) about news from South Korea'],
    ['Runs on', 'One PC with an RTX 4080, shared with the History of Esports studio'],
  ] },
};

const products: Record<Lang, Record<'curizm' | 'patron' | 'mindsight', CaseFacts>> = {
  en: {
    curizm: { facts: [['Role', 'Full-stack engineer at Mesis, Seoul'], ['Period', 'December 2024 to October 2025'], ['Built with', copy.en.work.curizm.stack]], figures: [['~300', 'artists on the platform'], ['~3,000', 'artworks']] },
    patron: { facts: [['Role', 'Software engineer at Nodamen, Seoul'], ['Period', 'July 2021 to August 2024'], ['Built with', copy.en.work.nodamen.patron.stack]], figures: [['~100,000', 'users on KT GiGA Genie TVs']] },
    mindsight: { facts: [['Role', 'Software engineer at Nodamen, Seoul'], ['Period', 'July 2021 to August 2024'], ['Client', 'UNHCR, the UN Refugee Agency'], ['Built with', copy.en.work.nodamen.mindsight.stack]] },
  },
  ko: {
    curizm: { facts: [['역할', 'Mesis Full-Stack Engineer, 서울'], ['기간', '2024년 12월부터 2025년 10월'], ['사용 기술', copy.ko.work.curizm.stack]], figures: [['약 300명', '플랫폼에 등록된 작가'], ['약 3,000점', '작품']] },
    patron: { facts: [['역할', 'Nodamen Software Engineer, 서울'], ['기간', '2021년 7월부터 2024년 8월'], ['사용 기술', copy.ko.work.nodamen.patron.stack]], figures: [['약 10만 명', 'KT 기가지니 TV 이용자']] },
    mindsight: { facts: [['역할', 'Nodamen Software Engineer, 서울'], ['기간', '2021년 7월부터 2024년 8월'], ['고객', '유엔난민기구(UNHCR)'], ['사용 기술', copy.ko.work.nodamen.mindsight.stack]] },
  },
};

export function caseFacts(key: WorkKey, lang: Lang): CaseFacts {
  if (key === 'curizm' || key === 'patron' || key === 'mindsight') return products[lang][key];
  return lang === 'ko' ? koreanNotes[key] : english[key];
}

// How each request travels through the three client products.
export const caseFlow: Record<'curizm' | 'patron' | 'mindsight', Record<Lang, { title: string; steps: [string, string][]; body: readonly string[] }>> = {
  curizm: {
    en: { title: 'From an artwork to an audio guide', steps: [['Artwork', 'Image, title and artist name from the admin'], ['Description', 'OpenAI writes it in Korean'], ['Narration', 'CLOVA reads it aloud'], ['Subtitles', 'OpenAI turns the audio into timed VTT'], ['Review', 'An admin checks and edits before publishing']], body: copy.en.work.curizm.body },
    ko: { title: '작품에서 오디오 가이드까지', steps: [['작품', '관리자가 등록한 이미지·제목·작가명'], ['작품 설명', 'OpenAI가 한국어로 작성'], ['내레이션', 'CLOVA가 음성으로 변환'], ['자막', 'OpenAI가 음성을 VTT 자막으로 변환'], ['검수', '공개 전에 관리자가 확인하고 편집']], body: copy.ko.work.curizm.body },
  },
  patron: {
    en: { title: 'From a phone to the TV', steps: [['Phone or web app', 'The user signs in with OAuth2 and pairs a TV'], ['Backend', 'Spring Boot serves the artworks and collections'], ['WebSocket', 'Carries each playback command to the paired TV'], ['TV', 'Loads the artwork from the CDN and shows it']], body: [copy.en.work.nodamen.patron.body] },
    ko: { title: '휴대폰에서 TV까지', steps: [['휴대폰·웹', 'OAuth2로 로그인하고 TV를 연결'], ['백엔드', 'Spring Boot가 작품과 컬렉션을 제공'], ['WebSocket', '재생 명령을 연결된 TV로 전달'], ['TV', 'CDN에서 작품을 불러와 표시']], body: [copy.ko.work.nodamen.patron.body] },
  },
  mindsight: {
    en: { title: 'What happens to a chat message', steps: [['Message', 'The user writes to Jia'], ['Filter', 'Moderation checks the text'], ['Quota', 'Each user has a daily message limit'], ['OpenAI', 'Writes the reply'], ['History', 'The conversation is saved for later']], body: [copy.en.work.nodamen.mindsight.body] },
    ko: { title: '채팅 메시지가 처리되는 과정', steps: [['메시지', '사용자가 Jia에게 메시지 전송'], ['필터', '유해 콘텐츠 검사'], ['사용량 제한', '사용자별 일일 메시지 한도 확인'], ['OpenAI', '답변 생성'], ['대화 이력', '나중에 다시 볼 수 있도록 저장']], body: [copy.ko.work.nodamen.mindsight.body] },
  },
};
