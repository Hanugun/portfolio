import type { Lang } from '../ink/content';
import { projectsFor, type ProjectKey } from './copy';
import { objectFrames } from './room-camera';
import { deskKey } from './desk-copy';

// A portrait room, not a crop of the desktop. Reuse the original furniture and
// supplied captures; the coordinates also travel with the inspection camera.
const placements: Record<ProjectKey, [number, number, number]> = {
  art: [38, 68, .8], patron: [456, 157, .86], film: [42, 333, 1],
  code: [225, 510, .88], orta: [40, 544, 1.08],
  mindsight: [662, 620, 1.12], bio: [500, 825, .9],
};
const escape = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');

export function mobileRoom(source: string, lang: Lang) {
  const projects = projectsFor(lang);
  const defs = source.match(/<defs>[\s\S]*?<\/defs>/)?.[0];
  if (!defs) throw new Error('The mobile room needs the original room materials.');
  const objects = Object.entries(placements).map(([name, [x, y, scale]]) => {
    const key = name as ProjectKey;
    const frame = objectFrames[key === 'bio' ? 'bio' : deskKey(key)];
    const object = source.match(new RegExp(`<a class="object" data-project="${key}"[\\s\\S]*?</a>`))?.[0];
    if (!object) throw new Error(`Missing original room object: ${key}`);
    const bounds = [x, y, frame.width * scale, frame.height * scale].join(',');
    const labelY = key === 'bio' ? 1003 : y + frame.height * scale + 29;
    // Let the browser size the label backing from its real glyphs, including
    // Korean. Keep the phone's label right-aligned inside the room edge.
    const labelX = key === 'mindsight' ? 500 : x - 7;
    const target = `<rect x="${frame.x}" y="${frame.y}" width="${Math.max(frame.width, 112 / scale)}" height="${Math.max(frame.height, 112 / scale)}" fill="transparent"/>`;
    return `<g transform="translate(${x} ${y}) scale(${scale}) translate(${-frame.x} ${-frame.y})">${object.replace(/aria-label="[^"]*"/, `aria-label="${escape(projects[key].name)}"`).replace('class="object"', `class="object" data-camera-frame="${bounds}"`).replace('</title>', `</title>${target}`)}</g>
      <a class="mobile-room-link" data-project="${key}" href="${escape(projects[key].url)}" tabindex="-1" aria-label="${escape(projects[key].name)}"><foreignObject class="mobile-room-caption" x="${labelX}" y="${labelY - 23}" width="${786 - labelX}" height="40"><div xmlns="http://www.w3.org/1999/xhtml"${key === 'mindsight' ? ' class="align-right"' : ''}><span class="mobile-room-label">${escape(projects[key].name)}<span aria-hidden="true">↗</span></span></div></foreignObject></a>`;
  }).join('');
  const scene = `<svg id="mobile-room" data-room-layout="mobile" viewBox="0 0 800 1040" xmlns="http://www.w3.org/2000/svg" aria-labelledby="mobile-room-title mobile-room-description">
    <title id="mobile-room-title">${lang === 'ko' ? '손안의 나무와 레코드 작업실' : 'A pocket-sized Timber & Vinyl studio'}</title>
    <desc id="mobile-room-description">${lang === 'ko' ? '세로로 배치한 작업실입니다. 액자, TV, 영화, 모니터, 판매 단말기, 휴대폰, 사진을 눌러 실제 프로젝트를 살펴보세요.' : 'A portrait studio. Tap the frame, TV, film, monitor, sales terminal, phone or portrait to explore the real projects.'}</desc>
    ${defs}
    <rect width="800" height="1040" fill="url(#plaster)"/>
    <g class="timber-art">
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
    <g class="turntable mobile-vinyl-control" data-vinyl role="button" tabindex="0" aria-label="${lang === 'ko' ? '레코드 재생' : 'Play the vinyl'}">
      <rect x="283" y="399" width="147" height="80" rx="4" fill="var(--wood-dark)"/>
      <rect x="288" y="404" width="137" height="67" rx="3" fill="var(--wood)"/>
      <g class="vinyl-disc"><circle cx="340" cy="437" r="29" fill="#26392e"/><circle cx="340" cy="437" r="19" fill="none" stroke="#69715a"/><circle cx="340" cy="437" r="9" fill="#c49d62"/><path d="M339 411l8 8" stroke="#89927b"/></g>
      <path d="M404 416v27l-20 13" fill="none" stroke="#c9c6a9" stroke-width="4"/>
    </g>
    <path d="M23 781H777L797 831H3Z" fill="url(#deskwood)"/>
    <path d="M3 831H797V849H3ZM36 849H57V1040H36ZM743 849H764V1040H743Z" fill="url(#timber)"/>
    <path d="M375 715v54l-44 12h165l-44-12v-54" fill="var(--monitor-stand)"/>
    <path d="M231 790H595L613 817H215Z" fill="var(--mat)" stroke="var(--mat-edge)"/>
    <g class="desk-lamp" data-lamp tabindex="-1" aria-pressed="true" aria-label="${lang === 'ko' ? '조명 끄기' : 'Turn the lamp off'}">
      <title>${lang === 'ko' ? '조명 끄기' : 'Turn the lamp off'}</title>
      <rect class="lamp-hit-area" x="580" y="409" width="180" height="114" rx="8" fill="transparent"/>
      <path d="M590 514l58-95 71 22" fill="none" stroke="var(--lamp-dark)" stroke-width="9"/>
      <path class="lamp-shade" d="M691 421l41 12 22 40-94-25Z" fill="var(--lamp)"/>
    </g>
    <ellipse class="lamp-light" cx="690" cy="581" rx="104" ry="142" fill="url(#lamplight)" pointer-events="none"/>
    <rect x="471" y="1009" width="306" height="12" fill="var(--wood)"/>
    ${objects}
    </g>
  </svg>`;
  // The desktop and portrait rooms coexist, so their paint servers must not
  // capture each other's clips. Namespace references as well as definitions.
  return scene.replace(/id="(?!mobile-room)([^"]+)"/g, 'id="mobile-$1"')
    .replace(/url\(#([^)]+)\)/g, 'url(#mobile-$1)');
}
