# Capsule: rules for AI agents

Capsule is Pharmora's design system, built from the Pharmora Lab (https://pharmora-lab.vercel.app/counter-sale/). If you are an AI agent (Claude, Codex, Cursor) writing Pharmora UI, follow these rules.

## Where things are
- Tokens (source of truth; designers change them in Figma and the Push tokens plugin opens a pull request): `tokens/primitives.json`, `tokens/theme/light.json`, `tokens/screen/{desktop,compact,large,mobile}.json`
- Built CSS: `@mypharmora/capsule/css` (all variables, with the Lab's screen-size media queries), `@mypharmora/capsule/shadcn.css`, `@mypharmora/capsule/tailwind.css`
- Every token with its value and CSS variable: `@mypharmora/capsule/tokens.json`
- Component spec (sizes, states, tokens per component): `docs/LAB-COMPONENT-SPEC.md`
- Docs: https://capsule.mypharmora.com  Figma: https://www.figma.com/design/oQdaHmgYjO6qlG8c7i1gKU

## The look
- Square corners everywhere. Round only for icon circles and the settings switch.
- No shadows, except things floating above the screen (dialog, dropdown, toast): `shadow/dialog`.
- Fonts: Outfit only for titles, the logo and big counts. Everything else Instrument Sans.
- Focus and selected: a 2px `--line-focus` line drawn inside, plus `--bg-focus` fill. Nothing moves.

## Rules
1. Never write a hex, rgb or oklch colour. Use the Lab's token names: `var(--bg-sheet)`, `var(--ink-1)`, `var(--action-bg)`.
2. Never use primitives (`--cap-sage-25`, `--cap-green-600`) in product code. They only feed the Theme tokens.
3. Meaning colours: `careful-*` (orange) asks to check and never blocks; `stop-*` (red) is only for what cannot go ahead; `good-*` (green) for good news; `return-*` (blue) for money or goods coming back.
4. `--bg-money` (lime) is only for the main amount to collect (Net Amount, the dialog's big amount, Purchase total).
5. Menu group icon circles use `--group-buy`, `--group-stock`, `--group-money`, `--group-reports`, `--group-people`, `--group-settings`, `--group-masters`; Sell uses `--action-bg`.
6. Sizes come from the unit `--u` and its tokens: `--ctl` (9u controls), `--ctl-s`, `--h-row`, `--h-field`, `--h-pay`, `--h-save`, `--gap`, `--space-*`, text `--t1` to `--t7`. Never hard-code a pixel size that one of these covers.
7. Every main action shows its keyboard key (Keyboard key component). Pharmora is used keyboard first.
8. Text on a coloured background must pass WCAG AA (4.5:1). `npm run check` tests the token pairs. `--ink-4` is for icons and placeholders only, not body text.
9. Do not edit `dist/`. Change tokens in Figma or in `tokens/*.json`, then run `npm run build`.

## Token names (Theme)
bg: nav, page, tab, sheet, panel, strip, field, focus, disabled, money, entry. nav: mint, field, ink, line. line: soft, soft-2, panel, field, strong, focus. ink: 1, 2, 3, 4, on-dark, disabled. careful: bg, line, ink, ink-2. stop: bg, line, ink. good: bg, line, ink. return: bg, ink. action: bg, hover, ink, line, soft, on, on-2. group: buy, stock, money, reports, people, settings, masters.
CSS variable = `--` + group + `-` + name (`--bg-nav`, `--ink-1`, `--careful-ink-2`).
