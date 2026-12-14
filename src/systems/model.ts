// Deliberately small, deterministic browser models. No product APIs or AI calls.
export type Sale = { key: string; number: number };
export type Delivery = { sale: Sale; duplicate: boolean; acknowledged: boolean };

export class OfflineSales {
  online = true;
  queue: Sale[] = [];
  ledger: Sale[] = [];
  duplicates = 0;
  dropReply = false;
  private next = 1;

  add() {
    const sale = { key: `sale-${String(this.next).padStart(3, '0')}`, number: this.next++ };
    this.queue.push(sale);
    return sale;
  }

  deliver(sale: Sale, acknowledged = true): Delivery {
    const duplicate = this.ledger.some(entry => entry.key === sale.key);
    if (duplicate) this.duplicates++;
    else this.ledger.push(sale);
    return { sale, duplicate, acknowledged };
  }

  sync(): Delivery[] {
    const delivered: Delivery[] = [];
    if (!this.online) return delivered;
    while (this.queue.length) {
      const acknowledged = !this.dropReply;
      this.dropReply = false;
      delivered.push(this.deliver(this.queue[0], acknowledged));
      // A lost acknowledgement leaves the SAME key at the head of the queue.
      if (!acknowledged) break;
      this.queue.shift();
    }
    return delivered;
  }

  replay() {
    const sale = this.ledger.at(-1);
    if (!this.online || !sale) return null;
    const acknowledged = !this.dropReply;
    this.dropReply = false;
    return this.deliver(sale, acknowledged);
  }
}

export class AudioPipeline {
  stage = 0;
  description = '초록빛 면과 부드러운 선이 겹쳐진 가상의 작품입니다. 빛과 형태의 관계를 살펴보세요.';
  reviewed = false;
  next() {
    if (this.stage < 3) this.stage++;
    else this.reviewed = true;
  }
  edit(text: string) {
    if (this.stage < 1 || !text.trim()) return false;
    this.description = text.trim();
    this.stage = 1;
    this.reviewed = false;
    return true;
  }
  vtt() {
    const cue = this.description.replace(/\r\n?/g, '\n').split('\n').map(line => line.trim()).filter(Boolean).join('\n');
    return `WEBVTT\n\n00:00.000 --> 00:04.000\n${cue}`;
  }
}

export class DisplayControl {
  paired = false;
  connected = true;
  artwork = 0;
  playing = false;
  commands = 0;
  pair(code: string) {
    if (!this.connected || code.trim() !== '1846') return false;
    this.paired = true;
    return true;
  }
  send(command: 'next' | 'previous' | 'play') {
    if (!this.paired || !this.connected) return false;
    if (command === 'play') this.playing = !this.playing;
    else this.artwork = (this.artwork + (command === 'next' ? 1 : 2)) % 3;
    this.commands++;
    return true;
  }
}

export function referencePair(values: number[], target: number, buggy = false) {
  const seen = new Set<number>(buggy ? values : []);
  for (const value of values) {
    if (seen.has(target - value)) return true;
    seen.add(value);
  }
  return false;
}

export function brutePair(values: number[], target: number) {
  for (let i = 0; i < values.length; i++) {
    for (let j = i + 1; j < values.length; j++) {
      if (values[i] + values[j] === target) return true;
    }
  }
  return false;
}

export const verifierCases = [
  { values: [2, 7, 11, 15], target: 9 },
  { values: [3], target: 6 },
  { values: [3, 3], target: 6 },
  { values: [-4, 1, 5], target: 1 },
  { values: [], target: 0 },
  { values: [0], target: 0 },
];

export function verifyPair(custom: { values: number[]; target: number }, buggy = false) {
  return [...verifierCases, custom].map(test => ({
    ...test,
    reference: referencePair(test.values, test.target, buggy),
    brute: brutePair(test.values, test.target),
  }));
}

export function parseValues(raw: string): number[] | null {
  if (!raw.trim()) return [];
  const parts = raw.split(',').map(part => part.trim());
  if (parts.length > 12 || parts.some(part => !/^-?\d+$/.test(part) || Math.abs(Number(part)) > 9999)) return null;
  return parts.map(Number);
}
