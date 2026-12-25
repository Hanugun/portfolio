// Draws a run as a sequence diagram: who does what, from top to bottom, and what travels between them.
import type { Lang } from '../lang';
import type { ShortStory } from './scene';

const escape = (text: string) => text.replace(/[&<>"]/g, char => `&#${char.charCodeAt(0)};`);

export function drawLanes(story: ShortStory, lang: Lang, key: string): string {
  const ko = lang === 'ko';
  const two = story.beats.some(beat => beat.phone === 1);
  const names = two
    ? [ko ? '휴대폰 A' : 'Phone A', ko ? '서버' : 'Server', ko ? '휴대폰 B' : 'Phone B']
    : [ko ? '휴대폰' : 'Phone', ko ? '서버' : 'Server'];
  let refused = false;
  const rows = story.beats.map(({ text, lane, phone, mail, trouble, after }, i) => {
    const said = after.phones[phone].shown === 'sold out';
    refused ||= said;
    const label = mail === 'sent' || mail === 'sale lost' ? (two ? '' : key) : said ? (ko ? '재고 없음' : 'Sold out') : (ko ? '기록됨' : 'Recorded');
    const before = i ? story.beats[i - 1].after : story.start;
    const wrote = after.rows.length > before.rows.length ? ` data-rows="${after.rows.length}"` : '';
    const arrow = mail ? `<i class="arrow" aria-hidden="true">${label ? `<b>${label}</b>` : ''}</i>` : '';
    const plain = mail === 'answered' && !said; // the arrow's label already says it
    return `<li data-lane="${lane}" data-phone="${phone}"${mail ? ` data-mail="${mail}"` : ''}${trouble ? ' data-trouble' : ''}${wrote} style="--i:${i}"><p${plain ? ' class="sr-only"' : ''}>${escape(text)}</p>${arrow}</li>`;
  });
  return `<div class="lanes" data-lanes="${names.length}"><div class="lane-names" aria-hidden="true">${names.map(name => `<span>${name}</span>`).join('')}</div><ol>${rows.join('')}</ol></div>
<div class="lanes-end" data-good="${story.good}"><p class="lanes-title">${escape(story.title)}</p><p>${escape(story.text)}</p></div>`;
}
