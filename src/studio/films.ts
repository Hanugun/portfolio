// The published films: titles and lengths as YouTube shows them, with their public covers (checked 23 Dec 2026).
import chovy from '../ink/assets/films/chovy.jpg';
import crashies from '../ink/assets/films/crashies.jpg';
import tenz from '../ink/assets/films/tenz.jpg';
import zeus from '../ink/assets/films/zeus.jpg';

export const films: { id: string; player: string; title: string; minutes: number; href: string; cover: ImageMetadata | string }[] = [
  { id: 'tenz', player: 'TenZ', title: 'Why TenZ Came Back After Retiring at 23', minutes: 18, href: 'https://youtu.be/eQlKp99p5rg', cover: tenz },
  { id: 'sacy', player: 'Sacy', title: 'The Story of Sacy, From League Substitute to VALORANT Champion', minutes: 18, href: 'https://youtu.be/orqD7ukqxwY', cover: 'https://i.ytimg.com/vi/orqD7ukqxwY/maxresdefault.jpg' },
  { id: 'crashies', player: 'Crashies', title: 'Crashies: Masters Champion With No Crowd', minutes: 16, href: 'https://youtu.be/uqwVSIbaRqQ', cover: crashies },
  { id: 'zeus', player: 'Zeus', title: 'Zeus: The League Champion T1 Lost and Won Back', minutes: 20, href: 'https://youtu.be/UTnrKXBLUb0', cover: zeus },
  { id: 'chovy', player: 'Chovy', title: 'Why Praise Made Chovy Stop Taking Risks', minutes: 15, href: 'https://youtu.be/VMi59KNraz8', cover: chovy },
];
