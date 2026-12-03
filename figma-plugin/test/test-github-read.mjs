// Reads the token files from GitHub exactly as the plugin does (contents API + base64) and merges the Figma export.
// Expect zero changes when Figma and main agree.
import fs from 'node:fs'; import vm from 'node:vm';
const html = fs.readFileSync(new URL('../ui.html', import.meta.url), 'utf8');
const ctx = { module: { exports: {} } }; vm.createContext(ctx); vm.runInContext(html.match(/<script id="merge-logic">([\s\S]*?)<\/script>/)[1], ctx);
const M = ctx.module.exports; const fig = JSON.parse(fs.readFileSync(new URL('./figma-export.json', import.meta.url), 'utf8'));
const repo = process.argv[2] || 'Uplof/capsule';
const unb64 = s => decodeURIComponent(escape(atob(s.replace(/\n/g, ''))));
let total = 0;
for (const f of Object.keys(fig)) {
  const r = await fetch(`https://api.github.com/repos/${repo}/contents/tokens/${f}.json?ref=main`, { headers: { Accept: 'application/vnd.github+json' } });
  if (!r.ok) { console.log('FAIL', f, r.status); process.exit(1); }
  const j = await r.json(); const res = M.mergeFile(JSON.parse(unb64(j.content)), fig[f]);
  total += res.changes.length; console.log((res.changes.length ? 'diff ' : 'ok   ') + f + ' sha ' + j.sha.slice(0, 7) + ' changes ' + res.changes.length);
}
process.exit(total ? 1 : 0);
