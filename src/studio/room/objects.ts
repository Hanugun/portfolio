// What stands in the room, and what the "how it works" view says about it.
import type { Lang } from '../lang';
import { allWork, workPath } from '../work-data';

export type ObjectKey = 'orta' | 'patron' | 'curizm' | 'mindsight' | 'codehelper' | 'film' | 'bio';
type Copy = readonly [en: string, ko: string];

interface RoomObject {
  key: ObjectKey;
  /** Where its name appears: x, y and width in the 1600 × 1000 drawing. */
  name: readonly [number, number, number];
  /** Its bounds in the drawing. The phone's room takes the object from here. */
  frame: readonly [x: number, y: number, width: number, height: number];
  /** Its place in the phone's 800 × 1040 room: x, y and scale. */
  phone: readonly [number, number, number];
  card: { at: readonly [x: number, y: number, width: number]; wire: string; title: Copy; lines: readonly [Copy, Copy, Copy] };
}

export const objects: RoomObject[] = [
  { key: 'orta', name: [294, 536, 60], frame: [324, 554, 124, 246], phone: [40, 544, 1.08],
    card: { at: [240, 510, 285], wire: 'M322 662V679', title: ['Sells without internet', '인터넷이 없어도 판매'],
      lines: [['Queue on the phone, then the API', '휴대폰 대기열을 거쳐 API로'], ['The same id twice is one sale', '같은 ID가 두 번 와도 판매는 한 건'], ['PostgreSQL has the last word', '최종 기준은 PostgreSQL']] } },
  { key: 'patron', name: [1301, 591, 72], frame: [1219, 365, 356, 220], phone: [456, 157, .86],
    card: { at: [1220, 408, 360], wire: 'M1397 560V585', title: ['A phone controls the TV', '휴대폰으로 TV 제어'],
      lines: [['Phone, WebSocket, TV', '휴대폰, WebSocket, TV'], ['Sign-in with OAuth2', 'OAuth2 로그인'], ['Pictures come from a CDN', '작품 이미지는 CDN에서']] } },
  { key: 'curizm', name: [1281, 341, 74], frame: [1295, 134, 96.5, 194], phone: [38, 68, .8],
    card: { at: [1250, 155, 300], wire: 'M1397 307V344', title: ['From a picture to a voice', '작품에서 음성과 자막까지'],
      lines: [['OpenAI writes the text', 'OpenAI가 해설을 쓰고'], ['CLOVA reads it aloud', 'CLOVA가 읽고'], ['The subtitles come from the audio', '그 음성으로 자막을 만듭니다']] } },
  { key: 'mindsight', name: [1164, 632, 92], frame: [1209, 668, 88, 146], phone: [662, 620, 1.12],
    card: { at: [1072, 613, 292], wire: 'M1211 765V777', title: ['A chat with a filter and a limit', '필터와 한도가 있는 채팅'],
      lines: [['Message, filter, daily limit', '메시지, 필터, 하루 한도'], ['Then OpenAI answers', '그다음에 OpenAI가 답변'], ['Stripe takes the payments', '결제는 Stripe']] } },
  { key: 'codehelper', name: [586, 449, 102], frame: [586, 482, 430, 248], phone: [225, 510, .88],
    card: { at: [632, 238, 340], wire: 'M802 390V482', title: ['Code checks the AI', '코드가 AI를 검증'],
      lines: [['A local model writes a problem', '로컬 모델이 문제 하나와'], ['and two solutions to it', '풀이 두 개를 만들고'], ['It stays only if both agree', '두 답이 같아야 저장합니다']] } },
  { key: 'film', name: [22, 464, 165], frame: [22, 489, 190, 140], phone: [42, 333, 1],
    card: { at: [18, 314, 290], wire: 'M145 466V539', title: ['Documentaries from one PC', 'PC 한 대로 만드는 다큐멘터리'],
      lines: [['Research, script, narration', '조사, 대본, 내레이션'], ['An edit measured 34 ways', '34가지로 측정하는 편집본'], ['21 of them can stop the film', '그중 21가지는 공개를 막을 수 있음']] } },
  { key: 'bio', name: [37, 812, 88], frame: [58, 638, 124, 164], phone: [500, 825, .9],
    card: { at: [18, 684, 290], wire: 'M160 666V684', title: ['The person at the desk', '이 책상의 주인'],
      lines: [['Five years of backends', '백엔드 경력 5년'], ['TypeScript, Java, PostgreSQL', 'TypeScript, Java, PostgreSQL'], ['Lives in Seoul', '서울 거주']] } },
];

/** The object's name, what it is, and the page it opens. */
export function about(key: ObjectKey, lang: Lang) {
  const n = lang === 'ko' ? 1 : 0, work = allWork.find(item => item.key === key);
  return work
    ? { name: work.name, what: work.what[n], href: workPath(work.slug, lang) }
    : { name: ['About me', '소개'][n], what: ['background and contact', '경력과 연락처'][n], href: ['/#bio', '/ko/#bio'][n] };
}

/** Text goes into the SVG as a string, so it is escaped here. */
export const safe = (text: string) => text.replace(/[&"<>]/g, letter => `&#${letter.charCodeAt(0)};`);
