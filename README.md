# Capsule

Pharmora's design system, built from the Pharmora Lab (square, Outfit + Instrument Sans, the Lab's own token names). Tokens live in Figma, sync to this repo, build into CSS, and publish to npm as `@mypharmora/capsule`. Docs: https://capsule.mypharmora.com

## Use it
```bash
npm i @mypharmora/capsule
```
```css
@import "@mypharmora/capsule/css";          /* every variable: --bg-nav, --ink-1, --t1, --h-row ... with the Lab's screen-size rules */
@import "@mypharmora/capsule/shadcn.css";   /* optional: shadcn/ui names mapped onto Capsule */
@import "@mypharmora/capsule/tailwind.css"; /* optional: bg-bg-sheet, text-ink-1 ... */
```
In the Lab: replace `counter-sale/tokens.css` with `@mypharmora/capsule/css`. The names are the same, nothing else changes.

## Three token layers
1. **Primitives** (`tokens/primitives.json`): every raw colour the Lab uses, fonts, radius. Never used on screens (`--cap-*`).
2. **Theme** (`tokens/theme/light.json`): the Lab's own names: bg, nav, line, ink, careful, stop, good, return, action, group.
3. **Screen size** (`tokens/screen/*.json`): the unit `u` and every size made from it, in four modes: Desktop (u 4px), Compact (3px), Large (5px), Mobile.

## How a token change reaches the app
1. Change a variable in the Capsule Figma file, then run the **Capsule: Push tokens** plugin (`figma-plugin/`). It lists the changes and opens a pull request.
2. Open a pull request. The **Check tokens** action builds and fails if any text colour drops below WCAG AA.
3. Merge. The **Release to npm** action bumps the version and publishes.
4. In the Pharmora app: `npm update @mypharmora/capsule`.

## Docs site
Every push to `main` deploys https://capsule.mypharmora.com through the **Deploy docs** action (needs the `VERCEL_TOKEN` repository secret).

## Scripts
- `npm run build`: tokens/ to dist/
- `npm run check`: build + contrast check
- `npm run docs`: build the docs site into site/

## One-time setup (owner)
- npm (trusted publishing, no token stored): create the free npm organisation `mypharmora`; publish the first version once from a logged-in computer (`npm login`, then `npm publish --access public`); then on npmjs.com > @mypharmora/capsule > Settings > Trusted publisher, add GitHub Actions with repository `Uplof/capsule` and workflow `release.yml`. After that every merge to main publishes by itself.
- Figma plugin (once per computer): Figma desktop > Plugins > Development > Import plugin from manifest > `figma-plugin/manifest.json`. Paste a fine-grained GitHub token (Contents and Pull requests: Read and write, repo Uplof/capsule) into the plugin; it stays on that computer.

AI agents: read [AGENTS.md](AGENTS.md).
