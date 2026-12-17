import type { APIRoute } from 'astro';
import { deskSlugs } from '../studio/desk-copy';

export const GET: APIRoute = ({site}) => {
  const paths=['/','/work/',...deskSlugs.map(slug=>`/work/${slug}/`)];
  const entries=paths.flatMap(path=>[path,path==='/'?'/ko/':`/ko${path}`]);
  const xml='<?xml version="1.0" encoding="UTF-8"?>\n'+
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    entries.map(path=>`  <url><loc>${new URL(path,site).href}</loc></url>`).join('\n')+
    '\n</urlset>\n';
  return new Response(xml,{headers:{'Content-Type':'application/xml; charset=utf-8'}});
};
