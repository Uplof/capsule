// Builds dist/ from tokens/ (the files the Capsule Push tokens Figma plugin writes through pull requests).
// Outputs: css/capsule.css (all variables, light + dark + mobile), css/shadcn.css (maps shadcn + Pharmora app names),
// css/tailwind.css (Tailwind 4 @theme), js/tokens.js + .d.ts, json/tokens.json.
import StyleDictionary from 'style-dictionary';
import { register } from '@tokens-studio/sd-transforms';
import fs from 'node:fs';

register(StyleDictionary);
const T = 'tokens';
fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist/css', { recursive: true }); fs.mkdirSync('dist/js', { recursive: true }); fs.mkdirSync('dist/json', { recursive: true });

// Names: primitives get a cap- prefix (--cap-sage-25); Theme and Screen size use the Lab's own names
// (--bg-nav, --ink-1, --t1, --h-row) so the Lab can import Capsule instead of its tokens.css.
StyleDictionary.registerTransform({
  name: 'name/capsule', type: 'name',
  transform: t => {
    const p = t.path;
    if (p[0] === 'color') return 'cap-' + p.slice(1).join('-');
    if (['radius', 'font', 'shadow', 'breakpoint'].includes(p[0])) return 'cap-' + p.join('-');
    if (p[0] === 't') return 't' + p[1];
    return p.join('-');
  },
});
async function vars(sets, onlyFrom, selector) {
  const sd = new StyleDictionary({
    source: sets.map(s => `${T}/${s}.json`),
    preprocessors: ['tokens-studio'],
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: {
      css: {
        transformGroup: 'tokens-studio', transforms: ['name/capsule'],
        files: [{ format: 'css/variables', destination: 'x.css',
          filter: t => !onlyFrom || onlyFrom.some(f => t.filePath.includes(f)),
          options: { selector, outputReferences: true, showFileHeader: false } }],
      },
    },
  });
  const out = await sd.formatPlatform('css');
  return out.map(o => o.output).join('\n');
}

const base = await vars(['primitives', 'theme/light', 'screen/desktop'], null, ':root');
const compact = await vars(['primitives', 'screen/compact'], ['screen/compact'], ':root');
const large = await vars(['primitives', 'screen/large'], ['screen/large'], ':root');
const mobile = await vars(['primitives', 'screen/mobile'], ['screen/mobile'], ':root');
const head = `/* Capsule, the Pharmora design system. Generated from tokens/ by scripts/build.mjs. Do not edit by hand. */\n`;
fs.writeFileSync('dist/css/capsule.css', head + base +
  '\n/* Screen size: same breakpoints as the Lab */\n@media (min-width:1001px) and (max-width:1279px),(min-width:1001px) and (max-height:679px) {\n' + compact + '}\n' +
  '@media (min-width:1900px) and (min-height:1000px) {\n' + large + '}\n' +
  '@media (max-width:1000px) {\n' + mobile + '}\n');

// Resolved values (light, desktop) for JS + docs
const flat = new StyleDictionary({
  source: ['primitives', 'theme/light', 'screen/desktop'].map(s => `${T}/${s}.json`),
  preprocessors: ['tokens-studio'], log: { verbosity: 'silent', warnings: 'disabled' },
  platforms: { js: { transformGroup: 'tokens-studio', transforms: ['name/capsule'], files: [] } },
});
const dict = await flat.getPlatformTokens('js');
const tokens = {};
for (const t of dict.allTokens) tokens[t.path.join('.')] = { value: t.$value ?? t.value, cssVar: `var(--${t.name})`, type: t.$type ?? t.type };
fs.writeFileSync('dist/json/tokens.json', JSON.stringify(tokens, null, 2));
fs.writeFileSync('dist/js/tokens.js', head + `export const tokens = ${JSON.stringify(tokens, null, 2)};\nexport const cssVar = (path) => tokens[path]?.cssVar;\n`);
fs.writeFileSync('dist/js/tokens.d.ts', `export type TokenPath = ${Object.keys(tokens).map(k => JSON.stringify(k)).join(' | ')};\nexport declare const tokens: Record<TokenPath, { value: string | number; cssVar: string; type: string }>;\nexport declare function cssVar(path: TokenPath): string;\n`);

// shadcn bridge: lets shadcn/ui components pick up the Lab look
const map = {
  background: 'bg-page', foreground: 'ink-1', card: 'bg-sheet', 'card-foreground': 'ink-1', popover: 'bg-sheet', 'popover-foreground': 'ink-1',
  primary: 'action-bg', 'primary-foreground': 'action-on', secondary: 'bg-panel', 'secondary-foreground': 'ink-2', muted: 'bg-strip', 'muted-foreground': 'ink-3',
  accent: 'action-soft', 'accent-foreground': 'action-ink', destructive: 'stop-line', border: 'line-panel', input: 'line-field', ring: 'line-focus', radius: 'cap-radius-none',
};
fs.writeFileSync('dist/css/shadcn.css', head + `/* Maps shadcn/ui variable names onto Capsule. Import after capsule.css. */\n:root {\n` +
  Object.entries(map).map(([k, t]) => `  --${k}: var(--${t});`).join('\n') + `\n}\n`);

// Tailwind 4 theme: bg-surface-raised, text-text-muted, bg-stock-low-subtle, rounded-cap-lg ...
const semantic = Object.entries(tokens).filter(([k, t]) => t.type === 'color' && !k.startsWith('color.'));
fs.writeFileSync('dist/css/tailwind.css', head + `@theme inline {\n` +
  semantic.map(([k, t]) => `  --color-${t.cssVar.slice(6, -1)}: ${t.cssVar};`).join('\n') + '\n' +
  '  --radius: 0px;' +
  `\n  --font-sans: var(--cap-font-family-text), system-ui, sans-serif;\n  --font-heading: var(--cap-font-family-head), system-ui, sans-serif;\n}\n`);
console.log('built', Object.keys(tokens).length, 'tokens ->', fs.readdirSync('dist/css').join(', '));
