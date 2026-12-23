import type { Lang } from '../ink/content';
import type { DeskKey } from './desk-copy';
import type { Copy } from './project-workflows';

export type WorkKey = DeskKey | 'pattern-table' | 'vsya-korea';

interface WorkItem {
  key: WorkKey;
  slug: string;
  name: string;
  what: Copy;
  result: Copy;
}

// One line per project: what it is, and the strongest documented fact about it.
export const productWork: WorkItem[] = [
  { key: 'orta', slug: 'orta', name: 'Orta', what: ['Offline sales and stock for wholesale clothing shops', '의류 도매 매장용 오프라인 판매·재고 관리'], result: ['300+ sales on an average day', '하루 평균 판매 300건 이상'] },
  { key: 'patron', slug: 'patron', name: 'Patron', what: ['Digital art for KT GiGA Genie TVs', 'KT 기가지니 TV용 디지털 아트'], result: ['About 100,000 users', '이용자 약 10만 명'] },
  { key: 'curizm', slug: 'curizm', name: 'Curizm', what: ['Museum audio guides with AI narration', 'AI 내레이션이 있는 미술관 오디오 가이드'], result: ['About 300 artists, 3,000 artworks', '작가 약 300명, 작품 약 3,000점'] },
  { key: 'mindsight', slug: 'mindsight', name: 'Mindsight', what: ['Wellness app with an AI companion', 'AI와 대화하는 웰니스 앱'], result: ['Built for UNHCR', '유엔난민기구(UNHCR) 프로젝트'] },
];
export const personalWork: WorkItem[] = [
  { key: 'codehelper', slug: 'codehelper', name: 'CodeHelper', what: ['Coding interview practice with a local AI', '로컬 AI로 연습하는 코딩 면접'], result: ['75 built-in problems', '내장 문제 75개'] },
  { key: 'film', slug: 'history-of-esports', name: 'History of Esports', what: ['A documentary studio run by AI agents', 'AI 에이전트가 만드는 다큐멘터리 스튜디오'], result: ['3 published documentaries', '공개 다큐멘터리 3편'] },
  { key: 'pattern-table', slug: 'pattern-table', name: 'Pattern Table', what: ['A coding interview course in the browser', '브라우저에서 배우는 코딩 면접 강좌'], result: ['481 tested problems', '테스트가 있는 문제 481개'] },
  { key: 'vsya-korea', slug: 'vsya-korea', name: 'Vsya Korea', what: ['A pipeline that turns news posts into videos', '뉴스 게시물을 영상으로 만드는 파이프라인'], result: ['Made for a Russian-language news channel', '러시아어 뉴스 채널용'] },
];
export const allWork = [...productWork, ...personalWork];
export const workPath = (slug: string, lang: Lang) => `${lang === 'ko' ? '/ko' : ''}/work/${slug}/`;
export const plainStack = (stack: string) => stack.replaceAll(' · ', ', ');

// Original captures shown on the shorter case pages, by walkthrough step.
export const caseScreens: Partial<Record<DeskKey, { id: string; caption: Copy }[]>> = {
  curizm: [
    { id: 'guide', caption: ['Audio guide', '오디오 가이드'] },
    { id: 'transcript', caption: ['Full transcript', '해설 전문'] },
    { id: 'subtitles', caption: ['Subtitles over the artwork', '작품 위에 표시되는 자막'] },
    { id: 'artwork', caption: ['Subtitles turned off', '자막을 끈 화면'] },
    { id: 'curi', caption: ['Asking Curi a question', 'Curi에게 질문하기'] },
    { id: 'answer', caption: ['Curi’s answer', 'Curi의 답변'] },
  ],
  patron: [
    { id: 'pair', caption: ['Pairing code on the TV', 'TV에 표시되는 연결 코드'] },
    { id: 'browse', caption: ['TV home', 'TV 홈'] },
    { id: 'artwork', caption: ['Artwork page', '작품 상세'] },
    { id: 'playback', caption: ['Playing on the TV', 'TV에서 재생'] },
    { id: 'queue', caption: ['What plays next', '다음 감상 목록'] },
    { id: 'collection', caption: ['Saved collection', '내 컬렉션'] },
  ],
  mindsight: [
    { id: 'jia', caption: ['Waiting for Jia’s reply', 'Jia의 응답 대기'] },
    { id: 'limit', caption: ['Daily limit reached', '일일 한도 소진'] },
    { id: 'history', caption: ['Past conversations', '지난 대화'] },
    { id: 'reflection', caption: ['Mood wheel', '감정 휠'] },
    { id: 'insight', caption: ['Insight', '인사이트'] },
    { id: 'journal', caption: ['Activity record', '활동 기록'] },
  ],
};
