import { copy, links, type Lang } from '../ink/content';
import { productPath } from './products';

export const projectKeys = ['orta', 'art', 'film', 'code', 'mindsight', 'bio'] as const;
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
  title: 'Leonid Tsoy — The Working Desk',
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
  available: 'Open to backend roles',
  note: ['Nothing here is just decoration.', 'Well, maybe the coffee.'],
  location: 'SOUTH KOREA',
  since: 'BUILDING THINGS SINCE 2020',
  index: 'ON THE DESK',
  mobilePrompt: 'SIX OBJECTS. SIX STORIES.',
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
  sceneTitle: "Leonid’s working desk",
  sceneDescription: 'An isometric desk with six objects: a handheld terminal, gallery frame and remote, film slate, computer, a Mindsight mood journal, and field notebook. Each opens a project. The project index provides the same controls.',
  sceneCaption: 'A SMALL STUDIO. MANY POSSIBILITIES.',
  shotTabs: ['Today', 'New sale', 'Customer'],
  shotAlts: ['Orta Today screen: sales, received cash and customer debt totals', 'Orta New sale screen: products and checkout', 'Orta customer balance and transaction history'],
  shotCaption: 'Real app screens, with demo data. Russian and Uzbek interface.',
  codeStatus: 'Runs locally. Nothing leaves the machine.',
  codeAlt: 'CodeHelper: Top K Frequent Elements, Python editor, priced hints, and test cases',
  codeCaption: 'THE REAL APP / A practice session with priced hints, test cases and a Python editor.',
  remote: 'PATRON REMOTE DEMO',
  nextArt: 'Show next artwork on the display',
  artNames: ['Quiet morning', 'Blue hour'],
  artCaption: 'Try the remote. The display changes with it. Interaction illustration, not a product screenshot.',
  filmTitle: ['The story', 'of TenZ.'],
  watchFilm: 'Watch The Story of TenZ on YouTube',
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
  title: 'Leonid Tsoy — 작업 책상', description: copy.ko.description,
  skip: '프로젝트로 건너뛰기', studio: '작업실', header: '백엔드 엔지니어 · 호기심을 동력으로',
  hello: '연락하기', allWork: '모든 작업', welcome: '저의 작은 작업실에 오신 것을 환영합니다',
  heading: ['생각을', '만들어 가는', '작업실.'], lead: '쓸모 있는 시스템, 세심한 디테일.',
  invitation: '책상 위 물건을 눌러 이야기를 살펴보세요.', available: '백엔드 포지션을 찾고 있습니다',
  note: ['모든 물건에 이야기가 있습니다.', '커피만 빼고요.'], location: '대한민국',
  since: '2020년부터 소프트웨어를 만들고 있습니다', index: '책상 위의 이야기', mobilePrompt: '여섯 가지 물건, 여섯 가지 이야기',
  mobileAction: '↓ 하나를 골라 보세요', explore: '천천히 둘러보세요 ↗', daylight: '낮', evening: '저녁',
  switchDay: '낮의 조명으로 바꾸기', switchEvening: '저녁의 조명으로 바꾸기', pauseMotion: '배경 애니메이션 멈추기',
  playMotion: '배경 애니메이션 다시 재생', back: '책상으로 돌아가기', close: '프로젝트를 닫고 책상으로 돌아가기',
  object: '물건', closer: '자세히 살펴보기', sceneTitle: '레오니드의 작업 책상',
  sceneDescription: '휴대용 판매 단말기, 갤러리 액자와 리모컨, 영화 슬레이트, 컴퓨터, Mindsight 감정 일지, 수첩이 놓인 아이소메트릭 책상입니다. 물건이나 아래 프로젝트 목록을 누르면 자세한 이야기가 열립니다.',
  sceneCaption: '작은 작업실, 다양한 가능성.', shotTabs: ['오늘', '새 판매', '고객'],
  shotAlts: ['Orta 오늘 화면: 판매, 수금, 신규 외상 합계', 'Orta 새 판매 화면: 상품과 결제', 'Orta 고객 잔액과 거래 내역'],
  shotCaption: '데모 데이터를 사용한 실제 앱 화면입니다. UI는 러시아어와 우즈베크어입니다.',
  codeStatus: '로컬에서 실행됩니다. 데이터는 PC 밖으로 나가지 않습니다.',
  codeAlt: 'CodeHelper의 Top K Frequent Elements 문제, Python 편집기, 힌트 비용, 테스트 케이스',
  codeCaption: '실제 앱 / 힌트 비용, 테스트 케이스, Python 편집기가 있는 연습 화면입니다.',
  remote: 'PATRON 리모컨 데모', nextArt: '디스플레이의 작품을 다음 작품으로 바꾸기', artNames: ['고요한 아침', '푸른 시간'],
  artCaption: '리모컨을 눌러 보세요. 디스플레이의 작품이 바뀝니다. 실제 제품 화면이 아닌 인터랙션 일러스트입니다.',
  filmTitle: ['TenZ의', '이야기.'], watchFilm: 'YouTube에서 The Story of TenZ 보기',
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
  return {
    orta: {
      n: '01', name: 'Orta', object: korean ? '휴대용 판매 단말기' : 'THE HANDHELD TERMINAL',
      type: korean ? '독립 제품 / 2026' : 'INDEPENDENT PRODUCT / 2026', title: 'Orta',
      intro: korean ? '좋은 소프트웨어는 일상을 따라갑니다. 인터넷이 끊겨도요.' : 'Good software should keep up with real life. Even when the internet doesn’t.',
      body: c.work.orta.body,
      facts: korean ? [['2개 매장', '매일 사용하는 도매 의류 매장'], ['150+', '매장당 하루 평균 판매 건수']] : [['2 shops', 'using it every day'], ['150+', 'sales per shop, per day']],
      stack: ['React', 'Capacitor', 'Fastify', 'PostgreSQL'], url: '/work/orta/',
      link: korean ? 'Orta 사례 연구 읽기' : 'Explore the case study', caption: korean ? '실제 Orta 화면 · 데모 데이터' : 'Real Orta screens · demo data',
    },
    art: {
      n: '02', name: korean ? '아트 시스템' : 'Art systems', object: korean ? '갤러리 액자와 리모컨' : 'THE GALLERY FRAME & REMOTE',
      type: korean ? '회사에서 만든 제품 / 2021–2025' : 'PROFESSIONAL WORK / 2021–2025', title: korean ? '예술을 잇다.' : 'Art, connected.',
      intro: korean ? '휴대폰은 리모컨이 되고, 공간은 갤러리가 됩니다.' : 'The phone is the remote. The room is the gallery.',
      body: korean ? 'Nodamen에서 Patron의 백엔드와 실시간 디스플레이 제어를 만들었습니다. Mesis에서는 멀티테넌트 아트 플랫폼 Curizm의 백엔드와 인프라를 맡아 AI 작품 설명·내레이션·자막 파이프라인을 구현했습니다.' : 'At Nodamen, I built Patron’s backend and real-time display controls. At Mesis, I owned Curizm’s backend and infrastructure: a multi-tenant art platform with an AI description, narration and subtitle pipeline.',
      facts: korean ? [['300명', 'Curizm에 등록된 작가'], ['3,000점', '플랫폼의 작품']] : [['300', 'artists on Curizm'], ['3,000', 'artworks in the platform']],
      stack: ['Spring Boot', 'WebSocket', 'NestJS', 'AWS'], url: productPath('curizm', lang),
      link: korean ? 'Curizm 사례 연구 읽기' : 'Explore Curizm', caption: korean ? 'Curizm 실제 제품 디자인 · Patron 인터랙션 데모' : 'Original Curizm designs · Patron interaction demo',
    },
    film: {
      n: '03', name: korean ? '다큐멘터리' : 'Film studio', object: korean ? '영화 슬레이트' : 'THE CLAPPERBOARD',
      type: korean ? '개인 프로젝트 / 2026' : 'PERSONAL EXPERIMENT / 2026', title: 'History of Esports',
      intro: korean ? '한 대의 PC에서 돌아가는 영화 스튜디오.' : 'A film studio. On one PC.',
      body: korean ? 'AI 에이전트 팀이 프로 e스포츠 선수의 다큐멘터리를 조사하고, 내레이션을 만들고, 편집하고, 검토합니다. 대부분의 작업은 로컬 모델이 처리합니다. 저는 이야기를 고르고 규칙을 정한 뒤 완성된 영화를 봅니다.' : 'A team of AI agents researches, narrates, edits and checks documentaries about pro esports players. Local models do most of the work. I choose the story, set the rules and review the finished film.',
      facts: korean ? [['34가지', '자동 검토 항목'], ['PC 1대', '로컬 스튜디오의 기반']] : [['34', 'automated review checks'], ['1 PC', 'for the whole local studio']],
      stack: ['Claude Code', 'Ollama', 'FFmpeg', 'Whisper'], url: '/work/history-of-esports/',
      link: korean ? '스튜디오 살펴보기 (영어)' : 'Step inside the studio', caption: korean ? '공개된 영화와 제작 과정' : 'Public films and the process behind them',
    },
    code: {
      n: '04', name: 'CodeHelper', object: korean ? '컴퓨터와 키보드' : 'THE COMPUTER & KEYBOARD',
      type: korean ? '로컬 우선 도구 / 2026' : 'LOCAL-FIRST TOOL / 2026', title: 'CodeHelper',
      intro: korean ? '언제 도와주지 않아야 하는지 아는 AI 면접관.' : 'An AI interviewer that knows when not to help.',
      body: korean ? '제 PC에서만 실행되는 코딩 연습 도구입니다. 도움에는 비용이 있고, 힌트는 단계별로 나옵니다. AI가 만든 문제는 서로 독립적인 두 풀이가 모든 테스트에서 일치해야만 남습니다.' : 'Coding practice on my own PC. Help has a cost, hints arrive in steps, and a generated problem is kept only when two independent solutions agree on every test.',
      facts: korean ? [['75개', '기본 연습 문제'], ['0', '계정이나 클라우드 서비스']] : [['75', 'built-in practice problems'], ['0', 'accounts or cloud services']],
      stack: ['FastAPI', 'React', 'Monaco', 'Ollama'], url: '/work/codehelper/',
      link: korean ? '사례 연구 읽기 (영어)' : 'Open the case study', caption: korean ? '실제 CodeHelper 문제 화면' : 'A real CodeHelper problem screen',
    },
    mindsight: {
      n: '05', name: 'Mindsight', object: korean ? '감정 일지' : 'THE MOOD JOURNAL',
      type: korean ? 'NODAMEN / 2021–2024' : 'NODAMEN / 2021–2024', title: 'Mindsight',
      intro: korean ? '잠시 멈추고, 내 마음을 돌아보는 시간.' : 'Pause. Check in. Find a little perspective.',
      body: c.work.nodamen.mindsight.body,
      facts: korean ? [['감정 휠', '에너지와 긍정·부정의 두 축'], ['Jia', '사용자별 사용량 제한이 있는 AI 채팅']] : [['Mood wheel', 'energy and negative-to-positive axes'], ['Jia', 'AI chat with a per-user quota']],
      stack: ['NestJS', 'Prisma', 'Stripe', 'OpenAI'], url: productPath('mindsight', lang),
      link: korean ? 'Mindsight 사례 연구 읽기' : 'Explore Mindsight', caption: korean ? '제공된 Figma 제품 화면' : 'Original product screens from Figma',
    },
    bio: {
      n: '06', name: korean ? '소개' : 'About me', object: korean ? '작업 수첩' : 'THE FIELD NOTES',
      type: korean ? '프로젝트를 만드는 사람' : 'THE PERSON BEHIND THE PROJECTS', title: korean ? '안녕하세요, 레오니드입니다.' : 'Hello, I’m Leonid.',
      intro: korean ? '백엔드 엔지니어. 만들기를 좋아하는 사람.' : 'Backend engineer. Builder. Endlessly curious.',
      body: c.hero.intro,
      facts: korean ? [['F–4', '별도의 비자 스폰서십 불필요'], ['3개 언어', '러시아어 / 영어 / 한국어']] : [['F–4', 'visa · no sponsorship needed'], ['3', 'languages · RU / EN / KO']],
      stack: ['TypeScript', 'Java', 'PostgreSQL', 'AWS'], url: links.resume[lang],
      link: korean ? '이력서 열기 (PDF)' : 'Open my résumé', caption: c.career.education,
    },
  };
}

export function catalogueFor(lang: Lang) {
  const c = copy[lang];
  return [
    { name: 'Orta', text: c.work.orta.kind, stack: c.work.orta.stack, href: '/work/orta/' },
    { name: 'Curizm', text: c.work.curizm.body.join(' '), stack: c.work.curizm.stack, project: 'art', href: productPath('curizm', lang) },
    { name: 'Patron', text: c.work.nodamen.patron.body, stack: c.work.nodamen.patron.stack, project: 'art' },
    { name: 'Mindsight', text: c.work.nodamen.mindsight.body, stack: c.work.nodamen.mindsight.stack, project: 'mindsight', href: productPath('mindsight', lang) },
    ...c.side.items.map(p => ({ name: p.name, text: p.text, stack: '', href: p.href })),
  ];
}
