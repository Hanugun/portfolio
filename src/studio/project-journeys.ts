import type { DeskKey } from './desk-copy';
import type { Copy, Region } from './project-workflows';

export interface JourneyStage {
  screen: string;
  label: Copy;
  detail: Copy;
  action?: Copy;
  target?: Region;
}
export interface Journey {
  id: string;
  label: Copy;
  goal: Copy;
  result: Copy;
  built: Copy;
  pipeline: readonly Copy[];
  stages: readonly JourneyStage[];
}
const stage = (screen: string, label: Copy, detail: Copy, action?: Copy, target?: Region): JourneyStage => ({ screen, label, detail, action, target });

// Tasks have their own beginning and end. Optional capabilities never become
// fictitious consequences of the previous task. Regions mark real controls;
// a change of example uses the labelled guide button, not an invented hotspot.
export const journeys: Record<DeskKey, readonly Journey[]> = {
  orta: [
    {
      id:'sell', label:['Make a sale','판매하기'], goal:['Sell eight shirts. Get paid in part.','셔츠 8장을 팔고, 일부만 결제받기.'],
      result:['The sale is saved. Cash received and money still owed stay separate—not a single misleading “paid” total.','판매가 저장됐습니다. 받은 현금과 남은 외상은 하나의 ‘결제 완료’ 금액으로 뭉개지지 않습니다.'],
      built:['I built the sale, stock and customer-balance model, with offline writes and retry-safe sync. Finalized accounting stays auditable.','판매·재고·고객 잔액 모델과 오프라인 기록, 재시도에 안전한 동기화를 개발했습니다. 확정된 회계 기록은 추적할 수 있습니다.'],
      pipeline:[['Sale','판매'],['Stock movement','재고 이동'],['Cash + debt','현금 + 외상']],
      stages:[
        stage('sale',['Start','시작'],['A customer is selected. The order is empty. Start by adding a product.','고객은 선택됐고 주문은 비어 있습니다. 상품부터 추가해 보세요.'],['Tap “Add product”','‘상품 추가’ 누르기'],[11,75,61,8]),
        stage('picker',['Choose','상품'],['Polo shirts cost 245,000 UZS each, four to a pack. Stock and price are visible before you commit.','폴로 셔츠는 장당 245,000 UZS, 한 묶음에 4장입니다. 담기 전에 재고와 가격을 확인합니다.'],['Choose the polo shirts','폴로 셔츠 선택'],[8,20,84,13]),
        stage('line',['Quantity','수량'],['One pack: four shirts, 980,000 UZS. Add one more pack to fulfil the order.','한 묶음은 4장, 980,000 UZS입니다. 주문에 맞춰 한 묶음을 더 담아 보세요.'],['Tap + for one more pack','+로 한 묶음 더 담기'],[41,56,9,7]),
        stage('two-packs',['Review','확인'],['Eight shirts now total 1,960,000 UZS. The seller can verify the quantity and amount together.','8장의 합계는 1,960,000 UZS입니다. 판매자가 수량과 금액을 함께 확인합니다.'],['Go to checkout','결제로 이동'],[55,74,35,9]),
        stage('checkout',['Payment','결제'],['The customer is not paying in full. Choose partial payment rather than marking the whole sale as paid.','고객이 전액을 내지 않습니다. 완납 처리 대신 부분 결제를 선택합니다.'],['Choose partial payment','부분 결제 선택'],[35,56,25,7]),
        stage('partial',['Split','구분'],['The captured payment form separates money received from the remaining balance. Save the sale to record both.','결제 양식에서 받은 돈과 남은 잔액을 구분합니다. 판매를 저장해 둘 다 기록합니다.'],['Save this sale','판매 저장'],[47,88,44,9]),
        stage('today',['Saved','저장'],['Back on Today, the completed sale is recorded. The order, payment and remaining balance stay connected.','오늘 화면으로 돌아오면 완료한 판매가 기록돼 있습니다. 여기까지가 한 건의 판매 흐름입니다.']),
      ],
    },
    {
      id:'accounts', label:['Read the accounts','장부 보기'], goal:['Sales are not the same as cash.','매출과 현금은 다릅니다.'],
      result:['The owner gets a daily view; the customer ledger explains an individual balance. Each answers a different question.','소유주는 일일 현황을, 고객 장부에서는 개별 잔액의 근거를 확인합니다. 서로 다른 질문에 답하는 화면입니다.'],
      built:['I separated sales, cash received and customer debt, deriving balances from accounting events instead of editable totals.','판매·현금 수납·고객 부채를 구분하고, 수정 가능한 합계 대신 회계 이벤트에서 잔액을 계산하도록 개발했습니다.'],
      pipeline:[['Accounting events','회계 이벤트'],['Daily totals','일일 합계'],['Customer balance','고객 잔액']],
      stages:[
        stage('report',['Owner report','소유주 보고서'],['Read sales and receipts separately. Then inspect a separate customer-ledger example—not the customer from the sale walkthrough.','매출과 수납을 나눠 확인합니다. 다음은 판매 체험의 고객이 아닌, 별도 고객 장부 예시입니다.'],['Inspect a customer ledger','고객 장부 예시 보기']),
        stage('customer',['Customer ledger','고객 장부'],['The ledger puts transactions and the unpaid balance in one place, so the number has an explanation.','거래 내역과 미수 잔액을 한곳에 표시해 숫자의 근거를 확인합니다.']),
      ],
    },
    {
      id:'stock', label:['Receive stock','입고 보기'], goal:['Find the shipment. Check the receipt.','배송을 찾고, 입고 내용을 확인하기.'],
      result:['The receipt form is the last supplied state. You can inspect quantities and cost, but this portfolio does not invent a successful receipt.','제공된 캡처는 입고 양식까지입니다. 수량과 원가를 확인할 수 있으며, 입고 완료 화면을 꾸며내지 않았습니다.'],
      built:['I modelled inventory as stock movements, keeping incoming goods distinct from the quantity already available to sell.','재고를 이동 기록으로 모델링해 입고 예정 상품과 지금 판매할 수 있는 수량을 구분했습니다.'],
      pipeline:[['Shipment','배송'],['Receipt','입고'],['Stock movement','재고 이동']],
      stages:[
        stage('cargo',['Shipment','배송'],['Start with goods in transit. Open its receipt to check what is arriving.','이동 중인 상품에서 시작합니다. 입고 양식을 열어 도착할 상품을 확인합니다.'],['Open “Receive”','‘입고’ 열기'],[11,64,27,9]),
        stage('receive',['Receipt','입고'],['Review the original receipt form. No “received” action is simulated without its real result screen.','원본 입고 양식을 확인합니다. 실제 결과 캡처가 없어 ‘입고 완료’를 흉내 내지는 않습니다.']),
      ],
    },
  ],
  curizm: [
    {
      id:'listen', label:['Follow a guide','해설 따라가기'], goal:['Keep up with a museum audio guide.','미술관 오디오 해설, 놓치지 않고 따라가기.'],
      result:['The same artwork stays in view as captions turn on. The full transcript is available separately in the source archive.','자막을 켜도 같은 작품이 화면에 남습니다. 전체 대본은 원본 자료 모음에서 따로 확인할 수 있습니다.'],
      built:['I built audio processing and caption handling so a guide could be delivered as more than a sound file.','해설을 음성 파일 이상의 경험으로 전달하도록 오디오 처리와 자막 기능을 개발했습니다.'],
      pipeline:[['Guide audio','해설 음성'],['Caption processing','자막 처리'],['Player + text','재생기 + 텍스트']],
      stages:[
        stage('guide',['Listen','듣기'],['Start in the guide player. Open the artwork full-screen, then turn captions on without leaving the image.','해설 재생기에서 시작합니다. 작품을 전체 화면으로 열고 이미지를 유지한 채 자막을 켜 보세요.'],['Open the artwork full-screen','작품 전체 화면으로 보기'],[5,9,90,52]),
        stage('artwork',['Full-screen','전체 화면'],['The artwork fills the player. Use CC at the top to bring the narration into view as captions.','작품을 크게 감상합니다. 위의 CC를 눌러 해설을 자막으로 표시해 보세요.'],['Tap CC to turn captions on','CC로 자막 켜기'],[77,1,8,5]),
        stage('subtitles',['Captions','자막'],['Captions stay beside the image instead of replacing it with a long text view.','긴 텍스트 화면으로 바꾸지 않고 이미지 곁에서 자막을 읽습니다.']),
      ],
    },
    {
      id:'ask', label:['Ask about the art','작품 질문하기'], goal:['Turn an artwork into a conversation.','작품 감상에서 질문으로.'],
      result:['Curi keeps the artwork context beside the question and answer. This is the captured answer, not a generated portfolio reply.','Curi는 질문과 답변 곁에 작품의 맥락을 유지합니다. 포트폴리오에서 생성한 답이 아닌 실제 디자인의 답변입니다.'],
      built:['I connected GPT-powered questions to the artwork context and the guide, rather than making a disconnected general-purpose chat.','작품 맥락·해설과 GPT 기반 질문을 연결해 일반 채팅과 다른 감상 경험을 개발했습니다.'],
      pipeline:[['Artwork context','작품 맥락'],['Curi question','Curi 질문'],['Contextual answer','맥락 있는 답변']],
      stages:[
        stage('curi',['Ask','질문'],['Curi opens with the artwork still visible. Follow the provided example to its captured answer.','작품이 보이는 상태로 Curi를 엽니다. 제공된 질문 예시에서 실제 답변 화면으로 이어집니다.'],['Read Curi’s answer','Curi 답변 읽기']),
        stage('answer',['Answer','답변'],['The answer is anchored to the work the visitor was looking at—not an empty, unrelated chat window.','빈 채팅창으로 빠지는 대신, 감상하던 작품과 연결된 답변을 확인합니다.']),
      ],
    },
  ],
  patron: [
    {
      id:'pair', label:['Connect a TV','TV 연결'], goal:['One phone. One gallery on the wall.','휴대폰 하나로, 벽 위의 갤러리를.'],
      result:['A pairing code bridges the TV and its phone companion. The supplied connected gallery is the next product state.','연결 코드로 TV와 휴대폰을 연결합니다. 다음 제품 상태는 제공된 연결 후 갤러리 화면입니다.'],
      built:['I built OAuth2 device pairing and WebSocket display control: the phone can address the right screen without a TV keyboard.','OAuth2 기기 연결과 WebSocket 화면 제어를 개발해 TV 키보드 없이 휴대폰으로 해당 화면을 제어하도록 했습니다.'],
      pipeline:[['Phone pairing','휴대폰 연결'],['OAuth2 + WebSocket','OAuth2 + WebSocket'],['TV gallery','TV 갤러리']],
      stages:[
        stage('pair',['Pair','연결'],['The TV shows a pairing code; the companion phone accepts it. This is a walkthrough, not a live connection to your TV.','TV에 연결 코드가 뜨고 휴대폰 앱에서 입력합니다. 실제 TV에 연결하는 기능이 아닌 제품 체험입니다.'],['See the connected gallery','연결 후 갤러리 보기']),
        stage('browse',['Connected','연결됨'],['The TV becomes a browsable artwork gallery. Choose “Play artwork” above to explore its playback controls.','TV가 작품을 탐색하는 갤러리가 됩니다. 위의 ‘작품 재생’에서 재생·제어 흐름을 살펴보세요.']),
      ],
    },
    {
      id:'play', label:['Play artwork','작품 재생'], goal:['Choose art. Control what plays next.','작품을 고르고, 다음 재생을 제어하기.'],
      result:['Artwork selection, phone playback and the TV queue are parts of one display-control system. Source plans use different sample artworks.','작품 선택·휴대폰 재생·TV 대기열이 하나의 화면 제어 시스템을 이룹니다. 원본 설계에는 서로 다른 예시 작품이 사용됩니다.'],
      built:['I built the display-control channel and CDN-backed media delivery, separating remote commands from the media stream.','원격 제어 명령과 미디어 스트림을 분리한 화면 제어 채널과 CDN 기반 미디어 전달을 개발했습니다.'],
      pipeline:[['Phone command','휴대폰 명령'],['Display channel','화면 제어 채널'],['CDN → TV','CDN → TV']],
      stages:[
        stage('artwork',['Choose','선택'],['Start from an artwork’s details. Continue to the supplied phone-and-TV playback example.','작품 상세에서 시작합니다. 제공된 휴대폰·TV 재생 예시로 이어집니다.'],['See phone + TV playback','휴대폰·TV 재생 보기']),
        stage('playback',['Play','재생'],['The phone carries pause and next; the television keeps the artwork full-screen.','일시 정지·다음 재생은 휴대폰에서, 전체 화면 작품은 TV에서 보여줍니다.'],['Inspect the TV queue','TV 재생 대기열 보기'],[2,81,96,18]),
        stage('queue',['Up next','다음 재생'],['The queue makes the upcoming sequence visible instead of hiding it behind a single next button.','다음 버튼 하나에 숨기지 않고 앞으로 재생할 순서를 보여줍니다.']),
      ],
    },
    {
      id:'collect', label:['Collections','컬렉션'], goal:['Give artworks a home beyond playback.','재생이 끝나도 작품을 모아두기.'],
      result:['A collection groups artwork independently of the currently playing queue.','현재 재생 대기열과 별개로 작품을 컬렉션에 묶습니다.'],
      built:['The product combines authenticated accounts, artwork media and display control instead of treating the TV as an isolated slideshow.','계정 인증·작품 미디어·화면 제어를 연결해 TV를 단순한 독립 슬라이드쇼 이상으로 만들었습니다.'],
      pipeline:[['Account','계정'],['Artwork collection','작품 컬렉션'],['Display','화면']],
      stages:[stage('collection',['Collection','컬렉션'],['Inspect the original saved-collection design. This is separate from the playback queue.','원본의 저장된 컬렉션 디자인입니다. 재생 대기열과는 별개입니다.'])],
    },
  ],
  mindsight: [
    {
      id:'reflect', label:['Save a reflection','감정 회고 저장'], goal:['Finish the activity. Save how you feel.','활동을 마치고, 지금의 감정을 저장하기.'],
      result:['The review is saved. A completed activity now has a feeling and structured context attached to it.','회고를 저장했습니다. 완료한 활동에 감정과 구체적인 맥락이 연결됩니다.'],
      built:['I built the wellness backend connecting activity records and user history, alongside conversation limits, moderation and Stripe payments.','활동 기록과 사용자 이력을 연결하는 웰니스 백엔드, 대화 한도·모더레이션과 Stripe 결제를 개발했습니다.'],
      pipeline:[['Completed activity','활동 완료'],['Mood + context','감정 + 맥락'],['Saved review','회고 저장']],
      stages:[
        stage('completed',['Finish','완료'],['The training sessions are complete. Check in before leaving so the activity has more context than a timer.','트레이닝 세션을 마쳤습니다. 시간 기록만 남기지 않도록 나가기 전에 감정을 확인합니다.'],['Tap “Start” to check in','‘Start’ 눌러 회고 시작'],[5,84,90,8]),
        stage('mood-positive',['Feeling','감정'],['The source example has “Satisfied” selected. Continue to describe what changed.','원본 예시에는 Satisfied가 선택돼 있습니다. 이어서 어떤 변화가 있었는지 기록합니다.'],['Continue with this feeling','이 감정으로 계속'],[5,84,90,8]),
        stage('changes-positive',['Context','맥락'],['The selected changes add detail to the feeling. Continue to save this review.','선택한 변화로 감정에 구체적인 맥락을 더합니다. 계속 눌러 회고를 저장합니다.'],['Save the review','회고 저장'],[5,84,90,8]),
        stage('saved',['Saved','저장'],['“Your review has been saved.” A clear confirmation closes the activity’s reflection.','Your review has been saved라는 확인과 함께 활동에 대한 감정 회고를 마칩니다.']),
      ],
    },
    {
      id:'jia', label:['Jia’s guardrails','Jia 사용 한도'], goal:['Make an AI limit understandable.','AI 사용 한도를 이해할 수 있게.'],
      result:['A clear limit state explains why the composer is disabled. Waiting and exhausted allowance are different product states, not arbitrary errors.','명확한 한도 화면으로 입력할 수 없는 이유를 설명합니다. 응답 대기와 한도 소진은 서로 다른 제품 상태입니다.'],
      built:['I built per-user message limits and moderation before generation, with conversation history and Stripe subscriptions and one-time payments.','생성 전 사용자별 메시지 한도·모더레이션, 대화 이력과 Stripe 구독·단건 결제를 개발했습니다.'],
      pipeline:[['User allowance','사용자 한도'],['Moderation','모더레이션'],['Generation','응답 생성']],
      stages:[
        stage('jia',['Waiting','응답 대기'],['A request is in flight with 9/10 remaining. Compare the separate zero-allowance design to see the boundary—not a jump through ten invented messages.','9/10이 남은 응답 대기 화면입니다. 메시지 열 개를 꾸며내지 않고, 별도의 한도 소진 디자인과 비교합니다.'],['Compare the daily-limit state','일일 한도 소진과 비교']),
        stage('limit',['Limit','한도'],['At 0/10 the composer is disabled and the app explains when to return. The placeholder answer is the original design copy.','0/10에서는 입력을 막고 다시 이용할 시점을 안내합니다. 임시 답변 문구는 원본 디자인 그대로입니다.']),
      ],
    },
    {
      id:'history', label:['Find past work','지난 기록 찾기'], goal:['Close the chat, not the record.','대화를 닫아도, 기록은 남도록.'],
      result:['Conversation history is grouped by time and type so a user can return to it later.','대화를 시간·종류별로 구분해 나중에 다시 찾을 수 있습니다.'],
      built:['I built per-user conversation history rather than keeping an AI session only in the current view.','AI 대화가 현재 화면에서만 존재하지 않도록 사용자별 대화 이력을 개발했습니다.'],
      pipeline:[['Conversation','대화'],['User history','사용자 이력'],['Revisit','다시 찾기']],
      stages:[stage('history',['History','이력'],['The original history groups free conversations and practice plans into Today and Last 7 days.','원본 이력은 자유 대화·연습 계획을 Today와 Last 7 days로 구분합니다.'])],
    },
  ],
  codehelper: [
    {
      id:'study', label:['Practise a question','문제 연습'], goal:['Stop choosing. Start solving.','고르는 대신, 바로 풀기.'],
      result:['Choose topics and difficulty, draw a real question, then work through its examples and starter code. No scores or private history are used.','주제·난이도를 고르고 실제 문제를 뽑아 예제와 초기 코드로 연습합니다. 점수나 개인 이력은 사용하지 않습니다.'],
      built:['I designed the product, specification and API contract, then directed Codex and Claude’s implementation. In the local app, generated problems must pass reference and brute-force checks; accepted solutions get a complexity review.','제품·명세·API 계약을 설계하고 Codex·Claude의 구현을 지시했습니다. 실제 앱에서는 AI 생성 문제를 기준 풀이와 완전 탐색 풀이로 검증하고, 정답 제출 후 복잡도를 검토합니다.'],
      pipeline:[['Specification + contract','명세 + API 계약'],['Executable validation','코드 실행으로 검증'],['Local AI feedback','로컬 AI 피드백']],
      stages:[stage('problem',['Practise','연습'],['Draw a weighted question directly in the workspace, inspect its examples and write from the real starter. The local app adds execution, hidden tests and progressive AI help; these are explained, not faked here.','작업 공간에서 가중치로 문제를 뽑고 예제·실제 초기 코드로 연습합니다. 로컬 앱의 코드 실행·숨겨진 테스트·단계별 AI 도움은 설명으로 소개하며 여기서 흉내 내지 않습니다.'],['Draw another question','다른 문제 뽑기'])],
    },
  ],
  film: ['tenz','sacy','crashies'].map((screen,index) => ({
    id:screen, label:[[ 'TenZ','TenZ'],['Sacy','Sacy'],['Crashies','Crashies']][index] as Copy,
    goal:['From researched story to published film.','리서치한 이야기에서 공개 영화까지.'],
    result:['Watch the published film—not a simulated production preview.','제작 미리보기를 흉내 낸 화면이 아닌, 실제 공개 영화를 감상합니다.'],
    built:['I choose the player, direct the story and review the finished film. Agents and local tools carry the repeatable research, narration, picture and sound pipeline.','선수 선정·이야기 방향과 완성본 검토를 맡습니다. 리서치·내레이션·화면·사운드의 반복 제작은 에이전트와 로컬 도구로 처리합니다.'],
    pipeline:[['Research + script','리서치 + 대본'],['Narration + edit','내레이션 + 편집'],['Human review','사람의 검토']],
    stages:[stage(screen,['Watch','감상'],[['The TenZ documentary, published on History of Esports.','History of Esports에 공개된 TenZ 다큐멘터리.'],['Sacy’s move from League substitute to VALORANT champion.','리그 오브 레전드 후보 선수에서 발로란트 챔피언이 된 Sacy의 이야기.'],['Crashies: a Masters champion with no crowd.','관중 없는 마스터스 대회의 챔피언, Crashies의 이야기.']][index] as Copy,['Watch the real film','실제 영화 보기'])],
  })),
};
