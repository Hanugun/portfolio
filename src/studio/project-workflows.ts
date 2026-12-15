import type { DeskKey } from './desk-copy';
import { deskAssets } from './desk-markup';
import phoneConnect from '../ink/assets/patron-mobile-connect.jpg?url';
import phoneControl from '../ink/assets/patron-mobile-control.jpg?url';

export type Copy = readonly [string, string];
export type Region = readonly [number, number, number, number];
export interface Capture {
  image: string;
  alt: Copy;
  source: string;
  portrait?: boolean;
}
export interface WorkflowStep {
  id: string;
  label: Copy;
  title: Copy;
  caption: Copy;
  why: Copy;
  capture: Capture;
  focus?: Region;
  next?: string;
  hotspot?: Region;
  advance?: Region;
  companion?: Capture;
  video?: string;
}
export interface Workflow {
  title: Copy;
  mission: Copy;
  ownership: Copy;
  source: Copy;
  design?: string;
  steps: WorkflowStep[];
}
const capture = (image: string, alt: Copy, source: string, portrait = true): Capture => ({ image, alt, source, portrait });
const orta = (key: string, alt: Copy) => capture(deskAssets[`orta-${key}`], alt, `Supplied Orta capture · orta-${key}.png`);
const curizm = (key: string, alt: Copy) => capture(deskAssets[`curizm-${key}`], alt, `Curizm-Leo Figma · curizm-${key}`);
const mind = (key: string, alt: Copy) => capture(deskAssets[`mind-${key}`], alt, `Mindsight Figma · ${key}`);
const tv = (key: string, alt: Copy, object: number) => capture(`/workflows/patron-tv-${key}.webp`, alt, `Supplied Patron TV plan · image object ${object}`, false);
const remote = capture(phoneControl, ['Original Patron phone remote connecting to Samsung Q70 Series, with The Rocketeer artwork and playback controls.', 'Samsung Q70 Series에 연결 중인 상태와 The Rocketeer 작품, 재생 버튼이 있는 Patron 원본 휴대폰 화면.'], 'Supplied Patron Web/Mobile plan · connection in progress');
const playing = capture('/workflows/patron-phone-playing.webp', ['Original Patron phone player for The Rocketeer, with pause, next and playback timeline.', '일시 정지·다음 작품과 재생 막대가 있는 The Rocketeer의 Patron 원본 휴대폰 플레이어.'], 'Supplied Patron Web/Mobile plan · image object 572');
const code = capture(deskAssets.codehelper, ['Original CodeHelper Top K Frequent Elements problem, Python editor, test cases, score and priced help.', 'Top K Frequent Elements 문제, Python 편집기, 테스트, 점수와 도움 비용이 보이는 CodeHelper 원본 화면.'], 'CodeHelper running locally · original problem.jpg', false);

// Every product pixel comes from a supplied capture, supplied plan, or published
// film. Regions only move the inspection camera; they never alter the source.
// These are documented views, not invented before/after transaction screenshots.
export const workflows: Record<DeskKey, Workflow> = {
  orta: {
    title: ['A shop, through the seller’s eyes.', '판매자의 눈으로 보는 매장.'],
    mission: ['Follow an order, read the day’s sales, then trace a customer’s balance. Tap a marked area to look closer.', '주문과 하루 매출을 살펴보고 고객 잔액의 근거를 따라가 보세요. 표시된 부분을 누르면 자세히 볼 수 있습니다.'],
    ownership: ['Sole product engineer: offline sales, inventory, customer debt and append-only accounting.', '단독 제품 엔지니어로 오프라인 판매·재고·고객 부채와 추가 전용 회계를 개발했습니다.'],
    source: ['Original Orta captures with demo data. Each view shows its own recorded examples.', '예시 데이터가 담긴 Orta 원본 캡처입니다. 각 화면에 기록된 예시를 그대로 보여줍니다.'],
    steps: [
      { id:'sale', label:['Build the order','주문 구성'], title:['Eight shirts. One customer.','고객 한 명, 셔츠 여덟 장.'], caption:['Wholesale order: 8 × 245,000 = 1,960,000 UZS. The customer’s existing debt is visible before checkout.', '도매 주문 8 × 245,000 = 1,960,000 UZS. 결제 전에 고객의 기존 부채를 확인합니다.'], why:['The seller sees price, quantity and balance together. Finalization writes an immutable sale; a return must be a new record.', '판매자는 가격·수량·잔액을 한곳에서 확인합니다. 확정된 판매는 변경하지 않고 반품을 새 기록으로 남깁니다.'], capture:orta('sale',['Orta wholesale order for eight shirts, 1,960,000 UZS, with customer and checkout.', '고객과 결제 버튼이 있는 Orta 도매 주문: 셔츠 8장, 1,960,000 UZS.']), next:'today', hotspot:[55,72,36,12] },
      { id:'today', label:['Read today’s sales','오늘 매출 확인'], title:['Cash and debt are different numbers.','현금과 부채를 구분해서.'], caption:['This captured day has 3,960,000 UZS sold across three sales. Each row shows the payment split.', '이 캡처에는 판매 3건, 매출 3,960,000 UZS가 표시됩니다. 각 판매의 결제 구성을 확인할 수 있습니다.'], why:['Revenue, received cash and new debt are derived from sales and payments—not manually entered totals.', '매출·받은 현금·새 부채는 직접 입력한 합계가 아니라 판매와 결제 기록에서 계산됩니다.'], capture:orta('today',['Orta Today: sold amount, cash, new debt and individual sale rows.', 'Orta 오늘 화면: 매출, 현금, 새 부채와 개별 판매 기록.']), next:'customer', hotspot:[5,49,90,28] },
      { id:'customer', label:['Trace the balance','잔액의 근거 추적'], title:['600,000 owed. Here is why.','600,000의 부채, 그 근거까지.'], caption:['The original customer card shows 1,500,000 sold, 900,000 paid and 600,000 still owed.', '원본 고객 카드에는 판매 1,500,000, 결제 900,000, 미납 600,000이 표시됩니다.'], why:['Payments append records instead of rewriting a sale. Every remaining balance can be traced back to its source.', '결제는 판매를 덮어쓰지 않고 새 기록을 추가합니다. 남은 잔액의 근거를 추적할 수 있습니다.'], capture:orta('customer',['Orta customer card showing a 600,000 UZS balance and its source sales and payments.', '판매와 결제 근거 및 600,000 UZS 잔액을 표시한 Orta 고객 카드.']), next:'cargo', hotspot:[7,55,85,23] },
      { id:'cargo', label:['Receive incoming goods','입고 상품 확인'], title:['Stock starts before the shop shelf.','재고는 매장에 도착하기 전부터.'], caption:['One shipment is in transit. The supplied screen shows a 96 USD cargo charge and a receive-goods action.', '운송 중인 화물 한 건, 96 USD 운송비와 상품 수령 동작이 원본 화면에 표시됩니다.'], why:['Supplier prices, cargo currency and the exchange-rate snapshot stay distinct. Stock comes from movements.', '공급가·운송비 통화·당시 환율을 구분해 보관합니다. 재고는 입출고 기록에서 계산합니다.'], capture:orta('cargo',['Orta cargo screen with a shipment in transit and its 96 USD charge.', '운송 중인 화물과 96 USD 운송비가 있는 Orta 화물 화면.']), next:'sale', hotspot:[5,62,90,13] },
    ],
  },
  curizm: {
    title:['One artwork. Listen, read, ask.','하나의 작품을 듣고, 읽고, 묻다.'],
    mission:['Follow the original guide into subtitle mode, then open Curi’s artwork-specific conversation.', '원본 가이드에서 자막 모드와 작품에 관한 Curi 대화로 이어가 보세요.'],
    ownership:['Backend and multilingual content pipeline: descriptions → translations → narration → timed subtitles.', '백엔드와 다국어 콘텐츠 파이프라인: 작품 설명 → 번역 → 내레이션 → 타임코드 자막.'],
    source:['Original Curizm Figma screens · a captured workflow, not live audio or AI.', 'Curizm Figma 원본 화면의 흐름입니다. 실제 오디오 재생이나 AI 호출은 아닙니다.'],
    design:'https://www.figma.com/design/eucClkkNkW6affg7tGTd1V/Curizm-Leo?node-id=723-4418',
    steps:[
      {id:'guide',label:['Open the guide','가이드 열기'],title:['The actual artwork and its guide.','실제 작품과 그 해설.'],caption:['The red carriage, Korean title, guide timeline and Curi entry are all from the supplied design.', '빨간 객차 작품, 한국어 제목, 가이드 진행 막대와 Curi 진입점 모두 제공된 디자인입니다.'],why:['The backend keeps artwork, artist, language and generated media connected instead of maintaining unrelated copies.', '백엔드가 작품·작가·언어·생성 미디어를 연결해 서로 다른 복사본이 되지 않게 합니다.'],capture:curizm('player',['Original Curizm guide showing the red carriage artwork, audio controls and Ask Curi entry.', '빨간 객차 작품, 오디오 버튼과 Curi 진입점이 있는 Curizm 원본 가이드.']),next:'subtitles',hotspot:[6,9,88,50]},
      {id:'subtitles',label:['Read with subtitles','자막으로 감상'],title:['The words stay with the artwork.','작품과 함께 남는 해설.'],caption:['The original full-screen design overlays Korean narration on the same red carriage artwork.', '같은 빨간 객차 작품 위에 한국어 내레이션을 표시한 원본 전체 화면 디자인입니다.'],why:['Timed subtitles are another output of the same translation and narration pipeline—not a separate manually maintained story.', '타임코드 자막은 같은 번역·내레이션 파이프라인의 결과물입니다. 별개의 수작업 해설이 아닙니다.'],capture:curizm('subtitles',['Original Curizm full-screen red carriage artwork with Korean narration subtitles.', '빨간 객차 작품에 한국어 해설 자막을 겹친 Curizm 원본 전체 화면.']),next:'curi',hotspot:[4,88,92,8]},
      {id:'curi',label:['Ask about a work','작품에 대해 질문'],title:['An answer grounded in the work.','작품의 맥락을 담은 답변.'],caption:['This supplied Curi example asks about red shoes in an artwork and shows suggested follow-up questions. It is a different artwork example, not an invented answer to the carriage image.', '이 원본 Curi 예시는 작품 속 빨간 구두에 관한 답변과 후속 질문을 보여줍니다. 객차 그림의 답변으로 꾸민 것이 아닌 다른 작품 예시입니다.'],why:['Artwork context travels with the request, so the guide can answer about the work the visitor is viewing.', '요청에 작품 맥락을 함께 전달해 관람 중인 작품에 맞는 답변을 제공하도록 합니다.'],capture:curizm('curi',['Original Curi conversation about an artwork’s red shoes with suggested follow-up questions.', '작품 속 빨간 구두에 관한 대화와 추천 후속 질문이 있는 Curi 원본 화면.']),next:'guide',hotspot:[4,4,14,7]},
    ],
  },
  patron:{
    title:['From a phone to the wall.','휴대폰에서 벽의 TV로.'],
    mission:['Follow the original TV-pairing, gallery and playback designs. The phone and TV captures show their actual product controls.', '원본 TV 연결·갤러리·재생 디자인을 따라가 보세요. 휴대폰과 TV 캡처에서 실제 제품의 제어 방식을 확인할 수 있습니다.'],
    ownership:['Backend and real-time display control: Spring Boot, OAuth2, WebSocket and separate CDN media delivery.', 'Spring Boot·OAuth2·WebSocket 기반 백엔드와 실시간 디스플레이 제어, CDN 미디어 전송을 개발했습니다.'],
    source:['Original TV and Web/Mobile plans. Their TV and phone examples feature different artworks; this is a captured workflow, not a live connection.', 'TV·웹모바일 기획서 원본입니다. TV와 휴대폰의 예시 작품은 서로 다르며 실제 연결이 아닌 화면 흐름을 보여줍니다.'],
    steps:[
      {id:'pair',label:['Pair the TV','TV 연결'],title:['The TV provides the code.','연결 코드는 TV에서.'],caption:['The original TV displays its nine-digit pairing code. On the phone, the TV-connection screen accepts that code.', '원본 TV는 9자리 연결 코드를 표시합니다. 휴대폰의 TV 연결 화면에서 해당 코드를 입력합니다.'],why:['The backend associates the authenticated user with the intended display before routing remote commands.', '백엔드가 인증된 사용자와 대상 디스플레이를 연결한 뒤 원격 명령을 전달합니다.'],capture:tv('code',['Original Patron TV pairing screen with the example code 667 385 385.', '예시 코드 667 385 385를 표시한 Patron 원본 TV 연결 화면.'],437),companion:capture(phoneConnect,['Original Patron phone screen for entering the code displayed by the TV.', 'TV에 표시된 코드를 입력하는 Patron 원본 휴대폰 연결 화면.'],'Supplied Patron Web/Mobile plan · TV connection'),next:'browse',hotspot:[50,38,43,18]},
      {id:'browse',label:['Browse the gallery','갤러리 탐색'],title:['The home screen is a gallery.','홈 화면이 곧 갤러리.'],caption:['Beyond here, recently viewed works and exhibition choices are the actual TV home UI from the plan.', 'Beyond here 전시, 감상한 작품과 전시 선택은 기획서에 담긴 실제 TV 홈 UI입니다.'],why:['Artwork discovery and account-backed collections feed the display experience; the television is not just a video URL.', '작품 탐색과 계정별 컬렉션을 디스플레이 경험에 연결합니다. 단순히 영상 주소만 재생하는 TV가 아닙니다.'],capture:capture(deskAssets['patron-home'],['Original Patron TV home with Beyond here and recently viewed art.', 'Beyond here와 감상한 작품이 있는 Patron 원본 TV 홈.'],'Supplied Patron TV plan · original home',false),next:'artwork',hotspot:[30,17,60,49]},
      {id:'artwork',label:['Open an artwork','작품 열기'],title:['A work, its artist and its context.','작품과 작가, 그리고 맥락.'],caption:['Daily moment – The Night Sea #2 by 김정연, with its actual description and related works.', '김정연 작가의 Daily moment – The Night Sea #2, 원본 설명과 관련 작품입니다.'],why:['The catalogue carries artist and exhibition metadata into discovery and playback instead of treating every image as anonymous media.', '카탈로그가 작가와 전시 정보를 탐색·재생으로 전달합니다. 이미지를 익명 미디어로만 취급하지 않습니다.'],capture:tv('detail',['Original Patron artwork detail for Daily moment – The Night Sea #2 by 김정연.', '김정연 작가의 Daily moment – The Night Sea #2에 관한 Patron 원본 작품 상세.'],426),next:'playback',hotspot:[4,6,62,43]},
      {id:'playback',label:['Connect the remote','리모컨 연결'],title:['The controls reach the big screen.','큰 화면까지 이어지는 제어.'],caption:['The TV example plays 박서보’s Ecriture 150816. The separate mobile example shows The Rocketeer while connecting to Samsung Q70 Series.', 'TV 예시는 박서보의 Ecriture 150816입니다. 별도의 휴대폰 예시는 The Rocketeer에서 Samsung Q70 Series로 연결 중인 상태입니다.'],why:['WebSocket carries display commands while artwork media comes over CDN. Control and media are separate backend responsibilities.', 'WebSocket은 디스플레이 명령을, CDN은 작품 미디어를 전달합니다. 제어와 미디어의 역할을 구분합니다.'],capture:tv('playing',['Original Patron TV playback of Ecriture 150816 with timeline and playback controls.', '진행 막대와 재생 버튼이 있는 Ecriture 150816의 Patron 원본 TV 재생 화면.'],534),companion:remote,next:'queue',hotspot:[41,69,17,14],advance:[2,81,96,18]},
      {id:'queue',label:['See what plays next','다음 감상 목록'],title:['The next work is already waiting.','다음 작품도 바로 이어서.'],caption:['The original TV opens its upcoming-artwork queue over the same Ecriture painting. The phone’s full playback design includes pause, skip and time until the next work.', '같은 Ecriture 작품 위에 다음 감상 목록이 열리는 원본 TV 화면입니다. 휴대폰의 전체 재생 디자인에는 일시 정지·건너뛰기·다음 작품까지 남은 시간이 있습니다.'],why:['A playback session needs an ordered queue and state, not only a selected image. Those commands must keep targeting the right display.', '재생 세션에는 선택한 이미지뿐 아니라 순서 있는 목록과 상태가 필요합니다. 명령은 계속 올바른 디스플레이로 전달되어야 합니다.'],capture:tv('queue',['Original Patron TV upcoming-artwork queue over Ecriture 150816.', 'Ecriture 150816 위에 이어지는 감상 목록을 표시한 Patron 원본 TV 화면.'],549),companion:playing,next:'collection',hotspot:[3,51,93,31]},
      {id:'collection',label:['Return to a collection','컬렉션으로 돌아가기'],title:['A gallery you can return to.','다시 찾을 수 있는 나의 갤러리.'],caption:['The supplied TV library shows saved exhibitions and a personal collection.', '원본 TV 보관함에서 저장한 전시와 개인 컬렉션을 확인할 수 있습니다.'],why:['Collections and account state persist beyond a remote session; real-time commands operate on top of that catalogue.', '컬렉션과 계정 상태는 리모컨 세션이 끝나도 유지됩니다. 실시간 제어는 이 카탈로그를 바탕으로 작동합니다.'],capture:capture(deskAssets['patron-collection'],['Original Patron saved-exhibition and personal-collection TV view.', '저장한 전시와 개인 컬렉션이 있는 Patron 원본 TV 화면.'],'Supplied Patron TV plan · original collection',false),next:'pair',hotspot:[5,17,43,55]},
    ],
  },
  mindsight:{
    title:['A conversation, and a place to reflect.','대화하고, 마음을 돌아보는 공간.'],
    mission:['Enter Jia from Insight, inspect the real usage limit, then look at the mood-reflection screen.', 'Insight에서 Jia로 이동해 실제 사용량 표시를 살펴보고, 감정 회고 화면을 확인해 보세요.'],
    ownership:['Wellness backend: per-user message limits, moderation, subscriptions and one-time Stripe payments.', '웰니스 백엔드의 사용자별 메시지 한도·모더레이션·구독과 Stripe 단건 결제를 개발했습니다.'],
    source:['Original Mindsight Figma screens · captured conversation, 9/10 usage and post-activity reflection.', 'Mindsight Figma 원본의 대화·9/10 사용량·활동 후 감정 회고입니다.'],
    design:'https://www.figma.com/design/u47cPeRWA53S47kRl6DoCi/mindsight',
    steps:[
      {id:'insight',label:['Open Insight','Insight 열기'],title:['More than a chat history.','대화 기록 그 이상.'],caption:['The original Insight screen brings an encouragement sticker and the activity journal together.', '원본 Insight 화면은 응원 스티커와 활동 일지를 한곳에 모읍니다.'],why:['The product connects conversations and activities to reflection, while the backend keeps each user’s records separate.', '대화와 활동을 회고로 연결하고, 백엔드는 사용자별 기록을 구분해 관리합니다.'],capture:mind('insight',['Original Mindsight Insight with Together sticker, activity journal and bottom navigation.', 'Together 응원 스티커, 활동 일지와 하단 탐색이 있는 Mindsight 원본 Insight 화면.']),next:'jia',hotspot:[65,88,16,10]},
      {id:'jia',label:['Talk with Jia','Jia 대화'],title:['The real conversation screen.','실제 대화 화면.'],caption:['The supplied design shows a user’s message, Jia’s reply indicator and a 9/10 counter. Inspect the counter without generating a replacement answer.', '원본 디자인에는 사용자 메시지, Jia 응답 대기 표시와 9/10 카운터가 있습니다. 새 답변을 꾸미지 않고 실제 한도 표시를 살펴보세요.'],why:['Requests pass moderation and per-user limits before generation. The interface makes remaining usage visible.', '생성 전에 모더레이션과 사용자별 한도를 확인합니다. 화면에서도 남은 사용량을 확인할 수 있습니다.'],capture:mind('chat',['Original Jia chat with its supplied user message, reply indicator, keyboard and 9/10 quota.', '원본 사용자 메시지, 응답 대기, 키보드와 9/10 한도가 있는 Jia 채팅.']),next:'reflection',hotspot:[71,59,15,7]},
      {id:'reflection',label:['Reflect on the feeling','감정 돌아보기'],title:['“How do you feel now that you’re done?”','“마친 뒤, 지금 기분은 어떤가요?”'],caption:['This is the supplied post-activity reflection screen, not an invented initial check-in. Its original wheel has Upset selected.', '제공된 활동 후 회고 화면입니다. 임의로 만든 최초 체크인이 아니며 원본 감정 휠에는 Upset이 선택되어 있습니다.'],why:['Energy and emotional valence provide two dimensions for reflection; the backend records the user’s choice.', '에너지와 긍정·부정의 두 축으로 감정을 돌아보고, 백엔드는 사용자의 선택을 기록합니다.'],capture:mind('mood',['Original post-activity mood reflection with Upset selected and Continue button.', 'Upset 선택과 Continue 버튼이 있는 활동 후 감정 회고 원본 화면.']),next:'insight',hotspot:[5,84,90,10]},
    ],
  },
  codehelper:{
    title:['The actual local interview workspace.','실제 로컬 면접 연습 공간.'],
    mission:['Look closer at the original problem, Python editor, test cases and the price of each kind of help.', '원본 문제·Python 편집기·테스트와 도움 종류별 비용을 자세히 살펴보세요.'],
    ownership:['Product design, specification and API contract. Codex built the backend and Claude the frontend from my briefs.', '제품 설계·명세와 API 계약을 작성했습니다. 제 작업 지시서로 Codex가 백엔드, Claude가 프론트엔드를 구현했습니다.'],
    source:['Original local-app capture. The detail camera magnifies the existing screen, not a live code runner.', '로컬 앱의 원본 캡처입니다. 상세 보기는 기존 화면을 확대하며 실제 코드 실행은 아닙니다.'],
    steps:[
      {id:'problem',label:['Read the problem','문제 읽기'],title:['Top K Frequent Elements.','Top K Frequent Elements.'],caption:['The real task asks for the k most frequent distinct integers. Its examples and Python starter are the original app.', '실제 문제는 가장 자주 등장하는 서로 다른 정수 k개를 구하는 것입니다. 예제와 Python 초기 코드는 원본 앱 그대로입니다.'],why:['Problems are validated by running reference and brute-force implementations before they reach the practice screen.', '문제를 연습 화면에 제공하기 전에 기준 풀이와 완전 탐색 풀이를 실행해 검증합니다.'],capture:code,focus:[0,15,41,83],next:'editor',hotspot:[1,16,38,79]},
      {id:'editor',label:['Inspect the editor','편집기 살펴보기'],title:['Python, in the real workspace.','실제 작업 공간의 Python.'],caption:['The Python starter is Solution.topKFrequent, with separate Run and Submit actions.', 'Python 초기 코드는 Solution.topKFrequent이며 Run과 Submit을 구분합니다.'],why:['The specification separates the problem, agreed tests and coding workspace so that acceptance criteria stay clear.', '문제·합의한 테스트·코딩 공간을 명세에서 분리해 통과 기준을 명확히 유지했습니다.'],capture:code,focus:[40,16,59,53],next:'tests',hotspot:[41,16,57,51]},
      {id:'tests',label:['Inspect the tests','테스트 살펴보기'],title:['Examples have concrete expected values.','기대값이 명확한 예제.'],caption:['The original first case is nums = [7,4,7,9,4,7,2], k = 2, expected [7,4]. Run is free; Submit checks hidden cases.', '원본 첫 예제는 nums = [7,4,7,9,4,7,2], k = 2, 기대값 [7,4]입니다. Run은 무료이며 Submit은 숨겨진 예제도 검사합니다.'],why:['Expected results come from executable reference code, not a language model’s arithmetic.', '기대값은 언어 모델의 암산이 아니라 실제 기준 코드 실행으로 얻습니다.'],capture:code,focus:[40,67,59,32],next:'help',hotspot:[41,68,57,29]},
      {id:'help',label:['See the cost of help','도움 비용 확인'],title:['The price is on the button.','버튼에 적힌 도움 비용.'],caption:['The real UI shows Clarify free, Syntax help −5, Approach help −20, and Show solution. The score shown is the capture’s 100.', '실제 UI의 Clarify 무료, Syntax help −5, Approach help −20과 Show solution입니다. 표시된 점수 100은 원본 캡처의 값입니다.'],why:['Clarification is free; larger hints cost more points, making each request a deliberate practice decision.', '명확화는 무료이고 더 큰 힌트에는 더 많은 점수가 들어가므로 도움을 의식적으로 선택합니다.'],capture:code,focus:[33,5,67,12],next:'problem',hotspot:[34,6,62,9]},
    ],
  },
  film:{
    title:['The studio’s work. The actual films.','스튜디오가 만든 실제 영화.'],
    mission:['Choose a player. Watch the finished documentary, from the studio’s published channel.', '선수를 고르고 스튜디오 채널에 공개된 완성본을 감상해 보세요.'],
    ownership:['Creator and director: I choose the players, set the agents’ rules, discuss each story and review the finished film.', '제작자 겸 감독으로 선수를 고르고 에이전트의 규칙을 정하며, 이야기와 완성본을 검토합니다.'],
    source:['Original documentaries published by History of Esports.', 'History of Esports에 공개된 원본 다큐멘터리입니다.'],
    steps:[
      {id:'tenz',label:['TenZ','TenZ'],title:['The Story of TenZ, Day One to T1','The Story of TenZ, Day One to T1'],caption:['The published TenZ documentary. Open the real player to watch the finished result.', '공개된 TenZ 다큐멘터리입니다. 실제 플레이어에서 완성본을 감상할 수 있습니다.'],why:['Research → script → narration → picture → sound → human review → publication. I direct; agents and local tools handle the repeated production work.', '리서치 → 대본 → 내레이션 → 화면 → 사운드 → 사람의 검토 → 공개. 제작 방향은 제가 정하고 반복 작업은 에이전트와 로컬 도구가 처리합니다.'],capture:capture(deskAssets.film,['Original published TenZ documentary artwork.', '공개된 TenZ 다큐멘터리 원본 아트워크.'],'Published TenZ film',false),video:'eQlKp99p5rg',next:'sacy'},
      {id:'sacy',label:['Sacy','Sacy'],title:['From League Substitute to VALORANT Champion','From League Substitute to VALORANT Champion'],caption:['The actual Sacy documentary, published on the same channel.', '같은 채널에 공개된 실제 Sacy 다큐멘터리입니다.'],why:['The same local production pipeline supports another researched story, with one human review before publication.', '같은 로컬 제작 파이프라인으로 다른 선수의 이야기를 만들고 공개 전에 사람이 검토합니다.'],capture:capture('https://i.ytimg.com/vi/orqD7ukqxwY/hqdefault.jpg',['Published Sacy documentary thumbnail.', '공개된 Sacy 다큐멘터리 썸네일.'],'Published Sacy film',false),video:'orqD7ukqxwY',next:'crashies'},
      {id:'crashies',label:['Crashies','Crashies'],title:['Masters Champion With No Crowd','Masters Champion With No Crowd'],caption:['The published Crashies documentary: another story made with the same local production pipeline.', '같은 로컬 제작 파이프라인으로 완성한 Crashies의 공개 다큐멘터리입니다.'],why:['Human viewing notes become reusable checks, so a production mistake is caught automatically on later films.', '사람이 시청하며 발견한 문제를 재사용 가능한 검사로 만들어 다음 영상에서 자동으로 잡도록 합니다.'],capture:capture('https://i.ytimg.com/vi/uqwVSIbaRqQ/hqdefault.jpg',['Published Crashies documentary thumbnail.', '공개된 Crashies 다큐멘터리 썸네일.'],'Published Crashies film',false),video:'uqwVSIbaRqQ',next:'tenz'},
    ],
  },
};
