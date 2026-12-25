// A phone gets an upright room, not a crop of the wide one. The objects are taken out of the wide drawing.
import type { Lang } from '../lang';
import { about, objects, safe } from './objects';

export function phoneRoom(room: string, lang: Lang, { title, music, lamp }: Record<'title' | 'music' | 'lamp', string>) {
  const paints = room.match(/<defs>[\s\S]*?<\/defs>/)![0];
  const placed = objects.map(({ key, frame: [fx, fy, width, height], phone: [x, y, scale] }) => {
    const { name, href } = about(key, lang);
    const drawing = room.match(new RegExp(`<a class="object" data-project="${key}"[\\s\\S]*?</a>`))![0];
    // A finger needs a bigger target than the drawing of a phone.
    const finger = `<rect x="${fx}" y="${fy}" width="${Math.max(width, 112 / scale)}" height="${Math.max(height, 112 / scale)}" fill="transparent"/>`;
    const atRight = key === 'mindsight';
    const labelX = atRight ? 500 : x - 7, labelY = key === 'bio' ? 980 : y + height * scale + 6;
    // The name is HTML inside the drawing, so its plate fits the text in both languages.
    return `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-fx} ${-fy})">${drawing.replace('</title>', `</title>${finger}`)}</g>
    <a href="${safe(href)}" tabindex="-1" aria-hidden="true"><foreignObject x="${labelX}" y="${labelY}" width="${786 - labelX}" height="40"><div xmlns="http://www.w3.org/1999/xhtml" class="phone-name${atRight ? ' at-right' : ''}"><span class="phone-label">${safe(name)}</span></div></foreignObject></a>`;
  }).join('');
  const scene = `<svg id="phone-room" viewBox="0 0 800 1040" xmlns="http://www.w3.org/2000/svg" aria-label="${safe(title)}">
    ${paints}
    <rect width="800" height="1040" fill="url(#plaster)"/>
    <path d="M0 952H800V1040H0Z" fill="url(#floor)"/>
    <rect x="255" y="36" width="285" height="328" rx="3" fill="var(--wood-dark)"/>
    <rect x="267" y="48" width="261" height="302" fill="url(#sky)"/>
    <circle class="day-only" cx="464" cy="98" r="23" fill="#f1dca3"/>
    <path class="night-only" d="M463 76a24 24 0 1 0 22 33 23 23 0 0 1-22-33" fill="#f1dca3"/>
    <path d="M267 295h23v-36h24v22h18v-67h29v58h23v-42h22v65h27v-41h25v29h34v-69h36v136H267Z" fill="var(--city-back)"/>
    <path d="M267 48H528V350H267ZM398 48V350M267 199H528" fill="none" stroke="var(--wood)" stroke-width="9"/>
    <rect class="window-weather" x="267" y="48" width="261" height="302" fill="url(#window-rain)" pointer-events="none"/>
    <path d="M248 355H546V368H248ZM25 479H238V491H25ZM445 362H780V374H445Z" fill="var(--wood)"/>
    <path d="M44 491V515L65 491M220 491V515L199 491M463 374V396L483 374M762 374V396L742 374" fill="none" stroke="var(--hardware)" stroke-width="4"/>
    <g class="turntable" data-switch="music" role="button" tabindex="0" aria-label="${safe(music)}" aria-pressed="false">
      <rect x="283" y="399" width="147" height="80" rx="4" fill="var(--wood-dark)"/>
      <rect x="288" y="404" width="137" height="67" rx="3" fill="var(--wood)"/>
      <g class="vinyl-disc"><circle cx="340" cy="437" r="29" fill="#26392e"/><circle cx="340" cy="437" r="19" fill="none" stroke="#69715a"/><circle cx="340" cy="437" r="9" fill="#c49d62"/><path d="M339 411l8 8" stroke="#89927b"/></g>
      <path d="M404 416v27l-20 13" fill="none" stroke="#c9c6a9" stroke-width="4"/>
    </g>
    <path d="M23 781H777L797 831H3Z" fill="url(#deskwood)"/>
    <path d="M3 831H797V849H3ZM36 849H57V1040H36ZM743 849H764V1040H743Z" fill="url(#timber)"/>
    <path d="M375 715v54l-44 12h165l-44-12v-54" fill="var(--monitor-stand)"/>
    <path d="M231 790H595L613 817H215Z" fill="var(--mat)" stroke="var(--mat-edge)"/>
    <g class="desk-lamp" data-switch="lamp" role="button" tabindex="0" aria-label="${safe(lamp)}" aria-pressed="true">
      <rect class="lamp-hit-area" x="580" y="409" width="180" height="114" rx="8" fill="transparent"/>
      <path d="M590 514l58-95 71 22" fill="none" stroke="var(--lamp-dark)" stroke-width="9"/>
      <path class="lamp-shade" d="M691 421l41 12 22 40-94-25Z" fill="var(--lamp)"/>
    </g>
    <ellipse class="lamp-light" cx="690" cy="581" rx="104" ry="142" fill="url(#lamplight)" pointer-events="none"/>
    <rect x="471" y="1009" width="306" height="12" fill="var(--wood)"/>
    ${placed}
  </svg>`;
  // Both rooms are on the page, so the paints of this one get names of their own.
  return scene.replace(/id="(?!phone-room)([^"]+)"/g, 'id="phone-$1"').replace(/url\(#([^)]+)\)/g, 'url(#phone-$1)');
}
