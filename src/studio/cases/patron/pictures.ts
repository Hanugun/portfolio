// Four small pictures drawn for the Patron page, 640 × 360. `glow` is the light each one throws into the room.
export interface Picture { name: readonly [string, string]; glow: string; art: string }

const persimmon = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y}) scale(${r / 50})"><path d="M0-40c34-6 60 12 60 42S34 52 0 52-60 32-60 2-34-46 0-40Z" fill="#e2682a"/><path d="M-60 2c0 30 26 50 60 50s60-20 60-50c-8 18-30 30-60 30S-52 20-60 2Z" fill="#c4501f"/><path d="M-38-14c6-10 14-14 24-16" stroke="#f7a66a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M0-38c-12-16-30-12-36-4 10 2 14 10 16 18 6-6 12-8 20-6 8-2 14 0 20 6 2-8 6-16 16-18-6-8-24-12-36 4Z" fill="#5c7a3c"/><path d="M0-36v-16" stroke="#5a3a24" stroke-width="7" stroke-linecap="round"/></g>`;
const leaf = (x: number, y: number, turn: number, fill: string) => `<path transform="translate(${x} ${y}) rotate(${turn})" d="M0 0c22-26 58-30 86-8-24 26-60 30-86 8Z" fill="${fill}"/>`;
const ripple = (x: number, y: number, w: number, colour: string) => `<path d="M${x} ${y}h${w}" stroke="${colour}" stroke-width="7" stroke-linecap="round"/>`;

export const pictures: Picture[] = [
  { name: ['Night tide', '밤바다'], glow: '#3f74c4',
    art: `<path fill="#16224a" d="M0 0h640v360H0z"/><circle cx="452" cy="104" r="50" fill="#f7e2ac"/><g fill="#f7e2ac"><circle cx="96" cy="58" r="3"/><circle cx="188" cy="112" r="2.4"/><circle cx="270" cy="42" r="2.8"/><circle cx="330" cy="128" r="2.2"/><circle cx="574" cy="46" r="2.8"/><circle cx="50" cy="146" r="2.2"/></g>
      <path fill="#22396f" d="M0 196c60-14 120-14 180 0s120 14 180 0 120-14 180 0 70 10 100 4v160H0z"/><path fill="#2f5597" d="M0 238c50 14 110 14 170 0s120-14 180 0 120 14 180 0 80-10 110-6v128H0z"/><path fill="#4479ba" d="M0 284c60-14 120-14 180 0s130 14 190 0 120-14 180 0 60 8 90 4v72H0z"/><path fill="#79abd6" d="M0 328c60 12 120 12 180 0s120-12 180 0 130 12 190 0 60-8 90-4v36H0z"/>
      ${ripple(424, 214, 56, '#f7e2ac')}${ripple(404, 246, 82, '#ecd08a')}${ripple(432, 278, 48, '#f7e2ac')}${ripple(416, 306, 66, '#ecd08a')}` },
  { name: ['Persimmons', '감나무'], glow: '#f0a24a',
    art: `<path fill="#f6e4bd" d="M0 0h640v360H0z"/><path fill="#f2d79f" d="M0 262h640v98H0z"/><g fill="none" stroke="#5a3a24" stroke-linecap="round"><path d="M-10 66c120-20 210 8 300 30s210 24 370-34" stroke-width="16"/><path d="M196 74c10 30 8 48 4 66M352 108c4 26 4 46 2 64M486 100c8 28 10 46 8 66M262 88c-20-34-24-56-18-92M430 110c26-40 30-70 26-112" stroke-width="9"/></g>
      ${leaf(120, 66, -28, '#4f7a4a')}${leaf(286, 92, 152, '#35603f')}${leaf(392, 108, -42, '#4f7a4a')}${leaf(548, 84, 24, '#35603f')}${leaf(548, 78, -150, '#6d9152')}
      ${persimmon(200, 188, 48)}${persimmon(354, 226, 56)}${persimmon(494, 210, 44)}` },
  { name: ['Morning hills', '아침 산'], glow: '#ee7f7a',
    art: `<path fill="#fbd3b4" d="M0 0h640v360H0z"/><path fill="#f8bfa0" d="M0 120h640v240H0z"/><circle cx="216" cy="150" r="66" fill="#ef6f51"/><path fill="#c9849a" d="M0 206c70-60 120-70 180-22s96 52 150 4 110-70 176-14 90 50 134 26v160H0z"/><path fill="#8d5f88" d="M0 258c90-70 150-62 216-16s110 40 170-8 130-50 254 30v96H0z"/><path fill="#5a4676" d="M0 306c110-60 190-44 260-10s170 30 240-6 100-26 140-10v80H0z"/><path fill="#332c55" d="M0 338c120-26 230-20 330-4s210 8 310-16v42H0z"/>
      <g fill="#332c55"><path d="M112 336l14-52 14 52ZM140 338l12-40 12 40ZM486 338l16-62 16 62ZM520 336l12-44 12 44Z"/></g><g stroke="#332c55" stroke-width="4" fill="none" stroke-linecap="round"><path d="M392 78q10-12 20 0 10-12 20 0M448 106q8-10 16 0 8-10 16 0"/></g>` },
  { name: ['Paper boat', '종이배'], glow: '#3fb9ab',
    art: `<path fill="#13605f" d="M0 0h640v360H0z"/><path fill="#1c7a77" d="M0 170h640v190H0z"/><path fill="#26918a" d="M0 262h640v98H0z"/><circle cx="110" cy="86" r="34" fill="#ffd98a"/>
      ${ripple(40, 214, 90, '#2f9c94')}${ripple(520, 200, 80, '#2f9c94')}${ripple(70, 318, 130, '#48b3a8')}${ripple(470, 312, 120, '#48b3a8')}${ripple(200, 336, 60, '#48b3a8')}
      <path d="M320 84l74 128H246Z" fill="#fffaf0"/><path d="M320 84l74 128h-74Z" fill="#dfd3b8"/><path d="M196 196l62 82h124l62-82-54 16H250Z" fill="#fffaf0"/><path d="M196 196l62 82h62v-66h-70Z" fill="#f1e7d0"/><path d="M444 196l-62 82h-62v-66h70Z" fill="#cdbf9f"/>
      ${ripple(238, 288, 164, '#8fd8cc')}` },
];
