// Fails (exit 1) if a text/background pair drops below WCAG AA 4.5:1 in the Lab theme.
import fs from 'node:fs';
const t = JSON.parse(fs.readFileSync('dist/json/tokens.json', 'utf8'));
const hex = p => { const v = t[p]?.value; if (!v) throw new Error('missing token ' + p); return v; };
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(hex(a)), lum(hex(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pairs = [['ink.1', 'bg.page'], ['ink.1', 'bg.sheet'], ['ink.2', 'bg.panel'], ['ink.3', 'bg.sheet'], ['ink.3', 'bg.panel'], ['ink.3', 'bg.strip'],
  ['action.on', 'action.bg'], ['action.on', 'action.hover'], ['action.ink', 'action.soft'], ['action.ink', 'bg.focus'], ['ink.1', 'bg.money'],
  ['ink.on-dark', 'bg.nav'], ['nav.ink', 'bg.nav'], ['nav.mint', 'bg.nav'], ['ink.1', 'bg.tab'], ['ink.disabled', 'bg.disabled'],
  ['careful.ink', 'careful.bg'], ['careful.ink-2', 'careful.bg'], ['ink.1', 'bg.entry'], ['group.masters', 'bg.sheet'], ['careful.ink', 'bg.sheet'], ['stop.ink', 'stop.bg'], ['stop.ink', 'bg.sheet'], ['good.ink', 'good.bg'], ['good.ink', 'bg.sheet'],
  ['return.ink', 'return.bg'], ['group.buy', 'bg.sheet'], ['group.stock', 'bg.sheet'], ['group.money', 'bg.sheet'], ['group.reports', 'bg.sheet'], ['group.people', 'bg.sheet'], ['group.settings', 'bg.sheet']];
let bad = 0;
for (const [fg, bg] of pairs) { const r = ratio(fg, bg); const ok = r >= 4.5; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.toFixed(2)}  ${fg} on ${bg}`); }
console.log(bad ? `${bad} pair(s) below AA` : `all ${pairs.length} pairs pass AA`); process.exit(bad ? 1 : 0);
