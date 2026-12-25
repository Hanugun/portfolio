// What each rule says in plain words, and what can go wrong.
import type { Lang } from '../lang';
import type { Damage } from '../../lab/judge';
import type { Rule } from '../../lab/rules';
import type { Accident } from '../../lab/table';

type Pair = [en: string, ko: string];
export const pick = (lang: Lang) => ([en, ko]: Pair) => (lang === 'ko' ? ko : en);

export const ruleWords: Record<Rule, { short: Pair; says: Pair; without: Pair }> = {
  'save-first': {
    short: ['Save first', '먼저 저장'],
    says: ['Save the sale on the phone before saying “Sold”.', '‘판매 완료’를 띄우기 전에 판매 기록을 휴대폰에 먼저 저장한다.'],
    without: ['The battery dies, and a sold shirt is in no book.', '배터리가 나가면 판매 기록이 어디에도 남지 않습니다.'],
  },
  'send-again': {
    short: ['Send it again', '다시 보내기'],
    says: ['Send the sale again until an answer comes.', '응답이 올 때까지 같은 판매 기록을 다시 보낸다.'],
    without: ['The internet drops once, and the sale never reaches the book.', '인터넷이 한 번만 끊겨도 판매가 장부에 적히지 않습니다.'],
  },
  'one-key': {
    short: ['One key per sale', '판매마다 키 하나'],
    says: ['If this sale is already in the book, don’t write it again.', '이미 적힌 판매라면 다시 적지 않는다.'],
    without: ['One answer gets lost, and the customer owes double.', '응답이 한 번 유실되면 손님\u00a0외상이 두 배가 됩니다.'],
  },
  'all-or-nothing': {
    short: ['All or nothing', '전부 아니면 전무'],
    says: ['Write all of a sale, or none of it.', '판매 한 건은 전부 적거나 아예 적지 않는다.'],
    without: ['The server stops halfway, and the book keeps half a sale.', '서버가 도중에 멈추면 장부에 판매가 반만 남습니다.'],
  },
  'one-at-a-time': {
    short: ['One at a time', '한 번에 한 건씩'],
    says: ['Handle one sale at a time.', '판매는 한 번에 한 건씩 처리한다.'],
    without: ['Two phones sell the last shirt at the same moment.', '휴대폰 두 대에서 마지막 셔츠를 동시에 팝니다.'],
  },
};

export const accidentWords: Record<Accident, { short: Pair; day: Pair }> = {
  'none': { short: ['No accident', '사고 없음'], day: ['Nothing goes wrong, and two phones sell at once', '사고 없이 휴대폰 두 대에서 동시에 팔 때'] },
  'request lost': { short: ['Sale lost on the way', '요청 유실'], day: ['The sale is lost on its way to the server', '서버로 보낸 판매 요청이 유실될 때'] },
  'answer lost': { short: ['Answer lost', '응답 유실'], day: ['The answer is lost on its way back', '서버의 응답이 유실될 때'] },
  'phone gives up': { short: ['Phone stops waiting', '타임아웃'], day: ['The phone stops waiting for an answer', '휴대폰이 응답을 기다리다 포기할 때'] },
  'phone dies': { short: ['Battery dies', '배터리 방전'], day: ['The phone’s battery dies', '휴대폰 배터리가 나갈 때'] },
  'server stops': { short: ['Server stops', '서버 중단'], day: ['The server stops', '서버가 멈출 때'] },
};

export const damageWords: Record<Damage, Pair> = {
  'lost': ['lost', '유실'],
  'twice': ['twice', '중복'],
  'half': ['half', '반만 기록'],
  'wrong': ['written wrong', '잘못 기록'],
  'refused but written': ['refused, but written', '거절했는데 기록됨'],
  'refused too early': ['refused too early', '재고가 있는데 거절'],
  'oversold': ['oversold', '초과 판매'],
};
