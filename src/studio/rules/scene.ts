// The parts that a drawing of a run needs, in the page's language only. Built with the page, used in the browser.
import type { Lang } from '../lang';
import type { Beat, Scene, Story } from '../../lab/story';

export interface ShortBeat extends Pick<Beat, 'lane' | 'phone' | 'mail' | 'trouble' | 'after'> { text: string }
export interface ShortStory { start: Scene; beats: ShortBeat[]; good: boolean; title: string; text: string }

export const shorten = ({ start, beats, end }: Story, lang: Lang): ShortStory => ({
  start,
  beats: beats.map(({ text, lane, phone, mail, trouble, after }) => ({ text: text[lang], lane, phone, mail, trouble, after })),
  good: end.good,
  title: end.title[lang],
  text: end.text[lang],
});
