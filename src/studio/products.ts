import type { Lang } from '../ink/content';
import { copy } from '../ink/content';
import player from '../ink/assets/curizm-player.png';
import subtitles from '../ink/assets/curizm-subtitles.png';
import curi from '../ink/assets/curizm-curi-chat.png';
import mood from '../ink/assets/mindsight-mood-wheel.png';
import jia from '../ink/assets/mindsight-jia-chat.png';
import insight from '../ink/assets/mindsight-insight.png';
import patronHome from '../ink/assets/patron-tv-home.jpg';
import patronCollection from '../ink/assets/patron-tv-collection.jpg';

export type ProductKey = 'curizm' | 'mindsight' | 'patron';
export const productKeys: ProductKey[] = ['curizm', 'mindsight', 'patron'];
export const productPath = (key: ProductKey, lang: Lang) => `${lang === 'ko' ? '/ko' : ''}/work/${key}/`;

export function productFor(key: ProductKey, lang: Lang) {
  const ko = lang === 'ko';
  const c = copy[lang];
  const shared = {
    key, name: key === 'curizm' ? 'Curizm' : key === 'patron' ? 'Patron' : 'Mindsight',
    source: key === 'patron' ? (ko ? '실제 UI · 제공된 제품 기획서' : 'Original UI · supplied product plans') : (ko ? '실제 제품 UI · 제공된 Figma 화면' : 'Original product UI · supplied Figma screens'),
    galleryLabel: ko ? '제품 화면 선택' : 'Choose a product screen',
    caseLink: ko ? '사례 연구 읽기' : 'Read the case study',
    roleTitle: ko ? '제가 맡은 일' : 'What I built',
    screensTitle: ko ? '제품 살펴보기' : 'Inside the product',
    screenNote: ko ? '제공된 Figma 디자인을 원본 비율로 보여줍니다. 화면 선택은 이미지 탐색용이며 실제 오디오 재생이나 AI 채팅이 아닙니다.' : 'Supplied Figma designs, shown at their original proportions. The controls browse screens; they do not play audio or run a live AI chat.',
  };
  if (key === 'patron') return {
    ...shared, deskKey: 'patron',
    eyebrow: ko ? 'NODAMEN / 2021–2024 / 디지털 아트' : 'NODAMEN / 2021–2024 / DIGITAL ART',
    headline: ko ? '휴대폰에서 갤러리로.' : 'From the phone to the gallery.',
    intro: ko ? '휴대폰에서 TV를 연결하고, 작품을 고르고, 재생을 제어합니다. Patron은 일상의 화면을 디지털 아트 갤러리로 바꿉니다.' : 'Connect a TV, choose an artwork and control playback from a phone. Patron turns everyday screens into digital art galleries.',
    role: c.work.nodamen.meta, body: [c.work.nodamen.patron.body], stack: c.work.nodamen.patron.stack,
    flowTitle: ko ? '두 화면을 잇는 백엔드' : 'The backend between two screens',
    flow: ko ? ['OAuth2로 사용자 인증', '웹·모바일 클라이언트에서 작품과 재생 명령 선택', 'WebSocket 서비스로 디스플레이 제어', 'CDN으로 작품 미디어 전송'] : ['Authenticate users with OAuth2', 'Choose artwork and playback commands on web or mobile', 'Control the display through the WebSocket service', 'Deliver artwork media through a CDN'],
    review: ko ? '제 역할은 백엔드와 실시간 디스플레이 제어 개발이었습니다. 아래 UI는 제공된 제품 기획서에서 추출했습니다.' : 'My role was backend development and real-time display control. The UI shown here was extracted from the supplied product plans.',
    screenNote: ko ? '제공된 Patron TV 및 웹모바일 기획서의 원본 UI 이미지입니다. 화면 선택은 이미지 탐색용이며 실제 TV 연결이나 재생 기능이 아닙니다.' : 'Original UI images extracted from the supplied Patron TV and Web/Mobile plans. Screen selection browses designs; it does not connect to a TV or control live playback.',
    screens: [
      { image: patronHome, label: ko ? 'TV 홈' : 'TV home', alt: ko ? 'Patron TV 홈: 바다 사진전 Beyond here와 감상한 작품 목록' : 'Patron TV home with the Beyond here seaside photography exhibition and recently viewed artworks', note: ko ? 'TV 홈에서 전시와 작품을 둘러봅니다. 제공된 TV 기획서의 원본 UI입니다.' : 'Browse exhibitions and artworks on the TV home screen. Original UI from the supplied TV plan.' },
      { image: patronCollection, label: ko ? '내 컬렉션' : 'My collection', alt: ko ? 'Patron TV 보관함: 반짝이는 수면 이미지의 내 컬렉션과 저장한 전시' : 'Patron TV library with a shimmering-water collection cover and saved exhibitions', note: ko ? '저장한 전시와 나만의 컬렉션을 큰 화면으로 감상합니다.' : 'Saved exhibitions and personal collections, ready for the big screen.' },
    ],
  };
  if (key === 'curizm') return {
    ...shared, deskKey: 'art',
    eyebrow: ko ? 'MESIS / 2024–2025 / 아트 플랫폼' : 'MESIS / 2024–2025 / ART PLATFORM',
    headline: ko ? '작품을 듣고, 질문하고, 발견하다.' : 'Listen. Ask. Discover the artwork.',
    intro: ko ? '오디오 도슨트, 전체 화면 자막, 작품에 대해 질문하는 Curi AI. 갤러리 경험을 휴대폰으로 잇는 Curizm입니다.' : 'An audio docent, full-screen subtitles and Curi AI for questions about the artwork. Curizm brings the gallery experience to a phone.',
    role: c.work.curizm.meta, body: c.work.curizm.body,
    stack: c.work.curizm.stack,
    flowTitle: ko ? '설명에서 내레이션, 자막까지' : 'From description to narration to subtitles',
    flow: c.work.curizm.steps, review: c.work.curizm.review,
    screens: [
      { image: player, label: ko ? '오디오' : 'Audio player', alt: ko ? 'Curizm 오디오 도슨트: 작품 이미지, 재생 버튼, 진행 막대, Curi에게 질문하기' : 'Curizm audio docent: artwork, playback controls, progress and an entry to ask Curi', note: ko ? '작품 이미지와 오디오 가이드. 질문은 Curi로 이어집니다.' : 'Artwork and an audio guide, with a direct route to ask Curi.' },
      { image: subtitles, label: ko ? '자막' : 'Subtitles', alt: ko ? 'Curizm 전체 화면 자막 모드: 작품 이미지 위에 표시된 한국어 내레이션 자막' : 'Curizm dark full-screen mode with Korean narration subtitles over the artwork', note: ko ? '작품을 가리지 않도록 정리한 전체 화면 자막 모드입니다.' : 'A dark full-screen mode keeps the artwork and narration together.' },
      { image: curi, label: ko ? 'Curi 질문' : 'Ask Curi', alt: ko ? '작품 속 빨간 구두의 의미를 묻고 답하는 Curizm Curi AI 채팅과 추천 질문' : 'Curizm Curi AI answering a question about red shoes in an artwork, with suggested questions', note: ko ? '작품에 관한 질문, 맥락 있는 답변, 다음 질문을 돕는 제안입니다.' : 'Questions about an artwork, contextual answers and suggested prompts.' },
    ],
  };
  return {
    ...shared, deskKey: 'mindsight',
    eyebrow: ko ? 'NODAMEN / 2021–2024 / 웰니스 앱' : 'NODAMEN / 2021–2024 / WELLNESS APP',
    headline: ko ? '내 감정을 돌아보는 작은 시간.' : 'A little room to check in with yourself.',
    intro: ko ? '두 축의 감정 휠로 마음을 기록하고, Jia와 대화하고, Insight에서 응원 스티커와 활동 일지를 돌아봅니다.' : 'A two-axis mood wheel to check in, a conversation with Jia, and an Insight space for encouragement stickers and an activity journal.',
    role: c.work.nodamen.meta, body: [c.work.nodamen.mindsight.body],
    stack: c.work.nodamen.mindsight.stack,
    flowTitle: ko ? '채팅 요청의 흐름' : 'Behind a chat request',
    flow: c.work.nodamen.mindsight.flow,
    review: ko ? '구독·단건 결제는 Stripe로 처리합니다.' : 'Stripe handles subscriptions and one-time payments.',
    screens: [
      { image: mood, label: ko ? '감정 기록' : 'Mood check-in', alt: ko ? 'Mindsight 감정 휠: 에너지와 긍정·부정의 두 축에서 선택한 Upset 감정' : 'Mindsight mood wheel: Upset selected across energy and negative-to-positive axes', note: ko ? '에너지와 긍정·부정의 두 축을 따라 현재 감정을 고릅니다.' : 'An energy axis and a negative-to-positive axis locate the current mood.' },
      { image: jia, label: ko ? 'Jia 대화' : 'Jia chat', alt: ko ? 'Mindsight Jia AI 채팅: 사용자의 메시지, 답변 대기 표시, 9/10 사용량 카운터' : 'Mindsight Jia AI chat with a user message, reply indicator and a visible 9/10 message quota', note: ko ? 'Jia 채팅의 사용량 제한은 디자인의 9/10 카운터로 드러납니다. 실제 사용량이 아닙니다.' : 'The design’s 9/10 counter makes the per-user message quota visible; it is not live usage.' },
      { image: insight, label: ko ? '인사이트' : 'Insight', alt: ko ? 'Mindsight Insight: Together 응원 스티커와 Activity Journal 카드' : 'Mindsight Insight home with a Together encouragement sticker and Activity Journal cards', note: ko ? '받은 응원과 활동 기록을 한곳에서 돌아보는 Insight입니다.' : 'Insight brings encouragement stickers and the activity journal together.' },
    ],
  };
}
