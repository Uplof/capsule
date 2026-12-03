// Tests the plugin's merge logic (the <script id="merge-logic"> block in ui.html) against the repo's token files.
// 1) A fresh Figma export must produce ZERO changes and byte-identical files.  2) Edits, additions and removals are detected.
import fs from 'node:fs'; import vm from 'node:vm';
const html = fs.readFileSync(new URL('../ui.html', import.meta.url), 'utf8');
const code = html.match(/<script id="merge-logic">([\s\S]*?)<\/script>/)[1];
const ctx = { module: { exports: {} } }; vm.createContext(ctx); vm.runInContext(code, ctx); const M = ctx.module.exports;
const fig = JSON.parse(fs.readFileSync(new URL('./figma-export.json', import.meta.url), 'utf8'));
const repo = f => fs.readFileSync(new URL(`../../tokens/${f}.json`, import.meta.url), 'utf8');
let fail = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fail++; };
for (const f of Object.keys(fig)) {
  const res = M.mergeFile(JSON.parse(repo(f)), fig[f]);
  ok(res.changes.length === 0, `${f}: no changes (${res.changes.map(c => c.kind + ' ' + c.path).join(', ') || 'clean'})`);
  ok(res.text === repo(f).trimEnd(), `${f}: file text byte-identical`);
}
const edited = JSON.parse(JSON.stringify(fig['theme/light']));
edited['bg.money'].$value = '{color.green.75}'; edited['bg.new'] = { $type: 'color', $value: '{color.white}' }; delete edited['ink.4'];
const r = M.mergeFile(JSON.parse(repo('theme/light')), edited);
ok(r.changes.length === 3, '3 changes detected: ' + r.changes.map(c => c.kind + ' ' + c.path).join(', '));
ok(r.next.bg.money.$value === '{color.green.75}' && r.next.bg.new && !('4' in r.next.ink), 'merged file has the edit, the addition and the removal');
const p = M.mergeFile(JSON.parse(repo('primitives')), fig.primitives);
ok(!!p.next.shadow && !!p.next.shadow.dialog, 'shadow (not a Figma variable) is kept');
process.exit(fail ? 1 : 0);
