// Fails (exit 1) if a text/background pair drops below WCAG AA 4.5:1 in the light theme.
import fs from 'node:fs';
const t = JSON.parse(fs.readFileSync('dist/json/tokens.json', 'utf8'));
const hex = p => { const v = t[p]?.value; if (!v) throw new Error('missing token ' + p); return v; };
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(hex(a)), lum(hex(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const pairs = [['text.default', 'surface.background'], ['text.default', 'surface.raised'], ['text.muted', 'surface.raised'], ['text.muted', 'surface.subtle'],
  ['text.on-brand', 'brand.primary'], ['brand.subtle-text', 'brand.subtle'], ['text.brand', 'surface.raised']];
for (const g of ['feedback.danger', 'feedback.warning', 'feedback.success', 'feedback.info', 'stock.critical', 'stock.low', 'stock.expiring', 'stock.soon', 'stock.healthy', 'stock.out'])
  pairs.push([`${g}.text`, `${g}.subtle`], [`${g}.text`, 'surface.raised']);
let bad = 0;
for (const [fg, bg] of pairs) { const r = ratio(fg, bg); const ok = r >= 4.5; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${r.toFixed(2)}  ${fg} on ${bg}`); }
console.log(bad ? `${bad} pair(s) below AA` : `all ${pairs.length} pairs pass AA`); process.exit(bad ? 1 : 0);
