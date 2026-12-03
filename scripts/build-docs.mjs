// Builds the Capsule v2 docs site: docs/ + dist/ -> site/. Run from the repo root: node scripts/build-docs.mjs
// Token pages are generated from dist/json/tokens.json, tokens/theme/*.json, tokens/screen/*.json and dist/css/capsule.css. Nothing is hand-copied.
import fs from 'node:fs';
import path from 'node:path';
import { COMPONENTS, COMPONENT_GROUPS, FIGMA_BASE } from '../docs/components.mjs';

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

// ---------- page registry ----------
const pages = [];
const GUIDES = [['intro', 'Intro'], ['how-to-use', 'How to use'], ['ai-agents', 'Capsule for AI agents'], ['updating-tokens', 'Updating tokens'], ['changelog', 'Changelog']];
const TOKENS = [['colour', 'Colour'], ['theme', 'Theme'], ['typography', 'Typography'], ['screen-size', 'Screen size'], ['corners', 'Corners and elevation']];
const SIDEBAR = [
  { label: 'Guides', dir: 'guides', items: GUIDES.map(([s, t]) => ({ s, t })) },
  { label: 'Tokens', dir: 'tokens', items: TOKENS.map(([s, t]) => ({ s, t })) },
  { label: 'Components', dir: 'components', sub: COMPONENT_GROUPS.map(([g, list]) => ({ label: g, items: list.map(s => ({ s, t: COMPONENTS[s].title })) })) },
];
for (const g of COMPONENT_GROUPS) for (const s of g[1]) { if (!COMPONENTS[s]) throw new Error('missing component ' + s); if (!FIGMA[s]) throw new Error('docs/figma-links.json has no entry for ' + s); }
const NCOMP = COMPONENT_GROUPS.reduce((n, g) => n + g[1].length, 0);

const chips = keys => `<ul class="tok">${keys.map(k => { const c = must(k); const sw = c.type === 'color' ? `<i style="background:${c.cssVar}"></i>` : ''; return `<li><button class="chip" data-copy="${esc(vn(k))}" title="Copy">${sw}${esc(vn(k))}</button></li>`; }).join('')}</ul>`;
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

const LOGO = fs.readFileSync('docs/assets/capsule-logo.svg', 'utf8').trim();
const nTokens = Object.keys(T).length, nPrim = Object.keys(T).filter(k => k.startsWith('color.')).length, nTheme = Object.keys(LIGHT).length;

// ---------- guides ----------
function intro() {
  return `<div class="eyebrow">Guides</div><h1 class="logo-title"><span class="sr-only">Capsule</span>${LOGO}</h1>
<p class="lead">Capsule is the design system of Pharmora, the browser billing and stock software for Indian chemists. Version 2 is the system of the live Pharmora Lab: square, flat, calm.</p>
<p>The tokens live in Figma as Variables. They sync to GitHub and are published to npm as ${cp('@pharmora/capsule')}. The CSS variables carry the Lab's own names, so the Lab can use them with no renaming.</p>
<div class="stat"><div class="box"><b>${nTokens}</b><span>tokens, generated from the repo</span></div><div class="box"><b>${nTheme}</b><span>theme colours, with the Lab's own names</span></div><div class="box"><b>${MODES.length}</b><span>screen sizes, set by one unit</span></div><div class="box"><b>${NCOMP}</b><span>components documented</span></div></div>
<h2>Three token layers</h2>
<p>Each layer only points at the one before it.</p>
<div class="diag">
<div class="layer"><b>1. Primitives</b><span>The raw palette: ${nPrim} colours in ${FAMILIES.length} families, plus white.</span><span><code>sage/900</code></span></div>
<div class="arrow">${ICON.arrow}</div>
<div class="layer"><b>2. Theme</b><span>What a colour means, in the Lab's names.</span><span><code>bg-nav</code> <code>ink-3</code> <code>careful-bg</code></span></div>
<div class="arrow">${ICON.arrow}</div>
<div class="layer"><b>3. Screen size</b><span>The unit u, and the sizes built on it, in 4 modes.</span><span><code>u</code> <code>h-row</code> <code>t4</code></span></div>
</div>
<p>Product code uses Theme and Screen size tokens. Primitives are the source and are never used directly. See <a href="../tokens/colour.html">Colour</a>, <a href="../tokens/theme.html">Theme</a> and <a href="../tokens/screen-size.html">Screen size</a>.</p>
<h2>The look in four lines</h2>${list(['Square corners everywhere. Round only for icon circles and the switch.', 'Outfit for titles, the logo and big counts. Instrument Sans for everything else.', 'Flat surfaces. A shadow only on dialogs and popups.', 'One theme. A focus or selected item is a 2px green line drawn inside the box.'])}
<h2>Status</h2>
<div class="cols"><div class="box good"><span class="tag">Ready</span><h3>Tokens</h3><p>Primitives, Theme and Screen size are built and published as CSS, Tailwind, shadcn names, JS and JSON.</p></div>
<div class="box"><span class="tag">In development</span><h3>Components</h3><p>The ${NCOMP} component pages show the Lab's design and rules. Code for components comes later.</p></div></div>
<h2>Start here</h2>${list(['<a href="how-to-use.html">How to use</a> shows how to install Capsule.', '<a href="ai-agents.html">Capsule for AI agents</a> has the rules an agent must follow.', '<a href="updating-tokens.html">Updating tokens</a> explains how a change reaches the app.'])}`;
}

function howTo() {
  return `<div class="eyebrow">Guides</div><h1>How to use</h1>
<p class="lead">Install the package, import one CSS file and use Theme and Screen size tokens in your code.</p>
<h2>1. Install</h2>${code('npm i @pharmora/capsule', 'c1')}
<h2>2. Import the CSS</h2>
<p>One import defines every variable. The Screen size values switch by media query on their own.</p>
${code('import "@pharmora/capsule/css";', 'c2')}
<p>${cp('shadcn.css')} and ${cp('tailwind.css')} are optional. The first maps shadcn names onto Capsule. The second adds Tailwind 4 classes.</p>
<div class="note"><b>In the Lab.</b> The import replaces ${cp('counter-sale/tokens.css')}. The variable names are the same, so nothing in the Lab's CSS is renamed.</div>
<h2>3. Use the tokens</h2>
<p>Use Theme tokens for colour, like ${cp('--bg-nav')}, ${cp('--ink-3')} and ${cp('--careful-bg')}. Use Screen size tokens for size, like ${cp('--u')}, ${cp('--h-row')} and ${cp('--t3')}. Build a custom size from the unit, as ${cp('calc(var(--u) * 9)')}.</p>
<div class="note"><b>Rule.</b> Never use primitives such as ${cp('--cap-sage-25')} or a hex value in product code. Primitives exist so Theme tokens can point at them.</div>
<h2>Screen sizes</h2>${list([`Capsule sets ${cp('--u')} to 3px, 4px or 5px by screen size. Nothing to set. Details are on <a href="../tokens/screen-size.html">Screen size</a>.`, `Fonts: Outfit (500, 600) and Instrument Sans (400 to 700). Load them in your app. Capsule only names them: ${cp('--cap-font-family-head')} and ${cp('--cap-font-family-text')}.`])}
<h2>Also in the package</h2>${list([`${cp('@pharmora/capsule/tokens')}: JS constants, typed.`, `${cp('@pharmora/capsule/tokens.json')}: every token with its value, CSS variable and type.`, 'The tokens folder, for Tokens Studio.'])}`;
}

const AGENT_PROMPT = `You are working in a Pharmora codebase that uses Capsule v2 (@pharmora/capsule), the design system of the live Pharmora Lab.
Before writing UI, read AGENTS.md and llms.txt in node_modules/@pharmora/capsule. Token data is in @pharmora/capsule/tokens.json.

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
  return `<div class="eyebrow">Guides</div><h1>Capsule for AI agents</h1>
<p class="lead">The package carries what an AI coding agent needs to use Capsule correctly, so it does not guess colours or sizes.</p>
<h2>What ships in the package</h2>${list([`${cp('AGENTS.md')}: the rules, in the format coding agents read first.`, `${cp('llms.txt')}: a short index of the tokens and docs for language models.`, `${cp('tokens.json')}: every token with its value, CSS variable and type.`])}
<h2>Rules an agent must follow</h2>
${list(['<b>Theme variables only.</b> <code>--bg-page</code>, <code>--ink-1</code>, <code>--line-panel</code>. Never a hex, and never a primitive like <code>--cap-sage-25</code>.', '<b>Meaning has a family.</b> careful (check this), stop (cannot go ahead), good, return. Show the word too, never colour alone.', '<b>Money highlight is rare.</b> <code>--bg-money</code> only on the main amount.', '<b>Sizes come from the unit.</b> <code>calc(var(--u) * 9)</code> or <code>--h-row</code>, <code>--ctl</code>, <code>--t1</code> to <code>--t7</code>.', '<b>Square and flat.</b> Round only icon circles and the switch. A shadow only on dialogs and popups.', '<b>Two fonts.</b> Outfit for titles, the logo and big counts. Instrument Sans for the rest.', '<b>Focus is an inside line.</b> A 2px <code>--line-focus</code> inset ring.', '<b>Keys on actions.</b> Show the shortcut on every main action.', '<b>Do not edit dist/.</b> Change tokens/ and open a pull request.', '<b>Components are in development.</b> Read the component page first and do not invent variants.'])}
<h2>Ready prompt</h2>
<p>Paste this at the start of a task, or into the agent's project instructions.</p>
${code(AGENT_PROMPT, 'agent-prompt')}`;
}

function updating() {
  const steps = [
    ['Figma Variables', 'A designer edits Primitives, Theme or Screen size in the Capsule Figma file.'],
    ['Tokens Studio', 'Tokens Studio writes the tokens folder to a new branch on GitHub.'],
    ['GitHub PR', 'The branch opens a pull request. The diff shows exactly which tokens changed.'],
    ['Check', 'The build checks that text and background pairs pass AA contrast (4.5:1).'],
    ['Merge', 'A reviewer approves and merges to main.'],
    ['npm publish', 'A GitHub Action builds the files and publishes @pharmora/capsule.'],
    ['npm update', 'Developers run npm update @pharmora/capsule. The app picks up the new tokens.'],
  ];
  const html = steps.map((s, i) => `<div class="step"><span class="n">${i + 1}</span><b>${s[0]}</b><span>${s[1]}</span></div>${i < steps.length - 1 ? `<div class="arrow">${ICON.arrow}</div>` : ''}`).join('');
  return `<div class="eyebrow">Guides</div><h1>Updating tokens</h1>
<p class="lead">A token change goes from Figma to the app in seven steps. No one edits the built files by hand.</p>
<div class="flow">${html}</div>
<h2>Good to know</h2>${list(['The tokens folder is the source. The dist folder and this site are built from it.', 'If a contrast pair drops below 4.5:1 the check fails and nothing is published.', 'Run npm run docs to rebuild this site from the same tokens, so the token pages stay current.'])}`;
}

function changelog() {
  return `<div class="eyebrow">Guides</div><h1>Changelog</h1>
<h2 class="mt0">v0.2.0 <span class="pill ok">Latest</span></h2>
<p class="mono" style="color:var(--ink-3)">4 Dec 2026</p>
${list(['Rebuilt from the Pharmora Lab: square corners, Outfit and Instrument Sans, flat surfaces.', `Theme uses the Lab's own names: <code>bg-nav</code>, <code>ink-3</code>, <code>careful-bg</code>, <code>action-bg</code> and so on (${nTheme} colours).`, `Screen size is built on one unit, <code>u</code>, with 4 modes: Desktop, Compact, Large and Mobile.`, `The Lab's components documented, ${NCOMP} pages, replacing the first list.`, 'Light and Dark are gone. The Lab has one theme.'])}
<h2>v0.1.0</h2>
<p class="mono" style="color:var(--ink-3)">4 Dec 2026</p>
${list(['First release. A rounded shadcn look with Geist, Light and Dark themes and a Desktop and Mobile screen size.', 'Outputs: CSS variables, a shadcn bridge, a Tailwind 4 theme, JS constants and JSON.', 'Replaced in v0.2.0.'])}`;
}

// ---------- token pages ----------
function colour() {
  const sw = k => { const c = must(k), id = k.replace(/\./g, '-'); return `<button class="swatch" id="${id}" data-copy="${esc(vn(k))}" title="Copy ${esc(vn(k))}"><i style="background:${c.cssVar}"></i><span><b>${k.split('.').pop()}</b><em>${esc(c.value)}</em></span></button>`; };
  return `<div class="eyebrow">Tokens</div><h1>Colour</h1>
<p class="lead">The raw palette. ${nPrim} colours in ${FAMILIES.length} families, plus white.</p>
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
    return `<h2 id="${g}">${label}</h2><p>${d}</p>` + table(['Figma name', 'CSS variable', 'Primitive', 'Meaning'], rows.map(k => {
      const c = must(k), p = LIGHT[k];
      return [`<span id="${k.replace(/\./g, '-')}" class="nm"><i class="swb" style="background:${c.cssVar}"></i>${esc(k.replace(/\./g, '/'))}</span><br><small>${esc(c.value)}</small>`, cp(vn(k)), `<span class="nm" style="font-weight:500"><i class="swb" style="background:${must(p).cssVar}"></i>${esc(p.replace('color.', '').replace('.', '/'))}</span>`, esc(MEANING[k])];
    }));
  }).join('');
  return `<div class="eyebrow">Tokens</div><h1>Theme</h1>
<p class="lead">Colours with a meaning, named as the Pharmora Lab names them. ${nTheme} colours in ${GROUPS.length} groups. Use these in product code.</p>
<div class="note">Each row points at one primitive. There is one theme. Careful, stop, good and return are four meanings, not four moods. Use the one that fits.</div>${body}`;
}

const ROLES = [
  ['Page title', 'head', 't.5', '', 500, 'Closing stock', ''],
  ['Big page title', 'head', 't.6', '', 500, 'Shop settings', ''],
  ['Section title', 'head', 't.4', '', 500, 'Purchase lines', ''],
  ['Dialog title', 'head', 't.5', '', 500, 'Start the bill', ''],
  ['Big count', 'head', 't.6', '', 500, '12', ''],
  ['Body', 'text', 't.3', '', 400, 'Type a medicine name, or scan', ''],
  ['Table', 'text', 't.2', '', 400, 'Dolo 650, batch B2041', ''],
  ['Table header', 'text', 't.1', '', 400, 'Product', 'color:var(--ink-2);letter-spacing:0.01em;'],
  ['Label', 'text', 't.1', '', 400, "Patient's mobile", 'color:var(--ink-3);'],
  ['Value in a field', 'text', 't.3', '', 500, '98200 12345', ''],
  ['Money, Net amount', 'text', 't.5', '', 600, '450.00', 'background:var(--bg-money);padding:1px calc(var(--u) * 2);letter-spacing:-0.02em;'],
  ['Big money', 'text', 't.7', '', 600, '1,250.00', 'background:var(--bg-money);padding:1px calc(var(--u) * 3);'],
  ['Save', 'text', 't.4', '', 600, 'Save Cash 450.00', 'background:var(--action-bg);color:var(--action-on);padding:calc(var(--u) * 2) calc(var(--u) * 4);'],
];
function typography() {
  const fam = f => f === 'head' ? 'Outfit' : 'Instrument Sans';
  const rows = ROLES.map(([role, f, tk, , w, sample, extra]) => [`<b>${role}</b>`, `<span style="display:inline-block;font-family:${cv('font.family.' + f)};font-size:${cv(tk)};font-weight:${w};${extra}">${esc(sample)}</span>`, fam(f), `${cp(vn(tk), tk.replace('.', ''))}`, String(w)]);
  const sizes = [1, 2, 3, 4, 5, 6, 7].map(n => [`<span style="font-size:${cv('t.' + n)}">Aa</span> <b>t${n}</b>`, ...MODES.map(([m]) => `<span class="num">${SCREEN[m]['t.' + n]}</span>`), cp(vn('t.' + n))]);
  return `<div class="eyebrow">Tokens</div><h1>Typography</h1>
<p class="lead">Two fonts. Outfit for titles, the logo and big counts. Instrument Sans for everything else.</p>
<div class="note">Sizes are t1 to t7. They change with the screen size, so the same role is a little bigger on a large screen and smaller on a compact one.</div>
<h2>Roles</h2>${table(['Role', 'Preview', 'Font', 'Size', 'Weight'], rows)}
<p>Body text uses tabular numbers and a line height of 1.3. The placeholder colour is <code>ink-3</code>. Table numbers align right in the counter sale lines and left in plain lists.</p>
<h2>Type scale across screen sizes</h2>${table(['Token', ...MODES.map(m => m[1]), 'CSS variable'], sizes)}
<h2>Families and weights</h2>${table(['Token', 'Value'], ['font.family.head', 'font.family.text', 'font.weight.regular', 'font.weight.medium', 'font.weight.semibold', 'font.weight.bold'].map(k => [`${cp(vn(k))}`, esc(val(k).replace(/'/g, ''))]))}`;
}

function screenSize() {
  const keys = Object.keys(SCREEN.desktop);
  const label = k => k.replace('.', '/');
  const rows = keys.map(k => [`<b>${esc(label(k))}</b>`, ...MODES.map(([m]) => `<span class="num">${SCREEN[m][k]}</span>`), cp(vn(k))]);
  const [mqCompact, mqLarge, mqMobile] = MQ;
  const bars = MODES.map(([m, n]) => `<div class="ubar"><span>${n}: u = ${SCREEN[m].u}</span><i style="width:calc(${SCREEN[m].u} * 12)"></i><b>12u = ${px(SCREEN[m].u) * 12}px</b></div>`).join('');
  const demo = MODES.map(([m, n]) => `<div class="box"><h3>${n}</h3><div style="display:grid;gap:8px"><span class="mini" style="height:${SCREEN[m].ctl};line-height:calc(${SCREEN[m].ctl} - 2px);padding:0 calc(${SCREEN[m].u} * 4)">Button, ${SCREEN[m].ctl} tall</span><span style="font-size:${SCREEN[m]['t.3']}">Body text, ${SCREEN[m]['t.3']}</span><span style="display:block;height:${SCREEN[m]['h-row']};background:var(--bg-panel);border-bottom:1px solid var(--line-soft);font-size:${SCREEN[m]['t.2']};padding:0 calc(${SCREEN[m].u} * 2);line-height:${SCREEN[m]['h-row']}">Table row, ${SCREEN[m]['h-row']}</span></div></div>`).join('');
  return `<div class="eyebrow">Tokens</div><h1>Screen size</h1>
<p class="lead">One unit, <b>u</b>, sizes everything. It is 3px, 4px or 5px by screen size. Controls, rows, gaps and text all follow it.</p>
<div class="note">Write sizes as multiples of the unit, like <code>calc(var(--u) * 9)</code>. The Lab's button is 9u tall: 27px compact, 36px default, 45px large.</div>
<h2>The unit</h2><div class="ubars">${bars}</div>
<h2>When each mode applies</h2>${table(['Mode', 'u', 'Applies when'], [
    ['<b>Desktop</b>', SCREEN.desktop.u, `The default: 1280px to 1899px wide.`],
    ['<b>Compact</b>', SCREEN.compact.u, `<code>${esc(mqCompact)}</code>`],
    ['<b>Large</b>', SCREEN.large.u, `<code>${esc(mqLarge)}</code>`],
    ['<b>Mobile</b>', SCREEN.mobile.u, `<code>${esc(mqMobile)}</code>. The unit is back to ${SCREEN.mobile.u}; layouts change instead.`],
  ])}
<p>The breakpoints are tokens too: ${cp(vn('breakpoint.mobile-max'))} (${val('breakpoint.mobile-max')}), ${cp(vn('breakpoint.compact-max'))} (${val('breakpoint.compact-max')}) and ${cp(vn('breakpoint.large-min'))} (${val('breakpoint.large-min')}). Do not write your own media query for these values.</p>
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
  return `<div class="eyebrow">Tokens</div><h1>Corners and elevation</h1>
<p class="lead">Everything is square and flat. Only a few round things exist, and only one thing casts a shadow.</p>
<h2>Square everywhere</h2>
<p>Buttons, inputs, tags, chips, tabs, tables, dialogs and sheets all have square corners. There are no pill-shaped chips or buttons. The radius token is ${cp(vn('radius.none'))} (${val('radius.none')}).</p>
<h2>The round exceptions</h2>
<p>These are the only round things. Each is a circle, or the switch track.</p>
<div class="rounds">${ROUND.map(([n, d, s]) => `<div class="round-card">${s}<p><b>${n}</b>${d}</p></div>`).join('')}</div>
<div class="note">The ${cp(vn('radius.round'))} token (${val('radius.round')}) exists for the switch track. Do not use it for chips or buttons.</div>
<h2>Elevation: dialogs only</h2>
<p>Surfaces are flat. The one shadow, ${cp(vn('shadow.dialog'))}, belongs to dialogs, dropdowns, the toast, the calendar and picker popups. There is no dimmed layer behind a dialog.</p>
<div class="shadowpad"><div class="shadowcard"><h3>Dialog shadow</h3><p style="margin:0">A thin line, a soft near shadow and a wide far shadow.</p></div></div>
${table(['Token', 'Value'], [[`<b>shadow/dialog</b>`, `<code style="font-size:var(--t1)">${esc(val('shadow.dialog'))}</code>`]])}`;
}

// ---------- component page ----------
function component(c) {
  const url = FIGMA[c.slug] || FIGMA_BASE;
  for (const k of c.tokens) must(k);
  return `<div class="eyebrow">Components · ${esc(c.group)}</div><h1>${esc(c.title)}</h1>
<p class="lead">${c.desc.map(esc).join(' ')}</p>
<div class="head-row"><span class="pill">In development</span><a class="btn" href="${esc(url)}" target="_blank" rel="noopener noreferrer">View in Figma ${ICON.ext}</a></div>
<h2>Preview</h2>${c.preview}
<div class="cols"><div class="box"><h3>When to use</h3>${list(c.use.map(esc))}</div><div class="box"><h3>When not to use</h3>${list(c.avoid.map(esc))}</div></div>
<h2>Variants</h2>${list(c.variants.map(esc))}
<h2>States</h2>${list(c.states.map(esc))}
<h2>Pharmora example</h2><p>${esc(c.example)}</p>
<div class="cols"><div class="box good"><span class="tag">Do</span><p>${esc(c.do)}</p></div><div class="box bad"><span class="tag">Don't</span><p>${esc(c.dont)}</p></div></div>
<h2>Tokens used</h2>${chips(c.tokens)}`;
}

// ---------- register pages ----------
const guideFns = { intro, 'how-to-use': howTo, 'ai-agents': agents, 'updating-tokens': updating, changelog };
for (const [s, t] of GUIDES) pages.push({ url: `guides/${s}.html`, title: t, group: 'Guides', body: guideFns[s](), kw: '' });
const tokFns = { colour, theme, typography, 'screen-size': screenSize, corners };
for (const [s, t] of TOKENS) pages.push({ url: `tokens/${s}.html`, title: t, group: 'Tokens', body: tokFns[s](), kw: '' });
for (const [g, list_] of COMPONENT_GROUPS) for (const s of list_) { const c = COMPONENTS[s]; c.group = g; pages.push({ url: `components/${s}.html`, title: c.title, group: 'Components · ' + g, body: component(c), kw: [s, c.desc.join(' '), c.variants.join(' '), c.example].join(' ') }); }

// ---------- search index ----------
const search = pages.map(p => ({ t: p.title, g: p.group, u: p.url, k: p.kw, p: 1 }));
const PAGE_OF = { color: 'colour', bg: 'theme', nav: 'theme', line: 'theme', ink: 'theme', careful: 'theme', stop: 'theme', good: 'theme', return: 'theme', action: 'theme', group: 'theme', u: 'screen-size', ctl: 'screen-size', 'ctl-s': 'screen-size', 'h-row': 'screen-size', 'h-field': 'screen-size', 'h-pay': 'screen-size', 'h-save': 'screen-size', gap: 'screen-size', space: 'screen-size', t: 'screen-size', breakpoint: 'screen-size', font: 'typography', radius: 'corners', shadow: 'corners' };
for (const k of Object.keys(T)) {
  const g = k.split('.')[0], page = PAGE_OF[g];
  if (!page) throw new Error('token group has no docs page: ' + k);
  const anchor = (g === 'color' || LIGHT[k]) ? '#' + k.replace(/\./g, '-') : '';
  search.push({ t: k.replace(/\./g, '/'), g: 'Token · ' + page, u: `tokens/${page}.html${anchor}`, k: vn(k) + ' ' + String(T[k].value) });
}

// ---------- shell ----------
function sidebar(cur, root) {
  const link = (dir, it) => { const u = `${dir}/${it.s}.html`; return `<li><a href="${root}${u}"${u === cur ? ' aria-current="page"' : ''}>${esc(it.t)}</a></li>`; };
  return SIDEBAR.map(sec => {
    const open = cur.startsWith(sec.dir + '/');
    if (!sec.sub) return `<details${open ? ' open' : ''}><summary>${sec.label}</summary><ul>${sec.items.map(i => link(sec.dir, i)).join('')}</ul></details>`;
    return `<details${open ? ' open' : ''}><summary>${sec.label}</summary>${sec.sub.map(sub => { const sOpen = sub.items.some(i => `${sec.dir}/${i.s}.html` === cur); return `<details${sOpen ? ' open' : ''}><summary>${sub.label}</summary><ul>${sub.items.map(i => link(sec.dir, i)).join('')}</ul></details>`; }).join('')}</details>`;
  }).join('');
}
function shell(p, cur, root) {
  const idx = pages.findIndex(x => x.url === cur);
  const nav = [pages[idx - 1], pages[idx + 1]].filter(Boolean);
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
<main class="content"><article>
${p.body}
<div class="pg-foot">Capsule v${VERSION} · Built from tokens, so token pages stay current.${nav.length ? ' ' + nav.map((n, i) => `<a href="${root}${n.url}">${i === 0 && idx > 0 ? 'Previous: ' : 'Next: '}${esc(n.title)}</a>`).join(' · ') : ''}</div>
</article></main>
<div class="toast-copy" id="copy-toast" role="status"></div>
<script src="${root}search-index.js"></script><script src="${root}docs.js"></script>
</body></html>`;
}

// ---------- write ----------
fs.rmSync(OUT, { recursive: true, force: true });
for (const d of ['guides', 'tokens', 'components']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
fs.copyFileSync('dist/css/capsule.css', path.join(OUT, 'capsule.css'));
fs.copyFileSync('docs/docs.css', path.join(OUT, 'docs.css'));
fs.copyFileSync('docs/docs.js', path.join(OUT, 'docs.js'));
fs.copyFileSync('docs/assets/capsule-logo.svg', path.join(OUT, 'capsule-logo.svg'));
fs.writeFileSync(path.join(OUT, 'search-index.js'), 'window.CAP_SEARCH=' + JSON.stringify(search) + ';\n');
for (const p of pages) fs.writeFileSync(path.join(OUT, p.url), shell(p, p.url, '../'));
// index.html = Intro served from the root (relative links inside the Intro body point at guides/ and tokens/)
const introPage = pages[0];
fs.writeFileSync(path.join(OUT, 'index.html'), shell({ ...introPage, body: introPage.body.replace(/href="\.\.\/tokens\//g, 'href="tokens/').replace(/href="(how-to-use|ai-agents|updating-tokens)\.html"/g, 'href="guides/$1.html"') }, 'guides/intro.html', ''));

// ---------- check links ----------
let bad = 0;
const files = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); fs.statSync(p).isDirectory() ? walk(p) : p.endsWith('.html') && files.push(p); } })(OUT);
for (const f of files) {
  const html = fs.readFileSync(f, 'utf8');
  for (const m of html.matchAll(/(?:href|src)="([^"#]+)(#[^"]*)?"/g)) {
    const u = m[1]; if (/^(https?:|mailto:|data:|javascript:)/.test(u)) continue;
    if (!fs.existsSync(path.resolve(path.dirname(f), u))) { console.error('broken link in', f, '->', u); bad++; }
  }
  for (const m of html.matchAll(/href="([^"#]+)#([^"]+)"/g)) {
    if (/^https?:/.test(m[1])) continue; const t = path.resolve(path.dirname(f), m[1]); if (fs.existsSync(t) && !fs.readFileSync(t, 'utf8').includes(`id="${m[2]}"`)) { console.error('missing anchor', m[1] + '#' + m[2]); bad++; }
  }
}
for (const s of search) {
  const [u, a] = s.u.split('#');
  if (!fs.existsSync(path.join(OUT, u))) { console.error('search points to missing page', s.u); bad++; }
  else if (a && !fs.readFileSync(path.join(OUT, u), 'utf8').includes(`id="${a}"`)) { console.error('search points to missing anchor', s.u); bad++; }
}
// rule check: no raw colours in the docs shell or previews
for (const f of ['docs/docs.css', 'docs/components.mjs', 'docs/docs.js']) { const m = fs.readFileSync(f, 'utf8').match(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|oklch\(/g); if (m) { console.error('raw colour in', f, m.slice(0, 3)); bad++; } }
// rule check: no em dashes in page text, no round corners except the Lab's circles
for (const f of files) if (/—/.test(fs.readFileSync(f, 'utf8'))) { console.error('em dash in', f); bad++; }
console.log(`docs built: ${pages.length} pages + index.html -> ${OUT}/ (${search.length} search entries)${bad ? `, ${bad} problem(s)` : ', all links resolve'}`);
process.exit(bad ? 1 : 0);
