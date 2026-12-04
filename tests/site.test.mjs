import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';

const root = new URL('../dist/', import.meta.url);
async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(entry => entry.isDirectory()
    ? walk(new URL(`${entry.name}/`, dir))
    : [new URL(entry.name, dir)]))).flat();
}
const pages = (await walk(root)).filter(file => file.pathname.endsWith('.html'));
const attribute = (tag, name) => tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1];
const ids = html => [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);

test('build includes both homepages and eight localized project stories', () => {
  assert.equal(pages.length, 10);
  for (const route of ['', 'ko/', ...['orta', 'curizm', 'patron', 'mindsight'].flatMap(slug => [`work/${slug}/`, `ko/work/${slug}/`])]) {
    assert.ok(pages.some(page => page.href === new URL(`${route}index.html`, root).href), route);
  }
});

test('every page has semantic landmarks, a unique heading, and accurate language metadata', async () => {
  const titles = new Set();
  for (const file of pages) {
    const html = await readFile(file, 'utf8');
    const korean = file.pathname.includes('/ko/');
    assert.match(html, new RegExp(`<html lang="${korean ? 'ko' : 'en'}"`));
    assert.equal((html.match(/<h1(?:\s|>)/g) || []).length, 1, file.href);
    assert.match(html, /<main[^>]*id="main"/);
    assert.match(html, /href="#main"/);
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    // Project names are intentionally the same in both languages.
    assert.ok(title && title.includes('Leonid Tsoy'));
    titles.add(title);
    assert.match(html, /<meta name="description" content="[^"]{30,}"/);
    const canonical = html.match(/<link rel="canonical"[^>]*>/)?.[0];
    const path = file.href.slice(root.href.length).replace(/index\.html$/, '');
    assert.equal(attribute(canonical, 'href'), `https://leonid-tsoy.pages.dev/${path}`);
    const pageIds = ids(html);
    assert.equal(pageIds.length, new Set(pageIds).size, `Duplicate IDs: ${file.href}`);
    assert.doesNotMatch(html, /Case studies .* on the way|프로젝트 사례를 준비|lorem ipsum/i);
  }
  assert.ok(titles.size >= 6);
});

test('all local navigation, translations, assets, and fragments resolve', async () => {
  for (const file of pages) {
    const html = await readFile(file, 'utf8');
    for (const match of html.matchAll(/<(?:a|link)\b[^>]*>/g)) {
      const href = attribute(match[0], 'href');
      if (!href || /^(https?:|mailto:)/.test(href)) continue;
      const current = `https://example.test/${file.href.slice(root.href.length).replace(/index\.html$/, '')}`;
      const target = new URL(href, current);
      const relative = decodeURIComponent(target.pathname.slice(1));
      const targetFile = new URL(join(relative, relative.endsWith('/') || !relative ? 'index.html' : ''), root);
      assert.ok((await stat(targetFile)).isFile(), `${href} from ${file.href}`);
      if (target.hash) {
        assert.ok(ids(await readFile(targetFile, 'utf8')).includes(target.hash.slice(1)), `${href} has no target`);
      }
    }
    const alternateTags = [...html.matchAll(/<link rel="alternate"[^>]*>/g)].map(match => match[0]);
    assert.equal(alternateTags.length, 3);
    for (const tag of alternateTags) {
      const target = new URL(attribute(tag, 'href'));
      const targetHtml = await readFile(new URL(`${target.pathname.slice(1)}index.html`, root), 'utf8');
      const locale = attribute(tag, 'hreflang');
      assert.match(targetHtml, new RegExp(`<html lang="${locale === 'ko' ? 'ko' : 'en'}"`));
    }
  }
});

test('resume is a real PDF and professional case studies do not expose private repositories', async () => {
  const pdf = await readFile(new URL('Leonid_Tsoy_Resume.pdf', root));
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.ok(pdf.length > 10000);
  for (const file of pages) {
    assert.doesNotMatch(await readFile(file, 'utf8'), /href="https:\/\/github\.com\/Hanugun\/(bekbaraka|curizm)/i);
  }
});

test('Korean typography ships local font assets instead of depending on OS fonts', async () => {
  const files = await walk(root);
  const stylesheets = await Promise.all(files.filter(file => file.pathname.endsWith('.css')).map(file => readFile(file, 'utf8')));
  const css = stylesheets.join('\n');
  assert.match(css, /@font-face\s*\{[^}]*Noto Sans KR Variable/);
  assert.match(css, /font-family:[^;}]*Noto Sans KR Variable/);
  const fonts = files.filter(file => file.pathname.endsWith('.woff2'));
  assert.ok(fonts.length > 0, 'Self-hosted fonts must be included in the production build');
  for (const font of fonts) {
    assert.equal((await readFile(font)).subarray(0, 4).toString(), 'wOF2');
  }
});
