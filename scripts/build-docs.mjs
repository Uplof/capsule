// Builds the Capsule v2 docs site: docs/ + dist/ -> site/. Run from the repo root: node scripts/build-docs.mjs
// Token pages are generated from dist/json/tokens.json, tokens/theme/*.json, tokens/screen/*.json and dist/css/capsule.css. Nothing is hand-copied.
import fs from 'node:fs';
import path from 'node:path';
import { COMPONENTS, COMPONENT_GROUPS, FIGMA_BASE } from '../docs/components.mjs';
import { sampleApp } from '../docs/sample-app.mjs';

const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const T = read('dist/json/tokens.json');
const MODES = [['desktop', 'Desktop'], ['compact', 'Compact'], ['large', 'Large'], ['mobile', 'Mobile']];
const SET = { light: read('tokens/theme/light.json'), ...Object.fromEntries(MODES.map(([m]) => [m, read(`tokens/screen/${m}.json`)])) };
const PKG = read('package.json');
const CSS = fs.readFileSync('dist/css/capsule.css', 'utf8');
const FIGMA = read('docs/figma-links.json');
const VERSION = '0.2.0';   // Capsule v2. Keep in step with the changelog below.
const OUT = 'site';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const must = k => { if (!T[k]) throw new Error('token not found in dist/json/tokens.json: ' + k); return T[k]; };
const cv = k => must(k).cssVar;
const vn = k => cv(k).replace(/^var\(|\)$/g, '');
const flat = (o, p = []) => Object.entries(o).flatMap(([k, v]) => v && v.$value !== undefined ? [[p.concat(k).join('.'), v]] : flat(v, p.concat(k)));
const ref = v => { const m = /^\{(.+)\}$/.exec(v); return m ? m[1] : null; };
const val = k => must(k).value;
const px = s => parseFloat(s);

// ---------- icons ----------
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  search: ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  menu: ic('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  arrow: ic('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  ext: ic('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  copy: ic('<rect x="9" y="9" width="11" height="11"/><path d="M5 15V6a1 1 0 0 1 1-1h9"/>'),
  check: ic('<path d="m5 12 5 5 9-10"/>'),
  plus: ic('<path d="M12 5v14M5 12h14"/>'),
  user: ic('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  bell: ic('<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8Z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
  gear: ic('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>'),
};

ICON.tick = ic('<path d="m5 12 5 5 9-10"/>');
ICON.x = ic('<path d="M6 6l12 12M18 6 6 18"/>');
ICON.back = ic('<path d="M19 12H5M11 6l-6 6 6 6"/>');

// ---------- categories: the Lab's menu group colours, used as round icon circles ----------
const slugCat = n => n.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const CATS = {
  'Guides': { icon: ic('<path d="M5 4h13v14H7a2 2 0 0 0-2 2Z"/><path d="M5 20V6M9 8h5"/>'), desc: 'Start here: install, rules for agents, and how a token change ships.' },
  'Tokens': { icon: ic('<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><circle cx="16.5" cy="16.5" r="3.5"/>'), desc: 'Colour, type, size and shape, as CSS variables with the Lab\'s names.' },
  'Navigation': { icon: ic('<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5Z"/>'), desc: 'Move between screens: the top bar, the tabs and search.' },
  'Actions': { icon: ic('<path d="M13 3 5 14h6l-1 7 8-11h-6Z"/>'), desc: 'Start something: buttons, the save bar, payment modes and keys.' },
  'Inputs': { icon: ic('<path d="M5 19l1-4L16 5l3 3L9 18Z"/><path d="M14 7l3 3"/>'), desc: 'Type, pick and switch: search, fields, selects and checkboxes.' },
  'Data display': { icon: ic('<rect x="3" y="5" width="18" height="14"/><path d="M3 10h18M3 15h18M9 5v14"/>'), desc: 'Show facts: tables, the bill slip, tags and chips.' },
  'Feedback and overlays': { icon: ic('<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8Z"/><path d="M10 20a2 2 0 0 0 4 0"/>'), desc: 'Tell and ask: notes, toasts, dialogs and the quick menu.' },
  'Samples': { icon: ic('<rect x="3" y="4" width="18" height="13"/><path d="M8 21h8M12 17v4"/>'), desc: 'A whole screen built only from Capsule components.' },
  'Empty states': { icon: ic('<path d="M3 13l3-8h12l3 8v6H3Z"/><path d="M3 13h5l1 3h6l1-3h5"/>'), desc: 'What a screen or list shows when there is nothing yet.' },
};
const catCls = n => 'c-' + slugCat(n);
const dot = (cat, extra = '') => `<span class="cdot ${catCls(cat)} ${extra}" aria-hidden="true">${CATS[cat].icon}</span>`;

// ---------- page registry ----------
const pages = [];
const GUIDES = [['intro', 'Intro'], ['how-to-use', 'How to use'], ['ai-agents', 'Capsule for AI agents'], ['updating-tokens', 'Updating tokens'], ['changelog', 'Changelog']];
const TOKENS = [['colour', 'Colour'], ['theme', 'Theme'], ['typography', 'Typography'], ['screen-size', 'Screen size'], ['corners', 'Corners and elevation']];
const SIDEBAR = [
  { label: 'Guides', dir: 'guides', items: GUIDES.map(([s, t]) => ({ s, t })) },
  { label: 'Tokens', dir: 'tokens', items: TOKENS.map(([s, t]) => ({ s, t })) },
  { label: 'Samples', dir: 'samples', items: [{ s: 'counter-sale', t: 'Counter sale screen' }] },
  { label: 'Components', dir: 'components', sub: COMPONENT_GROUPS.map(([g, list]) => ({ label: g, items: list.map(s => ({ s, t: COMPONENTS[s].title })) })) },
];
for (const g of COMPONENT_GROUPS) for (const s of g[1]) { if (!COMPONENTS[s]) throw new Error('missing component ' + s); if (!FIGMA[s]) throw new Error('docs/figma-links.json has no entry for ' + s); }
const NCOMP = COMPONENT_GROUPS.reduce((n, g) => n + g[1].length, 0);

const list = a => `<ul class="tight">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const code = (t, id) => `<div class="prewrap"><button class="btn second" data-copy-target="${id}">${ICON.copy}Copy</button><pre id="${id}"><code>${esc(t)}</code></pre></div>`;
const cp = (txt, label = txt) => `<code class="copyable" data-copy="${esc(txt)}" title="Click to copy">${esc(label)}</code>`;
const table = (head, rows) => `<div class="scroll"><table class="t"><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

// ---------- token data ----------
const FAMILIES = ['sage', 'green', 'lime', 'yellow', 'olive', 'orange', 'red', 'blue', 'teal', 'violet', 'rose', 'slate', 'brown'];
const ramps = {};
for (const k of Object.keys(T)) { const m = /^color\.([a-z]+)\.(\d+)$/.exec(k); if (m) (ramps[m[1]] ??= []).push([+m[2], k]); }
for (const f of Object.keys(ramps)) ramps[f].sort((a, b) => a[0] - b[0]);
for (const f of FAMILIES) if (!ramps[f]) throw new Error('missing colour family ' + f);
for (const f of Object.keys(ramps)) if (!FAMILIES.includes(f)) throw new Error('colour family not on the Colour page: ' + f);

const LIGHT = Object.fromEntries(flat(SET.light).filter(([, v]) => v.$type === 'color').map(([k, v]) => [k, ref(v.$value)]));
for (const k of Object.keys(LIGHT)) if (must(LIGHT[k]).value.toLowerCase() !== must(k).value.toLowerCase()) throw new Error('theme value mismatch for ' + k);
const screenMap = set => Object.fromEntries(flat(SET[set]).map(([k, v]) => [k, ref(v.$value) ? val(ref(v.$value)) : v.$value]));
const SCREEN = Object.fromEntries(MODES.map(([m]) => [m, screenMap(m)]));
for (const [m] of MODES) if (JSON.stringify(Object.keys(SCREEN[m])) !== JSON.stringify(Object.keys(SCREEN.desktop))) throw new Error('screen set ' + m + ' has different tokens from desktop');
const MQ = [...CSS.matchAll(/@media ([^{]+)\{/g)].map(m => m[1].trim());
if (MQ.length !== 3) throw new Error('expected 3 screen size media queries in capsule.css, found ' + MQ.length);

// ---------- token targets: every token has a row (an id anchor) on one token page ----------
const PAGE_OF = { color: 'colour', bg: 'theme', nav: 'theme', line: 'theme', ink: 'theme', careful: 'theme', stop: 'theme', good: 'theme', return: 'theme', action: 'theme', group: 'theme', u: 'screen-size', ctl: 'screen-size', 'ctl-s': 'screen-size', 'h-row': 'screen-size', 'h-field': 'screen-size', 'h-pay': 'screen-size', 'h-save': 'screen-size', gap: 'screen-size', space: 'screen-size', t: 'screen-size', breakpoint: 'screen-size', font: 'typography', radius: 'corners', shadow: 'corners' };
const anchorOf = k => k.replace(/\./g, '-');
const tokenTarget = k => { const page = PAGE_OF[k.split('.')[0]]; if (!page) throw new Error('token group has no docs page: ' + k); return [`tokens/${page}.html`, anchorOf(k)]; };
const USED = {};   // token key -> component slugs that list it
for (const [g, l] of COMPONENT_GROUPS) for (const s of l) for (const k of COMPONENTS[s].tokens) (USED[k] ??= []).push(s);
const usedIn = (k, max = 3) => {
  const u = USED[k] || []; if (!u.length) return '';
  const shown = u.slice(0, max).map(s => `<a href="../components/${s}.html">${esc(COMPONENTS[s].title)}</a>`).join(', ');
  return `<small class="used nolink">Used in ${shown}${u.length > max ? ` and ${u.length - max} more` : ''}</small>`;
};
const STATS = { auto: 0, chips: 0, used: 0, byKind: {} };
const GEN = [];   // every generated link, checked at the end: { from, url, anchor }

// ---------- the link map: every component, token page, guide and token name -> its page or row ----------
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ci = s => s.replace(/[a-z]/gi, c => `[${c.toLowerCase()}${c.toUpperCase()}]`);
const phrase = (s, plural) => s.trim().split(/\s+/).map(w => ci(reEsc(w))).join('\\s+') + (plural ? '(?:e?s)?' : '');
const ALIASES = {
  'top-nav-bar': ['top bar', 'nav bar', 'top nav'], 'global-search': ['nav search', 'top search'],
  'bar-action': ['bar of actions', 'bars of actions'], 'keyboard-key': ['key chip', 'shortcut chip'],
  'medicine-search': ['medicine search field', 'medicine dropdown'], 'table': ['medicine table'],
  'bill-summary': ['bill slip', 'the slip', 'paper slip', 'net amount'], 'quick-menu': ['ctrl space menu', 'ctrl+space menu'],
  'field-tooltip': ['tooltip'],
};
const LK = [];   // { src, len, url, anchor, kind, slug }
for (const [, l] of COMPONENT_GROUPS) for (const s of l) {
  for (const f of [COMPONENTS[s].title.toLowerCase(), ...(ALIASES[s] || [])]) LK.push({ src: phrase(f, true), len: f.length, url: `components/${s}.html`, kind: 'component', slug: s });
}
// pages are matched with their exact capital letters, so the plain word "theme" or "colour" is left alone
const exact = (arr, url) => LK.push({ src: '(?:' + arr.map(reEsc).join('|') + ')', len: Math.max(...arr.map(a => a.length)), url, kind: 'page' });
exact(['Colour', 'Primitives', 'primitives'], 'tokens/colour.html');
exact(['Theme'], 'tokens/theme.html');
exact(['Typography'], 'tokens/typography.html');
exact(['Screen sizes', 'Screen size', 'screen sizes', 'screen size'], 'tokens/screen-size.html');
exact(['Corners and elevation', 'corners and elevation'], 'tokens/corners.html');
exact(['Updating tokens'], 'guides/updating-tokens.html');
exact(['How to use'], 'guides/how-to-use.html');
exact(['Capsule for AI agents'], 'guides/ai-agents.html');
exact(['Changelog'], 'guides/changelog.html');
for (const k of Object.keys(T)) {
  const name = vn(k).replace(/^--/, '');
  const bare = /-/.test(name) || /^t[1-7]$/.test(name) || name === 'ctl';   // "u" and "gap" are plain words, so they need the -- to link
  const [url, anchor] = tokenTarget(k);
  LK.push({ src: (bare ? '(?:--)?' : '--') + ci(reEsc(name)), len: name.length + 2, url, anchor, kind: 'token' });
}
LK.sort((a, b) => b.len - a.len);
const RE = new RegExp('(?<![\\w-])(?:' + LK.map(e => '(' + e.src + ')').join('|') + ')(?![\\w-])', 'g');
const scanComponents = text => { const out = []; let m; RE.lastIndex = 0; while ((m = RE.exec(text))) { let i = 1; while (m[i] === undefined) i++; if (LK[i - 1].kind === 'component') out.push(LK[i - 1].slug); } return out; };

function linkText(txt, ctx, inCode) {
  let out = '', last = 0, m; RE.lastIndex = 0;
  while ((m = RE.exec(txt))) {
    let i = 1; while (m[i] === undefined) i++;
    const e = LK[i - 1];
    if (e.url === ctx.self || (inCode && e.kind !== 'token')) continue;
    const key = e.url + '#' + (e.anchor || '');
    if (ctx.seen.has(key)) continue;
    ctx.seen.add(key);
    out += txt.slice(last, m.index) + `<a class="xl${e.kind === 'token' ? ' tk' : ''}" href="../${e.url}${e.anchor ? '#' + e.anchor : ''}">${m[0]}</a>`;
    last = m.index + m[0].length;
    STATS.auto++; STATS.byKind[e.kind] = (STATS.byKind[e.kind] || 0) + 1; GEN.push({ from: ctx.self, url: e.url, anchor: e.anchor });
  }
  return out + txt.slice(last);
}
// Walks HTML. Never links inside headings, buttons, links, code chips, previews or anything marked nolink.
const VOID = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'path', 'circle', 'rect', 'polyline', 'polygon', 'line', 'use']);
const SKIP_TAG = new Set(['a', 'button', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'pre', 'script', 'style', 'svg', 'th', 'textarea', 'select', 'label', 'small']);
const SKIP_CLS = /(?:^|\s)(?:nolink|copyable|chip|pill|tag|btn|swatch|swb|num|nm|cdot|eyebrow|fact|stage|fit|x-[\w-]+)(?:\s|$)/;
function autolink(html, ctx, resetOnH2 = false) {
  let out = '', skip = 0, code = 0; const stack = [];
  for (const part of html.split(/(<[^>]+>)/)) {
    if (!part) continue;
    if (part[0] !== '<') { out += skip ? part : linkText(part, ctx, code > 0); continue; }
    out += part;
    if (part.startsWith('<!')) continue;
    const close = /^<\/([a-zA-Z0-9]+)/.exec(part);
    if (close) { const t = close[1].toLowerCase(); let top; while ((top = stack.pop())) { if (top.tag === t) break; if (top.skip) skip--; if (top.code) code--; } if (top) { if (top.skip) skip--; if (top.code) code--; } continue; }
    const open = /^<([a-zA-Z0-9]+)([^>]*)>/.exec(part); if (!open) continue;
    const t = open[1].toLowerCase(); if (VOID.has(t) || /\/>$/.test(part)) continue;
    if (t === 'h2' && resetOnH2) ctx.seen.clear();
    const cls = (/class="([^"]*)"/.exec(open[2]) || [])[1] || '';
    const sk = SKIP_TAG.has(t) || SKIP_CLS.test(cls) || /data-nolink/.test(open[2]);
    const cd = t === 'code' && !/copyable/.test(cls);
    const skipCode = t === 'code' && /copyable/.test(cls);
    stack.push({ tag: t, skip: sk || skipCode, code: cd }); if (sk || skipCode) skip++; if (cd) code++;
  }
  return out;
}
const linkPage = (html, self) => autolink(html, { self, seen: new Set() }, true);

const chips = keys => `<ul class="tok">${keys.map(k => { const c = must(k); const [url, a] = tokenTarget(k); STATS.chips++; GEN.push({ from: 'chip', url, anchor: a }); const sw = c.type === 'color' ? `<i style="background:${c.cssVar}"></i>` : ''; return `<li><a class="chip" href="../${url}#${a}" title="${esc(vn(k) + ' = ' + String(c.value))}">${sw}${esc(vn(k))}</a></li>`; }).join('')}</ul>`;

const LOGO = fs.readFileSync('docs/assets/capsule-logo.svg', 'utf8').trim();
const nTokens = Object.keys(T).length, nPrim = Object.keys(T).filter(k => k.startsWith('color.')).length, nTheme = Object.keys(LIGHT).length;

// ---------- hero + shared blocks ----------
function hero({ cat, crumb, title, lead, facts = [], extra = '', logo = false }) {
  const f = facts.map(x => `<span class="fact">${x}</span>`).join('');
  return `<header class="hero"><div class="eyebrow">${dot(cat)}<span class="crumb">${crumb}</span></div>${logo ? `<h1 class="logo-title"><span class="sr-only">Capsule</span>${LOGO}</h1>` : `<h1>${esc(title)}</h1>`}<p class="lead">${lead}</p>${extra || f ? `<div class="meta">${extra}${f}</div>` : ''}</header>`;
}
const CRUMB = { guides: '<a href="../guides/intro.html">Guides</a>', tokens: '<a href="../guides/intro.html#tokens">Tokens</a>' };
const COUNT = () => ({ colour: `${FAMILIES.length} families`, theme: `${GROUPS.length} groups`, typography: '7 sizes', 'screen-size': `${MODES.length} modes`, corners: '1 shadow' });
const TOKEN_DESC = {
  colour: `The raw palette: ${nPrim} colours in ${FAMILIES.length} families. The source, never used in product code.`,
  theme: `${nTheme} colours with a meaning, named as the Lab names them. Use these in product code.`,
  typography: 'Two fonts and seven sizes. Outfit for titles, Instrument Sans for the rest.',
  'screen-size': 'One unit, u, sizes everything. Four modes switch it by screen size.',
  corners: 'Square and flat. The few round things and the one shadow.',
};

// ---------- guides ----------
function intro() {
  const cats = COMPONENT_GROUPS.map(([g, l]) => `<div class="catcard ${catCls(g)} nolink" id="cat-${slugCat(g)}"><div class="cc-h">${dot(g, 'lg')}<div><a class="cc-t" href="../components/${l[0]}.html">${esc(g)}</a><span class="cc-n">${l.length} component${l.length === 1 ? '' : 's'}</span></div></div><p>${esc(CATS[g].desc)}</p><ul class="cc-l">${l.slice(0, 3).map(s => `<li><a href="../components/${s}.html">${esc(COMPONENTS[s].title)}</a></li>`).join('')}${l.length > 3 ? `<li class="more">and ${l.length - 3} more</li>` : ''}</ul></div>`).join('');
  const toks = TOKENS.map(([s, t]) => `<a class="tokcard c-tokens nolink" href="../tokens/${s}.html"><span class="tc-h">${dot('Tokens', 'lg')}<span class="tc-t">${esc(t)}</span></span><span class="tc-d">${esc(TOKEN_DESC[s])}</span><span class="tc-f">${esc(COUNT()[s])}</span></a>`).join('');
  return hero({ cat: 'Guides', crumb: 'Guides', logo: true,
    lead: 'Capsule is the design system of Pharmora, the browser billing and stock software for Indian chemists. Version 2 is the system of the live Pharmora Lab: square, flat, calm.',
    extra: `<a class="btn" href="../guides/how-to-use.html">How to use ${ICON.arrow}</a><a class="btn second" href="#components">Browse components</a><a class="btn second" href="../samples/counter-sale.html">See a sample screen</a><span class="pill ok">v${VERSION}</span>` }) + `
<p>The tokens live in Figma as Variables. They sync to GitHub and are published to npm as ${cp('@mypharmora/capsule')}. The CSS variables carry the Lab's own names, so the Lab can use them with no renaming.</p>
<div class="stat"><div class="box"><b>${nTokens}</b><span>tokens, generated from the repo</span></div><div class="box"><b>${nTheme}</b><span>theme colours, with the Lab's own names</span></div><div class="box"><b>${MODES.length}</b><span>screen sizes, set by one unit</span></div><div class="box"><b>${NCOMP}</b><span>components documented</span></div></div>
<h2 id="components">Components</h2>
<p>${NCOMP} components in ${COMPONENT_GROUPS.length} groups. Each page has a live preview, the rules, the tokens it uses and a link to Figma. The colour of a group is the colour of its menu circle in the Lab.</p>
<div class="catgrid">${cats}</div>
<h2 id="tokens">Tokens</h2>
<p>${nTokens} tokens in five pages. Every token name below links to its row.</p>
<div class="tokgrid">${toks}</div>
<h2 id="layers">Three token layers</h2>
<p>Each layer only points at the one before it.</p>
<div class="diag">
<div class="layer"><b>1. Primitives</b><span>The raw palette: ${nPrim} colours in ${FAMILIES.length} families, plus white.</span><span><code>sage/900</code></span></div>
<div class="arrow">${ICON.arrow}</div>
<div class="layer"><b>2. Theme</b><span>What a colour means, in the Lab's names.</span><span><code>bg-nav</code> <code>ink-3</code> <code>careful-bg</code></span></div>
<div class="arrow">${ICON.arrow}</div>
<div class="layer"><b>3. Screen size</b><span>The unit u, and the sizes built on it, in 4 modes.</span><span><code>u</code> <code>h-row</code> <code>t4</code></span></div>
</div>
<p>Product code uses Theme and Screen size tokens. Primitives are the source and are never used directly. Colour, Theme and Screen size have a page each.</p>
<h2 id="look">The look in four lines</h2>${list(['Square corners everywhere. Round only for icon circles and the switch.', 'Outfit for titles, the logo and big counts. Instrument Sans for everything else.', 'Flat surfaces. A shadow only on dialogs and popups.', 'One theme. A focus or selected item is a 2px green line drawn inside the box.'])}
<h2 id="status">Status</h2>
<div class="cols"><div class="box good"><span class="tag">Ready</span><h3>Tokens</h3><p>Primitives, Theme and Screen size are built and published as CSS, Tailwind, shadcn names, JS and JSON.</p></div>
<div class="box"><span class="tag">In development</span><h3>Components</h3><p>The ${NCOMP} component pages show the Lab's design and rules. Code for components comes later.</p></div></div>
<h2 id="start">Start here</h2>${list(['How to use shows how to install Capsule.', 'Capsule for AI agents has the rules an agent must follow.', 'Updating tokens explains how a change reaches the app.'])}`;
}

function howTo() {
  return hero({ cat: 'Guides', crumb: CRUMB.guides, title: 'How to use', lead: 'Install the package, import one CSS file and use Theme and Screen size tokens in your code.' }) + `
<h2>1. Install</h2>${code('npm i @mypharmora/capsule', 'c1')}
<h2>2. Import the CSS</h2>
<p>One import defines every variable. The Screen size values switch by media query on their own.</p>
${code('import "@mypharmora/capsule/css";', 'c2')}
<p>${cp('shadcn.css')} and ${cp('tailwind.css')} are optional. The first maps shadcn names onto Capsule. The second adds Tailwind 4 classes.</p>
<div class="note"><b>In the Lab.</b> The import replaces ${cp('counter-sale/tokens.css')}. The variable names are the same, so nothing in the Lab's CSS is renamed.</div>
<h2>3. Use the tokens</h2>
<p>Use Theme tokens for colour, like ${cp('--bg-nav')}, ${cp('--ink-3')} and ${cp('--careful-bg')}. Use Screen size tokens for size, like ${cp('--u')}, ${cp('--h-row')} and ${cp('--t3')}. Build a custom size from the unit, as ${cp('calc(var(--u) * 9)')}.</p>
<div class="note"><b>Rule.</b> Never use primitives such as ${cp('--cap-sage-25')} or a hex value in product code. Primitives exist so Theme tokens can point at them.</div>
<h2>Screen sizes</h2>${list([`Capsule sets ${cp('--u')} to 3px, 4px or 5px by screen size. Nothing to set. Details are on <a href="../tokens/screen-size.html">Screen size</a>.`, `Fonts: Outfit (500, 600) and Instrument Sans (400 to 700). Load them in your app. Capsule only names them: ${cp('--cap-font-family-head')} and ${cp('--cap-font-family-text')}.`])}
<h2>Also in the package</h2>${list([`${cp('@mypharmora/capsule/tokens')}: JS constants, typed.`, `${cp('@mypharmora/capsule/tokens.json')}: every token with its value, CSS variable and type.`, 'The tokens folder, for the Push tokens Figma plugin.'])}`;
}

const AGENT_PROMPT = `You are working in a Pharmora codebase that uses Capsule v2 (@mypharmora/capsule), the design system of the live Pharmora Lab.
Before writing UI, read AGENTS.md and llms.txt in node_modules/@mypharmora/capsule. Token data is in @mypharmora/capsule/tokens.json.

Rules:
1. Colours come from Theme variables only: --bg-page, --bg-sheet, --bg-panel, --ink-1, --ink-2, --ink-3, --line-panel and the rest. Never write a hex, rgb or oklch colour.
2. Never use a primitive (--cap-sage-25) in product code.
3. Meaning has its own family. careful = check this, never blocks. stop = cannot go ahead. good = it worked. return = money or goods coming back. Show the word as well as the colour.
4. bg-money is only for the main amount: the Net amount, the big dialog amount.
5. Sizes come from the unit: calc(var(--u) * N), or the Screen size tokens --ctl, --h-row, --h-field, --h-pay, --h-save, --gap, --space-N and --t1 to --t7. No arbitrary pixel values.
6. Square corners everywhere. Round only for icon circles (50%) and the switch.
7. No shadows, except --cap-shadow-dialog on dialogs, dropdowns, toasts and popups.
8. Outfit (--cap-font-family-head) only for titles, the logo and big counts. Everything else is Instrument Sans.
9. Focus and selected = a 2px --line-focus ring drawn inside the box (inset box-shadow), so layout does not move.
10. One primary button per screen area. Every main action shows its keyboard key.
11. Text on a coloured background must pass WCAG AA (4.5:1). npm run check tests the token pairs.
12. Do not edit dist/. To change a token, change tokens/ and open a pull request.
13. Components are still in development. Read the component page in the Capsule docs first. Do not invent variants.
14. Sentence case for headings. Plain, short sentences.`;
function agents() {
  return hero({ cat: 'Guides', crumb: CRUMB.guides, title: 'Capsule for AI agents', lead: 'The package carries what an AI coding agent needs to use Capsule correctly, so it does not guess colours or sizes.' }) + `
<h2>What ships in the package</h2>${list([`${cp('AGENTS.md')}: the rules, in the format coding agents read first.`, `${cp('llms.txt')}: a short index of the tokens and docs for language models.`, `${cp('tokens.json')}: every token with its value, CSS variable and type.`])}
<h2>Rules an agent must follow</h2>
${list(['<b>Theme variables only.</b> <code>--bg-page</code>, <code>--ink-1</code>, <code>--line-panel</code>. Never a hex, and never a primitive like <code>--cap-sage-25</code>.', '<b>Meaning has a family.</b> careful (check this), stop (cannot go ahead), good, return. Show the word too, never colour alone.', '<b>Money highlight is rare.</b> <code>--bg-money</code> only on the main amount.', '<b>Sizes come from the unit.</b> <code>calc(var(--u) * 9)</code> or <code>--h-row</code>, <code>--ctl</code>, <code>--t1</code> to <code>--t7</code>.', '<b>Square and flat.</b> Round only icon circles and the switch. A shadow only on dialogs and popups.', '<b>Two fonts.</b> Outfit for titles, the logo and big counts. Instrument Sans for the rest.', '<b>Focus is an inside line.</b> A 2px <code>--line-focus</code> inset ring.', '<b>Keys on actions.</b> Show the shortcut on every main action.', '<b>Do not edit dist/.</b> Change tokens/ and open a pull request.', '<b>Components are in development.</b> Read the component page first and do not invent variants.'])}
<h2>Ready prompt</h2>
<p>Paste this at the start of a task, or into the agent's project instructions.</p>
${code(AGENT_PROMPT, 'agent-prompt')}`;
}

function updating() {
  // Three stages, grouped by who acts. Each step says who does it and what comes out of it.
  const stages = [
    ['Design', 'In Figma', [
      ['Edit the variables', 'Designer', 'Change <a href="../tokens/colour.html">Primitives</a>, <a href="../tokens/theme.html">Theme</a> or <a href="../tokens/screen-size.html">Screen size</a> in the Capsule Figma file.', 'Variables changed'],
      ['Push tokens', 'Designer', 'Run <b>Capsule: Push tokens</b>. The plugin shows every change before anything is sent.', 'Pull request opened'],
    ]],
    ['Review', 'On GitHub', [
      ['Read the diff', 'Reviewer', 'The pull request lists each token that changed, with its old and new value.', 'Change is visible'],
      ['Contrast check', 'Automatic', 'The build tests every text and background pair against WCAG AA (4.5:1).', 'Fails here = nothing ships', 'stop'],
      ['Merge', 'Reviewer', 'A reviewer approves and merges to main.', 'Merged to main'],
    ]],
    ['Ship', 'To the app', [
      ['Publish', 'Automatic', 'A GitHub Action builds the files and publishes <code>@mypharmora/capsule</code> to npm.', 'New version on npm'],
      ['Update', 'Developer', 'Run <code>npm update @mypharmora/capsule</code>. The app picks up the new tokens.', 'Live in the app', 'good'],
    ]],
  ];
  let n = 0;
  const html = stages.map(([name, where, steps], si) => `<section class="pipe-stage">
  <header class="pipe-head"><span class="pipe-k">Stage ${si + 1}</span><b>${name}</b><em>${where}</em></header>
  <ol class="pipe-steps">${steps.map(([t, who, d, out, tone]) => { n++; return `<li class="pipe-step"><span class="pipe-n">${n}</span><div class="pipe-body"><p class="pipe-t"><b>${t}</b><span class="pipe-who pipe-who-${who.toLowerCase()}">${who}</span></p><p class="pipe-d">${d}</p><p class="pipe-out${tone ? ' pipe-' + tone : ''}">${ICON.arrow}${out}</p></div></li>`; }).join('')}</ol>
</section>`).join('');
  return hero({ cat: 'Guides', crumb: CRUMB.guides, title: 'Updating tokens', lead: 'A token change goes from Figma to the app in seven steps. No one edits the built files by hand.', facts: ['<b>7</b> steps', '<b>3</b> stages', '<b>2</b> run on their own'] }) + `
<div class="pipe">${html}</div>
<h2>Good to know</h2>${list(['The tokens folder is the source. The dist folder and this site are built from it.', 'If a contrast pair drops below 4.5:1 the check fails and nothing is published.', 'Run npm run docs to rebuild this site from the same tokens, so the token pages stay current.'])}`;
}

function changelog() {
  return hero({ cat: 'Guides', crumb: CRUMB.guides, title: 'Changelog', lead: 'What changed in each version of Capsule.', facts: ['<b>2</b> versions'] }) + `
<h2>v0.2.0 <span class="pill ok">Latest</span></h2>
<p class="mono" style="color:var(--ink-3)">4 Dec 2026</p>
${list(['Rebuilt from the Pharmora Lab: square corners, Outfit and Instrument Sans, flat surfaces.', `Theme uses the Lab's own names: <code>bg-nav</code>, <code>ink-3</code>, <code>careful-bg</code>, <code>action-bg</code> and so on (${nTheme} colours).`, `Screen size is built on one unit, <code>u</code>, with 4 modes: Desktop, Compact, Large and Mobile.`, `The Lab's components documented, ${NCOMP} pages, replacing the first list.`, 'Light and Dark are gone. The Lab has one theme.'])}
<h2>v0.1.0</h2>
<p class="mono" style="color:var(--ink-3)">4 Dec 2026</p>
${list(['First release. A rounded shadcn look with Geist, Light and Dark themes and a Desktop and Mobile screen size.', 'Outputs: CSS variables, a shadcn bridge, a Tailwind 4 theme, JS constants and JSON.', 'Replaced in v0.2.0.'])}`;
}

// ---------- token pages ----------
function colour() {
  const sw = k => { const c = must(k), id = k.replace(/\./g, '-'); return `<button class="swatch" id="${id}" data-copy="${esc(vn(k))}" title="Copy ${esc(vn(k))}"><i style="background:${c.cssVar}"></i><span><b>${k.split('.').pop()}</b><em>${esc(c.value)}</em></span></button>`; };
  return hero({ cat: 'Tokens', crumb: CRUMB.tokens, title: 'Colour', lead: `The raw palette. ${nPrim} colours in ${FAMILIES.length} families, plus white.`, facts: [`<b>${nPrim}</b> colours`, `<b>${FAMILIES.length}</b> families`] }) + `
<div class="note">Primitives are the source. Do not use them in product code. Use <a href="theme.html">Theme</a> tokens. Click a swatch to copy its variable.</div>
<div class="fam"><h3>White</h3><div class="sws">${sw('color.white')}</div></div>
${FAMILIES.map(f => `<div class="fam"><h3>${f}</h3><div class="sws">${ramps[f].map(([, k]) => sw(k)).join('')}</div></div>`).join('')}`;
}

const GROUPS = [
  ['bg', 'Background', 'Fills for the page, sheets, panels and the one money highlight.'],
  ['nav', 'Nav', 'Colours for the dark top bar.'],
  ['line', 'Line', 'Borders, dividers and the focus ring.'],
  ['ink', 'Ink', 'Text colours.'],
  ['careful', 'Careful', 'Check this. It never blocks.'],
  ['stop', 'Stop', 'Cannot go ahead.'],
  ['good', 'Good', 'It worked, or it helps.'],
  ['return', 'Return', 'Money or goods coming back.'],
  ['action', 'Action', 'Green for primary actions, links and selected items.'],
  ['group', 'Group', 'Colours of the round menu group icons.'],
];
const MEANING = {
  'bg.nav': 'Top nav bar fill. Also the toast fill.', 'bg.page': 'The page behind everything. The active window tab.', 'bg.tab': 'Inactive counter tab.',
  'bg.sheet': 'White sheets, panels and tables.', 'bg.panel': 'Table headers, soft bars and hover on bar actions.', 'bg.strip': 'Tags and quiet strips.',
  'bg.field': 'Fields, inputs, the bill slip and dialogs.', 'bg.focus': 'Focus, selected and hover. The dialog header and the status strip.',
  'bg.disabled': 'Disabled buttons and the disabled save bar.', 'bg.money': 'Only the main amount: Net amount and the big dialog amount.', 'bg.entry': 'The purchase row being typed.',
  'nav.mint': 'Logo, icons and avatar on the dark bar.', 'nav.field': 'Tabs and the search button on the dark bar.', 'nav.ink': 'Text on the dark bar.', 'nav.line': 'Chip borders on the dark bar.',
  'line.soft': 'Light row lines and borders.', 'line.soft-2': 'Button, select and pill borders.', 'line.panel': 'Borders around panels and sheets.', 'line.field': 'Dashed lines on the slip and key chip borders.',
  'line.strong': 'Input borders and short dividers.', 'line.focus': 'The 2px focus and selected ring, drawn inside.',
  'ink.1': 'Main text.', 'ink.2': 'Table headers and second-level text.', 'ink.3': 'Labels, hints and placeholders.', 'ink.4': 'Quiet details: switch off, a zero count.',
  'ink.on-dark': 'White text on dark fills.', 'ink.disabled': 'Text on a disabled fill.',
  'careful.bg': 'Fill of a careful note, field or chip.', 'careful.line': 'Edge of a careful box.', 'careful.ink': 'Text on a careful fill.', 'careful.ink-2': 'Darker careful text for bold lines.',
  'stop.bg': 'Fill of a stop note or field.', 'stop.line': 'Edge of a stop box. The danger button fill.', 'stop.ink': 'Text on a stop fill. The blocked save bar fill.',
  'good.bg': 'Fill of a good note or pill.', 'good.line': 'Edge of a good box.', 'good.ink': 'Text on a good fill.',
  'return.bg': 'Fill of a return tag or note.', 'return.ink': 'Text for money or goods coming back.',
  'action.bg': 'Primary button and save bar fill.', 'action.hover': 'Hover on primary.', 'action.ink': 'Green text and icons: links, selected items.', 'action.line': 'Quiet border beside green actions.',
  'action.soft': 'Light green wash.', 'action.on': 'White text on green and dark fills.', 'action.on-2': 'Softer text on green.',
  'group.buy': 'Menu group icon: Purchase and Orders.', 'group.stock': 'Menu group icon: stock screens.', 'group.money': 'Menu group icon: money screens.', 'group.reports': 'Menu group icon: reports.',
  'group.people': 'Menu group icon: customers and refills.', 'group.settings': 'Menu group icon: settings.', 'group.masters': 'Menu group icon: masters and lists.',
};
for (const k of Object.keys(LIGHT)) if (!MEANING[k]) throw new Error('no meaning written for theme token ' + k);

function theme() {
  const body = GROUPS.map(([g, label, d]) => {
    const rows = Object.keys(LIGHT).filter(k => k.split('.')[0] === g);
    if (!rows.length) return '';
    return `<h2 id="group-${g}">${label}</h2><p>${d}</p>` + table(['Figma name', 'CSS variable', 'Primitive', 'Meaning', 'Use for and why'], rows.map(k => {
      const c = must(k), p = LIGHT[k];
      return [`<span id="${k.replace(/\./g, '-')}" class="nm"><i class="swb" style="background:${c.cssVar}"></i>${esc(k.replace(/\./g, '/'))}</span><br><small>${esc(c.value)}</small>`, cp(vn(k)), `<span class="nm" style="font-weight:500"><i class="swb" style="background:${must(p).cssVar}"></i>${esc(p.replace('color.', '').replace('.', '/'))}</span>`, esc(MEANING[k]) + usedIn(k), noteCell(NOTES.color[k.replace(/\./g, '/')])];
    }));
  }).join('');
  return hero({ cat: 'Tokens', crumb: CRUMB.tokens, title: 'Theme', lead: `Colours with a meaning, named as the Pharmora Lab names them. ${nTheme} colours in ${GROUPS.length} groups. Use these in product code.`, facts: [`<b>${nTheme}</b> colours`, `<b>${GROUPS.length}</b> groups`] }) + `
<div class="note">Each row points at one primitive. There is one theme. Careful, stop, good and return are four meanings, not four moods. Use the one that fits.</div>${body}`;
}

const ROLES = [
  ['Page title', 'head', 't.5', '', 500, 'Closing stock', '', 'display/page-title'],
  ['Big page title', 'head', 't.6', '', 500, 'Shop settings', '', 'display/page-title-big'],
  ['Section title', 'head', 't.4', '', 500, 'Purchase lines', '', 'display/section'],
  ['Big count', 'head', 't.6', '', 500, '12', '', 'display/count'],
  ['Logo word', 'head', 't.4', '', 500, 'Pharmora', '', 'display/logo'],
  ['Body', 'text', 't.3', '', 400, 'Type a medicine name, or scan', '', 'text/body'],
  ['Value in a field', 'text', 't.3', '', 500, '98200 12345', '', 'text/value'],
  ['Strong button text', 'text', 't.3', '', 600, 'Alt+P', '', 'text/button-strong'],
  ['Table', 'text', 't.2', '', 400, 'Dolo 650, batch B2041', '', 'text/table'],
  ['Table, strong', 'text', 't.2', '', 500, 'Dolo 650', '', 'text/table-strong'],
  ['Label', 'text', 't.1', '', 400, "Patient's mobile", 'color:var(--ink-3);', 'text/label'],
  ['Table header', 'text', 't.1', '', 400, 'Product', 'color:var(--ink-2);letter-spacing:0.01em;', 'text/table-head'],
  ['Save', 'text', 't.4', '', 600, 'Save Cash 450.00', 'background:var(--action-bg);color:var(--action-on);padding:calc(var(--u) * 2) calc(var(--u) * 4);', 'text/save'],
  ['Money, Net amount', 'text', 't.5', '', 600, '450.00', 'background:var(--bg-money);padding:1px calc(var(--u) * 2);letter-spacing:-0.02em;', 'money/net'],
  ['Big money', 'text', 't.7', '', 600, '1,250.00', 'background:var(--bg-money);padding:1px calc(var(--u) * 3);', 'money/big'],
];
// "Use for / why" notes, written by the owner. The build fails if any Theme token or text style has no note.
const NOTES = read('docs/token-notes.json');
for (const k of Object.keys(LIGHT)) if (!NOTES.color?.[k.replace(/\./g, '/')]) throw new Error('docs/token-notes.json has no note for colour ' + k);
for (const r of ROLES) if (!NOTES.text?.[r[7]]) throw new Error('docs/token-notes.json has no note for text style ' + r[7]);
for (const k of Object.keys(NOTES.text)) if (!ROLES.some(r => r[7] === k)) throw new Error('text note without a style on the Typography page: ' + k);
const noteCell = n => `<span class="uf">${esc(n[0])}</span><span class="why">${esc(n[1])}</span>`;
function typography() {
  const fam = f => f === 'head' ? 'Outfit' : 'Instrument Sans';
  const rows = ROLES.map(([role, f, tk, , w, sample, extra, nk]) => [`<b class="nolink">${role}</b>`, `<span style="display:inline-block;font-family:${cv('font.family.' + f)};font-size:${cv(tk)};font-weight:${w};${extra}">${esc(sample)}</span>`, fam(f), `${cp(vn(tk), tk.replace('.', ''))}`, String(w), noteCell(NOTES.text[nk])]);
  const sizes = [1, 2, 3, 4, 5, 6, 7].map(n => [`<span style="font-size:${cv('t.' + n)}">Aa</span> <b>t${n}</b>`, ...MODES.map(([m]) => `<span class="num">${SCREEN[m]['t.' + n]}</span>`), cp(vn('t.' + n))]);
  return hero({ cat: 'Tokens', crumb: CRUMB.tokens, title: 'Typography', lead: 'Two fonts. Outfit for titles, the logo and big counts. Instrument Sans for everything else.', facts: ['<b>2</b> fonts', '<b>7</b> sizes'] }) + `
<div class="note">Sizes are t1 to t7. They change with the screen size, so the same role is a little bigger on a large screen and smaller on a compact one.</div>
<h2>Roles</h2>${table(['Role', 'Preview', 'Font', 'Size', 'Weight', 'Use for and why'], rows)}
<p>Body text uses tabular numbers and a line height of 1.3. The placeholder colour is <code>ink-3</code>. Table numbers align right in the counter sale lines and left in plain lists.</p>
<h2>Type scale across screen sizes</h2>${table(['Token', ...MODES.map(m => m[1]), 'CSS variable'], sizes)}
<h2>Families and weights</h2>${table(['Token', 'Value'], ['font.family.head', 'font.family.text', 'font.family.mono', 'font.weight.regular', 'font.weight.medium', 'font.weight.semibold', 'font.weight.bold'].map(k => [`<span id="${anchorOf(k)}">${cp(vn(k))}</span>`, esc(val(k).replace(/'/g, ''))]))}`;
}

const keys0 = () => Object.keys(SCREEN.desktop);
function screenSize() {
  const keys = keys0();
  const label = k => k.replace('.', '/');
  const rows = keys.map(k => [`<b id="${anchorOf(k)}" class="nolink">${esc(label(k))}</b>${usedIn(k) ? '<br>' + usedIn(k) : ''}`, ...MODES.map(([m]) => `<span class="num">${SCREEN[m][k]}</span>`), cp(vn(k))]);
  const [mqCompact, mqLarge, mqMobile] = MQ;
  const bars = MODES.map(([m, n]) => `<div class="ubar"><span>${n}: u = ${SCREEN[m].u}</span><i style="width:calc(${SCREEN[m].u} * 12)"></i><b>12u = ${px(SCREEN[m].u) * 12}px</b></div>`).join('');
  const demo = MODES.map(([m, n]) => `<div class="box nolink"><h3>${n}</h3><div style="display:grid;gap:8px"><span class="mini" style="height:${SCREEN[m].ctl};line-height:calc(${SCREEN[m].ctl} - 2px);padding:0 calc(${SCREEN[m].u} * 4)">Button, ${SCREEN[m].ctl} tall</span><span style="font-size:${SCREEN[m]['t.3']}">Body text, ${SCREEN[m]['t.3']}</span><span style="display:block;height:${SCREEN[m]['h-row']};background:var(--bg-panel);border-bottom:1px solid var(--line-soft);font-size:${SCREEN[m]['t.2']};padding:0 calc(${SCREEN[m].u} * 2);line-height:${SCREEN[m]['h-row']}">Table row, ${SCREEN[m]['h-row']}</span></div></div>`).join('');
  return hero({ cat: 'Tokens', crumb: CRUMB.tokens, title: 'Screen size', lead: 'One unit, <b>u</b>, sizes everything. It is 3px, 4px or 5px by screen size. Controls, rows, gaps and text all follow it.', facts: [`<b>${MODES.length}</b> modes`, `<b>${keys0().length}</b> tokens`] }) + `
<div class="note">Write sizes as multiples of the unit, like <code>calc(var(--u) * 9)</code>. The Lab's button is 9u tall: 27px compact, 36px default, 45px large.</div>
<h2>The unit</h2><div class="ubars">${bars}</div>
<h2>When each mode applies</h2>${table(['Mode', 'u', 'Applies when'], [
    ['<b>Desktop</b>', SCREEN.desktop.u, `The default: 1280px to 1899px wide.`],
    ['<b>Compact</b>', SCREEN.compact.u, `<code>${esc(mqCompact)}</code>`],
    ['<b>Large</b>', SCREEN.large.u, `<code>${esc(mqLarge)}</code>`],
    ['<b>Mobile</b>', SCREEN.mobile.u, `<code>${esc(mqMobile)}</code>. The unit is back to ${SCREEN.mobile.u}; layouts change instead.`],
  ])}
<p>The breakpoints are tokens too: <span id="breakpoint-mobile-max">${cp(vn('breakpoint.mobile-max'))}</span> (${val('breakpoint.mobile-max')}), <span id="breakpoint-compact-max">${cp(vn('breakpoint.compact-max'))}</span> (${val('breakpoint.compact-max')}) and <span id="breakpoint-large-min">${cp(vn('breakpoint.large-min'))}</span> (${val('breakpoint.large-min')}). Do not write your own media query for these values.</p>
<h2>Every screen token</h2>${table(['Token', ...MODES.map(m => m[1]), 'CSS variable'], rows)}
<h2>Side by side</h2><div class="cols">${demo}</div>`;
}

const ROUND = [
  ['Group icon circle', '10u circle with a white icon. In the quick menu and action list rows.', '<span class="x-rd buy"><svg class="x-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg></span>'],
  ['Option row icon', '8u circle in an option row.', '<span class="x-rd sm" style="background:var(--bg-focus);color:var(--action-bg)"><svg class="x-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></span>'],
  ['Dialog icon', '10u circle in the dialog header.', '<span class="x-rd"><svg class="x-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h9l4 4v14H6Z"/></svg></span>'],
  ['Nav avatar', '7u circle in the top bar.', '<span class="x-rd" style="background:var(--nav-mint);color:var(--bg-nav);width:calc(var(--u) * 7);height:calc(var(--u) * 7)"><svg class="x-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg></span>'],
  ['New purchase icon', '11u circle in the hint box.', '<span class="x-rd buy" style="width:calc(var(--u) * 11);height:calc(var(--u) * 11)"><svg class="x-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/></svg></span>'],
  ['Switch', 'A 10u by 6u pill track with a round 5u knob.', '<span class="x-track on"></span>'],
];
function corners() {
  return hero({ cat: 'Tokens', crumb: CRUMB.tokens, title: 'Corners and elevation', lead: 'Everything is square and flat. Only a few round things exist, and only one thing casts a shadow.', facts: [`<b>${ROUND.length}</b> round things`, '<b>1</b> shadow'] }) + `
<h2>Square everywhere</h2>
<p>Buttons, inputs, tags, chips, tabs, tables, dialogs and sheets all have square corners. There are no pill-shaped chips or buttons. The radius token is <span id="radius-none">${cp(vn('radius.none'))}</span> (${val('radius.none')}).</p>
<h2>The round exceptions</h2>
<p>These are the only round things. Each is a circle, or the switch track.</p>
<div class="rounds">${ROUND.map(([n, d, s]) => `<div class="round-card">${s}<p><b>${n}</b>${d}</p></div>`).join('')}</div>
<div class="note">The <span id="radius-round">${cp(vn('radius.round'))}</span> token (${val('radius.round')}) exists for the switch track. Do not use it for chips or buttons.</div>
<h2>Elevation: dialogs only</h2>
<p>Surfaces are flat. The one shadow, <span id="shadow-dialog">${cp(vn('shadow.dialog'))}</span>, belongs to dialogs, dropdowns, the toast, the calendar and picker popups. There is no dimmed layer behind a dialog.</p>
<div class="shadowpad"><div class="shadowcard"><h3>Dialog shadow</h3><p style="margin:0">A thin line, a soft near shadow and a wide far shadow.</p></div></div>
${table(['Token', 'Value'], [[`<b>shadow/dialog</b>`, `<code style="font-size:var(--t1)">${esc(val('shadow.dialog'))}</code>`]])}`;
}

// ---------- component page ----------
const COMP_SECTIONS = [['preview', 'Preview'], ['usage', 'Usage'], ['variants', 'Variants and states'], ['example', 'In Pharmora'], ['do-dont', "Do and don't"], ['tokens', 'Tokens']];
const proseOf = c => [...c.desc, ...c.use, ...c.avoid, ...c.variants, ...c.states, c.example, c.do, c.dont].join(' \n ');
function relatedFor(slug) {
  const c = COMPONENTS[slug], score = {};
  for (const o of scanComponents(proseOf(c))) if (o !== slug) score[o] = (score[o] || 0) + 2;
  for (const [o, oc] of Object.entries(COMPONENTS)) { if (o === slug) continue; const n = scanComponents(proseOf(oc)).filter(x => x === slug).length; if (n) score[o] = (score[o] || 0) + n; if (oc.group === c.group) score[o] = (score[o] || 0) + 0.5; }
  return Object.entries(score).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 4).map(([o]) => o);
}
function component(c) {
  const url = FIGMA[c.slug] || FIGMA_BASE, self = `components/${c.slug}.html`;
  for (const k of c.tokens) must(k);
  const ctx = () => ({ self, seen: new Set() });
  const L = (t, cx) => autolink(esc(t), cx);
  const LL = (a, cx) => list(a.map(x => L(x, cx)));
  const key = (c.preview.match(/class="x-(?:key|kbd)">([^<]+)</) || [])[1];
  const n = (x, w) => `<b>${x}</b> ${w}${x === 1 ? '' : 's'}`;
  const h = (id, i, t) => `<section class="sec" id="${id}"><h2><span class="num">${String(i).padStart(2, '0')}</span>${esc(t)}</h2>`;
  const use = ctx(), vs = ctx(), ex = ctx(), dd = ctx();
  return hero({ cat: c.group, crumb: `<a href="../guides/intro.html#components">Components</a><span class="sep">/</span><a href="../guides/intro.html#cat-${slugCat(c.group)}">${esc(c.group)}</a>`, title: c.title, lead: c.desc.map(x => L(x, ctx())).join(' '),
    extra: `<span class="pill">In development</span><a class="btn" href="${esc(url)}" target="_blank" rel="noopener noreferrer">View in Figma ${ICON.ext}</a>`,
    facts: [n(c.variants.length, 'variant'), n(c.tokens.length, 'token'), ...(key ? [`Key <span class="x-key">${esc(key)}</span>`] : [])] }) + `
${h('preview', 1, 'Preview')}${c.preview}</section>
${h('usage', 2, 'Usage')}<div class="cols"><div class="box"><h3>When to use</h3>${LL(c.use, use)}</div><div class="box"><h3>When not to use</h3>${LL(c.avoid, use)}</div></div></section>
${h('variants', 3, 'Variants and states')}<div class="cols"><div class="box"><h3>Variants</h3>${LL(c.variants, vs)}</div><div class="box"><h3>States</h3>${LL(c.states, vs)}</div></div></section>
${h('example', 4, 'In Pharmora')}<div class="example"><span class="tag">Example</span><p>${L(c.example, ex)}</p></div></section>
${h('do-dont', 5, "Do and don't")}<div class="dd"><div class="dd-card good"><div class="dd-h"><span class="dd-ic">${ICON.tick}</span><b>Do</b></div><p>${L(c.do, dd)}</p></div><div class="dd-card bad"><div class="dd-h"><span class="dd-ic">${ICON.x}</span><b>Don't</b></div><p>${L(c.dont, dd)}</p></div></div></section>
${h('tokens', 6, 'Tokens')}<p class="sec-note">Each token links to its row on the token page.</p>${chips(c.tokens)}</section>`;
}

// ---------- sample screen ----------
const SAMPLE_USES = ['top-nav-bar', 'window-tab', 'global-search', 'counter-tab', 'medicine-search', 'status-strip', 'status-chip', 'note', 'table', 'tag', 'expiry-highlight', 'bar-action', 'keyboard-key', 'field', 'field-tooltip', 'small-action', 'bill-summary', 'amount-box', 'select', 'switch', 'checkbox', 'payment-mode', 'save-bar', 'action-list-row', 'option-row', 'quick-menu', 'dialog', 'form-input', 'button', 'toast', 'hint-box', 'empty-state'];
for (const s of SAMPLE_USES) if (!COMPONENTS[s]) throw new Error('sample uses a missing component ' + s);
for (const [, l] of COMPONENT_GROUPS) for (const s of l) if (!SAMPLE_USES.includes(s)) throw new Error('component not on the sample screen: ' + s);
function sample() {
  const seg = [['fit', 'Fit'], ['desktop', 'Desktop'], ['compact', 'Compact'], ['large', 'Large']].map(([k, t]) => `<button data-size="${k}" aria-pressed="${k === 'fit'}">${t}</button>`).join('');
  const groups = COMPONENT_GROUPS.map(([g, l]) => `<div class="sv-g"><h3>${dot(g, 'sm')}${esc(g)}</h3><ul class="tight nolink">${l.map(s => { GEN.push({ from: 'samples/counter-sale.html', url: `components/${s}.html`, anchor: '' }); return `<li><a href="../components/${s}.html">${esc(COMPONENTS[s].title)}</a></li>`; }).join('')}</ul></div>`).join('');
  return hero({ cat: 'Samples', crumb: '<a href="../samples/counter-sale.html">Samples</a>', title: 'Counter sale screen', lead: 'A whole Counter sale, built only from Capsule components and tokens. It works: search, add, change the bill and save.', facts: [`<b>${SAMPLE_USES.length}</b> components`, '<b>3</b> desktop sizes'] }) + `
<div class="sv" id="sv" data-size="fit" data-nolink>
<div class="sv-bar"><span class="sv-title">${dot('Samples', 'sm')}<b>Counter sale</b><small>Sample screen</small></span>
<div class="sv-seg" role="group" aria-label="Frame size">${seg}</div><span class="sv-dim" id="sv-dim"></span>
<a class="btn second" href="counter-sale-app.html" target="_blank" rel="noopener">Open in new tab ${ICON.ext}</a><button class="btn" id="sv-full" aria-pressed="false">Full screen</button></div>
<div class="sv-stage" id="sv-stage"><div class="sv-box" id="sv-box"><iframe id="sv-frame" src="counter-sale-app.html" title="Counter sale sample screen"></iframe></div></div>
</div>
<h2>Try it</h2>
${list(['Type <b>dolo</b> or <b>augmentin</b> in the medicine search, then press Enter to add it. Type a name that is not there to see the options.', 'Click a row, then press + or - to change the quantity, or Delete to remove it. The bill and the Net Amount follow.', 'Press Save, or Alt+P. Azithral is on Schedule H, so the dialog asks for the doctor first. Then the toast confirms the bill.', 'Press Ctrl Space for the quick menu. Click Counter 2 to see a free counter, and Purchase for an empty screen.', 'Change the payment mode, use the credit, or hover the patient address to see the tooltip.'])}
<h2>Frame sizes</h2>
<p>Fit fills the frame, so the screen follows your window. Desktop, Compact and Large set the frame to that Screen size, and the unit <code>--u</code> changes with it: 4px on Desktop, 3px on Compact, 5px on Large. Pharmora is a desktop app, so this sample has no phone view.</p>
<h2>Components on this screen</h2>
<p>Every one of the ${NCOMP} components is on this screen. Click one to read its page.</p>
<div class="sv-groups">${groups}</div>`;
}

// ---------- register pages ----------
function withIds(body) {
  const used = new Set(), toc = [];
  body = body.replace(/<h2([^>]*)>([\s\S]*?)<\/h2>/g, (m, attrs, inner) => {
    const label = inner.replace(/<[^>]+>/g, '').trim();
    let id = (/id="([^"]+)"/.exec(attrs) || [])[1];
    if (!id) { const base = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); id = base; let i = 2; while (used.has(id)) id = base + '-' + i++; attrs += ` id="${id}"`; }
    used.add(id); toc.push([id, label]);
    return `<h2${attrs}>${inner}</h2>`;
  });
  return { body, toc };
}
const guideFns = { intro, 'how-to-use': howTo, 'ai-agents': agents, 'updating-tokens': updating, changelog };
const tokFns = { colour, theme, typography, 'screen-size': screenSize, corners };
function addPage(o) {
  if (o.toc) { pages.push(o); return; }
  const w = withIds(o.body); pages.push({ ...o, body: linkPage(w.body, o.url), toc: w.toc, numbered: false });
}
for (const [s, t] of GUIDES) addPage({ url: `guides/${s}.html`, title: t, group: 'Guides', cat: 'Guides', body: guideFns[s](), kw: '' });
for (const [s, t] of TOKENS) addPage({ url: `tokens/${s}.html`, title: t, group: 'Tokens', cat: 'Tokens', body: tokFns[s](), kw: '' });
addPage({ url: 'samples/counter-sale.html', title: 'Counter sale screen', group: 'Samples', cat: 'Samples', body: sample(), kw: 'sample screen counter sale full screen example demo' });
for (const [g, list_] of COMPONENT_GROUPS) for (const s of list_) { const c = COMPONENTS[s]; c.group = g; pages.push({ url: `components/${s}.html`, title: c.title, group: 'Components · ' + g, cat: g, body: component(c), toc: COMP_SECTIONS, numbered: true, related: relatedFor(s), kw: [s, c.desc.join(' '), c.variants.join(' '), c.example].join(' ') }); }

// ---------- search index ----------
const search = pages.map(p => ({ t: p.title, g: p.group, u: p.url, k: p.kw, p: 1 }));
for (const k of Object.keys(T)) {
  const [u, a] = tokenTarget(k), page = u.replace(/^tokens\/|\.html$/g, '');
  search.push({ t: k.replace(/\./g, '/'), g: 'Token · ' + page, u: `${u}#${a}`, k: vn(k) + ' ' + String(T[k].value) });
}

// ---------- shell ----------
function sidebar(cur, root) {
  const link = (dir, it) => { const u = `${dir}/${it.s}.html`; return `<li><a href="${root}${u}"${u === cur ? ' aria-current="page"' : ''}>${esc(it.t)}</a></li>`; };
  const sum = (label, cat, n) => `<summary>${cat ? dot(cat, 'sm') : ''}<span class="sl">${esc(label)}</span><span class="ct">${n}</span></summary>`;
  return SIDEBAR.map(sec => {
    const open = cur.startsWith(sec.dir + '/');
    if (!sec.sub) return `<details${open ? ' open' : ''}>${sum(sec.label, sec.label, sec.items.length)}<ul>${sec.items.map(i => link(sec.dir, i)).join('')}</ul></details>`;
    return `<details${open ? ' open' : ''}>${sum(sec.label, null, NCOMP)}${sec.sub.map(sub => { const sOpen = sub.items.some(i => `${sec.dir}/${i.s}.html` === cur); return `<details${sOpen ? ' open' : ''}>${sum(sub.label, sub.label, sub.items.length)}<ul>${sub.items.map(i => link(sec.dir, i)).join('')}</ul></details>`; }).join('')}</details>`;
  }).join('');
}
function rail(p) {
  if (!p.toc || p.toc.length < 2) return '';
  return `<aside class="rail" aria-label="On this page"><div class="rail-in"><div class="rail-h">On this page</div><ol>${p.toc.map(([id, label], i) => `<li><a href="#${id}">${p.numbered ? `<span class="rn">${String(i + 1).padStart(2, '0')}</span>` : ''}<span>${esc(label)}</span></a></li>`).join('')}</ol></div></aside>`;
}
function pager(idx, root) {
  const card = (n, dir) => `<a class="pg-card ${dir} ${catCls(n.cat)}" href="${root}${n.url}"><span class="dir">${dir === 'prev' ? ICON.back + 'Previous' : 'Next' + ICON.arrow}</span><span class="t">${dot(n.cat)}<span>${esc(n.title)}</span></span><small>${esc(n.group)}</small></a>`;
  const a = pages[idx - 1], b = pages[idx + 1];
  return `<nav class="pager" aria-label="Previous and next page">${a ? card(a, 'prev') : '<span></span>'}${b ? card(b, 'next') : '<span></span>'}</nav>`;
}
function related(p, root) {
  if (!p.related || !p.related.length) return '';
  STATS.used += p.related.length;
  return `<section class="related"><h2>Related components</h2><div class="rel-grid">${p.related.map(s => { const c = COMPONENTS[s]; GEN.push({ from: p.url, url: `components/${s}.html`, anchor: '' }); return `<a class="rel ${catCls(c.group)}" href="${root}components/${s}.html"><span class="rel-h">${dot(c.group)}<b>${esc(c.title)}</b></span><span class="rel-d">${esc(c.desc[0])}</span><small>${esc(c.group)}</small></a>`; }).join('')}</div></section>`;
}
function shell(p, cur, root) {
  const idx = pages.findIndex(x => x.url === cur);
  return `<!doctype html>
<html lang="en" data-root="${root}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)} · Capsule</title>
<meta name="description" content="Capsule, the design system of Pharmora.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Outfit:wght@500;600&display=swap">
<link rel="stylesheet" href="${root}capsule.css"><link rel="stylesheet" href="${root}docs.css">
</head>
<body>
<header class="topbar">
<button class="icon-btn" id="menu-btn" aria-label="Open menu" aria-expanded="false">${ICON.menu}</button>
<a class="brand" href="${root}guides/intro.html" aria-label="Capsule home">${LOGO}</a>
<span class="ver">v${VERSION}</span><span class="spacer"></span>
<a class="toplink" href="https://pharmora-lab.vercel.app/counter-sale/" target="_blank" rel="noopener noreferrer">Pharmora Lab</a>
</header>
<aside class="sidebar" id="sidebar" aria-label="Documentation">
<div class="search">${ICON.search}<input id="q" type="search" placeholder="Search docs" aria-label="Search docs" autocomplete="off"></div>
<ul id="results"></ul>
<nav class="side" id="nav">${sidebar(cur, root)}</nav>
</aside>
<div class="scrim"></div>
<main class="content"><div class="layout ${catCls(p.cat)}${rail(p) ? '' : ' no-rail'}"><article>
${p.body}
${related(p, root)}
${pager(idx, root)}
<div class="pg-foot">Capsule v${VERSION} · Built from tokens, so token pages stay current.</div>
</article>${rail(p)}</div></main>
<div class="toast-copy" id="copy-toast" role="status"></div>
<script src="${root}search-index.js"></script><script src="${root}docs.js"></script>
</body></html>`;
}

// ---------- write ----------
fs.rmSync(OUT, { recursive: true, force: true });
for (const d of ['guides', 'tokens', 'components', 'samples']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
fs.copyFileSync('dist/css/capsule.css', path.join(OUT, 'capsule.css'));
fs.copyFileSync('docs/docs.css', path.join(OUT, 'docs.css'));
fs.copyFileSync('docs/docs.js', path.join(OUT, 'docs.js'));
fs.copyFileSync('docs/sample.js', path.join(OUT, 'samples', 'sample.js'));
fs.writeFileSync(path.join(OUT, 'samples', 'counter-sale-app.html'), sampleApp());
fs.copyFileSync('docs/assets/capsule-logo.svg', path.join(OUT, 'capsule-logo.svg'));
fs.writeFileSync(path.join(OUT, 'search-index.js'), 'window.CAP_SEARCH=' + JSON.stringify(search) + ';\n');
for (const p of pages) fs.writeFileSync(path.join(OUT, p.url), shell(p, p.url, '../'));
// index.html = Intro served from the root. Every body link is written as ../x, so the root copy drops the ../
const introPage = pages[0];
fs.writeFileSync(path.join(OUT, 'index.html'), shell({ ...introPage, body: introPage.body.replace(/href="\.\.\//g, 'href="') }, 'guides/intro.html', ''));

// ---------- check links ----------
let bad = 0;
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(OUT);
const HTML = Object.fromEntries(files.map(f => [path.resolve(f), fs.readFileSync(f, 'utf8')]));
for (const f of files) {
  const html = HTML[path.resolve(f)];
  for (const m of html.matchAll(/(?:href|src)="([^"#]+)(#[^"]*)?"/g)) {
    const u = m[1]; if (/^(https?:|mailto:|data:|javascript:)/.test(u)) continue;
    if (!fs.existsSync(path.resolve(path.dirname(f), u))) { console.error('broken link in', f, '->', u); bad++; }
  }
  for (const m of html.matchAll(/href="([^"#]+)#([^"]+)"/g)) {
    if (/^https?:/.test(m[1])) continue; const t = path.resolve(path.dirname(f), m[1]); if (fs.existsSync(t) && !HTML[t].includes(`id="${m[2]}"`)) { console.error('missing anchor', m[1] + '#' + m[2], 'in', f); bad++; }
  }
  for (const m of html.matchAll(/href="#([^"]+)"/g)) if (!html.includes(`id="${m[1]}"`)) { console.error('missing in-page anchor #' + m[1], 'in', f); bad++; }
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]); const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) { console.error('duplicate id in', f, [...new Set(dup)].slice(0, 5)); bad++; }
}
// every generated link must point at a real page and, if it has one, a real anchor. A page never links to itself.
for (const g of GEN) {
  const t = path.resolve(OUT, g.url);
  if (!HTML[t]) { console.error('generated link to missing page', g); bad++; continue; }
  if (g.anchor && !HTML[t].includes(`id="${g.anchor}"`)) { console.error('generated link to missing anchor', g); bad++; }
  if (g.from === g.url) { console.error('page links to itself', g); bad++; }
}
for (const s of search) {
  const [u, a] = s.u.split('#');
  if (!fs.existsSync(path.join(OUT, u))) { console.error('search points to missing page', s.u); bad++; }
  else if (a && !fs.readFileSync(path.join(OUT, u), 'utf8').includes(`id="${a}"`)) { console.error('search points to missing anchor', s.u); bad++; }
}
// rule check: no raw colours in the docs shell or previews
for (const f of ['docs/docs.css', 'docs/components.mjs', 'docs/docs.js', 'docs/sample.js', 'docs/sample-app.mjs']) { const m = fs.readFileSync(f, 'utf8').match(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|oklch\(/g); if (m) { console.error('raw colour in', f, m.slice(0, 3)); bad++; } }
// rule check: no em dashes in page text
for (const f of files) if (/—/.test(HTML[path.resolve(f)])) { console.error('em dash in', f); bad++; }
const total = STATS.auto + STATS.chips + STATS.used;
console.log(`docs built: ${pages.length} pages + index.html -> ${OUT}/ (${search.length} search entries)${bad ? `, ${bad} problem(s)` : ', all links resolve'}`);
console.log(`links generated: ${STATS.auto} in prose (${Object.entries(STATS.byKind).map(([k, v]) => k + ' ' + v).join(', ')}), ${STATS.chips} token chips, ${STATS.used} related cards, ${total} in all`);
process.exit(bad ? 1 : 0);
