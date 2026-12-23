import { copy, type Lang } from '../ink/content';
import { productPath } from './products';

export const projectKeys = ['orta', 'art', 'film', 'code', 'mindsight', 'patron', 'bio'] as const;
export type ProjectKey = (typeof projectKeys)[number];

export interface Project {
  n: string;
  name: string;
  object: string;
  type: string;
  title: string;
  intro: string;
  body: string;
  facts: [string, string][];
  stack: string[];
  url: string;
  link: string;
  caption: string;
}

const en = {
  title: 'Leonid Tsoy — Backend & Product Engineer · Seoul',
  description: copy.en.description,
  skip: 'Skip to projects',
  studio: 'studio',
  header: 'BACKEND ENGINEER · CURIOUS BY DEFAULT',
  hello: 'Say hello',
  allWork: 'All work',
  welcome: 'WELCOME TO MY CORNER OF THE INTERNET',
  heading: ['A place', 'for', 'making.'],
  lead: 'Useful systems. Thoughtful details.',
  invitation: 'Pick an object. Find its story.',
  available: 'Open to backend or product engineering roles',
  note: ['Nothing here is just decoration.', 'Well, maybe the coffee.'],
  location: 'SOUTH KOREA',
  since: 'BUILDING THINGS SINCE 2020',
  index: 'IN THE STUDIO',
  mobilePrompt: 'SEVEN PROJECTS. SEVEN STORIES.',
  mobileAction: '↓ Pick one to explore',
  explore: 'MADE TO BE EXPLORED ↗',
  daylight: 'DAYLIGHT',
  evening: 'EVENING',
  switchDay: 'Switch to daylight',
  switchEvening: 'Switch to evening light',
  pauseMotion: 'Pause ambient motion',
  playMotion: 'Resume ambient motion',
  back: 'Back to the desk',
  close: 'Close project and return to desk',
  object: 'OBJECT',
  closer: 'A CLOSER LOOK',
  sceneTitle: "Leonid’s timber and vinyl studio",
  sceneDescription: 'A front-facing Seoul studio displaying Leonid’s work: the real Orta sales screen on a countertop terminal, Curizm’s museum audio guide in a wall frame, a History of Esports documentary thumbnail on the shelf, a CodeHelper practice session on the monitor, the real Mindsight mood wheel on a charging stand, and Patron’s real TV interface. A framed portrait, field notes and the presence card introduce Leonid. Focus an object for its name, or use the project directory.',
  sceneCaption: 'A SMALL STUDIO. MANY POSSIBILITIES.',
  shotTabs: ['Today', 'New sale', 'Customer'],
  shotAlts: ['Orta Today screen: sales, received cash and customer debt totals', 'Orta New sale screen: products and checkout', 'Orta customer balance and transaction history'],
  shotCaption: 'Real demo captures, with text translated into English. Original layout and amounts preserved.',
  codeStatus: 'Runs locally. Nothing leaves the machine.',
  codeAlt: 'CodeHelper: Top K Frequent Elements, Python editor, priced hints, and test cases',
  codeCaption: 'THE REAL APP / A practice session with priced hints, test cases and a Python editor.',
  filmTitle: ['The story', 'of TenZ.'],
  watchFilm: 'Watch the TenZ documentary on YouTube',
  pipeline: ['Research', 'Script', 'Narration', 'Edit', 'Review'],
  filmCaption: 'An illustrated sleeve for a real public film. Open it to watch on YouTube.',
  portraitAlt: 'Portrait of Leonid Tsoy',
  bioNote: 'Always making something.',
  email: 'Email me',
  career: 'Career',
  education: 'Education',
  tools: 'Tools',
  contact: 'Contact',
  catalogueTitle: 'Things I’ve built.',
  catalogueIntro: 'Products for other people. Experiments for myself. The whole collection, beyond the desk.',
  open: 'Explore',
  noScript: 'JavaScript is off. You can still read every project below.',
};

type StudioCopy = { [K in keyof typeof en]: (typeof en)[K] };
const ko: StudioCopy = {
  title: '레오니드 최 — 백엔드 · 프로덕트 엔지니어 · 서울', description: copy.ko.description,
  skip: '프로젝트로 건너뛰기', studio: '작업실', header: '백엔드 엔지니어 · 호기심을 동력으로',
  hello: '연락하기', allWork: '모든 작업', welcome: '저의 작은 작업실에 오신 것을 환영합니다',
  heading: ['생각을', '만들어 가는', '작업실.'], lead: '쓸모 있는 시스템, 세심한 디테일.',
  invitation: '작업실의 물건을 눌러 이야기를 살펴보세요.', available: '백엔드·프로덕트 엔지니어 포지션을 찾고 있습니다',
  note: ['모든 물건에 이야기가 있습니다.', '커피만 빼고요.'], location: '대한민국',
  since: '2020년부터 소프트웨어를 만들고 있습니다', index: '작업실의 이야기', mobilePrompt: '일곱 가지 프로젝트, 일곱 가지 이야기',
  mobileAction: '↓ 하나를 골라 보세요', explore: '천천히 둘러보세요 ↗', daylight: '낮', evening: '저녁',
  switchDay: '낮의 조명으로 바꾸기', switchEvening: '저녁의 조명으로 바꾸기', pauseMotion: '배경 애니메이션 멈추기',
  playMotion: '배경 애니메이션 다시 재생', back: '책상으로 돌아가기', close: '프로젝트를 닫고 책상으로 돌아가기',
  object: '물건', closer: '자세히 살펴보기', sceneTitle: '레오니드의 나무와 레코드 작업실',
  sceneDescription: '남산이 보이는 작업실에 레오니드의 프로젝트가 놓여 있습니다. 카운터 단말기의 실제 Orta 판매 화면, 벽 액자의 Curizm 미술관 오디오 가이드, 선반의 History of Esports 다큐멘터리 썸네일, 모니터의 CodeHelper 코딩 연습 화면, 충전 거치대 위 휴대폰의 실제 Mindsight 감정 휠, 실제 Patron TV 화면입니다. 사진 액자, 작업 수첩과 소개 카드는 레오니드의 소개를 엽니다. 물건에 초점을 맞추면 이름이 나타나며, 프로젝트 목록에서도 선택할 수 있습니다.',
  sceneCaption: '작은 작업실, 다양한 가능성.', shotTabs: ['오늘', '새 판매', '고객'],
  shotAlts: ['Orta 오늘 화면: 판매, 수금, 신규 외상 합계', 'Orta 새 판매 화면: 상품과 결제', 'Orta 고객 잔액과 거래 내역'],
  shotCaption: '실제 데모 캡처의 텍스트를 한국어 번역했습니다. 원래 배치와 금액은 유지했습니다.',
  codeStatus: '로컬에서 실행됩니다. 데이터는 PC 밖으로 나가지 않습니다.',
  codeAlt: 'CodeHelper의 Top K Frequent Elements 문제, Python 편집기, 힌트 비용, 테스트 케이스',
  codeCaption: '실제 앱 / 힌트 비용, 테스트 케이스, Python 편집기가 있는 연습 화면입니다.',
  filmTitle: ['TenZ의', '이야기.'], watchFilm: 'YouTube에서 TenZ 다큐멘터리 보기',
  pipeline: ['조사', '대본', '내레이션', '편집', '검토'], filmCaption: '실제로 공개된 다큐멘터리의 콘셉트 표지입니다. 누르면 YouTube에서 볼 수 있습니다.',
  portraitAlt: '레오니드 최의 사진', bioNote: '언제나 무언가를 만드는 중.', email: '이메일',
  career: '경력', education: '학력', tools: '기술', contact: '연락처', catalogueTitle: '제가 만든 것들.',
  catalogueIntro: '다른 사람을 위한 제품부터 저를 위한 실험까지. 책상에 다 담지 못한 작업도 살펴보세요.',
  open: '자세히 보기', noScript: 'JavaScript가 꺼져 있습니다. 아래에서 모든 프로젝트를 읽을 수 있습니다.',
};

export const studioCopy = { en, ko };

export function projectsFor(lang: Lang): Record<ProjectKey, Project> {
  const c = copy[lang];
  const korean = lang === 'ko';
  const workPath = korean ? '/ko/work/' : '/work/';
  return {
    orta: {
      n: '01', name: 'Orta', object: korean ? '카운터 POS 단말기' : 'THE COUNTERTOP POS',
      type: korean ? '독립 제품 / 2026' : 'INDEPENDENT PRODUCT / 2026', title: 'Orta',
      intro: korean ? '좋은 소프트웨어는 일상을 따라갑니다. 인터넷이 끊겨도요.' : 'Good software should keep up with real life. Even when the internet doesn’t.',
      body: c.work.orta.body,
      facts: korean ? [['300건+', '평소 하루 판매 완료 건수'], ['3주', '종이 장부를 대체하기까지']] : [['300+', 'sales on an average day'], ['3 weeks', 'to replace paper records']],
      stack: ['React', 'Capacitor', 'Fastify', 'PostgreSQL'], url: `${workPath}orta/`,
      link: korean ? 'Orta 사례 연구 읽기' : 'Explore the case study', caption: korean ? '실제 Orta 화면 · 데모 데이터' : 'Real Orta screens · demo data',
    },
    art: {
      n: '02', name: 'Curizm', object: korean ? '갤러리 액자' : 'THE GALLERY FRAME',
      type: 'MESIS / 2024–2025', title: 'Curizm',
      intro: korean ? '작품을 듣고, 질문하고, 발견하다.' : 'Listen. Ask. Discover the artwork.',
      body: c.work.curizm.body.join(' '),
      facts: korean ? [['300명', 'Curizm에 등록된 작가'], ['3,000점', '플랫폼의 작품']] : [['300', 'artists on Curizm'], ['3,000', 'artworks in the platform']],
      stack: ['NestJS', 'Prisma', 'OpenAI', 'AWS'], url: productPath('curizm', lang),
      link: korean ? 'Curizm 사례 연구 읽기' : 'Explore Curizm', caption: korean ? 'Curizm 실제 제품 디자인' : 'Original Curizm product designs',
    },
    film: {
      n: '03', name: korean ? '다큐멘터리' : 'Film studio', object: korean ? 'History of Esports 다큐멘터리' : 'HISTORY OF ESPORTS',
      type: korean ? '개인 프로젝트 / 2026' : 'PERSONAL EXPERIMENT / 2026', title: 'History of Esports',
      intro: korean ? '한 대의 PC에서 돌아가는 영화 스튜디오.' : 'A film studio. On one PC.',
      body: korean ? 'AI 에이전트 팀이 프로 e스포츠 선수의 다큐멘터리를 조사하고, 내레이션을 만들고, 편집하고, 검토합니다. 대부분의 작업은 로컬 모델이 처리합니다. 저는 이야기를 고르고 규칙을 정한 뒤 완성된 영화를 봅니다.' : 'A team of AI agents researches, narrates, edits and checks documentaries about pro esports players. Local models do most of the work. I choose the story, set the rules and review the finished film.',
      facts: korean ? [['34가지', '자동 검토 항목'], ['PC 1대', '로컬 스튜디오의 기반']] : [['34', 'automated review checks'], ['1 PC', 'for the whole local studio']],
      stack: ['Claude Code', 'Ollama', 'FFmpeg', 'Whisper'], url: `${workPath}history-of-esports/`,
      link: korean ? '스튜디오 살펴보기' : 'Step inside the studio', caption: korean ? '공개된 영화와 제작 과정' : 'Public films and the process behind them',
    },
    code: {
      n: '04', name: 'CodeHelper', object: korean ? '컴퓨터와 키보드' : 'THE COMPUTER & KEYBOARD',
      type: korean ? '로컬 우선 도구 / 2026' : 'LOCAL-FIRST TOOL / 2026', title: 'CodeHelper',
      intro: korean ? '언제 도와주지 않아야 하는지 아는 AI 면접관.' : 'An AI interviewer that knows when not to help.',
      body: korean ? '제 PC에서만 실행되는 코딩 연습 도구입니다. 도움에는 비용이 있고, 힌트는 단계별로 나옵니다. AI가 만든 문제는 효율적인 풀이와 완전 탐색 풀이의 결과가 일치해야만 남습니다.' : 'Coding practice on my own PC. Help has a cost, hints arrive in steps, and a generated problem is kept only when its fast solution and a brute force agree on every test.',
      facts: korean ? [['75개', '기본 연습 문제'], ['0', '계정이나 클라우드 서비스']] : [['75', 'built-in practice problems'], ['0', 'accounts or cloud services']],
      stack: ['FastAPI', 'React', 'Monaco', 'Ollama'], url: `${workPath}codehelper/`,
      link: korean ? '사례 연구 읽기' : 'Open the case study', caption: korean ? '실제 CodeHelper 문제 화면' : 'A real CodeHelper problem screen',
    },
    mindsight: {
      n: '05', name: 'Mindsight', object: korean ? '감정 기록 앱' : 'THE MOOD CHECK-IN APP',
      type: korean ? 'NODAMEN / 2021–2024' : 'NODAMEN / 2021–2024', title: 'Mindsight',
      intro: korean ? '잠시 멈추고, 내 마음을 돌아보는 시간.' : 'Pause. Check in. Find a little perspective.',
      body: c.work.nodamen.mindsight.body,
      facts: korean ? [['두 축', '에너지와 긍정·부정의 감정 휠'], ['Jia', '사용자별 사용량 제한이 있는 AI 채팅']] : [['2 axes', 'mood: energy and negative-to-positive'], ['Jia', 'AI chat with a per-user quota']],
      stack: ['NestJS', 'Prisma', 'Stripe', 'OpenAI'], url: productPath('mindsight', lang),
      link: korean ? 'Mindsight 사례 연구 읽기' : 'Explore Mindsight', caption: korean ? '제공된 Figma 제품 화면' : 'Original product screens from Figma',
    },
    patron: {
      n: '06', name: 'Patron', object: korean ? '벽걸이 TV와 리모컨' : 'THE WALL-MOUNTED TV & REMOTE',
      type: 'NODAMEN / 2021–2024', title: 'Patron',
      intro: korean ? '휴대폰에서 고르고, 큰 화면으로 감상하다.' : 'Choose on your phone. Enjoy on the big screen.',
      body: c.work.nodamen.patron.body,
      facts: korean ? [['약 10만 명', 'KT 기가지니 TV 이용자'], ['실시간', 'WebSocket 디스플레이 제어']] : [['100,000', 'users, approx., on KT GiGA Genie TVs'], ['Live', 'WebSocket display control']],
      stack: ['Java', 'Spring Boot', 'OAuth2', 'WebSocket'], url: productPath('patron', lang),
      link: korean ? 'Patron 사례 연구 읽기' : 'Explore Patron', caption: korean ? '제공된 Patron TV·웹모바일 기획서의 실제 UI' : 'Original UI from the supplied Patron TV and Web/Mobile plans',
    },
    bio: {
      n: '07', name: korean ? '소개' : 'About me', object: korean ? '사진과 작업 수첩' : 'THE PORTRAIT & FIELD NOTES',
      type: korean ? '프로젝트를 만드는 사람' : 'THE PERSON BEHIND THE PROJECTS', title: korean ? '안녕하세요, 레오니드입니다.' : 'Hello, I’m Leonid.',
      intro: korean ? '백엔드 엔지니어. 만들기를 좋아하는 사람.' : 'Backend engineer. Builder. Endlessly curious.',
      body: c.hero.intro,
      facts: korean ? [['F–4', '별도의 비자 스폰서십 불필요'], ['3개 언어', '러시아어 / 영어 / 한국어']] : [['F–4', 'visa · no sponsorship needed'], ['3', 'languages · RU / EN / KO']],
      stack: ['TypeScript', 'Java', 'PostgreSQL', 'AWS'], url: korean ? '/ko/#bio' : '/#bio',
      link: korean ? '프로필 읽기' : 'Read my profile', caption: c.career.education,
    },
  };
}

export function catalogueFor(lang: Lang) {
  const c = copy[lang];
  return [
    { name: 'Orta', text: c.work.orta.kind, stack: c.work.orta.stack, href: '/work/orta/' },
    { name: 'Curizm', text: c.work.curizm.body.join(' '), stack: c.work.curizm.stack, project: 'art', href: productPath('curizm', lang) },
    { name: 'Patron', text: c.work.nodamen.patron.body, stack: c.work.nodamen.patron.stack, project: 'patron', href: productPath('patron', lang) },
    { name: 'Mindsight', text: c.work.nodamen.mindsight.body, stack: c.work.nodamen.mindsight.stack, project: 'mindsight', href: productPath('mindsight', lang) },
    ...c.side.items.map(p => ({ name: p.name, text: p.text, stack: '', href: p.href })),
  ];
}
