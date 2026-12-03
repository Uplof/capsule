# Capsule

Pharmora's design system. Tokens live in Figma, sync to this repo through Tokens Studio, build into CSS, and publish to npm as `@pharmora/capsule`.

## Use it
```bash
npm i @pharmora/capsule
```
```css
@import "@pharmora/capsule/css";         /* all --cap-* variables, light + dark + mobile */
@import "@pharmora/capsule/shadcn.css";  /* maps shadcn and old Pharmora names (--primary, --critical-ink ...) */
@import "@pharmora/capsule/tailwind.css";/* optional: bg-surface-raised, text-stock-low-text ... */
```
Dark mode: add `class="dark"` or `data-theme="dark"` on `<html>`. Mobile sizes apply below 768px.

## Three token layers
1. **Primitives** (`tokens/primitives.json`): colour ramps, spacing, radius, type, shadow, motion, breakpoints. Never used directly in screens.
2. **Theme** (`tokens/theme/light.json`, `dark.json`): what a colour is for. surface, text, border, brand, feedback, stock, chart.
3. **Screen size** (`tokens/screen/desktop.json`, `mobile.json`): sizes that change on small screens.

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
