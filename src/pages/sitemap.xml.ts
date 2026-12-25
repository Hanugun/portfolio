import type { APIRoute } from 'astro';
import { allWork } from '../studio/work-data';

// The pages to find in a search. Each one has a Korean version under /ko/.
const paths = ['/', ...allWork.map(work => `/work/${work.slug}/`), '/rules/'];

export const GET: APIRoute = ({ site }) => {
  const urls = paths.flatMap(path => [path, `/ko${path}`]).map(path => `  <url><loc>${new URL(path, site).href}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
