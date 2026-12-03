// Builds the Capsule docs site: docs/ + dist/ -> site/. Run from the repo root: node scripts/build-docs.mjs
// Token pages are generated from dist/json/tokens.json, tokens/theme/*.json and tokens/screen/*.json. Nothing is hand-copied.
import fs from 'node:fs';
import path from 'node:path';
import { COMPONENTS, COMPONENT_GROUPS, STOCK, FIGMA_BASE } from '../docs/components.mjs';

const read = p => JSON.parse(fs.readFileSync(p, 'utf8'));
const T = read('dist/json/tokens.json');
const SET = { light: read('tokens/theme/light.json'), dark: read('tokens/theme/dark.json'), desktop: read('tokens/screen/desktop.json'), mobile: read('tokens/screen/mobile.json') };
const PKG = read('package.json');
const CSS = fs.readFileSync('dist/css/capsule.css', 'utf8');
const TW = fs.readFileSync('dist/css/tailwind.css', 'utf8');
const FIGMA = read('docs/figma-links.json');
const OUT = 'site';
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const must = k => { if (!T[k]) throw new Error('token not found in dist/json/tokens.json: ' + k); return T[k]; };
const cv = k => must(k).cssVar;                       // var(--cap-...)
const vn = k => cv(k).replace(/^var\(|\)$/g, '');      // --cap-...
const flat = (o, p = []) => Object.entries(o).flatMap(([k, v]) => v && v.$value !== undefined ? [[p.concat(k).join('.'), v]] : flat(v, p.concat(k)));
const ref = v => { const m = /^\{(.+)\}$/.exec(v); return m ? m[1] : null; };
const val = k => must(k).value;
const px = s => parseFloat(s);

// ---------- icons ----------
const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  search: ic('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  menu: ic('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  moon: ic('<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/>'),
  sun: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  arrow: ic('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  ext: ic('<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
  copy: ic('<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/>'),
};

// ---------- page registry ----------
const pages = [];   // { url, title, group, section, body, root, p }
const GUIDES = [['intro', 'Intro'], ['how-to-use', 'How to use'], ['ai-agents', 'Capsule for AI agents'], ['updating-tokens', 'Updating tokens'], ['changelog', 'Changelog']];
const TOKENS = [['colour', 'Colour'], ['theme', 'Theme'], ['typography', 'Typography'], ['spacing', 'Spacing'], ['radius', 'Radius'], ['elevation', 'Elevation'], ['motion', 'Motion'], ['breakpoints', 'Breakpoints and screen size']];
const SIDEBAR = [
  { label: 'Guides', dir: 'guides', items: GUIDES.map(([s, t]) => ({ s, t })) },
  { label: 'Tokens', dir: 'tokens', items: TOKENS.map(([s, t]) => ({ s, t })) },
  { label: 'Components', dir: 'components', sub: COMPONENT_GROUPS.map(([g, list]) => ({ label: g, items: list.map(s => ({ s, t: COMPONENTS[s].title })) })) },
];
for (const g of COMPONENT_GROUPS) for (const s of g[1]) if (!COMPONENTS[s]) throw new Error('missing component ' + s);

const prefix = n => (n === 0 ? '' : '../');
const chips = keys => `<ul class="tok">${keys.map(k => { const c = must(k); const sw = c.type === 'color' ? `<i style="background:${c.cssVar}"></i>` : ''; return `<li><button class="chip" data-copy="${esc(vn(k))}" title="Copy">${sw}${esc(vn(k))}</button></li>`; }).join('')}</ul>`;
const list = a => `<ul class="tight">${a.map(x => `<li>${x}</li>`).join('')}</ul>`;
const code = (t, id) => `<div class="prewrap"><button class="btn" data-copy-target="${id}">${ICON.copy}Copy</button><pre id="${id}"><code>${esc(t)}</code></pre></div>`;
const cp = (txt, label = txt) => `<code class="copyable" data-copy="${esc(txt)}" title="Click to copy">${esc(label)}</code>`;

// ---------- token helpers ----------
const rampOrder = [];
const ramps = {};
for (const k of Object.keys(T)) { const m = /^color\.([a-z]+)\.(\d+)$/.exec(k); if (m) { (ramps[m[1]] ??= []).push([+m[2], k]); if (!rampOrder.includes(m[1])) rampOrder.push(m[1]); } }
for (const r of rampOrder) ramps[r].sort((a, b) => a[0] - b[0]);

const themeRows = (set) => Object.fromEntries(flat(SET[set]).filter(([, v]) => v.$type === 'color').map(([k, v]) => [k, ref(v.$value)]));
const LIGHT = themeRows('light'), DARK = themeRows('dark');
for (const k of Object.keys(LIGHT)) {
  if (!DARK[k]) throw new Error('dark theme missing ' + k);
  if (must(LIGHT[k]).value.toLowerCase() !== must(k).value.toLowerCase()) throw new Error('light value mismatch for ' + k);
}
const TWNAMES = new Set([...TW.matchAll(/--color-([a-z0-9-]+):/g)].map(m => m[1]));
const GROUPS = [
  ['surface', 'Surface', 'Backgrounds for the page, raised cards and the sidebar.'],
  ['text', 'Text', 'Colours for text. On brand is for text on a green button.'],
  ['border', 'Border', 'Lines, input borders and the focus ring.'],
  ['brand', 'Brand', 'The Pharmora green, for actions and highlights.'],
  ['feedback', 'Feedback', 'Danger, warning, success and info. Each has a fill, a subtle background and a text colour.'],
  ['stock', 'Stock', 'The state of stock and expiry. Use only for stock. Each has a fill, a subtle background and a text colour.'],
  ['chart', 'Chart', 'Series colours for charts.'],
];
const twClass = k => { const g = k.split('.')[0]; const name = k.replace(/\./g, '-'); if (!TWNAMES.has(name)) throw new Error('no tailwind colour for ' + k); return (g === 'text' || /(\.text|-text)$/.test(k)) ? 'text-' + name : g === 'border' ? 'border-' + name : 'bg-' + name; };

const screenMap = set => Object.fromEntries(flat(SET[set]).map(([k, v]) => [k, ref(v.$value) ? val(ref(v.$value)) : v.$value]));
const DESK = screenMap('desktop'), MOB = screenMap('mobile');
const mq = /@media \(max-width: (\d+)px\)/.exec(CSS);
const MOBILE_BELOW = mq ? +mq[1] + 1 : 768;

const LOGO = fs.readFileSync('docs/assets/capsule-logo.svg', 'utf8').trim();
const nTokens = Object.keys(T).length, nPrim = Object.keys(T).filter(k => k.startsWith('color.')).length, nTheme = Object.keys(LIGHT).length;

// ---------- guide pages ----------
function intro() {
  return `<div class="eyebrow">Guides</div><h1 class="logo-title"><span class="sr-only">Capsule</span>${LOGO}</h1>
<p class="lead">Capsule is the design system of Pharmora, the browser billing and stock software for Indian chemists. It keeps colour, type, spacing and behaviour the same on every screen.</p>
<p>Design tokens live in Figma as Variables. They sync to GitHub and are published to npm as ${cp('@pharmora/capsule')}. Developers install the package and the app picks up changes when it updates.</p>
<div class="stat"><div class="box"><b>${nTokens}</b><span>tokens, generated from the repo</span></div><div class="box"><b>${nTheme}</b><span>theme colours, Light and Dark</span></div><div class="box"><b>${COMPONENT_GROUPS.reduce((n, g) => n + g[1].length, 0)}</b><span>components documented</span></div></div>
<h2>Three token layers</h2>
<p>Tokens are built in layers. Each layer only points at the one before it.</p>
<div class="diag">
<div class="layer"><b>1. Primitives</b><span>The raw palette and scales.</span><span><code>color.green.700</code></span></div>
<div class="arrow">${ICON.arrow}</div>
<div class="layer"><b>2. Theme</b><span>What a colour means. Light and Dark.</span><span><code>surface.raised</code> <code>stock.low.text</code></span></div>
<div class="arrow">${ICON.arrow}</div>
<div class="layer"><b>3. Screen size</b><span>Values that change on a phone.</span><span><code>control.height.md</code></span></div>
</div>
<p>Product code uses Theme tokens. Primitives are the source and are not used directly. See <a href="../tokens/colour.html">Colour</a>, <a href="../tokens/theme.html">Theme</a> and <a href="../tokens/breakpoints.html">Breakpoints and screen size</a>.</p>
<h2>Status</h2>
<div class="cols"><div class="box good"><span class="tag">Ready</span><h3>Tokens</h3><p>Primitives, Theme and Screen size are built and published as CSS, Tailwind, shadcn names, JS and JSON.</p></div>
<div class="box"><span class="tag" style="color:var(--cap-stock-low-text)">In development</span><h3>Components</h3><p>The ${COMPONENT_GROUPS.reduce((n, g) => n + g[1].length, 0)} component pages show the design and rules. Code for components comes later.</p></div></div>
<h2>Start here</h2>${list(['<a href="how-to-use.html">How to use</a> shows how to install Capsule.', '<a href="ai-agents.html">Capsule for AI agents</a> has the rules an agent must follow.', '<a href="updating-tokens.html">Updating tokens</a> explains how a change reaches the app.'])}`;
}

function howTo() {
  return `<div class="eyebrow">Guides</div><h1>How to use</h1>
<p class="lead">Install the package, import three files and use Theme tokens in your code.</p>
<h2>1. Install</h2>${code('npm i @pharmora/capsule', 'c1')}
<h2>2. Import the CSS</h2>
<p>Import in this order. The first file defines the variables. The second maps shadcn and the app's older names, like ${cp('--primary')} and ${cp('--critical-ink')}, onto Capsule. The third is optional and adds Tailwind classes.</p>
${code(`import "@pharmora/capsule/css";\nimport "@pharmora/capsule/shadcn.css";\nimport "@pharmora/capsule/tailwind.css"; // optional`, 'c2')}
<p>With Tailwind 4 in a CSS file, use ${cp('@import "@pharmora/capsule/tailwind.css";')} after ${cp('@import "tailwindcss";')}.</p>
<h2>3. Use the tokens</h2>
<p>Every token is a CSS variable that starts with ${cp('--cap-')}. With the Tailwind file you also get classes such as ${cp('bg-surface-raised')} and ${cp('text-stock-low-text')}.</p>
<div class="note"><b>Rule.</b> Use Theme tokens in product code. Never use primitives such as ${cp('--cap-color-green-700')}. A primitive does not change in dark mode. A Theme token does.</div>
<h2>Dark mode and phones</h2>${list([`Dark mode: set ${cp('data-theme="dark"')} on the html element. The class ${cp('dark')} also works.`, `Phones: the Screen size values switch on their own below ${MOBILE_BELOW}px. Nothing to set.`, 'Font: Geist and Geist Mono. Load them in your app. Capsule only names them.'])}
<h2>Also in the package</h2>${list([`${cp('@pharmora/capsule/tokens')}: JS constants and a ${cp('cssVar("surface.raised")')} helper, typed.`, `${cp('@pharmora/capsule/tokens.json')}: every token with its value, CSS variable and type.`, 'The tokens folder, for Tokens Studio.'])}`;
}

const AGENT_PROMPT = `You are working in a Pharmora codebase that uses the Capsule design system (@pharmora/capsule).
Before writing UI, read AGENTS.md and llms.txt in node_modules/@pharmora/capsule. Token data is in @pharmora/capsule/tokens.json.

Rules:
1. Use semantic Theme tokens only, as CSS variables (var(--cap-surface-raised)) or Tailwind classes (bg-surface-raised).
2. Never write a hex, rgb or oklch colour. Never use a primitive token (--cap-color-green-700) in product code.
3. Use the stock.* tokens for stock and expiry state: critical, low, expiring, soon, healthy, out. Always show the word as well as the colour. Use feedback.* for errors, warnings, success and info, never for stock.
4. Use cap variables for spacing, radius, shadow and motion. No arbitrary pixel values. Sizes that change on mobile come from the Screen size tokens.
   One primary button per screen. Show the keyboard key on every main action.
5. Pair text and background from the same family (for example stock.low.text on stock.low.subtle) and check contrast: 4.5:1 for text, in light and dark.
6. Do not edit dist/ or the generated CSS. To change a token, change tokens/ and open a pull request.
7. Components are still in development. Read the component page in the Capsule docs before building one. Do not invent variants.
8. Font is Geist. Sentence case for headings. Plain, short sentences.`;
function agents() {
  return `<div class="eyebrow">Guides</div><h1>Capsule for AI agents</h1>
<p class="lead">The package carries what an AI coding agent needs to use Capsule correctly, so it does not guess colours.</p>
<h2>What ships in the package</h2>${list([`${cp('AGENTS.md')}: the rules below, in the format coding agents read first.`, `${cp('llms.txt')}: a short index of the tokens and docs for language models.`, `${cp('tokens.json')}: every token with its value, CSS variable and type.`])}
<h2>Rules an agent must follow</h2>
${list(['<b>Use semantic tokens.</b> Theme tokens like <code>surface.raised</code> and <code>text.muted</code>. Never primitives.', '<b>Never write a hex.</b> No hex, rgb or oklch colour in product code.', '<b>Stock state uses stock.*.</b> Critical, low, expiring, soon, healthy and out. Show the word too, never colour alone. Errors and warnings use feedback.*.', '<b>Check contrast.</b> Text needs 4.5:1 on its background in light and dark. The build already checks the token pairs.', '<b>Use cap variables</b> for spacing, radius, shadow and motion. Sizes that change on mobile come from Screen size tokens.', '<b>One primary button per screen,</b> and show the keyboard key on each main action.', '<b>Do not edit dist/.</b> Change tokens/ and open a pull request.', '<b>Components are in development.</b> Read the component page first and do not invent variants.'])}
<h2>Ready prompt</h2>
<p>Paste this at the start of a task, or into the agent's project instructions.</p>
${code(AGENT_PROMPT, 'agent-prompt')}`;
}

function updating() {
  const steps = [
    ['Figma Variables', 'A designer edits Primitives, Theme or Screen size in the Capsule Figma file.'],
    ['Tokens Studio pushes', 'Tokens Studio writes the tokens folder to a new branch on GitHub.'],
    ['Pull request', 'The branch opens a pull request. The diff shows exactly which tokens changed.'],
    ['Merge', 'A reviewer approves and merges to main.'],
    ['GitHub Action', 'It builds the files, checks AA contrast, bumps the version and publishes to npm.'],
    ['Developers update', 'Run npm update @pharmora/capsule. The app picks up the new tokens.'],
  ];
  const html = steps.map((s, i) => `<div class="step"><span class="n">${i + 1}</span><b>${s[0]}</b><span>${s[1]}</span></div>${i < steps.length - 1 ? `<div class="arrow">${ICON.arrow}</div>` : ''}`).join('');
  return `<div class="eyebrow">Guides</div><h1>Updating tokens</h1>
<p class="lead">A token change goes from Figma to the app in six steps. No one edits the built files by hand.</p>
<div class="flow">${html}</div>
<h2>Good to know</h2>${list(['The tokens folder is the source. The dist folder and this site are built from it.', 'If a contrast pair drops below 4.5:1 the build fails and nothing is published.', 'Run npm run docs to rebuild this site from the same tokens, so the token pages stay current.'])}`;
}

function changelog() {
  return `<div class="eyebrow">Guides</div><h1>Changelog</h1>
<h2 class="mt0">v${PKG.version} <span class="pill ok">First release</span></h2>
<p class="mono" style="color:var(--cap-text-muted)">4 Dec 2026</p>
${list([`${nTokens} tokens across three layers: Primitives, Theme (Light and Dark) and Screen size (Desktop and Mobile).`, `Outputs: CSS variables, a shadcn bridge, a Tailwind 4 theme, JS constants and JSON.`, 'Stock state tokens for critical, low, expiring, soon, healthy and out.', 'Contrast check for text pairs at AA.', `Documentation site with ${COMPONENT_GROUPS.reduce((n, g) => n + g[1].length, 0)} component pages. Components are in development.`])}`;
}

// ---------- token pages ----------
function colour() {
  const base = ['color.white', 'color.black'].filter(k => T[k]);
  const sw = k => { const c = must(k), id = k.replace(/\./g, '-'); return `<button id="${id}" data-copy="${esc(vn(k))}" title="Copy ${esc(vn(k))}"><i style="background:${c.cssVar}"></i><span><b>${k.split('.').pop()}</b><em>${esc(c.value)}</em></span></button>`; };
  return `<div class="eyebrow">Tokens</div><h1>Colour</h1>
<p class="lead">The raw palette. ${nPrim} colours in ${rampOrder.length} ramps, plus white and black.</p>
<div class="note">Primitives are the source. Do not use them in product code. Use <a href="theme.html">Theme</a> tokens, which change in dark mode. Click a swatch to copy its variable.</div>
<h2>Base</h2><div class="ramp">${base.map(sw).join('')}</div>
${rampOrder.map(r => `<h2>${r[0].toUpperCase() + r.slice(1)}</h2><div class="ramp">${ramps[r].map(([, k]) => sw(k)).join('')}</div>`).join('')}`;
}

function theme() {
  const keys = Object.keys(LIGHT);
  const sw = (prim) => { const c = must(prim); return `<span class="sw"><i style="background:${c.cssVar}"></i><span>${esc(c.value)}<br><small>${prim.replace('color.', '')}</small></span></span>`; };
  const body = GROUPS.map(([g, label, d]) => {
    const rows = keys.filter(k => k.split('.')[0] === g);
    if (!rows.length) return '';
    return `<h2 id="${g}">${label}</h2><p>${d}</p><div class="scroll"><table class="t"><thead><tr><th>Token</th><th>Light</th><th>Dark</th><th>CSS variable</th><th>Tailwind class</th></tr></thead><tbody>${rows.map(k => `<tr id="${k.replace(/\./g, '-')}"><td><b>${k}</b></td><td>${sw(LIGHT[k])}</td><td>${sw(DARK[k])}</td><td>${cp(vn(k))}</td><td>${cp(twClass(k))}</td></tr>`).join('')}</tbody></table></div>`;
  }).join('');
  return `<div class="eyebrow">Tokens</div><h1>Theme</h1>
<p class="lead">Colours with a meaning. Use these in product code. Each has a Light and a Dark value, shown side by side.</p>
<div class="note">The swatches always show both modes, whichever mode this page is in. Use the sun and moon button to see the page itself switch.</div>${body}`;
}

const TYPE_STYLES = [
  ['title/page', 'font.size.2xl', 'font.weight.bold', 'font.lineHeight.tight', 'Today\'s sales'],
  ['title/section', 'font.size.lg', 'font.weight.bold', 'font.lineHeight.tight', 'Low stock alerts'],
  ['body/default', 'font.size.md', 'font.weight.regular', 'font.lineHeight.normal', 'Earliest expiry batch is picked first.'],
  ['body/strong', 'font.size.md', 'font.weight.semibold', 'font.lineHeight.normal', 'Paracetamol 500 mg'],
  ['label/default', 'font.size.sm', 'font.weight.medium', 'font.lineHeight.normal', 'Near expiry days'],
  ['caption/default', 'font.size.xs', 'font.weight.regular', 'font.lineHeight.normal', 'Batch B2041 · Mar 2027'],
];
function typography() {
  const expect = { 'title/page': [21, 650], 'title/section': [16, 650], 'body/default': [14.5, 400], 'body/strong': [14.5, 600], 'label/default': [13.5, 500], 'caption/default': [12, 400] };
  for (const [n, s, w] of TYPE_STYLES) if (px(val(s)) !== expect[n][0] || +val(w) !== expect[n][1]) console.warn(`warn: ${n} is ${val(s)} / ${val(w)}, brief said ${expect[n].join(' / ')}`);
  const styles = TYPE_STYLES.map(([n, s, w, lh, sample]) => `<div class="type-spec"><div style="font-size:${cv(s)};font-weight:${cv(w)};line-height:${cv(lh)};color:var(--cap-text-strong)">${esc(sample)}</div><div class="meta"><b>${n}</b> · ${val(s)} · weight ${val(w)} · ${vn(s)} · ${vn(w)}</div></div>`).join('');
  const sizes = Object.keys(T).filter(k => k.startsWith('font.size.')).sort((a, b) => px(val(a)) - px(val(b)));
  const used = k => TYPE_STYLES.filter(s => s[1] === k).map(s => s[0]).join(', ') || '-';
  const weights = Object.keys(T).filter(k => k.startsWith('font.weight.'));
  const lhs = Object.keys(T).filter(k => k.startsWith('font.lineHeight.'));
  return `<div class="eyebrow">Tokens</div><h1>Typography</h1>
<p class="lead">One family, Geist, in six text styles. Numbers use Geist Mono where they need to line up.</p>
<h2>Text styles</h2><div>${styles}</div>
<h2>Font size scale</h2><div class="scroll"><table class="t"><thead><tr><th>Size</th><th>Value</th><th>CSS variable</th><th>Used by</th></tr></thead><tbody>${sizes.map(k => `<tr><td style="font-size:${cv(k)}">Aa ${k.split('.').pop()}</td><td>${val(k)}</td><td>${cp(vn(k))}</td><td>${used(k)}</td></tr>`).join('')}</tbody></table></div>
<h2>Weights and line heights</h2><div class="scroll"><table class="t"><thead><tr><th>Token</th><th>Value</th><th>CSS variable</th></tr></thead><tbody>${weights.concat(lhs).map(k => `<tr><td>${k.replace('font.', '')}</td><td>${val(k)}</td><td>${cp(vn(k))}</td></tr>`).join('')}</tbody></table></div>
<h2>Families</h2><div class="scroll"><table class="t"><tbody>${['font.family.sans', 'font.family.mono'].map(k => `<tr><td style="font-family:${cv(k)},sans-serif">${val(k).replace(/'/g, '')}</td><td>${cp(vn(k))}</td></tr>`).join('')}</tbody></table></div>`;
}

function spacing() {
  const ks = Object.keys(T).filter(k => k.startsWith('spacing.'));
  return `<div class="eyebrow">Tokens</div><h1>Spacing</h1>
<p class="lead">A scale from 0 to 64px. Use it for padding, margin and gaps.</p>
<div class="scroll"><table class="t"><thead><tr><th>Token</th><th>Value</th><th>Preview</th><th>CSS variable</th></tr></thead><tbody>${ks.map(k => `<tr><td><b>${k.split('.')[1]}</b></td><td>${val(k)}</td><td style="width:40%"><div class="sp" style="width:${cv(k)}"></div></td><td>${cp(vn(k))}</td></tr>`).join('')}</tbody></table></div>
<p>Spacing has no Tailwind class of its own. Use the variable, for example ${cp('padding: var(--cap-spacing-lg)')}.</p>`;
}

function radius() {
  const ks = Object.keys(T).filter(k => k.startsWith('radius.'));
  return `<div class="eyebrow">Tokens</div><h1>Radius</h1>
<p class="lead">Corner sizes from square to a full pill. Cards use <code>layout.card-radius</code>, which is smaller on a phone.</p>
<div class="scroll"><table class="t"><thead><tr><th>Token</th><th>Value</th><th>Preview</th><th>CSS variable</th><th>Tailwind class</th></tr></thead><tbody>${ks.map(k => { const n = k.split('.')[1]; return `<tr><td><b>${n}</b></td><td>${val(k)}</td><td><div class="rad" style="border-radius:${cv(k)}"></div></td><td>${cp(vn(k))}</td><td>${cp('rounded-cap-' + n)}</td></tr>`; }).join('')}</tbody></table></div>`;
}

function elevation() {
  const ks = ['shadow.card', 'shadow.float'];
  return `<div class="eyebrow">Tokens</div><h1>Elevation</h1>
<p class="lead">Two shadows. Card is for surfaces that sit on the page. Float is for things that sit above it, like menus and dialogs.</p>
<div class="bg-pad">${ks.map(k => `<div class="shadowcard" style="box-shadow:${cv(k)}"><b>${k.split('.')[1]}</b><p style="margin:var(--cap-spacing-xs) 0 var(--cap-spacing-md);color:var(--cap-text-muted)">${k === 'shadow.card' ? 'Cards and raised blocks.' : 'Menus, dialogs, sheets.'}</p>${cp(vn(k))}</div>`).join('')}</div>
<div class="scroll" style="margin-top:var(--cap-spacing-lg)"><table class="t"><thead><tr><th>Token</th><th>Value</th></tr></thead><tbody>${ks.map(k => `<tr><td><b>${k}</b></td><td class="mono" style="font-size:var(--cap-font-size-xs)">${esc(val(k))}</td></tr>`).join('')}</tbody></table></div>`;
}

function motion() {
  const ds = Object.keys(T).filter(k => k.startsWith('motion.duration.'));
  return `<div class="eyebrow">Tokens</div><h1>Motion</h1>
<p class="lead">Three durations and one easing. Motion is quick and quiet. Hover a card to see each one.</p>
<div class="motion">${ds.map(k => { const n = k.split('.')[2]; return `<div class="m ${n}" tabindex="0"><b>${n}</b> <small>${val(k)}</small><div class="track"><div class="dot"></div></div>${cp(vn(k))}</div>`; }).join('')}</div>
<h2>Easing</h2><div class="scroll"><table class="t"><tbody><tr><td><b>out-soft</b></td><td class="mono">${val('motion.easing.out-soft')}</td><td>${cp(vn('motion.easing.out-soft'))}</td></tr></tbody></table></div>
<h2>Guidance</h2>${list(['Fast: hover and focus changes.', 'Base: buttons, toggles and menus opening.', 'Slow: panels and sheets moving a longer way.', 'When the system asks for reduced motion, remove movement and keep fades short.'])}`;
}

function breakpoints() {
  const bps = Object.keys(T).filter(k => k.startsWith('breakpoint.'));
  const rowsDef = [['control.height.sm', 'Control height, small'], ['control.height.md', 'Control height, medium'], ['control.height.lg', 'Control height, large'], ['text.body', 'Body text'], ['text.title', 'Title text'], ['layout.gutter', 'Gutter'], ['layout.card-radius', 'Card radius']];
  const bar = (k, d) => `<div style="display:flex;align-items:center;gap:var(--cap-spacing-md);margin-bottom:var(--cap-spacing-sm)"><span class="x-btn" style="height:${d[k]};min-width:96px">${d[k]}</span><small style="color:var(--cap-text-muted)">${k}</small></div>`;
  const demo = (label, d) => `<div class="box"><h3 class="mt0">${label}</h3>${['control.height.sm', 'control.height.md', 'control.height.lg'].map(k => bar(k, d)).join('')}<p style="font-size:${d['text.body']};margin-top:var(--cap-spacing-md)">Body text, ${d['text.body']}</p><div style="border:1px solid var(--cap-border-default);border-radius:${d['layout.card-radius']};padding:${d['layout.gutter']};background:var(--cap-surface-background);font-size:var(--cap-font-size-sm)">Card radius ${d['layout.card-radius']}, gutter ${d['layout.gutter']}</div></div>`;
  return `<div class="eyebrow">Tokens</div><h1>Breakpoints and screen size</h1>
<p class="lead">Some values change on a phone. They switch below ${MOBILE_BELOW}px. Controls grow so a thumb can hit them, and text gets a little larger.</p>
<h2>Breakpoints</h2><div class="scroll"><table class="t"><thead><tr><th>Name</th><th>Value</th><th>CSS variable</th></tr></thead><tbody>${bps.map(k => `<tr><td><b>${k.split('.')[1]}</b></td><td>${val(k)}</td><td>${cp(vn(k))}</td></tr>`).join('')}</tbody></table></div>
<h2>Desktop and Mobile</h2><div class="scroll"><table class="t"><thead><tr><th>Token</th><th>Desktop</th><th>Mobile</th><th>CSS variable</th></tr></thead><tbody>${rowsDef.map(([k, l]) => { if (DESK[k] === undefined || MOB[k] === undefined) throw new Error('screen token missing ' + k); return `<tr><td><b>${l}</b><br><small style="color:var(--cap-text-muted)">${k}</small></td><td>${DESK[k]}</td><td>${MOB[k]}</td><td>${cp(vn(k))}</td></tr>`; }).join('')}</tbody></table></div>
<h2>Side by side</h2><div class="cols">${demo('Desktop', DESK)}${demo('Mobile', MOB)}</div>
<p>Use the variable and the right value applies by itself. Do not write your own media query for these.</p>`;
}

// ---------- component page ----------
function component(c) {
  const url = FIGMA[c.slug] || FIGMA_BASE;
  const tokens = c.tokens.map(must);
  const isStock = c.slug === 'stock-status-badge';
  return `<div class="eyebrow">Components · ${c.group}</div><h1>${esc(c.title)}</h1>
<p class="lead">${c.desc.map(esc).join(' ')}</p>
<div class="head-row"><span class="pill">In development</span><a class="btn primary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">View in Figma ${ICON.ext}</a></div>
<h2>Preview</h2>${c.preview}
<div class="cols"><div class="box"><h3>When to use</h3>${list(c.use.map(esc))}</div><div class="box"><h3>When not to use</h3>${list(c.avoid.map(esc))}</div></div>
<h2>Variants</h2>${list(c.variants.map(esc))}
${isStock ? `<div class="scroll"><table class="t"><thead><tr><th>Status</th><th>Meaning</th></tr></thead><tbody>${STOCK.map(s => `<tr><td><span class="x-status ${s[0]}">${s[1]}</span></td><td>${esc(s[2])}</td></tr>`).join('')}</tbody></table></div>` : ''}
<h2>States</h2>${list(c.states.map(esc))}
<h2>Pharmora example</h2><p>${esc(c.example)}</p>
<div class="cols"><div class="box good"><span class="tag">Do</span><p>${esc(c.do)}</p></div><div class="box bad"><span class="tag">Don't</span><p>${esc(c.dont)}</p></div></div>
<h2>Tokens used</h2>${chips(c.tokens)}`;
}

// ---------- register pages ----------
const guideFns = { intro, 'how-to-use': howTo, 'ai-agents': agents, 'updating-tokens': updating, changelog };
for (const [s, t] of GUIDES) pages.push({ url: `guides/${s}.html`, title: t, group: 'Guides', body: guideFns[s](), kw: '' });
const tokFns = { colour, theme, typography, spacing, radius, elevation, motion, breakpoints };
for (const [s, t] of TOKENS) pages.push({ url: `tokens/${s}.html`, title: t, group: 'Tokens', body: tokFns[s](), kw: '' });
for (const [g, list_] of COMPONENT_GROUPS) for (const s of list_) { const c = COMPONENTS[s]; c.group = g; pages.push({ url: `components/${s}.html`, title: c.title, group: 'Components · ' + g, body: component(c), kw: [c.desc.join(' '), c.variants.join(' ')].join(' ') }); }

// ---------- search index ----------
const search = pages.map(p => ({ t: p.title, g: p.group, u: p.url, k: p.kw, p: 1 }));
const PAGE_OF = { color: 'tokens/colour.html', surface: 'tokens/theme.html', text: 'tokens/theme.html', border: 'tokens/theme.html', brand: 'tokens/theme.html', feedback: 'tokens/theme.html', stock: 'tokens/theme.html', chart: 'tokens/theme.html', spacing: 'tokens/spacing.html', radius: 'tokens/radius.html', shadow: 'tokens/elevation.html', motion: 'tokens/motion.html', breakpoint: 'tokens/breakpoints.html', control: 'tokens/breakpoints.html', layout: 'tokens/breakpoints.html', font: 'tokens/typography.html' };
for (const k of Object.keys(T)) { const g = k.split('.')[0], u = PAGE_OF[g]; if (!u) continue; const anchor = (g === 'color' || LIGHT[k]) ? '#' + k.replace(/\./g, '-') : ''; search.push({ t: k, g: 'Token · ' + u.split('/')[1].replace('.html', ''), u: u + anchor, k: vn(k) + ' ' + String(T[k].value) }); }
for (const [name] of STOCK.map(s => [s[1]])) { /* statuses are covered by the component page keywords */ }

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
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Geist+Mono:wght@400;500&display=swap">
<link rel="stylesheet" href="${root}capsule.css"><link rel="stylesheet" href="${root}docs.css">
<script>try{var t=localStorage.getItem('capsule-theme');if(!t&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches)t='dark';if(t==='dark')document.documentElement.setAttribute('data-theme','dark')}catch(e){}</script>
</head>
<body>
<header class="topbar">
<button class="icon-btn" id="menu-btn" aria-label="Open menu" aria-expanded="false">${ICON.menu}</button>
<a class="brand" href="${root}guides/intro.html" aria-label="Capsule home">${LOGO}</a>
<span class="ver">v${PKG.version}</span><span class="spacer"></span>
<button class="icon-btn" id="theme-btn" aria-label="Toggle light and dark">${`<span class="moon">${ICON.moon}</span><span class="sun">${ICON.sun}</span>`}</button>
</header>
<aside class="sidebar" id="sidebar" aria-label="Documentation">
<div class="search">${ICON.search}<input id="q" type="search" placeholder="Search docs" aria-label="Search docs" autocomplete="off"></div>
<ul id="results"></ul>
<nav class="side" id="nav">${sidebar(cur, root)}</nav>
</aside>
<div class="scrim"></div>
<main class="content"><article>
${p.body}
<div class="pg-foot">Capsule v${PKG.version} · Built from tokens, so token pages stay current.${nav.length ? ' ' + nav.map((n, i) => `<a href="${root}${n.url}">${i === 0 && idx > 0 ? 'Previous: ' : 'Next: '}${esc(n.title)}</a>`).join(' · ') : ''}</div>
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
  for (const m of html.matchAll(/href="([^"#]+)#([^"]+)"/g)) { // anchors on local pages
    if (/^https?:/.test(m[1])) continue; const t = path.resolve(path.dirname(f), m[1]); if (fs.existsSync(t) && !fs.readFileSync(t, 'utf8').includes(`id="${m[2]}"`)) { console.error('missing anchor', m[1] + '#' + m[2]); bad++; }
  }
}
for (const s of search) { const u = s.u.split('#')[0]; if (!fs.existsSync(path.join(OUT, u))) { console.error('search points to missing page', s.u); bad++; } }
// rule check: no raw colours in the docs shell or previews
for (const f of ['docs/docs.css', 'docs/components.mjs', 'docs/docs.js']) { const m = fs.readFileSync(f, 'utf8').match(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|oklch\(/g); if (m) { console.error('raw colour in', f, m.slice(0, 3)); bad++; } }
console.log(`docs built: ${pages.length} pages + index.html -> ${OUT}/ (${search.length} search entries)${bad ? `, ${bad} problem(s)` : ', all links resolve'}`);
process.exit(bad ? 1 : 0);
