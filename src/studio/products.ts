import type { Lang } from '../ink/content';
import { copy } from '../ink/content';
import player from '../ink/assets/curizm-player.png';
import subtitles from '../ink/assets/curizm-subtitles.png';
import curi from '../ink/assets/curizm-curi-chat.png';
import mood from '../ink/assets/mindsight-mood-wheel.png';
import jia from '../ink/assets/mindsight-jia-chat.png';
import insight from '../ink/assets/mindsight-insight.png';

export type ProductKey = 'curizm' | 'mindsight';
export const productKeys: ProductKey[] = ['curizm', 'mindsight'];
export const productPath = (key: ProductKey, lang: Lang) => `${lang === 'ko' ? '/ko' : ''}/work/${key}/`;

export function productFor(key: ProductKey, lang: Lang) {
  const ko = lang === 'ko';
  const c = copy[lang];
  const shared = {
    key, name: key === 'curizm' ? 'Curizm' : 'Mindsight',
    source: ko ? '실제 제품 UI · 제공된 Figma 화면' : 'Original product UI · supplied Figma screens',
    galleryLabel: ko ? '제품 화면 선택' : 'Choose a product screen',
    caseLink: ko ? '사례 연구 읽기' : 'Read the case study',
    roleTitle: ko ? '제가 맡은 일' : 'What I built',
    screensTitle: ko ? '제품 살펴보기' : 'Inside the product',
    screenNote: ko ? '제공된 Figma 디자인을 원본 비율로 보여줍니다. 화면 선택은 이미지 탐색용이며 실제 오디오 재생이나 AI 채팅이 아닙니다.' : 'Supplied Figma designs, shown at their original proportions. The controls browse screens; they do not play audio or run a live AI chat.',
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
