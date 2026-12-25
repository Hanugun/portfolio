// The example guide, written for this page in both languages. [slot, wrong, right] marks a word a reviewer can check.
import type { Slot, Words } from './guide-model';
export type Piece = string | [slot: Slot, wrong: string, right: string];

export const guideText: Record<'en' | 'ko', Piece[][]> = {
  en: [
    ['Evening comes to a small harbour.'],
    [['boats', '', 'Two boats'], ' are back, and the water is still ', ['sea', '', 'red'], '.'],
    ['A ', ['animal', 'dog', 'cat'], ' is sitting at the end of the ', ['spot', 'beer', 'pier'], '.'],
  ],
  ko: [
    ['작은 항구에 저녁이 왔습니다.'],
    [['boats', '', '배 두 척'], '이 돌아왔고, 바다는 아직 ', ['sea', '', '붉습니다'], '.'],
    [['spot', '구두', '부두'], ' 끝에는 ', ['animal', '강아지', '고양이'], ' 한 마리가 앉아 있습니다.'],
  ],
};
/** The sentences as they are said or written with these words. */
export const sentences = (lang: 'en' | 'ko', words: Words) => guideText[lang].map(line => line.map(piece => typeof piece === 'string' ? piece : piece[words[piece[0]] ? 2 : 1]).join(''));
