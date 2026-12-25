// Reads the built site and looks for what a visitor would trip over: dead links, missing pictures and anchors,
// pages without a title or a heading, pictures without alternative text, ids used twice.
// Run after `npm run build`: npm run check
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const files = readdirSync(dist, { recursive: true, withFileTypes: true }).filter(file => file.isFile()).map(file => join(file.parentPath, file.name));
const pages = files.filter(file => file.endsWith('.html'));
const address = file => '/' + relative(dist, file).replaceAll('\\', '/').replace(/index\.html$/, '');
const redirects = existsSync(join(dist, '_redirects'))
  ? readFileSync(join(dist, '_redirects'), 'utf8').split('\n').filter(line => line.startsWith('/')).map(line => line.split(/\s+/)) : [];

const problems = [];
const html = new Map(pages.map(file => [address(file), readFileSync(file, 'utf8')]));
const text = page => page.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
const ids = new Map([...html].map(([path, page]) => [path, [...text(page).matchAll(/\sid="([^"]+)"/g)].map(match => match[1])]));

function find(path) {
  if (html.has(path)) return path;
  if (html.has(`${path}/`)) return `${path}/`;
  const file = join(dist, decodeURIComponent(path));
  return existsSync(file) && statSync(file).isFile() ? path : null;
}

for (const [path, page] of html) {
  if (/http-equiv="refresh"/.test(page)) continue;
  const say = problem => problems.push(`${path}  ${problem}`);
  const body = text(page);
  const isApp = path.startsWith('/codehelper-preview/');
  if (!isApp) {
    if ((body.match(/<h1[\s>]/g) ?? []).length !== 1) say('needs exactly one h1');
    if (!/<meta name="description" content="[^"]{16,}"/.test(body)) say('needs a description');
    if (!/<html lang="(en|ko)"/.test(body)) say('needs a language');
  }
  if (!/<title>[^<]{8,}<\/title>/.test(body)) say('needs a title');
  for (const [tag] of body.matchAll(/<img\b[^>]*>/g)) if (!/\salt(=|\s|>)/.test(tag)) say(`picture without alt: ${tag.slice(0, 90)}`);
  const seen = new Set();
  for (const id of ids.get(path)) { if (seen.has(id)) say(`id used twice: ${id}`); seen.add(id); }

  const targets = [...body.matchAll(/\s(?:href|src|data-src)="([^"]+)"/g)].map(match => match[1])
    .concat([...body.matchAll(/\ssrcset="([^"]+)"/g)].flatMap(match => match[1].split(',').map(part => part.trim().split(/\s+/)[0])));
  // Addresses with the site's own name in them: this page in the other language, the picture for link previews.
  const own = [...body.matchAll(/<(?:link|meta)\b[^>]*\s(?:href|content)="(https:\/\/leonid-tsoy\.pages\.dev[^"]*)"/g)].map(match => new URL(match[1]).pathname);
  for (const target of new Set(targets.concat(own))) {
    if (/^(https?:|mailto:|data:|blob:)/.test(target)) {
      if (target.startsWith('http://')) say(`link without encryption: ${target}`);
      continue;
    }
    const url = new URL(target.replaceAll('&#38;', '&').replaceAll('&amp;', '&'), `https://site${path}`);
    const found = find(url.pathname) ?? (redirects.some(([from]) => from === url.pathname) ? url.pathname : null);
    if (!found) say(`goes nowhere: ${target}`);
    else if (url.hash.length > 1 && html.has(found) && !ids.get(found).includes(decodeURIComponent(url.hash.slice(1)))) say(`no such place on the page: ${target}`);
  }
}
for (const [from, to] of redirects) {
  const url = new URL(to, 'https://site');
  if (!find(url.pathname)) problems.push(`_redirects  ${from} leads to a missing page ${to}`);
}

console.log(problems.length ? problems.join('\n') : `${html.size} pages, no dead links, missing pictures or doubled ids.`);
process.exitCode = problems.length ? 1 : 0;
