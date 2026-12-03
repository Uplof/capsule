# Capsule: rules for AI agents

Capsule is Pharmora's design system. If you are an AI agent (Claude, Codex, Cursor) writing Pharmora UI, follow these rules.

## Where things are
- Tokens (source of truth, synced with Figma by Tokens Studio): `tokens/primitives.json`, `tokens/theme/{light,dark}.json`, `tokens/screen/{desktop,mobile}.json`
- Built CSS: `@pharmora/capsule/css` (all `--cap-*` variables), `@pharmora/capsule/shadcn.css` (maps shadcn names), `@pharmora/capsule/tailwind.css` (Tailwind 4 classes)
- Every token with its value and CSS variable: `@pharmora/capsule/tokens.json`
- Figma file: https://www.figma.com/design/oQdaHmgYjO6qlG8c7i1gKU

## Rules
1. Never write a hex, rgb or oklch colour in product code. Use a Theme token: `var(--cap-surface-raised)` or the Tailwind class `bg-surface-raised`.
2. Never use primitives (`--cap-color-green-700`) in product code. They exist only so Theme tokens can point at them.
3. Stock or expiry state of a medicine uses `stock/*` tokens only: critical, low, expiring, soon, healthy, out. Each has `default` (dot, icon), `subtle` (background) and `text`. Always show the word too, never colour alone.
4. Errors, warnings, success and info messages use `feedback/*`. Do not reuse stock colours for them.
5. One primary button per screen (`brand/primary`). Destructive actions use `feedback/danger/default`.
6. Sizes that change on mobile (control heights, body text, gutter, card radius) come from Screen size tokens: `--cap-control-height-md`, `--cap-text-body`, `--cap-layout-gutter`, `--cap-layout-card-radius`.
7. Spacing and radius come from `--cap-spacing-*` and `--cap-radius-*`. No arbitrary pixel values.
8. Every main action shows its keyboard key (Keyboard key component). Pharmora is used keyboard first.
9. Text on a coloured background must pass WCAG AA (4.5:1). `npm run check` tests the token pairs.
10. Do not edit `dist/`. Change tokens in Figma (Tokens Studio) or in `tokens/*.json`, then run `npm run build`.

## Token names
`surface/{background,raised,subtle,sidebar}`, `text/{default,strong,muted,on-brand,brand}`, `border/{default,input,focus}`, `brand/{primary,primary-hover,mid,bright,mint,subtle,subtle-text}`, `feedback/{danger,warning,success,info}/{default,subtle,text}`, `stock/{critical,low,expiring,soon,healthy,out}/{default,subtle,text}`, `chart/1..5`.
CSS variable = `--cap-` + the path with `/` replaced by `-`.
