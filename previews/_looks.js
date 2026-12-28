// _looks.js — the look picker, and the sample screen that wears it (ADR-0030).
//
// Loaded the first time a visitor opens Look, and by the pages at the root.
// _site.js puts the chosen look on <html> and keeps it from page to page
// (window.dsLook); this file draws the choices. "Make yours" runs the real
// generator (scripts/theme.mjs) in the browser: the same few lines, the same
// steps and the same contrast floors as a product's theme file.
import { parse, derive, gate } from '../scripts/theme.mjs';
import { oklchToHex } from '../scripts/colour.mjs';

const at = (path) => new URL(path, import.meta.url);
export const NAMES = { '': 'brignano.io', guidebook: 'Guidebook', driftwood: 'Driftwood', sites: 'Sites', homelab: 'Homelab' };

// What the sample screen says for each look. Demo data only.
export const DEMOS = {
  house: {
    brand: 'brignano.io', tabs: ['Projects', 'Notes', 'About'], action: 'New project',
    eyebrow: 'This month', headline: '3 projects shipped. 1 needs a look.',
    stats: [['Live', '9'], ['Shipped', '3'], ['Open issues', '14']],
    alert: ['The new logo is waiting on a review', 'The change has been open for two days.', 'Review it', 'Later'],
    cols: ['Project', 'Status', 'Updated'],
    rows: [['Design', 'success', 'Live', 'Today'], ['Driftwood', 'success', 'Live', 'Mon'], ['Homelab', 'attention', 'In review', 'Sun'], ['Card', 'success', 'Live', 'Fri']],
  },
  homelab: {
    brand: 'homelab', tabs: ['Hosts', 'Backups', 'Alerts'], action: 'Add host',
    eyebrow: 'Today', headline: '5 hosts. 1 needs you.',
    stats: [['Hosts up', '4 of 5'], ['Busiest', '71%'], ['Last backup', '03:00']],
    alert: ['pi-dns is running hot', 'Over 70% busy for the last hour.', 'Restart', 'Not now'],
    cols: ['Host', 'Status', 'Busy'],
    rows: [['pve-01', 'success', 'Running', '23%'], ['pi-dns', 'attention', 'Slow', '71%'], ['media', 'success', 'Running', '35%'], ['offsite', 'danger', 'Stopped', '–']],
  },
  driftwood: {
    brand: 'Driftwood', tabs: ['Map', 'Changes', 'Scans'], action: 'Run scan',
    eyebrow: 'Since Monday', headline: '2 parts changed without the diagram.',
    stats: [['Services', '14'], ['Changed', '2'], ['Last scan', '09:30']],
    alert: ['checkout talks to a new database', 'It isn’t on the diagram yet.', 'Add it', 'Ignore'],
    cols: ['Service', 'Status', 'Calls'],
    rows: [['api', 'success', 'Matches', '1,204'], ['checkout', 'attention', 'Changed', '388'], ['billing', 'success', 'Matches', '96'], ['search', 'danger', 'Missing', '–']],
  },
  sites: {
    brand: 'Sites', tabs: ['My site', 'Changes', 'Visits'], action: 'Ask for a change',
    eyebrow: 'Corner Bakery', headline: 'Your site, changed when you ask.',
    stats: [['Visits this week', '1,284'], ['Changes asked', '3'], ['Waiting', '1']],
    alert: ['Sunday hours are waiting on you', 'Reply with the new times and it goes live.', 'Reply', 'Later'],
    cols: ['Change', 'Status', 'Asked'],
    rows: [['New photos', 'success', 'Live', 'Mon'], ['Sunday hours', 'attention', 'Waiting', 'Tue'], ['Holiday menu', 'success', 'Live', 'Wed']],
  },
  guidebook: {
    brand: 'Guidebook', tabs: ['Guides', 'People', 'Settings'], action: 'New guide',
    eyebrow: 'This week', headline: 'Show people the way, one step at a time.',
    stats: [['Guides', '12'], ['Finished', '86%'], ['Got stuck', '3']],
    alert: ['3 people got stuck on step 4', 'The button it points at has moved.', 'Fix the step', 'Later'],
    cols: ['Guide', 'Status', 'Finished'],
    rows: [['Set up billing', 'success', 'Live', '91%'], ['Invite your team', 'attention', 'Needs a fix', '62%'], ['Export a report', 'success', 'Live', '88%']],
  },
  yours: {
    brand: 'Yours', tabs: ['Home', 'Orders', 'Help'], action: 'New order',
    eyebrow: 'Today', headline: 'Your product, looking like yours.',
    stats: [['Orders', '18'], ['Shipped', '15'], ['Waiting', '3']],
    alert: ['One order needs an address', 'The customer left it blank.', 'Ask them', 'Later'],
    cols: ['Order', 'Status', 'Placed'],
    rows: [['Blue lamp', 'success', 'Shipped', 'Mon'], ['Oak shelf', 'attention', 'Waiting', 'Tue'], ['Two mugs', 'success', 'Shipped', 'Tue']],
  },
};

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const WARN = '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M8.3 2.9c.8-1.3 2.6-1.3 3.4 0l6 10.1c.8 1.4-.2 3-1.7 3H4c-1.5 0-2.5-1.6-1.7-3l6-10.1zM10 7a1 1 0 00-1 1v3a1 1 0 002 0V8a1 1 0 00-1-1zm0 8a1 1 0 100-2 1 1 0 000 2z"/></svg>';

// One screen made of real parts, for the look being worn.
export function screen(id = window.dsLook.id) {
  const d = DEMOS[id || 'house'];
  return `<div class="demo-bar"><span class="demo-brand">${esc(d.brand)}</span><span class="demo-tabs" aria-hidden="true">${d.tabs.map((t, i) => `<span${i ? '' : ' class="on"'}>${esc(t)}</span>`).join('')}</span><span class="btn btn-primary btn-sm" data-part="button">${esc(d.action)}</span></div>
<div class="demo-body"><div class="demo-head"><p class="eyebrow">${esc(d.eyebrow)}</p><p class="demo-h">${esc(d.headline)}</p></div>
<ul class="demo-nums" data-part="stat">${d.stats.map(([l, v]) => `<li><b>${esc(v)}</b><span>${esc(l)}</span></li>`).join('')}</ul>
<div class="msg msg-attention" data-part="msg">${WARN}<div class="msg-content"><p class="msg-title">${esc(d.alert[0])}</p><p class="msg-body">${esc(d.alert[1])}</p></div></div>
<table class="table" data-part="table"><thead><tr><th scope="col">${esc(d.cols[0])}</th><th scope="col">${esc(d.cols[1])}</th><th scope="col" class="num">${esc(d.cols[2])}</th></tr></thead><tbody>${d.rows.map(([n, t, s, v]) => `<tr><td>${esc(n)}</td><td><span class="pill pill-${t}" data-part="pill">${esc(s)}</span></td><td class="num">${esc(v)}</td></tr>`).join('')}</tbody></table></div>`;
}

// ── The recipe: a product's theme file, or the visitor's own ──────────────
const files = new Map();
const text = (path) => {
  if (!files.has(path)) files.set(path, fetch(at(path)).then((r) => { if (!r.ok) throw new Error(`${path}: ${r.status}`); return r.text(); }));
  return files.get(path);
};
// The lines of a theme file, without comments or the shell line, which says
// what shape the main screen takes and changes nothing you can see here.
const lines = (source) => source.split('\n').map((l) => l.replace(/\s*#.*$/, '').trim()).filter((l) => l && !l.startsWith('shell')).join('\n');
export const recipe = async (id) => (id === 'yours' ? window.dsLook.recipe : lines(await text(`../themes/${id}.theme`)));

const START = 'kit: larch\nground: wash\nhue: 25\ntypeface: bricolage-grotesque\ncorners: 14';
// Every "Make yours" look starts from the larch kit (kits/larch.css).
const kit = async () => new Map([...(await text('../kits/larch.css')).replace(/\/\*[\s\S]*?\*\//g, '').split('}')[0].matchAll(/--([\w-]+):\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));

// How many colours the last "yours" look got wrong: none, with these steps,
// but the page says what the generator says rather than assuming it.
export let faint = 0;
async function wearYours(source) {
  const base = await kit();
  const theme = parse('yours', source);
  const all = new Map([...base, ...derive(theme, base)]);
  faint = gate('yours', all, [['light', 0], ['dark', 1]]).length;
  window.dsLook.set('yours', { recipe: source, css: [...all].map(([k, v]) => `--${k}: ${v};`).join('') });
}

// ── The picker ────────────────────────────────────────────────────────────
const option = (name, value, label) => `<label><input type="radio" name="${name}" value="${value}">${label}</label>`;
export function picker() {
  const box = document.createElement('div');
  box.className = 'ds-picker';
  box.innerHTML = `<fieldset class="ds-pick" aria-label="Look">${Object.entries(NAMES).map(([v, n]) => option('ds-look', v, n)).join('')}${option('ds-look', 'yours', 'Make yours')}</fieldset>
<div class="ds-make" hidden>
  <div><label class="ds-lab" for="ds-hue">Colour</label><input type="range" id="ds-hue" min="0" max="360"></div>
  <fieldset><legend>Background</legend><div class="ds-opts">${option('ds-ground', 'bright', 'Bright')}${option('ds-ground', 'wash', 'Tinted')}</div></fieldset>
  <fieldset><legend>Headings</legend><div class="ds-opts">${option('ds-face', 'bricolage-grotesque', 'Bold')}${option('ds-face', 'newsreader', 'Bookish')}${option('ds-face', 'ibm-plex-mono', 'Code')}</div></fieldset>
  <fieldset><legend>Corners</legend><div class="ds-opts">${option('ds-corners', '0', 'Square')}${option('ds-corners', '8', 'Soft')}${option('ds-corners', '14', 'Round')}</div></fieldset>
</div>`;
  const $ = (q) => box.querySelector(q);
  const pick = (name, value) => { const i = $(`[name="${name}"][value="${value}"]`); if (i) i.checked = true; };
  $('.ds-make').style.setProperty('--rainbow', `linear-gradient(90deg, ${Array.from({ length: 13 }, (_, i) => oklchToHex(0.62, 0.17, i * 30)).join(', ')})`);
  const mine = Object.fromEntries((window.dsLook.recipe || START).split('\n').map((l) => l.split(': ')));
  $('#ds-hue').value = mine.hue;
  pick('ds-ground', mine.ground); pick('ds-face', mine.typeface); pick('ds-corners', mine.corners);
  const show = () => { pick('ds-look', window.dsLook.id); $('.ds-make').hidden = window.dsLook.id !== 'yours'; };
  show();
  document.addEventListener('ds:look', show, { signal: window.dsPage.signal });
  const now = (name) => $(`[name="${name}"]:checked`).value;
  const change = () => {
    if (now('ds-look') !== 'yours') { window.dsLook.set(now('ds-look')); return; }
    wearYours(`kit: larch\nground: ${now('ds-ground')}\nhue: ${$('#ds-hue').value}\ntypeface: ${now('ds-face')}\ncorners: ${now('ds-corners')}`);
  };
  box.addEventListener('change', change);
  $('#ds-hue').addEventListener('input', change);
  return box;
}

// Picks a look for the visitor, as a button on the page does.
export async function wear(id) {
  if (id === 'yours') await wearYours(window.dsLook.recipe || START);
  else window.dsLook.set(id);
}

export async function copy(button, words) {
  try { await navigator.clipboard.writeText(words); button.textContent = 'Copied'; } catch { button.textContent = 'Press and hold to copy'; }
}
