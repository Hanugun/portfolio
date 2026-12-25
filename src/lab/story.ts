// Turns a run of the model into sentences. Nothing here is written by hand for one run:
// every sentence is chosen by what the phones and the server really did in it.
import type { Damage } from './judge.ts';
import { turnOf, type Step } from './search.ts';
import { isBlocked, morning, type Event, type Situation, type Trouble, type World } from './world.ts';

export type Words = { en: string; ko: string };
/** What a drawing needs to know after each sentence. */
export interface Scene {
  phones: { shown: string; saved: boolean; waiting: boolean }[];
  rows: number[]; // whose sales are in the book, in the order they were written
  pieces: number;
  owes: number[];
}
export interface Beat {
  text: Words;
  lane: 'phone' | 'server';
  phone: number;
  /** A message between the phone and the server. */
  mail?: 'sent' | 'answered' | 'sale lost' | 'answer lost';
  trouble?: Trouble;
  after: Scene;
}
export interface Story {
  start: Scene;
  beats: Beat[];
  end: { good: boolean; title: Words; text: Words };
}

export function tell(world: World, steps: Step[], damage?: Damage): Story {
  const scene = (now: Situation): Scene => ({
    phones: now.phones.map(({ shown, saved, waiting }) => ({ shown, saved, waiting })),
    rows: now.book.sales.map(row => world.sales.findIndex(sale => sale.key === row.key)),
    pieces: now.book.stock[world.sales[0].item],
    owes: world.sales.map(sale => now.book.customers[sale.customer]),
  });
  const start = scene(morning(world));
  const teller = new Teller(world, steps);
  const beats: Beat[] = [];
  let before = start;
  for (const turn of turns(steps)) {
    const after = scene(turn.at(-1)!.after);
    for (const beat of teller.beatsFor(turn, before, after)) beats.push({ phone: turn[0].event.phone, lane: 'phone', after, ...beat });
    before = after;
  }
  return { start, beats, end: { good: !damage, ...ending(world, steps, before, damage) } };
}

/** Steps that belong together: everything one phone or one request does before somebody else has a turn. */
function turns(steps: Step[]): Step[][] {
  const list: Step[][] = [];
  steps.forEach((step, i) => {
    if (i && turnOf(step.event) === turnOf(steps[i - 1].event)) list.at(-1)!.push(step);
    else list.push([step]);
  });
  return list;
}

type Said = Pick<Beat, 'text'> & Partial<Beat>;
const say = (en: string, ko: string, more: Partial<Beat> = {}): Said => ({ text: { en, ko }, ...more });
const atServer = (en: string, ko: string, more: Partial<Beat> = {}): Said => say(en, ko, { lane: 'server', ...more });

class Teller {
  private two: boolean; // both phones sell something
  private lastShirt: boolean;
  private inTransaction: boolean;
  private half = new Map<string, string[]>(); // what each unfinished request has written so far

  constructor(world: World, steps: Step[]) {
    this.two = steps.some(({ event }) => event.phone === 1);
    this.lastShirt = this.two && world.pieces === 1;
    this.inTransaction = steps.some(({ event }) => event.what === 'sql' && event.text === 'begin');
  }

  beatsFor(turn: Step[], before: Scene, after: Scene): Said[] {
    const events = turn.map(step => step.event);
    const [{ what, phone }] = events;
    if (what === 'sql' || what === 'arrive') return [this.server(events, turn, before, after)];
    if (what === 'request lost') return [say('The internet drops. The sale never reaches the server.', '인터넷이 끊겨 판매 기록이 서버까지 가지 못합니다.', { trouble: what, mail: 'sale lost' })];
    if (what === 'answer lost') return [say('The answer is lost on the way back.', '서버의 응답이 돌아오는 길에 사라집니다.', { trouble: what, mail: 'answer lost' })];
    if (what === 'server stops') return [this.serverStops(after)];
    if (what === 'phone dies') {
      const [en, ko] = this.two ? [` of phone ${'AB'[phone]}`, ` ${'AB'[phone]}`] : ['', ''];
      return [before.phones[phone].waiting
        ? say(`The battery${en} dies before the answer arrives.`, `응답이 오기 전에 휴대폰${ko} 배터리가 나갑니다.`, { trouble: what })
        : say(`The battery${en} dies before the sale is sent.`, `판매 기록을 보내기 전에 휴대폰${ko} 배터리가 나갑니다.`, { trouble: what })];
    }
    if (what === 'phone lost') return [say('The phone is lost before the sale is sent.', '판매 기록을 보내기 전에 휴대폰을 잃어버립니다.', { trouble: what })];
    return this.phone(events, phone, before);
  }

  private phone(events: Event[], at: number, before: Scene): Said[] {
    const did = (what: Event['what']) => events.some(event => event.what === what);
    const en = this.two ? `Phone ${'AB'[at]}` : 'The phone';
    const ko = this.two ? `휴대폰 ${'AB'[at]}` : '휴대폰';
    const [topic, object] = this.two ? ['는', '를'] : ['은', '을']; // the letters A and B end in a vowel, 휴대폰 does not

    const answer = events.find(event => event.what === 'answer');
    if (answer?.what === 'answer') return [answer.answer === 'recorded'
      ? say(`${en} shows “Recorded”.`, `${ko}에 ‘기록됨’이 뜹니다.`, { mail: 'answered' })
      : say(`${en} shows “Sold out”.`, `${ko}에 ‘재고 없음’이 뜹니다.`, { mail: 'answered' })];

    if (did('open')) return [did('send')
      ? say(`${en} starts again, finds the sale on its disk and sends it.`, `${ko}${object} 다시 켜면 저장해 둔 판매 기록을 찾아 보냅니다.`, { mail: 'sent' })
      : before.phones[at].saved
        ? say(`${en} starts again. The sale is on its disk, but it isn’t sent.`, `${ko}${object} 다시 켭니다. 판매 기록은 저장돼 있지만 보내지 않습니다.`)
        : say(`${en} starts again. There is no trace of the sale.`, `${ko}${object} 다시 켰지만 판매 기록이 없습니다.`)];

    const said: Said[] = [];
    if (did('sell')) said.push(this.sells(did('save'), did('send'), did('show'), at, before));
    const sendsAgain = (after: Event['what']) => events.slice(events.findIndex(({ what }) => what === after)).some(({ what }) => what === 'send');
    if (did('phone gives up')) said.push(sendsAgain('phone gives up')
      ? say(`${en} gives up waiting and sends the same sale again.`, `${ko}${topic} 더 기다리지 않고 같은 판매 기록을 다시 보냅니다.`, { mail: 'sent', trouble: 'phone gives up' })
      : say(`${en} gives up waiting. It treats the sale as sent and forgets it.`, `${ko}${topic} 더 기다리지 않습니다. 보낸 것으로 여기고 판매 기록을 지웁니다.`, { trouble: 'phone gives up' }));
    if (did('no answer')) said.push(sendsAgain('no answer')
      ? say(`No answer, so ${this.two ? en : 'the phone'} sends the same sale again.`, `응답이 없어 ${ko}${this.two ? '가' : '이'} 같은 판매 기록을 다시 보냅니다.`, { mail: 'sent' })
      : say(`No answer comes. ${en} treats the sale as sent and forgets it.`, `응답이 없습니다. 그런데도 ${ko}${topic} 보낸 것으로 여기고 판매 기록을 지웁니다.`));
    if (!said.length) throw new Error(`No words for ${events.map(event => event.what)}`);
    return said;
  }

  private sells(saved: boolean, sent: boolean, shown: boolean, at: number, before: Scene): Said {
    if (this.two) {
      const name = 'AB'[at];
      const first = before.phones.every(phone => !phone.shown);
      const which = this.lastShirt ? (first ? ['the last shirt', '마지막 셔츠를'] : ['the same shirt', '같은 셔츠를']) : (first ? ['a shirt', '셔츠를'] : ['a shirt too', '셔츠를']);
      return say(`Phone ${name} sells ${which[0]}.`, `휴대폰 ${name}${first ? '에서' : '에서도'} ${which[1]} 팝니다.`, { mail: sent ? 'sent' : undefined });
    }
    if (sent) return saved
      ? say('A shirt is sold. The phone saves the sale and sends it.', '셔츠를 한 장 팝니다. 휴대폰이 판매 기록을 저장하고 서버로 보냅니다.', { mail: 'sent' })
      : say('A shirt is sold. The phone sends the sale without saving it.', '셔츠를 한 장 팝니다. 휴대폰이 판매 기록을 저장하지 않고 서버로 보냅니다.', { mail: 'sent' });
    if (!shown) return say('A seller presses “Sell”. The phone has not said anything yet.', '판매 버튼을 누릅니다. 휴대폰에는 아직 아무것도 뜨지 않았습니다.');
    return saved
      ? say('A shirt is sold. The phone saves the sale, then says “Sold”.', '셔츠를 한 장 팝니다. 휴대폰이 판매 기록을 저장한 다음 ‘판매 완료’를 띄웁니다.')
      : say('A shirt is sold. The phone says “Sold”, but the sale is only in its memory.', '셔츠를 한 장 팝니다. ‘판매 완료’가 떴지만 판매 기록은 휴대폰 메모리에만 있습니다.');
  }

  private serverStops(after: Scene): Said {
    const more = { trouble: 'server stops' as const };
    if (!this.half.size) return atServer('The server stops before it answers.', '서버가 응답을 보내기 전에 멈춥니다.', more);
    const written = [...this.half.values()].flat();
    this.half.clear();
    if (this.inTransaction) return atServer('The server stops halfway, before the commit, so nothing is left half written.', '서버가 도중에 멈춥니다. 커밋 전이라 반쯤 적힌 기록이 남지 않습니다.', more);
    if (!written.length) return atServer('The server stops before it writes anything.', '서버가 아무것도 적기 전에 멈춥니다.', more);
    return after.rows.length
      ? atServer('The server stops. The shelf and the customer’s debt are not updated yet.', '서버가 멈춥니다. 재고와 손님 외상에는 아직 반영하지 못했습니다.', more)
      : atServer('The server stops. The sale itself is not written yet.', '서버가 멈춥니다. 판매는 아직 적지 못했습니다.', more);
  }

  private server(events: Event[], turn: Step[], before: Scene, after: Scene): Said {
    const { phone } = events[0];
    const copy = 'copy' in events[0] ? events[0].copy : 1;
    const id = `${phone} ${copy}`;
    const goesOn = this.half.has(id);
    const sql = events.flatMap(event => (event.what === 'sql' ? [event] : []));
    const has = (start: string) => sql.some(({ text }) => text.startsWith(start));
    const written = [...(this.half.get(id) ?? []), ...sql.filter(({ text }) => /^(insert|update)/.test(text)).map(({ text }) => text)];
    const finished = !turn.at(-1)!.after.requests.some(request => request.phone === phone && request.copy === copy);
    if (finished) this.half.delete(id);
    else this.half.set(id, written);

    const name = 'AB'[phone];
    const [sale, saleKo] = this.two ? [`${name}’s sale`, `${name}의 판매`] : ['the sale', '판매'];
    const looked = sql.find(({ text }) => text.startsWith('select pieces'));
    const pieces = looked && Number(looked.rows[0].pieces);
    const others = [...this.half.keys()].some(other => other !== id);

    if (sql.some(({ text, rows }) => text.startsWith('select answer') && rows.length)) {
      const complete = before.rows.includes(phone) && before.owes[phone] > 0;
      return complete || before.phones[phone].shown === 'sold out'
        ? atServer('The server knows this key. It gives the same answer and writes nothing.', '서버가 이미 받은 키입니다. 새로 적지 않고 같은 응답을 보냅니다.')
        : atServer('The server finds the key and takes the sale for finished. It writes nothing.', '서버는 키를 보고 이미 끝난 판매로 여깁니다. 아무것도 적지 않습니다.');
    }
    if (pieces === 0) return this.lastShirt && this.waited.has(id)
      ? atServer(`Now it is ${name}’s turn. The shelf is empty, so the server refuses ${sale}.`, `이제 ${name}의 차례입니다. 남은 셔츠가 없어 서버가 ${saleKo}를 거절합니다.`)
      : atServer(`The shelf is empty, so the server refuses ${sale}.`, `남은 셔츠가 없어 서버가 ${saleKo}를 거절합니다.`);
    if (!looked && !has('insert') && !has('update') && !finished) {
      const now = turn.at(-1)!.after;
      if (!isBlocked(now, now.requests.findIndex(request => request.phone === phone && request.copy === copy))) return atServer(`The server starts on ${sale}.`, `서버가 ${saleKo}를 처리하기 시작합니다.`);
      this.waited.add(id);
      return atServer(`${name}’s sale has to wait. The server handles one sale at a time.`, `${name}의 판매는 기다립니다. 서버는 판매를 한 번에 한 건씩 처리합니다.`);
    }
    if (finished && has('update stock')) {
      if (before.rows.includes(phone) && !goesOn) return atServer('The server can’t tell that it has this sale. It writes it in the book again.', '이미 받은 판매인지 서버는 알 수 없습니다. 장부에 또 적습니다.');
      if (goesOn) return after.pieces < 0
        ? atServer(`Back to ${sale}. The server takes the same shirt again.`, `서버가 ${saleKo}로 돌아가 재고에서 같은 셔츠를 또 뺍니다.`)
        : atServer(`The server writes ${sale} in the book and takes the shirt.`, `서버가 ${saleKo}를 장부에 적고 재고에서 셔츠를 뺍니다.`);
      if (this.lastShirt && others) return atServer(`The shelf still says 1 shirt. The server writes ${sale} and takes the shirt.`, `재고는 아직 1장입니다. 서버가 ${saleKo}를 적고 재고에서 셔츠를 뺍니다.`);
      return atServer(`The server writes ${sale} in the book.`, `서버가 ${saleKo}를 장부에 적습니다.`);
    }
    if (this.inTransaction || !written.length) return this.two
      ? atServer(`The server starts on ${sale}. The shelf says ${pieces} ${pieces === 1 ? 'shirt' : 'shirts'}.`, `서버가 ${saleKo}를 처리하기 시작합니다. 재고는 ${pieces}장입니다.`)
      : atServer(`The server starts to write ${sale}. Nothing is committed yet.`, `서버가 ${saleKo}를 적기 시작합니다. 아직 커밋 전입니다.`);
    const what = written.some(text => text.startsWith('insert into sales'))
      ? (written.some(text => text.startsWith('insert into answers')) ? ['the key and the sale', '키와 판매를'] : ['the sale', '판매를'])
      : ['the key', '키를'];
    return this.lastShirt
      ? atServer(`The server looks at the shelf for ${name}: 1 shirt. It writes down ${what[0]}, but has not taken the shirt yet.`, `서버가 ${name}의 요청을 받아 재고를 확인합니다. 1장입니다. ${what[1]} 적었지만 재고에서는 아직 빼지 않았습니다.`)
      : atServer(`The server writes down ${what[0]}. Each line is saved on its own.`, `서버가 ${what[1]} 적습니다. 한 줄씩 따로 저장됩니다.`);
  }
  private waited = new Set<string>();
}

const noError: Words = { en: 'Nobody got an error.', ko: '오류는 뜨지 않았습니다.' };

function ending(world: World, steps: Step[], now: Scene, damage?: Damage): { title: Words; text: Words } {
  const sold = steps.filter(({ event }) => event.what === 'sell').length;
  const lost = steps.some(({ event }) => event.what === 'phone lost');
  switch (damage) {
    case 'twice': return {
      title: { en: 'One shirt sold. Two in the book.', ko: '셔츠는 한 장 팔았는데 장부에는 두 장입니다.' },
      text: now.owes[now.rows[0]] === 2 * world.sales[0].price
        ? { en: 'The customer owes double, and nobody got an error.', ko: '손님 외상은 두 배가 됐고, 오류는 뜨지 않았습니다.' }
        : { en: 'The shelf and the customer’s debt still say one.', ko: '재고와 손님 외상에는 한 장만 반영됐습니다.' },
    };
    case 'lost': {
      const name = 'AB'[now.phones.findIndex(({ shown }, i) => shown && !now.rows.includes(i))];
      if (now.rows.length) return {
        title: { en: `Phone ${name} still says “Sold”. The book has no such sale.`, ko: `휴대폰 ${name}에는 아직 ‘판매 완료’가 떠 있는데 장부에는 그 판매가 없습니다.` },
        text: now.pieces ? noError : { en: 'The server refused it, and the seller never heard.', ko: '서버가 거절했지만 직원은 알지 못합니다.' },
      };
      return {
        title: { en: 'One shirt sold. None in the book.', ko: '셔츠는 팔았는데 장부에는 없습니다.' },
        text: lost ? { en: 'Until a sale is sent, it exists on one phone only.', ko: '보내기 전까지 판매 기록은 그 휴대폰에만 있습니다.' }
          : noError,
      };
    }
    case 'half': return {
      title: { en: 'The book has half a sale.', ko: '장부에 판매가 반만 적혔습니다.' },
      text: now.owes.every(debt => !debt)
        ? { en: 'The shirt is still counted on the shelf, and the customer owes nothing.', ko: '재고는 그대로이고, 손님 외상도 없습니다.' }
        : { en: 'The sale, the shelf and the customer’s debt do not agree.', ko: '판매와 재고, 손님 외상이 서로 맞지 않습니다.' },
    };
    case 'wrong': return {
      title: { en: 'The book has the sale, but not as it was sold.', ko: '장부에 판매는 있지만 실제로 판 내용과 다릅니다.' },
      text: noError,
    };
    case 'oversold': return {
      title: { en: 'One shirt on the shelf. Two sold.', ko: '셔츠는 한 장인데 두 장이 팔렸습니다.' },
      text: now.pieces < 0
        ? { en: `The shelf says ${minus(now.pieces)}, and nobody got an error.`, ko: `재고는 ${minus(now.pieces)}이 됐고, 오류는 뜨지 않았습니다.` }
        : noError,
    };
    case 'refused but written': return {
      title: { en: 'The phone says “Sold out”. The sale is in the book.', ko: '휴대폰에는 ‘재고 없음’이 떴는데 장부에는 판매가 적혀 있습니다.' },
      text: noError,
    };
    case 'refused too early': return {
      title: { en: 'The phone says “Sold out”. A shirt is still on the shelf.', ko: '휴대폰에는 ‘재고 없음’이 떴는데 셔츠는 아직 남아 있습니다.' },
      text: noError,
    };
  }
  if (now.rows.length < sold) return {
    title: { en: 'One shirt, one sale in the book.', ko: '셔츠도 한 장, 장부의 판매도 한 건입니다.' },
    text: { en: 'The second phone had already said “Sold”. Now it says “Sold out”, and a person has to decide.', ko: '두 번째 휴대폰은 이미 ‘판매 완료’를 띄운 뒤였습니다. 이제 ‘재고 없음’으로 바뀌었고, 다음은 사람이 정합니다.' },
  };
  return {
    title: { en: 'One shirt sold. One in the book.', ko: '셔츠를 한 장 팔았고 장부에도 한 장입니다.' },
    text: { en: 'The shelf and the customer’s debt match.', ko: '재고와 손님 외상도 맞습니다.' },
  };
}
const minus = (n: number) => String(n).replace('-', '−');
