import type { Lang } from '../ink/content';
import type { ProjectKey } from './copy';

const en = {
  name: 'Leonid Tsoy', presenceLabel: 'The person behind the projects',
  presenceRole: 'I’m a backend engineer. I like making things.',
  seoul: 'SEOUL', seoulTime: 'Current time in Seoul',
  noteSpec: 'SPEC → CONTRACT', noteTests: 'BUILD → TESTS',
  role: 'BACKEND ENGINEER / SOUTH KOREA', search: 'Find anything', palette: 'Command palette',
  placeholder: 'Search projects, actions, links…', commands: 'PROJECTS & ROOM CONTROLS',
  noResults: 'No matches. Try a project name or “light”.', navigate: 'Navigate', select: 'Select', dismiss: 'Close',
  xray: 'Systems X-Ray', xrayShort: 'X-Ray', xrayTitle: 'Behind the objects.',
  xrayNote: 'Architecture notes from the case studies — not live telemetry.',
  xrayHint: 'Follow a system. Open its story.', daylight: 'Daylight', evening: 'Evening',
  playVinyl: 'Play vinyl ambient sound', stopVinyl: 'Mute vinyl ambient sound',
  vinylOff: 'Vinyl · off', vinylOn: 'Vinyl · on', audioError: 'Audio is unavailable in this browser.',
  audioPlaying: 'Gentle synthesized audio is playing.', audioStopped: 'Audio is muted.',
  contact: 'Contact', resume: 'Résumé', language: 'Switch to Korean', allWork: 'All work',
  room: 'LEONID’S STUDIO / SEOUL', roomNote: 'Backends. Films. Always building.',
  recordNote: 'RU / EN / KO · MY WORKING NOTES', keyboard: 'Keyboard shortcuts',
  blueprints: 'Toggle Systems X-Ray', dayAction: 'Switch to daylight', nightAction: 'Switch to evening',
  lamp: 'Desk lamp', lampOn: 'Turn on desk lamp', lampOff: 'Turn off desk lamp',
  rain: 'Rain', rainOn: 'Add window rain', rainOff: 'Clear window rain',
  atmosphere: 'Window atmosphere', recruiter: 'Profile & résumé',
};

const ko: typeof en = {
  name: '레오니드 최', presenceLabel: '프로젝트를 만드는 사람',
  presenceRole: '만들기를 좋아하는 백엔드 엔지니어입니다.',
  seoul: '서울', seoulTime: '현재 서울 시각',
  noteSpec: '명세 → 계약', noteTests: '구현 → 테스트',
  role: '백엔드 엔지니어 / 대한민국', search: '빠른 검색', palette: '명령 팔레트',
  placeholder: '프로젝트, 기능, 링크 검색…', commands: '프로젝트와 작업실 기능',
  noResults: '검색 결과가 없습니다. 프로젝트 이름이나 “조명”을 입력해 보세요.', navigate: '이동', select: '선택', dismiss: '닫기',
  xray: '시스템 X-Ray', xrayShort: 'X-Ray', xrayTitle: '물건 뒤의 시스템.',
  xrayNote: '사례 연구를 바탕으로 한 설계 노트입니다. 실시간 지표가 아닙니다.',
  xrayHint: '시스템의 흐름과 프로젝트 이야기를 살펴보세요.', daylight: '낮', evening: '저녁',
  playVinyl: '레코드 배경음 재생', stopVinyl: '레코드 배경음 끄기',
  vinylOff: '레코드 · 꺼짐', vinylOn: '레코드 · 재생 중', audioError: '이 브라우저에서는 오디오를 사용할 수 없습니다.',
  audioPlaying: '잔잔한 합성 배경음이 재생 중입니다.', audioStopped: '배경음이 꺼졌습니다.',
  contact: '연락', resume: '이력서', language: '영어로 전환', allWork: '모든 작업',
  room: '레오니드의 작업실 / 서울', roomNote: '백엔드도, 다큐멘터리도. 계속 만드는 중.',
  recordNote: 'RU / EN / KO · 나의 작업 노트', keyboard: '키보드 단축키',
  blueprints: '시스템 X-Ray 전환', dayAction: '낮의 조명으로 바꾸기', nightAction: '저녁의 조명으로 바꾸기',
  lamp: '스탠드', lampOn: '책상 스탠드 켜기', lampOff: '책상 스탠드 끄기',
  rain: '비', rainOn: '창밖에 비 내리기', rainOff: '창밖의 비 그치기',
  atmosphere: '창밖 분위기', recruiter: '소개 · 이력서',
};
export const featuresCopy = (lang: Lang) => lang === 'ko' ? ko : en;

export interface SystemNote {
  key: ProjectKey; title: string; flow: string[];
  x: number; y: number; width: number; line: string;
}

// These describe documented architecture, never invented live metrics or guarantees.
// Sources: Orta.astro, CodeHelper.astro, studio/products.ts and ink/content.ts.
export function systemsFor(lang: Lang): SystemNote[] {
  const ko = lang === 'ko';
  return [
    { key: 'orta', title: ko ? '안전하게 재전송하는 오프라인 판매' : 'Offline-first, safely replayed',
      flow: ko ? ['IndexedDB 대기열 → API', '멱등성 키 → 판매 원장', '커서 기반 변경 사항 동기화'] : ['IndexedDB queue → API', 'Idempotency key → ledger', 'Versioned pull cursor'],
      x: 240, y: 535, width: 285, line: 'M322 662V679' },
    { key: 'art', title: ko ? '작품에서 음성과 자막까지' : 'The audio generation pipeline',
      flow: ko ? ['작품 → 한국어 설명 생성', 'CLOVA 음성 → VTT 자막', '공개 전 관리자 검수·편집'] : ['Artwork → Korean description', 'CLOVA voice → VTT subtitles', 'Human review before publishing'],
      x: 1250, y: 180, width: 300, line: 'M1397 307V344' },
    { key: 'film', title: ko ? 'PC 한 대로 만드는 다큐멘터리' : 'A one-PC documentary pipeline',
      flow: ko ? ['조사 → 대본 → 내레이션', '편집 → 34가지 자동 검토', 'Ollama · FFmpeg · Whisper'] : ['Research → script → narration', 'Edit → 34 automated checks', 'Ollama · FFmpeg · Whisper'],
      x: 18, y: 339, width: 270, line: 'M145 466V539' },
    { key: 'code', title: ko ? '실행 결과로 검증하는 로컬 AI' : 'Test-backed local AI',
      flow: ko ? ['Ollama → 두 가지 풀이 생성', '참조 풀이 ↔ 완전 탐색 결과 비교', 'FastAPI · SQLite · 로컬 실행'] : ['Ollama → two candidate solutions', 'Reference ↔ brute-force agreement', 'FastAPI · SQLite · local execution'],
      x: 632, y: 263, width: 340, line: 'M802 390V482' },
    { key: 'mindsight', title: ko ? '필터와 사용량 제한을 갖춘 AI' : 'Guarded AI conversations',
      flow: ko ? ['메시지 → 필터 → 사용량 제한', 'OpenAI → 응답', 'Stripe 구독·단건 결제'] : ['Message → moderation → quota', 'OpenAI → reply', 'Stripe subscriptions & payments'],
      x: 1072, y: 638, width: 292, line: 'M1211 765V777' },
    { key: 'patron', title: ko ? '두 화면을 잇는 실시간 제어' : 'Two screens, one artwork',
      flow: ko ? ['OAuth2 → 휴대폰·웹 클라이언트', 'WebSocket → 디스플레이 제어', 'CDN → 작품 미디어 전송'] : ['OAuth2 → phone / web client', 'WebSocket → display control', 'CDN → artwork media'],
      x: 1220, y: 433, width: 360, line: 'M1397 560V585' },
    { key: 'bio', title: ko ? '제품의 요구를 동작하는 시스템으로' : 'From product brief to operations',
      flow: ko ? ['API · 데이터 모델 · 인프라', 'TypeScript · Java · PostgreSQL', '경력과 개발 과정 살펴보기'] : ['APIs · data models · infrastructure', 'TypeScript · Java · PostgreSQL', 'Explore my background and process'],
      x: 24, y: 845, width: 310, line: 'M137 845V813' },
  ];
}
