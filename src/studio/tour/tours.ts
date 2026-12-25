// The real screens of four products, in the order a person would press through them.
// `at` is the control on the picture: left, top, width and height in percent of the screen.
// A step without `at` has no control that leads to the next picture, so the visitor only gets "Next".
import type { Lang } from '../lang';
import { ortaCapture } from '../orta-captures';
import type { Copy } from '../work-data';
import patronCollection from '../../assets/patron-tv-collection.jpg?url';
import patronConnect from '../../assets/patron-mobile-connect.jpg?url';
import patronControl from '../../assets/patron-mobile-control.jpg?url';
import patronHome from '../../assets/patron-tv-home.jpg?url';

export type Kind = 'framed' | 'phone' | 'tv';
export interface Picture { kind: Kind; src: (lang: Lang) => string; width: number; height: number; alt: Copy }
export interface Step { shows: Picture; beside?: Picture; text: Copy; press?: Copy; at?: readonly [number, number, number, number] }
export interface Job { id: string; name: Copy; goal: Copy; steps: Step[] }
export interface Tour { theme: string; note: Copy; jobs: Job[] }

/** An Orta screen. The picture already has the phone around it. */
const orta = (key: string, en: string, ko: string, height = 1516): Picture => ({ kind: 'framed', src: lang => ortaCapture(key, lang), width: 800, height, alt: [en, ko] });
const phone = (src: string, en: string, ko: string, width = 393, height = 852): Picture => ({ kind: 'phone', src: () => src, width, height, alt: [en, ko] });
const tv = (src: string, en: string, ko: string, width = 1251, height = 703): Picture => ({ kind: 'tv', src: () => src, width, height, alt: [en, ko] });

export const tours: Record<string, Tour> = {
  orta: {
    theme: '#eebc5a',
    note: ['Real screens of the app with example data, translated for this site. Names are hidden. UZS is the Uzbek so‘m.', '예시 데이터를 넣은 실제 앱 화면을 이 사이트용으로 번역했습니다. 이름은 가렸습니다. UZS는 우즈베키스탄 숨입니다.'],
    jobs: [
      { id: 'sell', name: ['Make a sale', '판매하기'], goal: ['Sell eight shirts, and take only part of the money today.', '셔츠 여덟 장을 팔고, 돈은 오늘 일부만 받습니다.'], steps: [
        { shows: orta('sale-0-empty', 'A new, empty sale', '아직 비어 있는 새 거래'), text: ['A wholesale customer is at the counter. The sale is still empty.', '도매 손님이 왔습니다. 거래는 아직 비어 있습니다.'], press: ['Add product', '상품 추가'], at: [11, 75, 61, 8] },
        { shows: orta('sale-1-picker', 'A list of products with price, pack and stock', '가격과 묶음, 재고가 있는 상품 목록'), text: ['Each line shows the price, the pack, and how many are left in the shop and in the warehouse.', '상품마다 가격과 묶음 단위, 매장과 창고에 남은 수량이 보입니다.'], press: ['Polo shirt', '폴로 셔츠'], at: [8, 20, 84, 13] },
        { shows: orta('sale-2-line', 'One pack of four shirts in the sale', '네 장짜리 한 묶음을 담은 거래'), text: ['Wholesale goes by the pack. One pack is four shirts.', '도매는 묶음으로 팝니다. 한 묶음은 네 장입니다.'], press: ['One more pack', '한 묶음 더'], at: [41, 56, 9, 7] },
        { shows: orta('sale-3-two-packs', 'Eight shirts for 1,960,000 UZS', '여덟 장, 합계 1,960,000 UZS'), text: ['Eight shirts. The phone adds up the price itself, with internet or without.', '여덟 장입니다. 합계는 인터넷이 없어도 휴대폰에서 바로 계산합니다.'], press: ['Checkout', '결제 진행'], at: [55, 74, 35, 9] },
        { shows: orta('sale-4-finalize', 'The checkout with full, partial and credit payment', '전액, 일부, 외상을 고르는 결제 화면'), text: ['The customer can’t pay for everything today.', '손님이 오늘은 전액을 낼 수 없습니다.'], press: ['Partial', '일부'], at: [35, 56, 25, 7] },
        { shows: orta('sale-5-part', '800,000 in cash now, 1,160,000 owed', '현금 800,000, 미수금 1,160,000'), text: ['800,000 in cash now. The other 1,160,000 is written down as what the customer owes.', '지금 현금으로 800,000을 받습니다. 나머지 1,160,000은 손님의 미수금으로 남습니다.'], press: ['Pay', '결제'], at: [51, 86.4, 41, 8.6] },
        { shows: orta('sale-6-done', 'The day’s sales with the new sale on top', '방금 한 판매가 맨 위에 있는 ‘오늘’ 화면'), text: ['Sold. The day counts the money it received and the money it is owed apart.', '판매가 끝났습니다. ‘오늘’ 화면에는 받은 돈과 받을 돈이 따로 나옵니다.'] },
      ] },
      { id: 'day', name: ['Look at the day', '하루 살펴보기'], goal: ['See what the shop really earned, and who owes what.', '매장이 실제로 번 돈과 받을 돈을 확인합니다.'], steps: [
        { shows: orta('owner-report', 'The owner’s report: received, sold, profit and new debt', '받은 돈, 판매액, 이익, 신규 미수금이 있는 사장님 보고서', 1520), text: ['The owner sees four different numbers: money received, goods sold, profit and new debt.', '사장님은 받은 돈, 판매액, 이익, 신규 미수금을 따로 봅니다.'] },
        { shows: orta('app-customer', 'One customer’s account with 600,000 UZS owed', '미수금 600,000 UZS가 있는 고객 장부'), text: ['One customer’s account. Under the balance is the sale it comes from.', '한 고객의 장부입니다. 잔액 아래에 미수금이 생긴 판매가 보입니다.'] },
      ] },
      { id: 'stock', name: ['Receive goods', '입고하기'], goal: ['A sack of shirts is on its way to the shop.', '셔츠 한 포대가 매장으로 오고 있습니다.'], steps: [
        { shows: orta('purchase-1-cargo', 'Goods on the way: 30 linen and 40 polo shirts', '오는 중인 상품: 리넨 셔츠 30장, 폴로 셔츠 40장'), text: ['70 shirts are on the road. They are listed here, apart from the stock.', '셔츠 70장이 오는 중입니다. 재고와는 따로 여기에 표시합니다.'], press: ['Receive', '입고'], at: [11, 64, 27, 9] },
        { shows: orta('purchase-2-receive', 'The form for receiving 30 linen shirts', '리넨 셔츠 30장의 입고 화면'), text: ['The sack has arrived. Check the date, the packs and the cost before the shirts go into stock.', '포대가 도착했습니다. 날짜와 묶음 수, 원가를 확인하고 재고에 넣습니다.'] },
      ] },
    ],
  },
  patron: {
    theme: '#222a52',
    note: ['Screens from the product’s own design. The product is in Korean.', '제품 원본 기획서에 있는 화면입니다.'],
    jobs: [
      { id: 'connect', name: ['Connect a TV', 'TV 연결하기'], goal: ['Sign in on a TV without typing on a TV.', 'TV에서 글자를 입력하지 않고 로그인합니다.'], steps: [
        { shows: tv('/screens/patron-tv-code.webp', 'The TV shows the code 667 385 385', 'TV에 뜬 숫자 코드 667 385 385'), beside: phone(patronConnect, 'The phone asks for the code', '코드를 입력하는 휴대폰 화면', 360, 800), text: ['The TV shows nine digits. The user types them on the phone, where they are already signed in.', 'TV에 숫자 아홉 자리가 뜹니다. 이미 로그인한 휴대폰에 그 숫자를 입력합니다.'] },
        { shows: tv(patronHome, 'The home screen on the TV', 'TV 홈 화면'), text: ['The TV now knows whose it is. The home screen starts with an exhibition and what this user looked at before.', '이제 TV가 사용자를 알아봅니다. 홈 화면에 전시와 이전에 감상한 작품이 나옵니다.'] },
        { shows: tv(patronCollection, 'Saved exhibitions and a personal collection', '저장한 전시와 개인 컬렉션', 1228, 691), text: ['What the user saved is here too, in their collection.', '저장해 둔 작품도 컬렉션에 그대로 있습니다.'] },
      ] },
      { id: 'play', name: ['Play a picture', '작품 재생하기'], goal: ['Choose a picture, and let the phone be the remote.', '작품을 고르고 휴대폰을 리모컨으로 씁니다.'], steps: [
        { shows: tv('/screens/patron-tv-detail.webp', 'The page of an artwork on the TV', 'TV의 작품 상세 화면', 1268, 713), text: ['The page of one artwork, with what to look at next under it.', '작품 하나의 상세 화면입니다. 그 아래에는 다음에 볼 만한 작품이 있습니다.'] },
        { shows: tv('/screens/patron-tv-playing.webp', 'An artwork playing on the TV', 'TV에서 재생 중인 작품', 1228, 691), beside: phone(patronControl, 'The phone with pause, back and next', '일시 정지, 이전, 다음 버튼이 있는 휴대폰', 360, 720), text: ['Pause, back and next are on the phone. The picture stays on the TV.', '일시 정지, 이전, 다음은 휴대폰에서 누르고 작품은 TV에 나옵니다.'] },
        { shows: tv('/screens/patron-tv-queue.webp', 'The list of what plays next on the TV', 'TV의 다음 작품 목록', 1228, 691), beside: phone('/screens/patron-phone-playing.webp', 'The player on the phone', '휴대폰의 재생 화면', 360, 800), text: ['The TV also shows what comes next.', '다음에 나올 작품은 TV에서도 볼 수 있습니다.'] },
      ] },
    ],
  },
  curizm: {
    theme: '#eba48d',
    note: ['Screens from the product’s own design, so the titles on them are placeholders. The product is in Korean.', '제품 원본 디자인의 화면이라 작품 제목 자리에는 임시 문구가 있습니다.'],
    jobs: [
      { id: 'listen', name: ['Listen to a guide', '오디오 가이드 듣기'], goal: ['Follow a guide with the ears, or with the eyes.', '귀로 듣거나 눈으로 읽으며 해설을 따라갑니다.'], steps: [
        { shows: phone('/screens/curizm-player.webp', 'The player of an audio guide', '오디오 가이드 재생 화면'), text: ['The audio guide of one artwork.', '작품 하나의 오디오 가이드입니다.'], press: ['Open the picture', '작품 크게 보기'], at: [5, 9, 90, 52] },
        { shows: phone('/screens/curizm-artwork.webp', 'The artwork on the full screen', '작품이 화면을 가득 채운 모습'), text: ['The picture fills the screen, and the guide goes on.', '작품이 화면을 채우고 해설은 계속 나옵니다.'], press: ['CC (subtitles)', 'CC(자막)'], at: [76, .8, 11, 5] },
        { shows: phone('/screens/curizm-subtitles.webp', 'The artwork with Korean subtitles', '한국어 자막이 있는 작품 화면'), text: ['The subtitles are made from the audio itself, so they keep time with the voice.', '자막은 음성을 듣고 만들기 때문에 목소리와 타이밍이 맞습니다.'] },
        { shows: phone('/screens/curizm-transcript.webp', 'The whole guide as text with one sentence in bold', '한 문장이 굵게 표시된 해설 전문'), text: ['The whole guide as text. The sentence that is being read is bold.', '해설 전문입니다. 지금 읽고 있는 문장은 굵게 보입니다.'] },
      ] },
      { id: 'ask', name: ['Ask Curi', 'Curi에게 질문하기'], goal: ['Ask the AI guide about the work you are looking at.', '보고 있는 작품에 대해 AI 가이드에게 질문합니다.'], steps: [
        { shows: phone('/screens/curizm-question.webp', 'An empty question to Curi with suggestions', '추천 질문이 있는 Curi 질문 화면'), text: ['Curi suggests a few questions. The counter says how many the visitor has left.', 'Curi가 질문을 몇 가지 추천합니다. 입력창의 숫자는 남은 질문 횟수입니다.'] },
        { shows: phone('/screens/curizm-answer.webp', 'A question about the red shoes and Curi’s answer', '빨간 구두에 대한 질문과 Curi의 답변'), text: ['An answer about this work, and one question fewer.', '이 작품에 대한 답변입니다. 남은 질문 횟수가 하나 줄었습니다.'] },
      ] },
    ],
  },
  mindsight: {
    theme: '#cdbef0',
    note: ['Screens from the app’s own design, with its sample data. The app is in English.', '앱 원본 디자인의 화면이며 예시 데이터가 들어 있습니다. 앱은 영어로 되어 있습니다.'],
    jobs: [
      { id: 'mood', name: ['Note how you feel', '기분 기록하기'], goal: ['Finish the sessions and note what changed.', '세션을 마치고 달라진 점을 기록합니다.'], steps: [
        { shows: phone('/screens/mindsight-reflection.webp', 'Well done, all sessions are finished', '모든 세션을 마쳤다는 화면'), text: ['All sessions are done. Before you go, the app asks how you are.', '모든 세션을 마쳤습니다. 앱이 지금 기분이 어떤지 묻습니다.'], press: ['Start', 'Start'], at: [5, 84, 90, 7] },
        { shows: phone('/screens/mindsight-mood-positive.webp', 'The mood wheel at “Satisfied”', '‘Satisfied’를 가리키는 감정 휠'), text: ['The wheel has two directions: how much energy you have, and how good it feels.', '휠은 두 가지를 나타냅니다. 에너지가 얼마나 있는지, 기분이 얼마나 좋은지입니다.'], press: ['Continue', 'Continue'], at: [5, 84, 90, 7] },
        { shows: phone('/screens/mindsight-changes-positive.webp', 'Two changes are selected', '달라진 점 두 개를 고른 화면'), text: ['Then the details: what is different now?', '이제 자세히 고릅니다. 무엇이 달라졌나요?'], press: ['Continue', 'Continue'], at: [5, 84, 90, 7] },
        { shows: phone('/screens/mindsight-saved.webp', 'Your review has been saved', '기록이 저장됐다는 화면'), text: ['Saved.', '저장했습니다.'] },
      ] },
      { id: 'jia', name: ['Talk to Jia', 'Jia와 대화하기'], goal: ['Talk to the AI companion, and find the talk again later.', 'AI와 대화하고 나중에 그 대화를 다시 찾습니다.'], steps: [
        { shows: phone('/screens/mindsight-jia.webp', 'Jia is writing an answer, 9 of 10 messages are left', '답변을 쓰는 Jia, 남은 메시지 10회 중 9회'), text: ['Jia is writing an answer. Nine of today’s ten messages are left.', 'Jia가 답변을 쓰고 있습니다. 오늘 보낼 수 있는 메시지 열 번 중 아홉 번이 남았습니다.'], press: ['History', '대화 이력'], at: [86, 7, 12, 6] },
        { shows: phone('/screens/mindsight-history.webp', 'Earlier conversations by day', '날짜별로 묶은 지난 대화'), text: ['Every conversation is saved, so people can come back to it.', '대화는 저장되므로 나중에 다시 볼 수 있습니다.'] },
      ] },
    ],
  },
};
