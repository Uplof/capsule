// Builds dist/ from tokens/ (the files Tokens Studio syncs with GitHub).
// Outputs: css/capsule.css (all variables, light + dark + mobile), css/shadcn.css (maps shadcn + Pharmora app names),
// css/tailwind.css (Tailwind 4 @theme), js/tokens.js + .d.ts, json/tokens.json.
import StyleDictionary from 'style-dictionary';
import { register } from '@tokens-studio/sd-transforms';
import fs from 'node:fs';

register(StyleDictionary);
const T = 'tokens';
fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist/css', { recursive: true }); fs.mkdirSync('dist/js', { recursive: true }); fs.mkdirSync('dist/json', { recursive: true });

async function vars(sets, onlyFrom, selector) {
  const sd = new StyleDictionary({
    source: sets.map(s => `${T}/${s}.json`),
    preprocessors: ['tokens-studio'],
    log: { verbosity: 'silent', warnings: 'disabled' },
    platforms: {
      css: {
        transformGroup: 'tokens-studio', transforms: ['name/kebab'], prefix: 'cap',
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
const dark = await vars(['primitives', 'theme/dark'], ['theme/dark'], ':root[data-theme="dark"], .dark');
const mobile = await vars(['primitives', 'screen/mobile'], ['screen/mobile'], ':root');
const head = `/* Capsule, the Pharmora design system. Generated from tokens/ by scripts/build.mjs. Do not edit by hand. */\n`;
fs.writeFileSync('dist/css/capsule.css', head + base + '\n' + dark + '\n@media (max-width: 767px) {\n' + mobile + '}\n');

// Resolved values (light, desktop) for JS + docs
const flat = new StyleDictionary({
  source: ['primitives', 'theme/light', 'screen/desktop'].map(s => `${T}/${s}.json`),
  preprocessors: ['tokens-studio'], log: { verbosity: 'silent', warnings: 'disabled' },
  platforms: { js: { transformGroup: 'tokens-studio', transforms: ['name/kebab'], prefix: 'cap', files: [] } },
});
const dict = await flat.getPlatformTokens('js');
const tokens = {};
for (const t of dict.allTokens) tokens[t.path.join('.')] = { value: t.$value ?? t.value, cssVar: `var(--${t.name})`, type: t.$type ?? t.type };
fs.writeFileSync('dist/json/tokens.json', JSON.stringify(tokens, null, 2));
fs.writeFileSync('dist/js/tokens.js', head + `export const tokens = ${JSON.stringify(tokens, null, 2)};\nexport const cssVar = (path) => tokens[path]?.cssVar;\n`);
fs.writeFileSync('dist/js/tokens.d.ts', `export type TokenPath = ${Object.keys(tokens).map(k => JSON.stringify(k)).join(' | ')};\nexport declare const tokens: Record<TokenPath, { value: string | number; cssVar: string; type: string }>;\nexport declare function cssVar(path: TokenPath): string;\n`);

// shadcn bridge: the names Pharmora's components already use
const v = n => `var(--cap-${n})`;
const map = {
  background: 'surface-background', foreground: 'text-default', card: 'surface-raised', 'card-foreground': 'text-default',
  popover: 'surface-raised', 'popover-foreground': 'text-default', primary: 'brand-primary', 'primary-foreground': 'text-on-brand',
  secondary: 'surface-subtle', 'secondary-foreground': 'text-strong', muted: 'surface-subtle', 'muted-foreground': 'text-muted',
  accent: 'brand-subtle', 'accent-foreground': 'brand-subtle-text', destructive: 'feedback-danger-default',
  border: 'border-default', input: 'border-input', ring: 'border-focus', radius: 'radius-md',
  sidebar: 'surface-sidebar', 'sidebar-foreground': 'text-strong', 'sidebar-primary': 'brand-primary', 'sidebar-primary-foreground': 'text-on-brand',
  'sidebar-accent': 'brand-subtle', 'sidebar-accent-foreground': 'brand-subtle-text', 'sidebar-border': 'border-default', 'sidebar-ring': 'border-focus',
  'mid-green': 'brand-mid', bright: 'brand-bright', mint: 'brand-mint', 'shadow-card': 'shadow-card', 'shadow-float': 'shadow-float',
  'ease-out-soft': 'motion-easing-out-soft', warning: 'stock-low-text', 'warning-soft': 'stock-low-subtle', 'danger-soft': 'stock-critical-subtle',
  violet: 'feedback-info-default', 'violet-soft': 'feedback-info-subtle', 'violet-ink': 'feedback-info-text',
};
for (const s of ['critical', 'low', 'expiring', 'soon', 'healthy', 'out']) Object.assign(map, { [s]: `stock-${s}-default`, [`${s}-soft`]: `stock-${s}-subtle`, [`${s}-ink`]: `stock-${s}-text` });
for (let i = 1; i <= 5; i++) map[`chart-${i}`] = `chart-${i}`;
fs.writeFileSync('dist/css/shadcn.css', head + `/* Maps shadcn/ui and Pharmora app variable names onto Capsule. Import after capsule.css. */\n:root, .dark {\n` +
  Object.entries(map).map(([k, t]) => `  --${k}: ${v(t)};`).join('\n') + `\n}\n`);

// Tailwind 4 theme: bg-surface-raised, text-text-muted, bg-stock-low-subtle, rounded-cap-lg ...
const semantic = Object.entries(tokens).filter(([k, t]) => t.type === 'color' && !k.startsWith('color.'));
fs.writeFileSync('dist/css/tailwind.css', head + `@theme inline {\n` +
  semantic.map(([k, t]) => `  --color-${k.replace(/\./g, '-')}: ${t.cssVar};`).join('\n') + '\n' +
  Object.entries(tokens).filter(([k]) => k.startsWith('radius.')).map(([k, t]) => `  --radius-cap-${k.split('.')[1]}: ${t.cssVar};`).join('\n') +
  `\n  --font-sans: var(--cap-font-family-sans), ui-sans-serif, system-ui, sans-serif;\n  --font-mono: var(--cap-font-family-mono), ui-monospace, monospace;\n}\n`);
console.log('built', Object.keys(tokens).length, 'tokens ->', fs.readdirSync('dist/css').join(', '));
