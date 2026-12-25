// Draws how many different situations a day can be in after each event: it starts as one, spreads, and closes again.
import type { Lang } from '../lang';
import type { Count } from '../../lab/search';

const wide = 18, gap = 5, tall = 210; // one bar, the space after it, and the tallest bar

export function drawSearch(worlds: { situations: number; steps: Count[] }[], lang: Lang): string {
  const names = lang === 'ko' ? ['셔츠가 한 장일 때', '셔츠가 두 장일 때'] : ['With one shirt on the shelf', 'With two shirts on the shelf'];
  const length = Math.max(48, ...worlds.map(({ steps }) => steps.length)) * (wide + gap);
  const most = Math.max(...worlds.flatMap(({ steps }) => steps.map(step => step.situations)));
  return worlds.map(({ situations, steps }, world) => {
    const bars = steps.map(({ situations, endings, bad }, i) => {
      const height = Math.max(3, situations / most * tall), x = i * (wide + gap);
      const end = endings ? `<circle${bad ? ' class="is-bad"' : ''} cx="${x + wide / 2}" cy="${((tall + height) / 2 + 14).toFixed(1)}" r="${bad ? 8 : 6}"/>` : '';
      return `<rect x="${x}" y="${((tall - height) / 2).toFixed(1)}" width="${wide}" height="${height.toFixed(1)}" rx="2"/>${end}`;
    }).join('');
    return `<figure class="shape"><figcaption>${names[world]} <span>${situations.toLocaleString('en-US')}</span></figcaption><svg viewBox="0 0 ${length} ${tall + 24}" aria-hidden="true">${bars}</svg></figure>`;
  }).join('');
}
