# Capsule

Pharmora's design system, built from the Pharmora Lab (square, Outfit + Instrument Sans, the Lab's own token names). Tokens live in Figma, sync to this repo, build into CSS, and publish to npm as `@pharmora/capsule`. Docs: https://capsule.mypharmora.com

## Use it
```bash
npm i @pharmora/capsule
```
```css
@import "@pharmora/capsule/css";          /* every variable: --bg-nav, --ink-1, --t1, --h-row ... with the Lab's screen-size rules */
@import "@pharmora/capsule/shadcn.css";   /* optional: shadcn/ui names mapped onto Capsule */
@import "@pharmora/capsule/tailwind.css"; /* optional: bg-bg-sheet, text-ink-1 ... */
```
In the Lab: replace `counter-sale/tokens.css` with `@pharmora/capsule/css`. The names are the same, nothing else changes.

## Three token layers
1. **Primitives** (`tokens/primitives.json`): every raw colour the Lab uses, fonts, radius. Never used on screens (`--cap-*`).
2. **Theme** (`tokens/theme/light.json`): the Lab's own names: bg, nav, line, ink, careful, stop, good, return, action, group.
3. **Screen size** (`tokens/screen/*.json`): the unit `u` and every size made from it, in four modes: Desktop (u 4px), Compact (3px), Large (5px), Mobile.

## How a token change reaches the app
1. Change a variable in Figma, then in Tokens Studio push to a branch of this repo.
2. Open a pull request. The **Check tokens** action builds and fails if any text colour drops below WCAG AA.
3. Merge. The **Release to npm** action bumps the version and publishes.
4. In the Pharmora app: `npm update @pharmora/capsule`.

## Scripts
- `npm run build`: tokens/ to dist/
- `npm run check`: build + contrast check
- `npm run docs`: build the docs site into site/

## One-time setup (owner)
- npm: create the `pharmora` org on npmjs.com, make an automation token, add it to this repo as the `NPM_TOKEN` secret.
- Tokens Studio: in Figma, Tokens Studio > Settings > Add sync provider > GitHub, repo `Uplof/capsule`, branch `main`, folder `tokens`.

AI agents: read [AGENTS.md](AGENTS.md).
