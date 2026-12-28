// search-index.mjs — the search index, and the list on parts.html (#209).
//
//   node scripts/search-index.mjs        (npm run search-index)
//
// Writes two things from the pages themselves, so neither can drift:
//   - previews/_search.js: each page's name and group (previews/_site.js
//     PAGES), its plain line (.ds-lead) or description, its subtitle, and
//     every docs section (.docs h2 and the words under it, code samples left
//     out). _site.js loads it the first time search opens;
//   - the list in parts.html, between its markers: every page under its
//     group, with the sample from the page itself (.ds-plain) beside it.
//
// Generated, never edited: `npm run check` fails when it differs from what
// this script makes, so a page change that skips the rebuild is caught.
// No dependencies; the pages are hand-written and regular enough to read with
// a few patterns.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rarr: '→', larr: '←', mdash: '—', ndash: '–', hellip: '…', times: '×' };
const decode = (s) => s
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m);
export const text = (html) => decode(html
  .replace(/<(script|style|pre|svg|template)\b[\s\S]*?<\/\1>/gi, ' ')
  .replace(/<span class="visually-hidden">[\s\S]*?<\/span>/gi, '')
  .replace(/<[^>]+>/g, ' '))
  .replace(/\s+/g, ' ')
  .trim();

// The same slug _site.js gives a docs heading that has no id of its own.
export const slug = (s) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';

const pageList = () => [...read('previews/_site.js').matchAll(/\['([\w-]+\.html)', '([^']+)', '(\w+)'\]/g)].map((m) => ({ file: m[1], title: m[2], group: m[3] }));

// parts.html with its list rewritten from the pages.
const attr = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
export function partsPage() {
  const groups = [...read('previews/_site.js').match(/const GROUPS = \{([\s\S]*?)\};/)[1].matchAll(/(\w+): '([^']+)'/g)].map((m) => [m[1], m[2]]);
  const pages = pageList();
  const html = groups.map(([id, label]) => {
    const rows = pages.filter((p) => p.group === id).map(({ file, title }) => {
      const page = read(`previews/${file}`);
      const lead = page.match(/<p class="ds-lead">([\s\S]*?)<\/p>/)?.[1];
      const sub = text((page.match(/<p class="sub">([\s\S]*?)<\/p>/) ?? ['', ''])[1]);
      const find = attr(`${title} ${label} ${file.slice(0, -5)} ${text(lead ?? '')} ${sub}`.toLowerCase());
      const sample = page.match(/<div class="ds-plain" id="sample">([\s\S]*?)<\/div><!-- \/sample -->/)?.[1];
      if (!sample) return `      <li data-find="${find}"><a href="previews/${file}">${title}</a></li>`;
      // A picture of the part: nothing to tab to, no ids twice, menus shut.
      const mini = sample.replace(/ (id|for|popovertarget|aria-haspopup)="[^"]*"/g, '').replace(/<div class="popover"[\s\S]*?<\/div><\/div>/, '').replace('role="status"', '').replaceAll('src="_', 'src="previews/_');
      return `      <li class="item" data-find="${find}"><a href="previews/${file}"><b>${title}</b><span>${lead}</span></a><div class="mini" inert>${mini}</div></li>`;
    });
    const short = rows.every((r) => !r.includes('class="item"'));
    return `  <section class="grp${short ? ' short' : ''}" id="${id}"><h2 class="ds-h">${label}</h2>\n    <ul>\n${rows.join('\n')}\n    </ul>\n  </section>`;
  }).join('\n');
  return read('parts.html').replace(/(<!-- list:[^>]*-->\n)[\s\S]*?(<!-- \/list -->)/, (_, a, b) => `${a}${html}\n${b}`);
}

export function searchIndex() {
  const pages = pageList();
  const out = [];
  for (const { file, title, group } of pages) {
    const html = read(`previews/${file}`);
    const desc = text((html.match(/<p class="ds-lead">([\s\S]*?)<\/p>/) ?? ['', (html.match(/<meta name="description" content="([^"]*)"/) ?? ['', ''])[1]])[1]);
    const sub = text((html.match(/<p class="sub">([\s\S]*?)<\/p>/) ?? ['', ''])[1]);
    const sections = [];
    const docsAt = html.search(/<div class="docs">/);
    if (docsAt >= 0) {
      const docs = html.slice(docsAt).replace(/<\/body>[\s\S]*$/, '');
      const used = new Set();
      const parts = docs.split(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/);
      for (let i = 1; i < parts.length; i += 3) {
        const heading = text(parts[i + 1]);
        if (!heading) continue;
        const own = parts[i].match(/\bid="([^"]+)"/);
        let id = own ? own[1] : slug(heading);
        if (!own) { const base = id; let n = 2; while (used.has(id)) id = `${base}-${n++}`; }
        used.add(id);
        sections.push([id, heading, text(parts[i + 2] ?? '')]);
      }
    }
    out.push({ f: file, t: title, g: group, d: desc, s: sub, h: sections });
  }
  return '// Generated by scripts/search-index.mjs from the pages. Do not edit: run\n'
    + '// `npm run search-index` after changing a page, and `npm run check` checks it.\n'
    + '// Each entry: f file, t title, g section, d description, s subtitle,\n'
    + '// h docs sections as [id, heading, words].\n'
    + `window.__designSearch = ${JSON.stringify(out, null, 0).replace(/\},\{/g, '},\n{')};\n`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(new URL('previews/_search.js', root), searchIndex());
  writeFileSync(new URL('parts.html', root), partsPage());
  console.log('wrote previews/_search.js and the list in parts.html');
}
