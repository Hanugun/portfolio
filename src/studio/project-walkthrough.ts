import { copy, type Lang } from '../ink/content';
import type { DeskKey } from './desk-copy';

// Editorial summaries of the existing case studies, not new performance claims.
// Screen tokens select the supplied designs; none makes a live product request.
export interface WalkthroughStep { title: string; body: string; screen?: string }
export interface Walkthrough {
  purpose: string; ownership: string; proof: string; relevance: string; stack: string;
  steps: WalkthroughStep[];
}
export function walkthroughs(lang: Lang): Record<DeskKey, Walkthrough> {
  const c = copy[lang], ko = lang === 'ko';
  const s = (en: string, kr: string) => ko ? kr : en;
  return {
    orta: {
      purpose: s('Sales, stock and customer debt for wholesale shops—even when the internet disappears.', '인터넷이 끊겨도 도매 매장의 판매·재고·고객 외상 장부를 이어가는 시스템입니다.'),
      ownership: s('Sole product engineer. I replaced paper records in three weeks, from the seller’s workflow through the app, API and database.', '단독 제품 엔지니어로 매장 업무 흐름부터 앱·API·데이터베이스까지 만들고, 3주 만에 종이 장부를 대체했습니다.'),
      proof: s('2 shops · 150+ sales per shop on an average day', '매장 2곳 · 매장당 하루 평균 150건 이상 판매'),
      relevance: s('Product ownership under real constraints: offline writes, safe retries and financial records that remain auditable.', '현장의 제약을 해결하는 제품 오너십: 오프라인 기록, 안전한 재시도, 추적 가능한 금전 기록.'),
      stack: c.work.orta.stack,
      steps: [
        { title:s('01 / Keep the shop selling','01 / 매장은 멈추지 않게'), screen:'orta-sale', body:s('Sellers used paper for orders, stock and customer debt. A sale records goods, cash and credit together; losing the connection must not stop the seller. Try Ring a sale with the connection set to Offline.', '판매·재고·외상을 종이로 관리하던 매장입니다. 한 번의 판매에 상품, 현금, 외상이 함께 기록되어야 하며 연결이 끊겨도 판매는 계속되어야 합니다. 오프라인 상태에서 판매 등록을 눌러 보세요.') },
        { title:s('02 / A retry is not a second sale','02 / 재전송은 새 판매가 아니니까'), screen:'orta-today', body:s('I queue commands in IndexedDB with an idempotency key. On reconnect, the server applies each command once; clients pull changes by cursor. In this local demo, reconnect and replay the last request: the ledger keeps the same sale count.', '명령을 고유 멱등 키와 함께 IndexedDB에 쌓습니다. 재연결하면 서버는 각 명령을 한 번만 적용하고 클라이언트는 커서로 변경 사항을 가져옵니다. 로컬 데모에서 재연결 후 마지막 요청을 재전송하면 장부 건수가 늘지 않습니다.') },
        { title:s('03 / Every balance has a history','03 / 잔액마다 근거가 있도록'), screen:'orta-customer', body:s('Debt is derived from sales and payments, and stock from movements. Finalized sales are immutable; a correction becomes a new record. Database triggers enforce the financial history, rather than relying on a careful UI.', '외상은 판매와 결제에서, 재고는 이동 기록에서 계산합니다. 확정된 판매는 바꾸지 않고 정정은 새 기록으로 남깁니다. UI만 믿지 않고 데이터베이스 트리거로 금전 기록의 불변성을 지킵니다.') },
        { title:s('04 / Beyond the checkout','04 / 계산대 밖의 업무까지'), screen:'orta-cargo', body:s('Purchasing tracks CNY/KGS supplier prices, USD cargo charges and exchange-rate snapshots. I also built migration rules, a minimum app-version gate and signed OTA updates with rollback. The field notes document these release and data-integrity decisions.', '공급가 CNY·KGS, 운송비 USD, 거래 당시 환율을 구매 기록에 보존합니다. 마이그레이션 규칙, 최소 앱 버전 검사, 롤백 가능한 서명 OTA 업데이트도 만들었습니다. 현장 노트에서 배포와 데이터 무결성 설계를 읽을 수 있습니다.') },
      ],
    },
    curizm: {
      purpose:s('An art platform where visitors listen to artwork guides, follow subtitles and ask Curi about what they see.', '작품 해설을 듣고 자막을 읽으며 Curi에게 질문하는 아트 플랫폼입니다.'),
      ownership:c.work.curizm.meta + ' ' + c.work.curizm.body[0],
      proof:s('About 300 artists · 3,000 artworks', '작가 약 300명 · 작품 3,000점'),
      relevance:s('A complete backend and cloud platform, with an AI content pipeline that leaves the editor in control.', '백엔드와 클라우드를 통합 구축하고, 편집자가 최종 통제하는 AI 콘텐츠 파이프라인을 설계했습니다.'),
      stack:c.work.curizm.stack,
      steps:[
        {title:s('01 / Make art approachable','01 / 작품을 더 가깝게'),screen:'curizm-player',body:s('The visitor sees a simple audio guide. Behind it, I owned the data model, APIs, authentication, roles and infrastructure as the only engineer in a four-person startup. The supplied screen shows the visitor experience, not a live audio player.', '관람객에게는 단순한 오디오 가이드지만, 뒤에서는 데이터 모델·API·인증·권한·인프라가 함께 작동합니다. 4인 스타트업의 유일한 엔지니어로 이 기반을 맡았습니다. 화면은 실제 제품 디자인이며 오디오를 재생하지는 않습니다.')},
        {title:s('02 / One source, several outputs','02 / 하나의 원본에서 여러 결과물로'),screen:'curizm-subtitles',body:s('An admin starts with the artwork image, title and artist. OpenAI writes a Korean description; CLOVA narrates it; OpenAI turns the audio into VTT subtitles. I connected these stages into a content pipeline instead of making editors repeat the work.', '관리자가 작품 이미지·제목·작가로 시작하면 OpenAI가 한국어 설명을 만들고, CLOVA가 내레이션을 생성하며, OpenAI가 음성을 VTT 자막으로 바꿉니다. 편집자가 반복 작업을 하지 않도록 각 단계를 파이프라인으로 연결했습니다.')},
        {title:s('03 / Keep the human review','03 / 검토는 사람이'),screen:'curizm-curi',body:s('Admins can review and edit generated content before it becomes the visitor’s guide. Curi is the product’s contextual question-and-answer experience. The engineering story is the platform and reviewable pipeline—not simply adding a chat button.', '생성된 콘텐츠는 관리자가 검토하고 수정할 수 있습니다. Curi는 작품에 대해 맥락 있게 질문하는 제품 경험입니다. 핵심은 채팅 버튼이 아니라 검토 가능한 콘텐츠 파이프라인과 이를 지탱하는 플랫폼입니다.')},
        {title:s('04 / Own the platform, too','04 / 서비스 운영 기반까지'),screen:'curizm-player',body:s('NestJS and Prisma sit on PostgreSQL, with AWS RDS, S3 and CloudFront managed through Terraform. My work also covered authentication, role-based access and Toss Payments. Read the notes for the complete scope and original product screens.', 'NestJS·Prisma·PostgreSQL 위에 AWS RDS·S3·CloudFront를 구성하고 Terraform으로 관리했습니다. 인증, 역할별 접근 제어, Toss Payments 결제도 맡았습니다. 전체 범위와 원본 제품 화면은 노트에서 확인할 수 있습니다.')},
      ],
    },
    patron: {
      purpose:s('Turn an everyday TV into a digital art gallery, controlled from a phone or web client.', '휴대폰이나 웹으로 TV를 제어해 일상의 화면을 디지털 아트 갤러리로 바꿉니다.'),
      ownership:s('The only backend engineer at Nodamen, working with three frontend engineers and two designers. I built the backend and real-time display control—not the supplied interface designs.', 'Nodamen에서 프론트엔드 엔지니어 3명, 디자이너 2명과 일한 유일한 백엔드 엔지니어입니다. 제공된 UI 디자인이 아니라 백엔드와 실시간 디스플레이 제어를 만들었습니다.'),
      proof:s('Nodamen · July 2021–August 2024', 'Nodamen · 2021년 7월–2024년 8월'),
      relevance:s('Real-time systems across devices: identity, persistent application data, control messages and media delivery.', '인증·영속 데이터·제어 메시지·미디어 전송을 연결하는 멀티디바이스 실시간 시스템 경험.'),
      stack:c.work.nodamen.patron.stack,
      steps:[
        {title:s('01 / Two screens, one experience','01 / 두 화면, 하나의 경험'),screen:'patron-home',body:s('The phone chooses an artwork while the TV displays it. The backend connects those two roles. Use the remote below: the artwork changes on the original wall-mounted TV, not a different demo device.', '휴대폰은 작품을 고르고 TV는 작품을 보여줍니다. 백엔드는 이 두 역할을 연결합니다. 아래 리모컨을 눌러 보세요. 다른 데모 기기가 아니라 실제 벽면 TV 안에서 화면이 바뀝니다.')},
        {title:s('02 / Identity and application data','02 / 인증과 서비스 데이터'),screen:'patron-collection',body:s('I built the Java/Spring Boot backend with JPA/Hibernate and OAuth2. The original collection screen shows the user-facing product; the engineering contribution is the authenticated service and data behind it.', 'Java·Spring Boot·JPA/Hibernate·OAuth2로 백엔드를 만들었습니다. 컬렉션 화면은 사용자에게 보이는 제품이며, 제가 맡은 일은 그 뒤의 인증된 서비스와 데이터입니다.')},
        {title:s('03 / Control is not media delivery','03 / 제어와 미디어 전송은 별개'),screen:'patron-home',body:s('A WebSocket service carries display-control commands from web and mobile clients. Artwork media is delivered through a CDN. Keeping the command path and media path distinct is the important system boundary behind a simple Next button.', '웹·모바일의 디스플레이 제어 명령은 WebSocket 서비스로, 작품 미디어는 CDN으로 전달합니다. 단순한 다음 버튼 뒤에서도 제어 경로와 미디어 경로는 구분되어야 합니다.')},
        {title:s('04 / What this room demonstrates','04 / 이 방에서 확인할 수 있는 것'),screen:'patron-collection',body:s('Next, Previous, Home and Power browse the supplied TV designs in this room. They do not pair with a real TV. The field notes distinguish the original product, the backend I built and this portfolio interaction.', '다음·이전·홈·전원으로 제공된 TV 화면을 살펴볼 수 있습니다. 실제 TV와 연결하지는 않습니다. 현장 노트에는 원래 제품, 제가 만든 백엔드, 포트폴리오 데모의 차이를 구분해 두었습니다.')},
      ],
    },
    mindsight: {
      purpose:s('A wellness app that connects mood check-ins, conversations with Jia and an activity journal.', '감정 기록, Jia와의 대화, 활동 일지를 연결하는 웰니스 앱입니다.'),
      ownership:s('The only backend engineer at Nodamen. I built this backend from scratch with NestJS and Prisma, including AI chat controls and Stripe payments.', 'Nodamen의 유일한 백엔드 엔지니어로 NestJS·Prisma 기반 백엔드를 처음부터 만들고 AI 대화 제어와 Stripe 결제를 구축했습니다.'),
      proof:s('Backend from scratch · AI chat + billing', '백엔드 신규 구축 · AI 대화와 결제'),
      relevance:s('Shipping an AI-backed product means owning moderation, usage limits and payment state—not only the model call.', 'AI 제품을 출시하려면 모델 호출뿐 아니라 필터·사용량 제한·결제 상태까지 책임져야 합니다.'),
      stack:c.work.nodamen.mindsight.stack,
      steps:[
        {title:s('01 / Start with the person','01 / 사용자부터 생각하기'),screen:'mind-mood',body:s('The two-axis mood wheel records a check-in; Jia offers conversation; Insight brings encouragement and an activity journal together. These supplied screens explain the product. My contribution was the backend supporting that experience.', '두 축의 감정 휠로 상태를 기록하고, Jia와 대화하며, Insight에서 응원과 활동 일지를 돌아봅니다. 제공된 화면은 제품 경험을 보여줍니다. 저는 그 경험을 지탱하는 백엔드를 맡았습니다.')},
        {title:s('02 / Before a message reaches AI','02 / 메시지가 AI에 도달하기 전에'),screen:'mind-chat',body:s('A chat request passes a moderation filter and a per-user quota before reaching OpenAI. The 9/10 counter in the design makes the limit visible. These are backend product rules, not a direct browser-to-model call.', '대화 요청은 검토 필터와 사용자별 할당량 검사를 통과한 뒤 OpenAI에 도달합니다. 디자인의 9/10 표시는 그 제한을 드러냅니다. 브라우저가 모델을 직접 부르는 것이 아니라 백엔드가 제품 규칙을 적용합니다.')},
        {title:s('03 / A product also needs billing','03 / 결제까지 이어지는 제품'),screen:'mind-insight',body:s('Stripe handles subscriptions and one-time payments. I integrated billing alongside the NestJS/Prisma service, rather than treating chat as an isolated prototype. The original Insight screen shows the wider experience beyond the conversation.', 'Stripe로 구독과 단건 결제를 처리했습니다. 대화를 독립된 시제품으로 두지 않고 NestJS·Prisma 서비스와 결제를 함께 구축했습니다. Insight 화면은 채팅 밖으로 이어지는 전체 경험을 보여줍니다.')},
        {title:s('04 / Where the evidence ends','04 / 데모의 범위를 분명하게'),screen:'mind-chat',body:s('You can browse the actual product designs here, including the mood wheel, Jia and Insight. No messages are sent to a live model, and no medical or retention outcomes are claimed. The notes describe the backend flow and my responsibilities.', '감정 휠·Jia·Insight의 실제 제품 디자인을 볼 수 있습니다. 라이브 모델에 메시지를 보내지 않으며 의료적 효과나 리텐션 수치를 주장하지 않습니다. 노트에는 백엔드 흐름과 담당 범위를 기록했습니다.')},
      ],
    },
    codehelper: {
      purpose:s('Local coding-interview practice with an AI interviewer, explicit hint costs and feedback after a solve.', '로컬 AI 면접관, 명확한 힌트 비용, 풀이 후 피드백을 갖춘 코딩 면접 연습 도구입니다.'),
      ownership:s('I designed the product, specification and API contract and wrote eight implementation briefs. Codex built the backend and Claude the frontend from those briefs; I did not hand-write every component.', '제품·명세·API 계약을 설계하고 구현 브리프 8개를 작성했습니다. 그 브리프로 Codex가 백엔드를, Claude가 프론트엔드를 만들었습니다. 모든 코드를 직접 작성한 것은 아닙니다.'),
      proof:s('75 built-in problems · 16 topics · no cloud account', '내장 문제 75개 · 주제 16개 · 클라우드 계정 불필요'),
      relevance:s('Specifying and evaluating AI-built systems: executable checks, clear acceptance criteria and honest attribution.', 'AI 기반 개발에서의 명세와 평가: 실행 가능한 검증, 명확한 인수 기준, 정확한 기여 범위.'),
      stack:'Python 3.12 · FastAPI · SQLite · React · TypeScript · Monaco · Ollama',
      steps:[
        {title:s('01 / Practice like an interview','01 / 면접처럼 연습하기'),body:s('I wanted clarification, deliberate hints and a review after solving—not just an answer generator. Clarification is free, syntax help costs 5 points, approach help 20, and revealing the solution ends the score. Everything runs on my PC.', '답만 생성하는 도구가 아니라 질문을 명확히 하고 힌트를 신중히 쓰며 풀이를 복기하고 싶었습니다. 문제 확인은 무료, 문법 도움은 5점, 접근법 도움은 20점이며 정답 공개 시 점수는 0이 됩니다. 모든 작업은 제 PC에서 실행됩니다.')},
        {title:s('02 / Execute, don’t trust arithmetic','02 / 모델의 계산 대신 실행 결과'),body:s('For generated problems, the local model writes a solution and a separate brute-force solution. Both run on every test; only matching results are accepted. Expected answers come from executed code, not the model’s arithmetic. Run example checks below for an illustrative output.', '생성 문제에는 해법과 별도의 완전 탐색 해법을 작성하게 합니다. 둘을 모든 테스트에서 실행해 결과가 일치할 때만 채택합니다. 예상 정답은 모델의 암산이 아닌 코드 실행에서 나옵니다. 아래 예시 검사는 설명용 출력입니다.')},
        {title:s('03 / Debug the evaluator, too','03 / 평가하는 AI도 검증하기'),body:s('The real model sometimes claimed Python dictionaries were unordered. More thinking did not fix it. A short Python 3.12 fact block at the end of the prompt corrected four of four observed runs; the case study preserves the limited scope of that check.', '실제 모델이 Python 딕셔너리에 순서가 없다고 답한 적이 있습니다. 사고량을 늘려도 해결되지 않았습니다. 프롬프트 끝에 Python 3.12 사실 블록을 넣자 관찰한 4회 모두 수정됐습니다. 사례 연구는 이 검증의 범위를 과장하지 않습니다.')},
        {title:s('04 / The specification is my work','04 / 제가 책임진 것은 명세와 기준'),body:s('The briefs define scoring, AI behavior, API boundaries and acceptance criteria. The local stack uses FastAPI, SQLite, Monaco and Ollama with gpt-oss:20b. The complete notes explain what I directed, what the agents implemented and how the outputs were checked.', '브리프에는 점수·AI 행동·API 경계·인수 기준이 들어 있습니다. 로컬 스택은 FastAPI·SQLite·Monaco·Ollama와 gpt-oss:20b입니다. 전체 노트에 제 설계, 에이전트의 구현, 결과 검증을 구분했습니다.')},
      ],
    },
    film: {
      purpose:s('An AI-assisted production studio that turns an esports player’s story into a documentary and Shorts.', 'e스포츠 선수의 이야기를 다큐멘터리와 Shorts로 만드는 AI 협업 제작 스튜디오입니다.'),
      ownership:s('Creator and director. I choose the stories, set production rules and review finished films. Claude handles showrunning, Codex technical work and local models specialist tasks.', '크리에이터이자 감독으로 이야기를 고르고 제작 규칙을 정하며 완성본을 검토합니다. Claude는 쇼러닝, Codex는 기술 작업, 로컬 모델은 전문 작업을 맡습니다.'),
      proof:s('Published films: TenZ · Sacy · Crashies', '공개 다큐멘터리: TenZ · Sacy · Crashies'),
      relevance:s('Directing an agent workflow with source checks, explicit handoffs and human editorial accountability.', '출처 검증·명확한 작업 인계·사람의 편집 책임을 갖춘 에이전트 워크플로 운영 경험.'),
      stack:'Claude Code · Codex · Ollama · Whisper · FFmpeg · local GPU',
      steps:[
        {title:s('01 / Research must have a source','01 / 리서치에는 출처가 필요하니까'),body:s('Local models extract dated events from collected pages and transcripts. Each event needs a quote that exists in its source; unmatched quotes are dropped. This makes research traceable before a script is written.', '로컬 모델이 수집한 페이지와 자막에서 날짜가 있는 사건을 추출합니다. 각 사건의 인용문이 원문에 실제로 있어야 하며 일치하지 않는 인용은 제외합니다. 대본 전에 리서치부터 추적 가능하게 만듭니다.')},
        {title:s('02 / Written handoffs, local tools','02 / 문서로 인계하고 로컬 도구로 제작'),body:s('Claude develops the story and briefs; Codex builds and renders from them. Local models handle transcripts, footage cataloguing, music and sound. FFmpeg turns a text plan into a film; the slate below is only a small illustration of those stages.', 'Claude가 이야기와 브리프를 만들고 Codex가 그에 따라 구현·렌더링합니다. 로컬 모델은 자막·영상 분류·음악·효과음을 맡습니다. FFmpeg가 텍스트 계획을 영상으로 만들며, 아래 슬레이트는 이 단계의 간단한 설명용 데모입니다.')},
        {title:s('03 / Automation needs a review loop','03 / 자동화에도 검토 루프가 필요해요'),body:s('Local Whisper flags narration errors so only the affected lines are repeated. Automated review checks cuts, speech and sound. I watch the finished film and send one batch of notes. Publishing is not the same thing as generating a file.', '로컬 Whisper로 내레이션 오류를 찾아 해당 문장만 다시 녹음합니다. 자동 검토는 컷·대사·사운드를 검사합니다. 저는 완성본을 보고 한 번에 피드백을 전달합니다. 파일 생성과 공개는 같은 단계가 아닙니다.')},
        {title:s('04 / Watch the actual result','04 / 실제 결과물 보기'),body:s('TenZ, Sacy and Crashies documentaries are public on History of Esports. The studio produces English films with Korean, Spanish and Portuguese subtitles. Open the field notes for direct film links, the full pipeline and the division of work; no audience-growth claims are made.', 'History of Esports에 TenZ·Sacy·Crashies 다큐멘터리가 공개되어 있습니다. 영어 영상에 한국어·스페인어·포르투갈어 자막을 제작합니다. 현장 노트에서 직접 영상 링크, 전체 파이프라인, 역할 분담을 볼 수 있습니다. 시청자 성장 수치는 주장하지 않습니다.')},
      ],
    },
  };
}
