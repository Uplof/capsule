# Pharmora Lab: component spec for Figma

Source: /Users/abhishek/Bahi ERP/pharmora-lab/counter-sale (read only).
Files: tokens.css, style.css, purchase.css, orders.css, salereturn.css, app.js, purchase.js.
Where two rules clash, the LATER one in the file wins. This spec uses the final value.

## 0. Ground rules

- Unit u: 4px default (1280 to 1899 wide). 3px at 1001 to 1279 wide or under 680 tall. 5px at 1900+ wide and 1000+ tall. 4px at 1000 or less.
- Figma: build everything at u = 4px. Sizes below are "Nu (px at 4)".
- Corners: square. See section 20 for the few round ones.
- Borders are 1px unless said. Focus and selected = a 2px line-focus ring drawn INSIDE (inset box-shadow or border), so layout does not move.
- Shadows: none, except --shadow-dialog on dialogs, dropdowns, toast, calendar, picker popups.
- Body font: Instrument Sans 400, size t3, line-height 1.3, tabular numbers, letter-spacing -0.003em.
- Pressed (any button): moves down 1px, scales 0.985, brightness 0.95. Disabled: no press.
- Keyboard focus ring on buttons: 2px ink-1 outline, offset 2px (inside the nav: nav-mint).
- Placeholder colour: ink-3.

### Type scale (default u=4, 1280 to 1899 wide)

| Token | px | Other sizes |
|---|---|---|
| t1 | 12 | 12 (small screen), 14 (1900+) |
| t2 | 14 | 12 small, 16 big |
| t3 | 14 | 12 small, 16 big |
| t4 | 16 | 14 small, 20 big |
| t5 | 20 | 16 small, 24 big |
| t6 | 24 | 20 small, 28 big |
| t7 | 32 | 24 small, 36 big |

Other sizes seen in Purchase only: 2.6u (10.4px) for small lines under a value; 2.7u (10.8px) in Prepare Orders.

### Type by role (what is actually used)

| Role | Font | Token | Weight |
|---|---|---|---|
| Page title (other screens, e.g. Closing Stock) | Outfit | t5 | 500 |
| Big page title (Shop Settings, logged out, blank) | Outfit | t6 | 500 |
| Section title / card title / dialog title | Outfit | t4 (cards, sections), t5 (dialog, picker right pane, hint) | 500 |
| Free-counter heading "Counter 1 is free" | Outfit | t4 | 500 |
| Big count on action rows | Outfit | t6 | 500 |
| Logo word "Pharmora" | Outfit | t4 | 500 |
| Body, table cells | Instrument Sans | t2 (tables), t3 (inputs, buttons) | 400, names 500 |
| Label (small, above value) | Instrument Sans | t1 | 400, ink-3 |
| Table header | Instrument Sans | t1, letter-spacing +0.01em | 400, ink-2 |
| Value in field | Instrument Sans | t3 | 500 |
| Money, Net Amount | Instrument Sans | t5, letter-spacing -0.02em | 600 |
| Money, dialog "bigm" | Instrument Sans | t7 | 600 |
| Money, summary rows | Instrument Sans | t3 | 500 |
| Caption / hint / key chip | Instrument Sans | t1 | 400 |
| Save bar main text | Instrument Sans | t4 | 600 |

Outfit = display only: logo, titles, big counts. Everything else is Instrument Sans.
Table numbers align right with `th.r` / `td.r`, except the generic list tables (Closing Stock, Sale bills), which are all left-aligned.

## 1. Top nav bar

- Purpose: switch open screens, search anything, show store and sync.
- Selector: `header.nav` (app.js line 215).
- Size: height 12u (48px). Padding 0 4u. Gap 4u. Items aligned to the BOTTOM (tabs sit on the edge); logo, search and store are centred.
- Fill bg-nav. Text action-on.
- Layers left to right: logo, tabs (flex 1), search, store.
- Logo (`.logo`): gap 2u. SVG 6u x 6u, fill nav-mint (the "P" mark, viewBox 58 x 59.9). Word "Pharmora" Outfit t4 500.
- Store block (`.store`): height 10u, gap 2u, text right-aligned. Line 1 store name, 600, line-height 1.2, max width 60u. Line 2 sync text, t1, nav-ink. When late (offline, or last sync over 1 hour): line 2 colour is #FFC48A (NOT a token; a light orange). Avatar circle on the right: 7u, fill nav-mint, icon colour bg-nav, icon 4u.
- Below 1000px wide: logo word, search text and chip hide; search shrinks to a 9u icon button.
- Not in Lab: separate avatar menu or user name (`.user` CSS exists but is not used; the avatar is inside `.store`).

## 2. Window tab

- Purpose: one open screen. Selector `.tab` (inside `nav.tabs`, gap 1u between tabs, aligned bottom).
- Structure: div > button.open (label) + button.x (close).
- Size: height 9u (36px), min width 21u, padding 0 1u 0 4u, gap 1u. Label truncates with an ellipsis. Close hit area 6u x 6u, icon 3u.
- Inactive: bg nav-field, text nav-ink, weight 400.
- Active (`.tab.on`): bg bg-page, text ink-1, weight 600. This makes it look joined to the page below.
- Hover: no rule. Close x hides under 1180px. Under 620px: min width 0, padding 0 2u.
- Focus: nav-mint outline on the buttons.
- "+ add tab" (`.newtab`): 9u x 9u, no fill, plus icon 4u, colour nav-mint. Opens the Ctrl Space menu.

## 3. Global search button

- Selector `.search`. Height 8u (32px), flex up to 67u wide, padding 0 2u 1px 3u, gap 2u.
- Fill nav-field, text nav-ink, label "Search anything" left, grows.
- Icon: search, 4u, nav-mint.
- Chip "Ctrl Space" is `.key` (section 11) with border nav-line and text nav-ink.
- Click or Ctrl Space opens the quick menu (section 17).

## 4. Medicine search field (big field, top of counter sale)

- Selector `.find` (inside `.work`). Markup in app.js `viewSale`.
- Size: height 9u (36px), padding 0 3u, gap 2u. Fill bg-field.
- Border: 1px line-strong on top, left, right. NO bottom border (it joins the table panel below, which has its own border).
- Layers: search icon 4u (colour currentColor = ink-1), text input (flex 1, no border, t3, weight 500), optional small pills at the right.
- Placeholder: "Type a medicine name, or scan" (ink-3). When a medicine is picked but no batch: "<name>, choose a batch".
- Focus (`.find:focus-within`): fill bg-focus, border becomes 2px line-focus (padding trimmed by 1px so nothing moves).
- Right pills (`.small`): height 7u, padding 0 3u, bg-field, 1px line-soft-2, weight 500. Variant `.small.good`: bg good-bg, border good-line, text good-ink. Used for "Credit 120.00: use it" and "Promise ready: <name>". Hover bg-panel.
- Disabled / error: none on this field.

## 5. Status strip ("Counter 1 is free", Sold today, Bills)

- Purpose: header of the free-counter screen.
- Selector `.ih` (inside `.idle`). app.js line 228.
- Size: padding 3u 4u. Row, space between, gap 4u. Fill bg-focus. Height is content (about 3u + 20px + 3u).
- Left: h2 "Counter 1 is free", Outfit t4 500.
- Right: two items, gap 6u: label (t2, ink-3), then value `b` (t4, 600, ink-1) with 2u space before it. "Sold today 1,234.00" and "Bills 12".
- Wraps on narrow screens.

## 6. Action list row (round icon, title, subtitle, count, chevron)

- Purpose: the four calm entries of the free counter. Selector `.gl` inside `.glance` (2 columns).
- Grid: 2 columns, row height min 18u, max 25u. Rows fill the height. Align content top.
- Row: button, padding 0 6u, gap 4u, left-aligned text. Fill none. Hover bg-page.
- Dividers: a 1px line-strong vertical rule at the left of the right column, from 28% to 72% of the row height. A 1px line-soft horizontal rule across the top of rows 2+, inset 6u each side. These are drawn, not borders.
- Layers: icon circle, text block (flex 1), count, chevron.
- Icon circle (`.rd`): 10u (40px) circle, icon 5u in white. Fill by group class (below).
- Text block: line 1 `b` Outfit t4 500, line-height 1.25. Line 2 `small` t2 ink-3.
- Count (`em`): Outfit t6 500, normal style. Zero count (`.gl.zero em`): colour #A9B3A3 (not a token). Count 0 means nothing waiting.
- Chevron: right icon 4u, ink-3.
- Under 620px: 1 column, rows 19u tall.

Icon colours are decided by the GROUP class on the circle, not by the state. Hard-coded in style.css:

| Class | Hex in CSS | Token to use | Used for |
|---|---|---|---|
| Sell | #237445 | action-bg | Promises ready (icon promise) |
| People | #A33A58 | group-people | Refills due (bell) |
| Buy | #1F5FA8 | group-buy | To order / Orders waiting (list) |
| Stock | #B4540A | group-stock | Near expiry (time) |
| Money | #1B6E73 | group-money | (menu only) |
| Reports | #6B4397 | group-reports | (menu only) |
| Settings | #4B5563 | group-settings | menu |
| Masters | #8A4B2C | none (no token) | menu |

The same circles (10u, white icon) appear in the quick menu (`.app1`), the dropdown rows (`.opt>i.rd`, 10u or 8u).
Older style (`.tile2` board, `.todo` buttons) is still in the CSS but the screen uses `.glance`. `.todo` has tinted states: `.good` bg good-bg, `.careful` bg careful-bg, circle bg-field with action-bg icon.

## 7. Counter tabs (Counter 1 / Counter 2 / + Add)

- Purpose: switch between parallel bills. Selector `nav.counters` above the bill slip.
- Row: gap 1u, items aligned to the bottom.
- `.counter` (inactive, empty): height 8u (32px), padding 0 3u, bg bg-tab, text ink-2.
- `.counter.busy` (has lines): same, text ink-1, weight 600.
- `.counter.on` (active): height 9u (36px, 1u taller), bg bg-field, border 1px line-panel on top/left/right (no bottom), text ink-1 weight 600. It joins the slip below.
- `.counter.add`: no fill, padding 0 2u, gap 1u, text action-ink weight 600, plus icon 4u. Label "Add" (icon only when "More n" exists).
- "More n" button: same as `.counter` inactive. Opens a dialog list.
- Only counters 1 and 2, the active one, and any busy one show.

## 8. Bill summary panel (the slip)

- Selector `.slip` inside `aside.bill`.
- Box: padding 3u 4u 2u, fill bg-field, border 1px line-panel on top/left/right, NO bottom (a torn-paper edge SVG `.tear`, 2u tall, follows: white zigzag fill with line-panel stroke).
- Header (`.sliph`): row, space between, padding-bottom 2u, border-bottom 2px DASHED line-field. Left: logo SVG 4u in action-bg colour + bill number "CNTR-1042" (600). Right (`.st`): date, t1, good-ink, weight 400. `.st.careful` is careful-ink.
- Rows block (`.sums`): scrolls if needed, padding 1u 0.
- Row (`.sum`): flex space between, line-height 1.6, padding 0 2u. Label colour ink-3. Value colour ink-1, weight 500 (t3).
  - `.sum.out` = Outstanding row: highlighted. Fill bg-page, padding 2px 2u, margin-bottom 1u. Always first.
  - `.sum.ret` value return-ink (Coming back, Udhaar cut first). `.sum.adv` value good-ink (Credit used, Advance). `.sum.neg` value stop-line (negative Margin).
  - No separators between rows. No dashed lines between rows.
- Rows in order: Outstanding, Items / Qty, Bill Amount, Discount, Less, [Coming back], [Credit used], [Udhaar cut first], [Advance], CGST (incl.), SGST (incl.), Round off, [Margin n%].
- Dashed separators exist only: under the slip header (2px dashed line-field) and above Net Amount (2px dashed line-field).

## 9. Discount % and Less inputs

- Selector `.duo` holding two `.box` labels. Grid 2 columns, gap 0 with ONE outer border 1px line-soft; a 1px line-soft divider between them.
- `.box`: height 9u, padding 0 2u, gap 1u. Fill bg-page. Label (`span`) t1 ink-3 on the left; input right-aligned, 5u tall, weight 500, no border.
- Focus: inset 2px line-focus ring.
- Error `.box.stop` (discount takes the bill below cost): inset 2px stop-line ring (bg stays; in standalone form fill stop-bg).
- `.box.careful`: 2px careful-line border. `.box.fixed` (read-only): no fill, no border.
- Single field variant `.duo.one` is 1 column, used for "Amount taken" (Cash), "Money out".

## 10. Net Amount row

- Selector `.net`. Margin 2u 0, padding-top 2u, border-top 2px DASHED line-field. Row, space between.
- Label "Net Amount" (or "Customer pays", "Give back"): weight 500, t3.
- Value chip: padding 1px 2u, fill bg-money, t5 (20px), weight 600, letter-spacing -0.02em, no wrap. This is the main money highlight.
- `.net span.stop` (below cost): bg stop-bg, text stop-ink. `.net span.zero` (nothing yet): no fill.

## 11. Keyboard-key chip

- Selector `.key`. Padding 1px 1u, border 1px line-field, font t1, weight 400, colour ink-3, no wrap, square.
- In nav search: border nav-line, text nav-ink.
- In `.btn` and `.save`: colour inherits, border currentColor, 2u gap to the label (`.btn .key`). In `.save` it is `.k`, t1, no border.
- Hidden under 1180px wide in `.act` (Alt+O buttons).

## 12. Payment method buttons

- Selector `.modes` (group) and `.mode` (each). Modes: Cash, UPI, Card, Credit, Split. On a refund: Cash, UPI, Keep credit.
- Strip: gap 0, border 1px line-soft, margin-bottom 2u. Equal width buttons.
- `.mode`: height 15u (60px), column, centred, gap 2u. Icon 5u (stroke 1.75) above the label. Label t2, weight 500, colour ink-3. Fill none.
- Divider between buttons: 1px line-strong vertical, 28% to 72% height (drawn).
- Hover (not selected): bg bg-page.
- Selected (`.mode.on`): fill bg-focus, inset 2px line-focus ring, text action-ink, weight 600. Dividers beside it hide.
- Short screens: 12u tall (under 700), 9u and no icon (under 640).

## 13. Save bar

- Selector `button.save`. Last item in the bill, directly under the tear.
- Size: min-height 11u (44px), margin-top 2u, padding 0 4u, gap 3u, text left.
- Layers: text block (flex 1): `b` t4 600 line-height 1.2; optional `small` t1 under it. Then chip "Alt+P" (`.k`, t1).
- Enabled: fill action-bg, text action-on. Hover action-hover.
- Disabled (nothing on the bill): fill bg-disabled, text ink-3. Label "Save".
- Label when ready: "Save Cash 450.00", "Save, no money", "Give back 90.00", "Save 450.00" (Split).
- Blocked states: `.save.next` (a needed field is missing) fill nav-mint, text bg-nav; label is the missing field name, small line "needed for ...". `.save.stop` (below cost, short cash) fill stop-ink, text white; "Below cost / Reduce the discount".
- Under 1000px: fixed to the screen bottom, full width, 13u tall.

## 14. Bottom action bar (Promise Order Alt+O etc.)

- Selector `.acts`, 4 buttons `.act`. Under the table in the work column.
- Bar: 4-column grid, gap 0, border 1px line-panel (no top border; joins the table), fill bg-field.
- `.act`: height 9u, padding 0 2u, gap 2u, centred. Icon 4u in action-bg, label weight 500, then a `.key` chip. Fill none, no own border.
- Divider: 1px line-strong, 28% to 72% height, between buttons.
- Buttons: Promise Order Alt+O, Add to order Alt+L, Return Alt+F2, Substitute F3.
- Hover: bg bg-panel. On Sale Return: a flex row of 5 actions.
- Purchase has a similar bar (`.pu-acts`): see section 22.
- Generic secondary: `.small` (7u tall, section 4).

## 15. Patient and doctor info strip

- Selector `.people`, two `.prow` stacked (gap 0, no line between).
- `.prow`: row, fill bg-field, border 1px line-panel (the second row has no top border).
- Leading icon cell `.prow>i`: 11u wide, fill bg-focus, icon 5u action-bg (patient icon row 1, doctor icon row 2). Hidden under 1000px.
- Field (`.field`, a label): height 11u (44px), padding 1u 3u 0 (after final override: left/right 3u), min width 0. Layers: label line on top, value input below.
  - Label (`.l`): t1, ink-3, line-height 1.25, space between left text and right hint, gap 3u. Left text truncates. Right hint e.g. "10 digits", "Name", "New", "Needed", or a calendar icon button (4u, action-bg) for Prescription date.
  - Value input: 5u tall, no border, weight 500 (600 base, 500 after override), ellipsis.
  - Divider between fields: 1px line-strong, 26% to 74% height, drawn at the field's left.
- Fields row 1: Patient's mobile (basis 42u, hint Alt+M), Patient's name, Patient's address, then `History Alt+H` button (`.hist`: padding 0 3u, gap 2u, bg-field, left border 1px line-soft, bill icon 4u action-bg, label 500, key chip).
- Fields row 2: Doctor's name, Doctor's address, Doctor's phone (basis 35u), Prescription date (basis 39u, read-only, opens calendar). Optional "Copy kept" checkbox (`.tick`, careful-ink, t2, 500; checkbox 4u accent action-bg).
- States: focus (`.field:focus-within`) fill bg-focus + inset 2px line-focus. Needed (`.field.need`) inset 1px careful-line, label careful-ink. No error (stop) state.
- Long value tooltip (`.field .full`): shows ABOVE the field while focused and text over 24 chars. Fill bg-nav, text white, weight 500, padding 2u 3u.

## 16. Data table (Closing Stock, Sale bills, Purchase lines)

### 16a. Generic list table (Closing Stock, Sale bills, Product, etc.)

- Screen: `main.other` padding 3u 4u, gap 2u. Title h1 (Outfit t5 500). Then `.panel` (fill bg-field, border 1px line-panel) holding a scroll area and `<table>`.
- Table: full width, fixed layout, collapsed borders, font t2.
- Header cell (`th`, sticky): height 8u, padding 0 1u (first cell left 2u), fill bg-panel, font t1, letter-spacing +0.01em, weight 400, colour ink-2, left-aligned, no wrap. No vertical lines.
- Row (`tr.line`): td height 10u, padding 2px 1u, line-height 1.25, border-bottom 1px line-soft. Column borders: none.
- Numeric alignment: these list tables are LEFT aligned in every column (no `.r` class given). Counter-sale line table uses `.r` (right) for MRP, Qty, Loose, Amount.
- Cell variants: `td.m` ink-3; `td.b` 600 (500 after override); `td.one` single line ellipsis.
- Expiry highlight (`.soon`): inside the cell, padding 2px 1u, margin-left -1u, fill careful-bg, text careful-ink. Used when expired or under 90 days left. Closing Stock Expiry column only.
- Selected row (`tr.line.sel`): fill bg-focus, inset 2px line-focus ring. Used on the counter-sale line being edited.
- New row: 1s flash from #CDEFD6 to transparent (not a token).
- Hover: no rule in generic table. Sale bills rows are clickable (open the bill) with no hover style.
- Focused entry row (counter-sale `tr.line.sel` with inputs): `.cell` inputs height 8u, padding 0 1u, fill bg-field, 1px line-strong; focus fill bg-focus, 2px line-focus. Row delete = `.xbtn` (7u x 8u, x icon 4u, ink-3).
- Empty row: one cell spanning all columns, text "Nothing here yet", ink-3, `td.m`.
- Row tags: `.tag` padding 1px 1u, fill bg-strip, t1, weight 500; `.tag.return` fill return-bg, text return-ink ("Coming back, <bill>").
- Product name cell (`.nm`): weight 500; small info icon button `.ibtn` 7u (colour #7C8A76 not a token; hover action-bg).
- Remind checkbox (`.remind`): 4u, accent action-bg.
- Columns of counter-sale lines (in order): no., Product (+tag, info), Packing, Company, Batch, Expiry, MRP, Qty, Loose, Amount, Remind, remove x. Under 1180 Packing/Company move under the name.

### 16b. Purchase lines grid (`.pu-lines table`)

- Wrapper `.pu-lines`: fill bg-sheet, border 1px line-panel, scrolls.
- Header `th`: height 10u (h-row), padding 0 2u, t1, line-height 1.3, right-aligned by default (`th.l` left, `th.c` centre), 1px inset right border #DDE4D8 (same as line-panel value; no token used). Sub-label `small` 2.6u in ink-3.
- Body row `.pu-line`: height 40px (fixed, not u), border-bottom 1px line-soft, 1px inset right border #E4EADF on each cell (not a token). Pointer cursor.
  - Hover: bg bg-page.
  - Alt rows (`.pu-line.alt`): fill #F7F9F5 (not a token), hover bg-page.
  - `.need` (line missing something): fill bg-page.
  - `.differs` (bill differs from the order): fill #FFF8F0 (not a token).
  - Alignment: col 1 centre (ink-3); cols 2 to 5 left; rest right. Cols 2, 7, 13 are weight 600. Col 12 colour action-ink.
  - Column widths (u): c0 7, c2 16, c3 21, c4 18, c5/c8 17.5, c6/c9 14, c7/c10 13, c11 22, c12 23, c13 7, c14 27.
- Entry row (`.pu-entry`, the row being typed): fill #FFF4C7 (soft yellow, not a token).
  - Cell box (`.pu-bx`, display value): height 40px, padding 0 8px, no fill, inset right border #E4EADF. Hover: fill #FFFFFF + inset 2px line-focus.
  - Input (`.pu-in`): same size; focus fill #FFFFFF + inset 2px #237445 (= action-bg).
  - `.pu-in.bad` fill stop-bg + inset 2px stop-line. `.pu-in.warn` fill careful-bg + inset 2px careful-line (text #8A3C04, 600). `.pu-in.info` inset 2px group-buy, weight 600. Placeholder #7C8A76.
  - `.pu-bx.chk` (check this): fill careful-bg + inset 2px careful-line, text #8A3C04, 600. `.pu-bx.err`: fill stop-bg + inset 2px stop-line, text stop-ink, 600.
- Tiny type badge (`.t`): 5u square, white t1 600 letters, fills: file = group-buy, dc = #0F6E6E, warn = group-stock, lot = action-bg.
- Info panel under a row (`.pu-panel`): padding 3u 4u, gap 6u, left bar 1u line-strong plus 1px inset line-strong, fill bg-sheet. Variants: `.bad` fill stop-bg, stop-line edges, heading stop-ink; `.warn` fill careful-bg, careful-line edges, heading #8A3C04; `.info` fill bg-page, group-buy edges, heading return-ink. Heading Instrument Sans t3 600, colour #263121 (= bg-nav value).
- Last-purchases mini table (`.pu-last`): rows 7u, grid 6 cols, border-bottom 1px line-soft; header row fill bg-panel, t1, ink-2.
- Empty: the `.pu-hint` box (section 19) fills the space.

## 17. Menus and dropdowns

- Quick menu (Ctrl Space, `.dlg.quick` > search header + groups):
  - Shell like a dialog (section 18) but width min(189u, screen - 5u), top 14u.
  - Header: padding 2u 5u, fill bg-field, bottom border 1px line-soft. Search icon 5u action-bg, input height 9u, no border, font t5.
  - Groups (`.grp`): grid 18u label column + tiles. Group title (`h3`): t2, weight 500, ink-3, margin-top 3u. Groups separated by 1px line-soft. Tiles grid auto-fill min 23u.
  - Tile (`.app1`): min-height 20u, column centred, gap 1u, padding 1u 1px. Round icon 10u (group fill) above name (t2, 500); `small` shortcut (e.g. "F9") t1 400 ink-3. Hover bg-page. Selected (`.app1.on`) bg-focus + inset 2px line-focus.
- Medicine dropdown (`.drop`): fixed, width min(175u, screen - 7u), fill bg-field, shadow-dialog.
  - Two panes (`.find2`): list + 95u detail pane (`.bl`: fill bg-page, left border 1px line-panel).
  - List header `.ph`: 8u, fill bg-panel, t2, ink-2, sticky. Row `.pr`: min-height 10u, border-bottom 1px line-soft, 7-col grid, gap 2u, padding 0 3u. Selected `.pr.on`: bg-focus + inset 2px line-focus. Out of stock `.pr.out`: text ink-3 and stock number careful-ink. Match highlight `u`: fill bg-focus with 1px-ish underline line-focus.
  - Batch rows `.br`: same pattern, hover bg-focus.
  - Top note `.note`: see section 19.
- Option row (`.opt`, used in not-found and pick lists): min-height 12u, padding 1u 3u, 5-col grid gap 3u. Icon circle 8u fill bg-focus, icon action-bg (selected row: circle fill bg-field). Selected `.opt.on` bg-focus + inset 2px line-focus. Name 600; `small` t2 ink-3; bad text careful-ink.
- Purchase Cash/Credit select (`.pu-dd`): button height 30px, margin-top 2px, padding 0 2u, fill #FFFFFF, inset 1px line-soft-2, label 600, chevron 4u ink-3. Open/focus: inset 2px #237445 (action-bg). List (`.pu-ddl`): fill #FFFFFF, inset 1px line-soft-2 plus drop shadow 0 6px 18px rgba(38,49,33,.18) (a second shadow, not the dialog one). Items 30px tall, tick icon on the selected one (4u action-ink), hover bg-page, highlighted bg-focus.
- Calendar (`.cal`): fixed 77u wide, padding 3u, fill bg-field, shadow-dialog. Month bar Outfit t4 500; arrow buttons 9u square 1px line-soft-2. Day cells 9u tall, border 2px transparent. Today = border line-strong. Selected = fill action-bg, white, 600. Current focus = fill bg-focus + border line-focus. Disabled = #9AA394. Hover bg-page. Weekday letters t1 ink-3, 6u tall.
- Context or right-click menus: not in Lab.

## 18. Dialogs

- Scrim (`.scrim`): full screen, fill bg-scrim = transparent. There is NO dimming. It only catches clicks.
- Dialog (`.dlg`): fixed, centred horizontally, top 16u. Width min(168u, screen - 5u). Max height screen - 19u. Column. Fill bg-field. Shadow = shadow-dialog (`0 0 0 1px rgba(38,49,33,.10), 0 10px 28px rgba(38,49,33,.14), 0 36px 90px rgba(38,49,33,.30)`). Square corners.
- Header: padding 3u 5u, gap 3u, fill bg-focus. Round icon 10u (fill action-bg, white icon 5u). Title h2 Outfit t5 500 line-height 1.2. Note `p` t2 ink-3 (keeps line breaks).
- Optional big money line (`.bigm`): padding 4u 5u 0, row space between, label t4 500; value chip padding 1px 3u, fill bg-money, t7 600.
- Optional segmented tabs (`.seg`): margin 2u 5u 0, gap 1u. Button height 8u, padding 0 4u, border 1px line-soft, weight 500. On: fill bg-focus, border 2px line-focus.
- Optional form (`.form`): margin 3u 5u 1u, wrap, gap 2u. Label t1 ink-3 above input; input height 9u, padding 0 2u, border 1px line-strong, weight 500; focus fill bg-focus + 2px line-focus; need = border careful-line.
- Fact grid (`.facts`): 4 columns, gap 0, border 1px line-soft, cells padding 2u 3u with inset right/bottom 1px line-soft. `dt` t1 ink-3; `dd` weight 600.
- List rows (`.erow`): min-height 13u, padding 1u 3u, 4-col grid gap 2u, border-bottom 1px line-soft. `b` 600, `small` t2 ink-3 (bad = careful-ink). Row input height 9u, 1px line-strong, right-aligned, 600. Row button height 9u, 1px line-soft-2, bg-field, 500. Header row `.erow.ehead` t2, ink-3, 500.
- Footer: padding 2u 5u, fill bg-panel, row, right aligned, gap 2u, wrap. Left text (`span`, grows) t2 ink-2 (e.g. "Enter starts the bill"). Buttons: section 21.
- Print rule hides the dialog chrome.

## 19. Notes, info boxes, hints

- `.note` (generic careful note): padding 2u 4u, fill careful-bg, text careful-ink, weight 500, no border, no icon. Shown at the top of the medicine dropdown ("X is not in the list", "Did you mean?").
- `.pu-hint` ("New purchase" box in Purchase): the empty-state of the lines table.
  - Margin 6u 7u, padding 5u 6u, row, gap 5u, fill bg-page, no border.
  - Round icon: 11u circle, fill group-buy, white icon 6u (buy icon).
  - Text (`span`, grows, line-height 1.45, ink-3): bold line `b` = Outfit t5 500 ink-1 "New purchase", then the paragraph.
  - Right column `.ks`: stacked key chips with labels: "Alt+S Supplier", "Alt+I Import a file", "Alt+E Bills by email". ink-2, gap 1u.
- `.pu-banner` (file loaded, inside the lines area): padding 2u 4u, row, gap 3u, fill bg-focus, text action-ink. File icon, bold title ink-1, small t1 line, a right label chip (`i`: padding 2px 1.5u, fill bg-field, t1, ink-2).
- `.po-warn` (Prepare Orders): margin 2u 3u, padding 2u 4u, row, gap 3u. careful fill + inset 1px careful-line, bold line #8A3C04. `.bad` stop-bg + stop-line, bold stop-ink. `.plain` bg-page + line-focus, bold action-ink.
- `.po-strip`: bg-page row, padding 2u 4u, border-bottom 1px line-panel.
- `.srnote` (Sale Return): padding 2u 3u, ink-2. `.careful`: careful-bg, careful-ink, 3px left border careful-line. `.stop`: stop-bg, stop-ink, 3px left border stop-line. (These two have a 3px border, not a u multiple.)
- `.srbar`: padding 2u 3u, fill bg-focus, bold ink-1, small action-ink.
- `.srbox`: column, padding 1.5u 2u, fill bg-page, t1 ink-2. `.srok` good-ink, `.srbad` careful-ink.
- Coloured boxes by meaning:
  - careful: bg careful-bg, edge careful-line, ink careful-ink (darker #8A3C04 used often in Purchase and Orders; not a token).
  - stop: bg stop-bg, edge stop-line, ink stop-ink.
  - good: bg good-bg, edge good-line, ink good-ink.
  - return (blue): bg return-bg, ink return-ink. No edge token; Purchase uses group-buy as the blue edge.

## 20. Round things (non-zero border radius)

Global rule `*{border-radius:0}`. Exceptions, all in CSS:

| Selector | Radius | What |
|---|---|---|
| `.todo i` | 50% | round icon, old tile list |
| `.opt>i` | 50% | icon in option rows |
| `.dlg>header>i` | 50% | dialog icon |
| `.rd` | 50% | group icon circle (menu, action rows) |
| `.store i` | 50% | nav avatar |
| `.user i` | 50% | old nav avatar (CSS only) |
| `.pu-hint i` | 50% | New purchase icon |
| `.rule input` (toggle) | 4u (16px) pill track, 10u x 6u | Shop Settings switch |
| `.rule input::after` | 50% | toggle knob 5u white |
| `.pu-bill .sum .pu-sin` | 6px | CD % / Extra discount mini-input in Purchase bill breakdown (outlier; uses white fill and 1px border var --line, which is NOT defined; focus border #237445 + 2px glow #CFEAD6) |

Nothing else is rounded. Tag, chips, buttons, inputs, dialogs are all square.

## 21. Buttons

All: height set by size, no radius, weight 500, no wrap, press effect (page rules).

| Name | Selector | Size | Default | Hover | Disabled |
|---|---|---|---|---|---|
| Secondary | `.btn` | 9u tall, padding 0 4u | fill bg-field, border 1px line-soft-2, ink-1, 500 | fill bg-page | fill and border bg-disabled, text ink-3 |
| Primary | `.btn.dark` | same | fill and border action-bg, white, 600 | fill action-hover | as above |
| Danger | `.btn.danger` | same | fill and border stop-line, white, 600 | none | as above |
| Pill action | `.small` | 7u tall, padding 0 3u | bg-field, 1px line-soft-2, 500 | bg-panel | none |
| Good pill | `.small.good` | same | good-bg, good-line, good-ink | bg-panel | none |
| Bar action | `.act` | 9u tall (section 14) | no fill | bg-panel | none |
| Icon ghost | `.ibtn` | 7u square, icon 4u | colour #7C8A76 | colour action-bg | none |
| Remove x | `.xbtn` | 7u x 8u | ink-3 | none | none |
| Text link | `.more` | min 7u | action-ink, 600, t2, chevron 4u | none | none |
| Purchase button | `.pu-b` | 10u tall, padding 0 4u, gap 2u | fill bg-field, inset 1px line-soft-2, #263121, 600 | none | none |
| Purchase primary | `.pu-b.dark` | same | fill action-bg, white | none | none |
| Next step (Purchase) | `.pu-next` | min 13u, padding 0 5u, gap 3u | fill line-panel, ink-1; title t4; small t1 | none | none |
| Next: go / need / bad | `.pu-next.go/.need/.bad` | same | action-bg + white / nav-mint + #263121 / stop-ink + white | | |

Buttons with a key chip: `.btn .key` margin-left 2u, border currentColor.
Segmented (`.seg button`, section 18) and role switch (`.dn-role button`: padding 2px 8px, border 1px line-soft-2, bg white; on = bg-focus, border line-focus, action-ink, 600).

## 22. Text inputs and selects in Purchase

- Header bar (`.pu-bar`): fill bg-sheet, border 1px line-panel, margin-bottom 2u, row. Left icon cell 13u wide, fill bg-focus, truck icon 6u action-bg.
- Field (`.pu-f`): height 14u (56px), padding 1.5u 3u 0, left divider inset 1px line-soft. Label line t1 ink-3 (space between label and hint); value input 5u tall, no border, weight 600, ink-1; `small` 2.6u ink-3 under.
  - Widths: Supplier flex 1.5; Bill no 42u; Date 32u; Cash / Credit 44u.
  - Focus or `.on`: fill bg-focus + inset 2px line-focus.
  - Error `.bad`: fill stop-bg + inset 2px stop-line, label stop-ink, small stop-ink.
  - Careful `.warn`: fill careful-bg + inset 2px careful-line, label and small #8A3C04.
  - Pay field (select): see section 17.
- Bill total on paper (`.pu-tot`): padding 1.5u 2u, fill bg-page. Top row t1 ink-3 with bold label ink-2. Input height 6u, right-aligned, t4 600, no border, placeholder "Type it" #7C8A76. On/focus: fill bg-focus + inset 2px line-focus, label action-ink. Bad: fill stop-bg + inset 2px stop-line, label stop-ink.
- Difference (`.diff`): margin-top 1u, min 10u, padding 0 2u, row space between, fill bg-page, ink-3, value t4 bold. `.ok` bg-focus + inset 2px line-focus + action-ink. `.bad` stop-bg + 2px stop-line + stop-ink. `.warn` careful-bg + 1px careful-line + #8A3C04.
- Purchase bill panel (`.pu-bill section`): padding 3u 4u, fill bg-sheet, border 1px line-panel. Top row title + icon 5u. `hr` = 2px DASHED line-panel, margin 2u 0 1u.
  - Two-up facts (`.two div`): padding 2u 3u, fill bg-page, value t4.
  - Breakdown row (`.sum`): height 8.5u, padding 0 1u, grid 4.5u icon, label, value; border-top 1px line-soft; ink-2. Marker letter (first span) #7C8A76, 600. `.zero` row text #7C8A76, 400. `.dn b` return-ink. Editable rows (`.sum.ed`): extra 15u input column.
  - Free note (`.free`): padding 2u 3u, fill bg-page, t1 ink-2.
  - Total (`.tot`): margin 2u 0 1u, row space between, label 500; value b padding 2px 2u, t5 600, letter-spacing -0.5px; `.on` fill bg-money.
- Pick lists (`.pu-pick`): fill bg-field, shadow-dialog; header padding 2u 3u; table rows `.pu-prow` min-height 11u, bottom inset 1px line-soft, 5-col grid; head `.pu-prow.h` 8u, bg-panel, t1 ink-2; `.on` bg-focus + 2px line-focus; `.best` bg-page; footer padding 2.5u 3u fill bg-focus action-ink; add row `.pu-add` min 11u, top border 1px line-soft, weight 600, icon action-bg.
- Label counts (`.pu-labs`): 3-col grid; each label 9u tall, fill bg-page, padding 0 2u; input 12u wide, 7u tall, 1px line-strong, right-aligned 600.
- Purchase action bar (`.pu-acts`): fill bg-sheet, border 1px line-panel (no top). Buttons flex 1, height 10u, gap 1.5u, 500, #263121, icon action-bg. Divider 1px line-strong, 45% tall. Badge `b`: padding 0 1.5u, fill careful-bg, #8A3C04, t1. On: inset 2px line-focus. Hover bg-page.
- Text input generic (`.cell`, `.form input`, `.erow input`): see 16a, 18.
- Checkbox / radio: native, 4u (5u in Purchase drow), accent action-bg.
- Switch (Shop Settings `.rule input`): track 10u x 6u, off fill #8C9886 (not a token), on fill action-bg; knob white 5u; transition 150ms.
- Settings field (`.sf`): height 14u, padding 2u 3u 0, label t1 ink-3, input/select 6u tall, no border, weight 600; grid of 12 columns with 1px line-panel cell borders; focus bg-focus + inset 2px line-focus; need inset 1px careful-line, label hint careful-ink.

## 23. Badges, chips, pills

- `.tag` (section 16a): fill bg-strip, t1, 500. `.tag.return`: return-bg, return-ink.
- `.soon` expiry: careful-bg / careful-ink.
- `.tv.bad` (old tile row value): padding 1px 2u, careful-bg, careful-ink, 500.
- `.po-chip` (Prepare Orders status): padding 1px 2u, t1, 600, normal style. Colours are raw hex, not tokens:
  - default #EEF1EA / #3C4637; wait #F1ECF8 / #5A3A8A; ask #E7EFFA / #1F4FA3; bad #FCEBEA / #A11D17; warn #FFF1E3 / #8A3C04; good #E2F5E7 / #1B5C36; yellow #FFF4C7 / #5C4A00; grey #EEF1EA / #55604F.
  - Note: bad = stop-bg / stop-ink, warn = careful-bg, good = good-bg, ask = return-bg in value.
- `.pu-last .pk`: padding 0 1u, careful-bg, #8A3C04, 2.6u, 600.
- `.po-card i`: block chip padding 1u 2u, careful-bg, #8A3C04, t1, 600.
- Cards (`.po-card`): padding 2.5u 3u, fill bg-sheet, inset 1px line-panel; selected inset 2px line-focus; `.nodl` fill stop-bg; `.nosup` fill careful-bg.
- Count badge in Purchase action bar: section 22.
- Round-pill chips: not in Lab (all chips are square).

## 24. Toast

- Selector `.toast`. Fixed, centred, top 14u, max width 90vw. Padding 3u 4u. Fill bg-nav, text white. Shadow = shadow-dialog. z above dialogs. Square.
- Shows for 2.6 seconds. No icon, no close button, no colour variants (warn and stop only change the sound).

## 25. Tooltips

- Only one custom tooltip: `.field .full` (section 15).
- Everything else uses native `title` attributes (info icon "Details", batch "Change batch", expiry "n months left"). Not styled.

## 26. Empty states

- List table: "Nothing here yet" row (16a).
- Purchase lines: `.pu-hint` (section 19).
- Counter free: the Glance (sections 5 and 6).
- Generic blank (`.blank`): centred, gap 2u, text ink-3; h1 Outfit t6 500 ink-1.
- Logged out (`.outp`): centred, gap 3u; logo 12u in action-bg; h1 Outfit t6 500; p ink-3; primary button.
- List in dialog: `.empty` padding 4u 3u, ink-3. `.pu-none`: padding 3u, ink-3.
- Dropdown not found: `.note` + option rows (Promise Order, Add to order, Add a new product).

## 27. Return, careful, stop boxes

- Return (blue): return-bg fill, return-ink text. Used: `.tag.return`, summary rows `.sum.ret`, dn amounts. Edge in Purchase = group-buy.
- Careful (orange): careful-bg, careful-line (2px/1px edge), careful-ink. Used: `.note`, `.soon`, `.field.need`, `.box.careful`, Purchase `.warn`.
- Stop (red): stop-bg, stop-line edge, stop-ink text. Used: `.box.stop`, `.net span.stop`, `.pu-in.bad`, `.pu-f.bad`, `.pu-panel.bad`, `.btn.danger` (fill stop-line), `.save.stop` (fill stop-ink), `.pu-next.bad` (fill stop-ink).
- Good (green): good-bg, good-line, good-ink. Used: `.small.good`, `.sliph .st`, `.sum.adv`, `.srok`.
- Disabled row (`tr.srcx`, cancelled return): text ink-disabled, fill bg-disabled.

## 28. Money highlight (bg-money, #CFE56A family)

Used only on the main amount:

1. `.net span:last-child` (Net Amount in the bill).
2. `.bigm b` (dialog big amount, t7).
3. `.pu-bill .tot b.on` (Purchase "Our total", t5).

Shape: padding 1px 2u (net), 1px 3u (dialog), 2px 2u (purchase); square; no border. Text ink-1, weight 600.

## 29. Layout skeletons (for frames)

- Counter sale (`.sale`): padding 3u 4u, 2 columns: work (flex) and bill 72u wide, gap 3u horizontally and 2u vertically. Rows: work above, people below (bill spans both). Work column order: find (9u), panel (table, fills), stock bar, acts.
- Stock bar (`.stock`, selected medicine facts): height 9u, padding 0 2u, gap 4u, fill bg-panel, t2; names 600; labels ink-3; low stock careful-ink.
- Purchase (`.pu`): padding 3u 4u, columns flex and 72u, gap 3u. Left: bar, lines, actions. Right: bill panel + Next button.
- Page background bg-page. Sheets bg-sheet (white) / bg-field (white). Panel borders line-panel.
- Free counter: `.idle` (header `.ih`, then `.glance`) is shown when the counter is empty. Placement (work area vs whole page) was not verified in a browser.

## 30. Colours not in tokens (flag for the designer)

These hex values are written directly in CSS. Add as tokens or accept as-is:

- #8A3C04 (dark careful ink, Purchase and Orders), #263121 (= bg-nav), #7C8A76 (muted icon and placeholder), #FFF4C7 (entry row yellow), #F7F9F5 (stripe), #FFF8F0 (differs row), #E4EADF (cell border), #DDE4D8 (= line-panel), #9AA394 (disabled day), #A9B3A3 (zero count), #8C9886 (switch off), #FFC48A (late sync), #CDEFD6 (new-row flash), #CFEAD6 (glow), #0F6E6E (dc badge), #8A4B2C (Masters group), po-chip colours (section 23).
- Undefined variables used: `--line` and `--ink` in `.pu-sin` (render as fallback/black).
- bg-scrim is transparent: no dim layer exists.

## 31. Not found in Lab

- Right-click / context menu.
- Radio buttons (custom).
- Progress bar, spinner (only the text "Syncing").
- Pagination, accordion.
- Avatar menu with a name (avatar is just a circle button that opens Store details).
- Pill-shaped (fully rounded) chips or buttons.
- Dimmed modal scrim.
- Hover state on generic table rows.
- Disabled input state (only `readonly` fields and disabled buttons).
