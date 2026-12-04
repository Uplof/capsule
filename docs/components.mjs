// Capsule v2 component pages, rebuilt from the Pharmora Lab (docs/LAB-COMPONENT-SPEC.md).
// Previews are plain HTML. Classes (x-*) live in docs.css. Sizes use the one unit: calc(var(--u) * N). No hex anywhere.
const svg = (d, cls = 'x-ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  chev: svg('<path d="m6 9 6 6 6-6"/>'),
  right: svg('<path d="m9 6 6 6-6 6"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  check: svg('<path d="m5 12 5 5 9-10"/>'),
  cal: svg('<rect x="3" y="5" width="18" height="16"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  bell: svg('<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8Z"/><path d="M10 20a2 2 0 0 0 4 0"/>'),
  list: svg('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'),
  time: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  promise: svg('<path d="m5 12 5 5 9-10"/>'),
  user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
  doc: svg('<path d="M6 3h9l4 4v14H6Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
  truck: svg('<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'),
  cash: svg('<rect x="3" y="6" width="18" height="12"/><circle cx="12" cy="12" r="3"/>'),
  upi: svg('<rect x="7" y="3" width="10" height="18"/><path d="M11 18h2"/>'),
  card: svg('<rect x="3" y="5" width="18" height="14"/><path d="M3 10h18"/>'),
  split: svg('<path d="M12 3v6M12 9 5 20M12 9l7 11"/>'),
  credit: svg('<path d="M4 7h16v12H4zM4 7l3-3h10l3 3"/>'),
  ret: svg('<path d="M9 5 4 10l5 5"/><path d="M4 10h11a5 5 0 0 1 0 10h-3"/>'),
  swap: svg('<path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>'),
  gear: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>'),
  chart: svg('<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>'),
  box: svg('<path d="M3 7l9-4 9 4v10l-9 4-9-4Z"/><path d="M3 7l9 4 9-4M12 11v10"/>'),
};
const logoMark = `<svg viewBox="0 13.6 58 59.9" fill="currentColor" aria-hidden="true"><path d="M15.4822 73.5L15.4822 34.8967C15.4822 23.1842 25.0286 13.6378 36.7411 13.6378C48.4535 13.6378 58 23.1842 58 34.8967C58 46.6091 49.4535 56.1556 37.7411 56.1556H35.9822V45H37.7411C43.7577 45 47.5711 40.9133 47.5711 34.8967C47.5711 28.88 42.7577 24.0667 36.7411 24.0667C30.7244 24.0667 25.9111 28.88 25.9111 34.8967L25.9111 73.5H15.4822Z"/><path d="M31 56V45H0V56H31Z"/></svg>`;
const kbd = t => `<span class="x-key">${t}</span>`;
const lab = t => t;
// A labelled block: a small caption, then the component centred. .fit lets the JS scale a wide preview down so it never scrolls.
const row = (cap, ...x) => `<div class="block"><div class="cap">${cap}</div><div class="items">${x.join('')}</div></div>`;
const stage = (...x) => `<div class="stage"><span class="stage-tag">Preview</span>${x.join('')}</div>`;
const block = (cap, inner) => `<div class="block"><div class="cap">${cap}</div><div class="fit">${inner}</div></div>`;
const rd = (g, icon, sm = '') => `<span class="x-rd ${g} ${sm}">${icon}</span>`;
const btn = (t, c = '', extra = '') => `<button class="x-btn ${c}" ${extra}>${t}</button>`;
const tear = () => { let pts = []; for (let i = 0; i <= 48; i++) pts.push(`${i * 6},${i % 2 ? 0 : 8}`); return `<svg class="x-tear" viewBox="0 0 288 8" preserveAspectRatio="none" aria-hidden="true"><polygon points="0,0 ${pts.join(' ')}"/><polyline points="${pts.join(' ')}"/></svg>`; };
const field = (l, v, hint = '', cls = '') => `<div class="x-field ${cls}"><span class="l"><span>${l}</span><span>${hint}</span></span><span class="v">${v}</span></div>`;
const tab = (t, on = '') => `<div class="x-tab ${on}"><span>${t}</span><span class="x">${I.close}</span></div>`;
const sum = (l, v, c = '') => `<div class="x-sum ${c}"><span>${l}</span><span>${v}</span></div>`;

export const FIGMA_BASE = 'https://www.figma.com/design/oQdaHmgYjO6qlG8c7i1gKU';

export const COMPONENT_GROUPS = [
  ['Navigation', ['top-nav-bar', 'window-tab', 'counter-tab', 'global-search']],
  ['Actions', ['button', 'small-action', 'bar-action', 'payment-mode', 'save-bar', 'keyboard-key']],
  ['Inputs', ['medicine-search', 'field', 'amount-box', 'form-input', 'select', 'switch', 'checkbox']],
  ['Data display', ['table', 'action-list-row', 'bill-summary', 'status-strip', 'tag', 'status-chip', 'expiry-highlight']],
  ['Feedback and overlays', ['note', 'hint-box', 'toast', 'dialog', 'quick-menu', 'option-row', 'field-tooltip']],
  ['Empty states', ['empty-state']],
];

const C = {};
const add = (slug, o) => { C[slug] = { slug, ...o }; };

// ---------------- Navigation ----------------
add('top-nav-bar', {
  title: 'Top nav bar',
  desc: ['The dark bar on top of every screen. It holds the open screens, search, the store and sync.', 'Tabs sit on its bottom edge so the active one joins the page.'],
  preview: stage(
    block('Default', `<div class="x-nav"><div class="x-logo">${logoMark}Pharmora</div><div class="x-tabs">${tab('Counter sale', 'on')}${tab('Purchase')}${tab('Closing stock')}<span class="x-newtab">${I.plus}</span></div><button class="x-search">${I.search}<span class="lbl">Search anything</span>${kbd('Ctrl Space')}</button><div class="x-store"><span><b>Shree Medico</b><small>Synced just now</small></span><i>${I.user}</i></div></div><div class="x-pagebar"></div>`),
    block('Late sync (offline, or last sync over 1 hour)', `<div class="x-nav"><div class="x-logo">${logoMark}Pharmora</div><div class="x-tabs">${tab('Counter sale', 'on')}</div><div class="x-store"><span><b>Shree Medico</b><small>Last synced 3 hours ago</small></span><i>${I.user}</i></div></div><div class="x-pagebar"></div>`)
  ),
  use: ['Once, at the top of every screen.', 'To switch between open screens, search anything and show store and sync.'],
  avoid: ['For page titles. The page has its own title.', 'For a second row of actions. Use the bar actions under the table.'],
  variants: ['Default.', 'Late sync: the second store line turns a light orange when offline or after 1 hour.', 'Under 1000px wide: the logo word and search text hide, search shrinks to an icon button.'],
  states: ['Default.', 'Late sync.', 'Keyboard focus: a 2px nav-mint outline on the buttons.'],
  example: 'Logo and "Pharmora", the tabs "Counter sale" and "Purchase", "Search anything Ctrl Space", then the store name and "Synced just now".',
  do: 'Keep the store name on line 1 and the sync text on line 2, right aligned.',
  dont: 'Do not add a user name or menu next to the avatar. The avatar opens store details.',
  tokens: ['bg.nav', 'action.on', 'nav.mint', 'nav.field', 'nav.ink', 'nav.line', 'bg.page', 'font.family.head', 't.4', 't.1', 'u'],
});

add('window-tab', {
  title: 'Window tab',
  desc: ['One open screen in the top bar, with a close button.', 'The active tab takes the page colour, so it looks joined to the page below.'],
  preview: stage(
    block('Tabs on the nav bar', `<div class="x-navstrip"><div class="x-tabs">${tab('Counter sale', 'on')}${tab('Purchase')}${tab('Closing stock')}<span class="x-newtab">${I.plus}</span></div></div><div class="x-pagebar"></div>`),
    row(lab('Notes'), '<span>The plus button at the end opens the quick menu (Ctrl Space).</span>')
  ),
  use: ['For each screen the user has open.', 'To jump between Counter sale, Purchase and other screens.'],
  avoid: ['For switching between parallel bills. Use counter tabs.', 'For choices inside one screen.'],
  variants: ['Inactive: nav-field fill, nav-ink text.', 'Active: page fill, ink-1 text, weight 600.', 'Add tab: plus icon in nav-mint, no fill.'],
  states: ['Inactive.', 'Active.', 'Keyboard focus: nav-mint outline.', 'There is no hover style. The close button hides under 1180px wide.'],
  example: 'Counter sale (active), Purchase, Closing stock, then the plus button.',
  do: 'Let the label cut off with an ellipsis. Minimum width is 21u.',
  dont: 'Do not give the inactive tab a hover colour. The Lab has none.',
  tokens: ['nav.field', 'nav.ink', 'bg.page', 'ink.1', 'nav.mint', 'space.1', 'u'],
});

add('counter-tab', {
  title: 'Counter tab',
  desc: ['Switches between parallel bills at the counter: Counter 1, Counter 2 and so on.', 'The active tab is one unit taller and joins the bill slip below it.'],
  preview: stage(
    block('Empty, busy, active and add', `<div class="x-counters"><button class="x-counter on">Counter 1</button><button class="x-counter busy">Counter 2</button><button class="x-counter">Counter 3</button><button class="x-counter">More 2</button><button class="x-counter add">${I.plus}Add</button></div>`)
  ),
  use: ['Above the bill slip in Counter sale.', 'When two customers are being served at once.'],
  avoid: ['To switch screens. Use window tabs.', 'For more than two or three counters. The rest go under "More".'],
  variants: ['Inactive and empty: bg-tab fill, ink-2 text.', 'Busy (has lines): ink-1 text, weight 600.', 'Active: bg-field fill, 1px border on three sides, no bottom border.', 'Add: no fill, action-ink text, plus icon.', 'More n: looks like inactive. Opens a list in a dialog.'],
  states: ['Inactive.', 'Busy.', 'Active.'],
  example: '"Counter 1" active, "Counter 2" busy with a bill in progress, then "Add".',
  do: 'Show only counters 1 and 2, the active one and any busy one.',
  dont: 'Do not show an empty counter far down the list. Put it under "More".',
  tokens: ['bg.tab', 'bg.field', 'line.panel', 'ink.1', 'ink.2', 'action.ink', 'space.1', 'u'],
});

add('global-search', {
  title: 'Global search',
  desc: ['The wide button in the top bar that opens the quick menu.', 'It shows the shortcut so users learn it.'],
  preview: stage(
    block('On the nav bar', `<div class="x-navstrip" style="align-items:center"><button class="x-search" style="flex:none;width:calc(var(--u)*67)">${I.search}<span class="lbl">Search anything</span>${kbd('Ctrl Space')}</button></div>`)
  ),
  use: ['Once in the top nav bar.', 'To reach any screen or action by typing.'],
  avoid: ['To search for medicines. Use the medicine search field.', 'As a form input. It is a button that opens the quick menu.'],
  variants: ['Default.', 'Under 1000px wide: a 9u icon button.'],
  states: ['Default.', 'Keyboard focus: nav-mint outline.'],
  example: '"Search anything" with the chip "Ctrl Space". Click or press Ctrl Space to open the quick menu.',
  do: 'Keep the label "Search anything" and the chip together.',
  dont: 'Do not let it type inline. It opens the quick menu.',
  tokens: ['nav.field', 'nav.ink', 'nav.mint', 'nav.line', 'space.2', 'u'],
});

// ---------------- Actions ----------------
add('button', {
  title: 'Button',
  desc: ['Starts an action: save, confirm, delete.', 'Three kinds: secondary, primary and danger. Primary is the one main action.'],
  preview: stage(
    row(lab('Kinds'), btn('Secondary'), btn('Primary', 'dark'), btn('Danger', 'danger'), btn('Disabled', '', 'disabled')),
    row(lab('States'), btn('Default'), btn('Hover', 'is-hover'), btn('Focus', 'is-focus'), btn('Pressed', 'is-press'), btn('Primary hover', 'dark is-hover')),
    row(lab('With a key'), btn('Close ' + kbd('Esc')), btn('Save ' + kbd('Alt+P'), 'dark'), btn('Delete bill ' + kbd('Alt+D'), 'danger'))
  ),
  use: ['To start or confirm an action in a dialog or form.', 'To show the shortcut next to the action it triggers.'],
  avoid: ['For the main action of a bill. Use the save bar.', 'For small actions beside a field. Use a small action.'],
  variants: ['Secondary: bg-field fill, 1px line-soft-2, weight 500.', 'Primary: action-bg fill, white, weight 600.', 'Danger: stop-line fill, white, weight 600.'],
  states: ['Default.', 'Hover: secondary goes to bg-page, primary to action-hover.', 'Pressed: moves down 1px, scales 0.985 and dims a little.', 'Keyboard focus: 2px ink-1 outline, 2px away.', 'Disabled: bg-disabled fill and border, ink-3 text, no press.'],
  example: 'The dialog footer: "Close Esc" as secondary and "Start the bill Enter" as primary.',
  do: 'Use one primary button in a dialog footer.',
  dont: 'Do not round a button or add a shadow. Buttons are square and flat.',
  tokens: ['bg.field', 'line.soft-2', 'bg.page', 'action.bg', 'action.hover', 'action.on', 'stop.line', 'bg.disabled', 'ink.1', 'ink.disabled', 'ink.3', 't.3', 'u'],
});

add('small-action', {
  title: 'Small action',
  desc: ['A short button for a quick extra step beside a field.', 'It comes in a plain and a good version.'],
  preview: stage(
    row(lab('Variants'), `<button class="x-small">Add a batch</button>`, `<button class="x-small good">Credit 120.00: use it</button>`, `<button class="x-small good">Promise ready: Dolo 650</button>`),
    row(lab('Hover'), `<button class="x-small is-hover">Add a batch</button>`)
  ),
  use: ['At the right end of the medicine search field.', 'For a quick step that does not need a full button.'],
  avoid: ['For the main action of a dialog. Use a button.', 'For a row of related actions. Use a bar of actions.'],
  variants: ['Default: bg-field, 1px line-soft-2.', 'Good: good-bg fill, good-line border, good-ink text.'],
  states: ['Default.', 'Hover: bg-panel.', 'No disabled style. Hide it instead.'],
  example: '"Credit 120.00: use it" inside the medicine search when the customer has credit.',
  do: 'Use the good version only for something helpful to accept.',
  dont: 'Do not use it as a tab or a filter.',
  tokens: ['bg.field', 'line.soft-2', 'bg.panel', 'good.bg', 'good.line', 'good.ink', 't.2', 'u'],
});

add('bar-action', {
  title: 'Bar action',
  desc: ['Four or five actions in one bar under the table, each with an icon and a key.', 'No fill, no own border. The bar holds the frame.'],
  preview: stage(
    block('Default', `<div class="x-acts"><button class="x-act">${I.promise}Promise Order ${kbd('Alt+O')}</button><button class="x-act">${I.plus}Add to order ${kbd('Alt+L')}</button><button class="x-act">${I.ret}Return ${kbd('Alt+F2')}</button><button class="x-act">${I.swap}Substitute ${kbd('F3')}</button></div>`),
    block('Hover', `<div class="x-acts"><button class="x-act is-hover">${I.promise}Promise Order ${kbd('Alt+O')}</button><button class="x-act">${I.plus}Add to order ${kbd('Alt+L')}</button><button class="x-act">${I.ret}Return ${kbd('Alt+F2')}</button><button class="x-act">${I.swap}Substitute ${kbd('F3')}</button></div>`)
  ),
  use: ['Directly under the medicine table in Counter sale.', 'For actions on the current line: promise, add to order, return, substitute.'],
  avoid: ['For the main save action. Use the save bar.', 'For more than five actions.'],
  variants: ['Four equal columns in Counter sale.', 'A flex row of five actions on Sale Return.'],
  states: ['Default.', 'Hover: bg-panel.', 'The key chip hides under 1180px wide.'],
  example: 'Promise Order Alt+O, Add to order Alt+L, Return Alt+F2, Substitute F3.',
  do: 'Always show the key. Pharmora is used with the keyboard first.',
  dont: 'Do not add a border around each action. A thin divider is drawn between them.',
  tokens: ['bg.field', 'line.panel', 'line.strong', 'bg.panel', 'action.bg', 'ink.1', 'ink.3', 'h-row', 'u'],
});

add('payment-mode', {
  title: 'Payment mode',
  desc: ['A strip of equal buttons to pick how the customer pays: Cash, UPI, Card, Credit or Split.', 'One is always selected.'],
  preview: stage(
    block('Sale', `<div class="x-modes"><button class="x-mode on">${I.cash}Cash</button><button class="x-mode">${I.upi}UPI</button><button class="x-mode">${I.card}Card</button><button class="x-mode">${I.credit}Credit</button><button class="x-mode">${I.split}Split</button></div>`),
    block('Refund', `<div class="x-modes"><button class="x-mode">${I.cash}Cash</button><button class="x-mode on">${I.upi}UPI</button><button class="x-mode">${I.credit}Keep credit</button></div>`)
  ),
  use: ['Above the save bar to choose how a bill is paid.', 'On a refund: Cash, UPI or Keep credit.'],
  avoid: ['For more than five choices. Use a select.', 'For a setting. Use a switch.'],
  variants: ['Sale: Cash, UPI, Card, Credit, Split.', 'Refund: Cash, UPI, Keep credit.', 'On short screens it is 12u tall (under 700px) and loses the icon (under 640px).'],
  states: ['Default: ink-3 label.', 'Hover: bg-page.', 'Selected: bg-focus fill, inset 2px line-focus, action-ink text, weight 600.'],
  example: 'Cash is selected, so the save bar reads "Save Cash 450.00".',
  do: 'Keep the icon above the label and the dividers short.',
  dont: 'Do not let two modes be selected. Use Split for that.',
  tokens: ['line.soft', 'line.strong', 'bg.page', 'bg.focus', 'line.focus', 'action.ink', 'ink.3', 'h-pay', 't.2', 'u'],
});

add('save-bar', {
  title: 'Save bar',
  desc: ['The wide green button at the bottom of the bill. It says what will happen when you save.', 'It also tells the user what is missing or wrong.'],
  preview: stage(
    row(lab('Ready'), `<button class="x-save"><span class="tx"><b>Save Cash 450.00</b></span><span class="k">Alt+P</span></button>`),
    row(lab('Nothing yet'), `<button class="x-save off"><span class="tx"><b>Save</b></span><span class="k">Alt+P</span></button>`),
    row(lab('Next step'), `<button class="x-save next"><span class="tx"><b>Patient's name</b><small>needed for the Schedule H bill</small></span><span class="k">Alt+P</span></button>`),
    row(lab('Stop'), `<button class="x-save stop"><span class="tx"><b>Below cost</b><small>Reduce the discount</small></span><span class="k">Alt+P</span></button>`)
  ),
  use: ['Once, last in the bill slip, right under the torn edge.', 'To save the bill, and to show why it cannot be saved yet.'],
  avoid: ['As a second primary button on the same screen.', 'For other actions. Use a button or a bar action.'],
  variants: ['Ready: action-bg fill. Label like "Save Cash 450.00", "Save, no money", "Give back 90.00", "Save 450.00".', 'Disabled: bg-disabled fill, label "Save".', 'Next: nav-mint fill, shows the missing field name.', 'Stop: stop-ink fill, white text.'],
  states: ['Ready, hover (action-hover).', 'Disabled.', 'Next.', 'Stop.', 'Under 1000px wide it is fixed to the screen bottom, full width, 13u tall.'],
  example: 'Save Cash 450.00 with Alt+P on the right.',
  do: 'Say the money and the mode in the label.',
  dont: 'Do not hide the key chip. Alt+P is how most users save.',
  tokens: ['action.bg', 'action.hover', 'action.on', 'bg.disabled', 'ink.3', 'nav.mint', 'bg.nav', 'stop.ink', 'h-save', 't.4', 't.1', 'u'],
});

add('keyboard-key', {
  title: 'Keyboard key',
  desc: ['A small square chip that shows a shortcut, like Alt+P.', 'Every main action in Pharmora shows its key.'],
  preview: stage(
    row(lab('On a page'), kbd('Alt+O'), kbd('F3'), kbd('Ctrl Space')),
    row(lab('In a button'), btn('Close ' + kbd('Esc')), btn('Save ' + kbd('Alt+P'), 'dark')),
    row(lab('In the nav'), `<div class="x-navstrip" style="align-items:center;width:calc(var(--u)*70);min-width:0"><button class="x-search" style="flex:1">${I.search}<span class="lbl">Search anything</span>${kbd('Ctrl Space')}</button></div>`)
  ),
  use: ['Next to any action that has a shortcut.', 'In buttons, bar actions, the save bar and the nav search.'],
  avoid: ['For plain labels or counts. Use a tag.', 'For keys that do nothing.'],
  variants: ['Default: 1px line-field border, ink-3 text.', 'In nav search: nav-line border, nav-ink text.', 'In a button: colour and border follow the button text.'],
  states: ['Static. No hover or focus.', 'It hides under 1180px wide in bar actions.'],
  example: 'Alt+P in the save bar, Esc in a dialog footer, Ctrl Space in the top search.',
  do: 'Write keys the way the Lab does: Alt+P, F3, Ctrl Space.',
  dont: 'Do not round the chip or fill it.',
  tokens: ['line.field', 'ink.3', 'nav.line', 'nav.ink', 't.1', 'space.1'],
});

// ---------------- Inputs ----------------
add('medicine-search', {
  title: 'Medicine search',
  desc: ['The big field at the top of Counter sale. Type a medicine name or scan a pack.', 'It joins the table panel below it, so it has no bottom border.'],
  preview: stage(
    block('Empty', `<div class="x-find"><span style="color:var(--ink-1)">${I.search}</span><span class="in">Type a medicine name, or scan</span></div><div class="x-find-panel"></div>`),
    block('Focused, with pills', `<div class="x-find focus"><span style="color:var(--ink-1)">${I.search}</span><span class="in v">Dolo</span><button class="x-small good">Credit 120.00: use it</button><button class="x-small good">Promise ready: Dolo 650</button></div><div class="x-find-panel"></div>`),
    block('Medicine picked, no batch', `<div class="x-find"><span style="color:var(--ink-1)">${I.search}</span><span class="in v">Dolo 650, choose a batch</span></div><div class="x-find-panel"></div>`)
  ),
  use: ['As the first control of Counter sale.', 'To find a medicine by name, or by scanning.'],
  avoid: ['To search the whole app. Use global search.', 'For other text entry. Use a field.'],
  variants: ['Default: bg-field, 1px line-strong on three sides.', 'With pills at the right: small actions, plain or good.'],
  states: ['Empty: placeholder "Type a medicine name, or scan".', 'Focus: bg-focus fill, 2px line-focus border.', 'Picked, no batch: "<name>, choose a batch".', 'No disabled or error state.'],
  example: 'Type a medicine name, or scan. Then "Credit 120.00: use it" appears at the right.',
  do: 'Keep the search icon in ink-1 and the text at weight 500.',
  dont: 'Do not add a bottom border. The table panel below draws it.',
  tokens: ['bg.field', 'line.strong', 'bg.focus', 'line.focus', 'ink.3', 'ink.1', 'good.bg', 'h-row', 't.3', 'u'],
});

add('field', {
  title: 'Field',
  desc: ['A label over a value. Used for patient and doctor details and other single facts.', 'Fields sit side by side in a bordered strip with short dividers.'],
  preview: stage(
    block('Strip of fields', `<div class="x-fields">${field("Patient's mobile", '98200 12345', 'Alt+M')}${field("Patient's name", 'Ramesh Shah', 'Name')}${field("Doctor's name", '', 'Needed', 'need')}${field('Prescription date', '04 Dec 2026', '')}</div>`),
    block('Focus', `<div class="x-fields">${field("Patient's mobile", '98200 12345', 'Alt+M')}${field("Patient's name", 'Ramesh', 'Name', 'focus')}${field("Doctor's name", 'Dr Mehta', '')}</div>`)
  ),
  use: ['For short facts the user types or reads: mobile, name, address, date.', 'Where several facts share one row.'],
  avoid: ['For a form inside a dialog. Use a form input.', 'For a money amount pair. Use the amount box.'],
  variants: ['Default.', 'With a right hint: "10 digits", "Name", "New", "Needed" or a calendar icon.', 'Read-only: opens a picker, like the prescription date.'],
  states: ['Default.', 'Focus: bg-focus fill, inset 2px line-focus.', 'Needed: inset 1px careful-line and a careful-ink label.', 'No error state. Missing is "careful", not "stop".'],
  example: "Patient's mobile with hint Alt+M, then Patient's name, then Doctor's name.",
  do: 'Keep the label on top in t1 and the value in weight 500.',
  dont: 'Do not use a red error. A missing field is careful, not blocking.',
  tokens: ['bg.field', 'line.panel', 'line.strong', 'bg.focus', 'line.focus', 'careful.line', 'careful.ink', 'ink.3', 'h-field', 't.1', 't.3', 'u'],
});

add('amount-box', {
  title: 'Amount box',
  desc: ['Two small boxes side by side for Discount % and Less, or one for a single amount like Amount taken.', 'One outer border and one divider.'],
  preview: stage(
    row(lab('Pair'), `<div class="x-duo"><div class="x-box"><span class="l">Discount %</span><span class="v">5</span></div><div class="x-box"><span class="l">Less</span><span class="v">20.00</span></div></div>`),
    row(lab('Single'), `<div class="x-duo one"><div class="x-box"><span class="l">Amount taken</span><span class="v">500.00</span></div></div>`),
    row(lab('Focus'), `<div class="x-duo"><div class="x-box focus"><span class="l">Discount %</span><span class="v">5</span></div><div class="x-box"><span class="l">Less</span><span class="v">20.00</span></div></div>`),
    row(lab('Careful'), `<div class="x-duo"><div class="x-box careful"><span class="l">Discount %</span><span class="v">12</span></div><div class="x-box"><span class="l">Less</span><span class="v">0.00</span></div></div>`),
    row(lab('Stop'), `<div class="x-duo"><div class="x-box stop"><span class="l">Discount %</span><span class="v">40</span></div><div class="x-box"><span class="l">Less</span><span class="v">0.00</span></div></div>`),
    row(lab('Read-only'), `<div class="x-duo one"><div class="x-box fixed"><span class="l">Less</span><span class="v">20.00</span></div></div>`)
  ),
  use: ['In the bill slip for Discount % and Less.', 'For one amount: Amount taken (cash), Money out.'],
  avoid: ['For general text. Use a field.', 'For an amount in a dialog form. Use a form input.'],
  variants: ['Pair: two boxes, one divider.', 'Single: one box.'],
  states: ['Default: bg-page fill.', 'Focus: inset 2px line-focus.', 'Careful: 2px careful-line.', 'Stop: 2px stop-line, when the discount takes the bill below cost.', 'Read-only: no fill, no border.'],
  example: 'Discount % 5 and Less 20.00 under the bill rows.',
  do: 'Right-align the number and keep the label small on the left.',
  dont: 'Do not hide the stop state. Below cost must be clear before saving.',
  tokens: ['bg.page', 'line.soft', 'line.focus', 'careful.line', 'stop.line', 'ink.3', 'h-field', 't.1', 'u'],
});

add('form-input', {
  title: 'Form input',
  desc: ['A label above a bordered box, used inside dialogs and forms.', 'It wraps onto several lines when there are many.'],
  preview: stage(
    row(lab('Default'), `<label class="x-fi"><span class="l">Supplier name</span><span class="in">Sai Pharma</span></label>`),
    row(lab('Focus'), `<label class="x-fi focus"><span class="l">Supplier name</span><span class="in">Sai Pharma</span></label>`),
    row(lab('Needed'), `<label class="x-fi need"><span class="l">GST number</span><span class="in"></span></label>`),
    row(lab('Stop'), `<label class="x-fi stop"><span class="l">Quantity</span><span class="in">-3</span></label>`)
  ),
  use: ['In dialogs: add a supplier, a new product, edit a batch.', 'When a label must sit above the box.'],
  avoid: ['In a row of facts on a screen. Use a field.', 'For yes or no. Use a switch or a checkbox.'],
  variants: ['Default.', 'In a list row (erow): right-aligned, weight 600.'],
  states: ['Default: 1px line-strong border.', 'Focus: bg-focus fill, 2px line-focus border.', 'Needed: careful-line border.', 'Stop: stop-bg fill and stop-line border.', 'No disabled state. Use read-only.'],
  example: 'Supplier name, Bill no and Date in the Add a supplier dialog.',
  do: 'Keep the box 9u tall and the text weight 500.',
  dont: 'Do not put the label inside the box as a placeholder.',
  tokens: ['bg.field', 'line.strong', 'bg.focus', 'line.focus', 'careful.line', 'stop.bg', 'stop.line', 'stop.ink', 'ink.3', 'ctl', 't.1', 'u'],
});

add('select', {
  title: 'Select',
  desc: ['A button that opens a short list to pick one value, like Cash or Credit on a purchase.', 'The picked value is shown in bold.'],
  preview: stage(
    row(lab('Closed'), `<div class="x-dd"><div class="btn"><span>Cash</span>${I.chev}</div></div>`),
    row(lab('Open'), `<div class="x-dd open"><div class="btn"><span>Cash</span>${I.chev}</div><div class="x-ddl"><div class="hi"><span style="font-weight:600">Cash</span>${I.check}</div><div><span>Credit</span></div></div></div>`)
  ),
  use: ['For two to five fixed choices in a form, like Cash or Credit.', 'When the choices do not need icons.'],
  avoid: ['For payment at the counter. Use payment modes.', 'For a long list that needs search. Use the medicine dropdown pattern.'],
  variants: ['Default.', 'Open with a list. The list uses the dialog shadow.'],
  states: ['Closed: inset 1px line-soft-2.', 'Open or focus: inset 2px action-bg.', 'Row hover: bg-page. Highlighted row: bg-focus.', 'The picked row shows a tick.'],
  example: 'The Cash / Credit field on a purchase bill.',
  do: 'Show a tick on the picked row.',
  dont: 'Do not open a select with more than a handful of rows.',
  tokens: ['bg.field', 'line.soft-2', 'action.bg', 'bg.page', 'bg.focus', 'action.ink', 'ink.3', 'shadow.dialog', 't.3', 'u'],
});

add('switch', {
  title: 'Switch',
  desc: ['Turns one setting on or off, like in Shop Settings.', 'One of the few round things in Capsule.'],
  preview: stage(
    row(lab('Off'), `<span class="x-switch"><span class="x-track"></span>Ask for the doctor on every bill</span>`),
    row(lab('On'), `<span class="x-switch"><span class="x-track on"></span>Ask for the doctor on every bill</span>`)
  ),
  use: ['In Shop Settings for a yes or no setting.', 'When the change applies at once.'],
  avoid: ['To pick one of many. Use payment modes or a select.', 'For a choice that needs a Save step. Use a checkbox.'],
  variants: ['Off: ink-4 track.', 'On: action-bg track.'],
  states: ['Off.', 'On.', 'The knob slides in 150ms.'],
  example: 'A Shop Settings rule row with the label on the right of the switch.',
  do: 'Make the label say what turns on.',
  dont: 'Do not use it as a button.',
  tokens: ['ink.4', 'action.bg', 'bg.sheet', 'space.3', 'u'],
});

add('checkbox', {
  title: 'Checkbox',
  desc: ['A small square tick for a yes or no that belongs to a row or a form.', 'It uses the browser checkbox in the action colour.'],
  preview: stage(
    row(lab('States'), `<label class="x-check"><input type="checkbox">Remind me</label>`, `<label class="x-check"><input type="checkbox" checked>Remind me</label>`),
    row(lab('Careful'), `<label class="x-check careful"><input type="checkbox">Copy kept</label>`)
  ),
  use: ['On a table row, like Remind.', 'In a form, like "Copy kept" for a prescription.'],
  avoid: ['For a setting that applies at once. Use a switch.', 'To pick one of many. Use payment modes.'],
  variants: ['Default.', 'Careful label, when the choice needs attention.'],
  states: ['Unchecked.', 'Checked: action-bg tick.', 'Keyboard focus ring.'],
  example: 'The Remind column on each medicine line.',
  do: 'Keep it 4u wide, 5u in Purchase.',
  dont: 'Do not restyle the box. Colour it with the action token only.',
  tokens: ['action.bg', 'careful.ink', 't.2', 'u'],
});

// ---------------- Data display ----------------
add('table', {
  title: 'Table',
  desc: ['Rows and columns for stock, bills and purchase lines.', 'Flat, with a light line under each row and no vertical lines.'],
  preview: stage(
    block('List table', `<div class="x-table"><table><thead><tr><th>Product</th><th>Batch</th><th>Expiry</th><th>Stock</th></tr></thead><tbody><tr><td class="b">Dolo 650</td><td class="m">B2041</td><td>Mar 2027</td><td>120</td></tr><tr><td class="b">Azithral 500</td><td class="m">AZ118</td><td>Jan 2027</td><td>24</td></tr><tr><td class="b">Pantop 40</td><td class="m">P0912</td><td>Dec 2026</td><td>8</td></tr></tbody></table></div>`),
    block('Counter sale lines: numbers on the right, selected row', `<div class="x-table"><table><thead><tr><th>Product</th><th>Batch</th><th class="r">MRP</th><th class="r">Qty</th><th class="r">Amount</th></tr></thead><tbody><tr><td class="b">Dolo 650</td><td class="m">B2041</td><td class="r">32.00</td><td class="r">2</td><td class="r">64.00</td></tr><tr class="sel"><td class="b">Azithral 500</td><td class="m">AZ118</td><td class="r">118.50</td><td class="r">1</td><td class="r">118.50</td></tr></tbody></table></div>`),
    block('Empty', `<div class="x-table"><table><thead><tr><th>Product</th><th>Batch</th><th>Expiry</th></tr></thead><tbody><tr><td colspan="3" class="m">Nothing here yet</td></tr></tbody></table></div>`)
  ),
  use: ['For lists of stock, bills and purchase lines.', 'When people scan many rows for one value.'],
  avoid: ['For a few facts. Use fields.', 'For a form. Use form inputs.'],
  variants: ['List table: all columns left aligned (Closing Stock, Sale bills).', 'Counter sale lines: MRP, Qty, Loose and Amount right aligned.', 'Purchase lines grid: taller header, light right edge on each cell.'],
  states: ['Default.', 'Selected row: bg-focus fill and inset 2px line-focus.', 'Empty: one row, "Nothing here yet", ink-3.', 'No hover style on a plain list.'],
  example: 'Closing Stock with Product, Batch, Expiry and Stock. The row being edited in Counter sale is selected.',
  do: 'Keep headers in t1 ink-2, rows 10u tall.',
  dont: 'Do not add vertical lines or zebra stripes to a list table.',
  tokens: ['bg.field', 'line.panel', 'line.soft', 'bg.panel', 'ink.2', 'ink.3', 'bg.focus', 'line.focus', 'h-row', 't.1', 't.2', 'u'],
});

add('action-list-row', {
  title: 'Action list row',
  desc: ['A big row with a round icon, a title, a small line, a count and a chevron.', 'The free counter shows four of them in two columns.'],
  preview: stage(
    block('Free counter', `<div class="x-glance"><button class="x-gl">${rd('sell', I.promise)}<span class="tx"><b>Promises ready</b><small>Customers waiting to pick up</small></span><em>3</em>${I.right}</button><button class="x-gl">${rd('people', I.bell)}<span class="tx"><b>Refills due</b><small>Customers to call</small></span><em>5</em>${I.right}</button><button class="x-gl">${rd('buy', I.list)}<span class="tx"><b>To order</b><small>Short of stock</small></span><em>8</em>${I.right}</button><button class="x-gl zero">${rd('stock', I.time)}<span class="tx"><b>Near expiry</b><small>Within 90 days</small></span><em>0</em>${I.right}</button></div>`)
  ),
  use: ['On the free counter, as the calm to-do list.', 'When each row leads to a list of work.'],
  avoid: ['For menu entries with no count. Use the quick menu tiles.', 'For settings. Use a rule row with a switch.'],
  variants: ['Icon colour by group: Promises ready (action-bg), Refills due (people), To order (buy), Near expiry (stock).', 'Zero count: the number turns ink-4. Zero means nothing waiting.', 'Under 620px: one column.'],
  states: ['Default.', 'Hover: bg-page.', 'Zero.'],
  example: 'Promises ready 3, Refills due 5, To order 8 and Near expiry 0.',
  do: 'Set the icon colour by the group of the work, not by how urgent it is.',
  dont: 'Do not paint a row red because the count is high.',
  tokens: ['bg.field', 'line.panel', 'line.strong', 'line.soft', 'bg.page', 'ink.3', 'ink.4', 'action.bg', 'group.people', 'group.buy', 'group.stock', 'font.family.head', 't.4', 't.6', 'u'],
});

add('bill-summary', {
  title: 'Bill summary',
  desc: ['The paper slip beside the table. It lists the bill rows, then the Net amount, then a torn edge.', 'Only the Net amount carries the money highlight.'],
  preview: stage(
    block('Slip', `<div class="x-slip"><div class="x-slipbox"><div class="x-sliph"><span class="nm">${logoMark}CNTR-1042</span><span class="st">04 Dec 2026</span></div><div class="x-sums">${sum('Outstanding', '0.00', 'out')}${sum('Items / Qty', '2 / 3')}${sum('Bill Amount', '182.50')}${sum('Discount', '9.00')}${sum('Less', '0.00')}${sum('Coming back', '32.00', 'ret')}${sum('Credit used', '20.00', 'adv')}${sum('CGST (incl.)', '8.25')}${sum('SGST (incl.)', '8.25')}${sum('Round off', '0.50')}${sum('Margin', '-2%', 'neg')}</div><div class="x-net"><span>Net Amount</span><span>450.00</span></div></div>${tear()}</div>`),
    block('Below cost', `<div class="x-slip"><div class="x-slipbox"><div class="x-net" style="border-top:0;margin-top:0;padding-top:0"><span>Net Amount</span><span style="background:var(--stop-bg);color:var(--stop-ink)">90.00</span></div></div>${tear()}</div>`)
  ),
  use: ['Beside the medicine table in Counter sale.', 'To show how the Net amount was reached.'],
  avoid: ['As a general card. It is a slip.', 'For the Purchase bill. It has its own panel.'],
  variants: ['Rows in order: Outstanding, Items / Qty, Bill Amount, Discount, Less, then optional Coming back, Credit used, Udhaar cut first, Advance, CGST, SGST, Round off, Margin.', 'Labels: Net Amount, Customer pays, Give back.'],
  states: ['Outstanding row: bg-page fill, always first.', 'Coming back: return-ink value. Credit used and Advance: good-ink.', 'Negative margin: stop-line value.', 'Below cost: the Net amount turns stop-bg and stop-ink.'],
  example: 'CNTR-1042, then Net Amount 450.00 on the money highlight.',
  do: 'Use dashed lines only under the header and above the Net amount.',
  dont: 'Do not add lines between the rows. Do not use the money highlight anywhere else on the slip.',
  tokens: ['bg.field', 'line.panel', 'line.field', 'bg.page', 'bg.money', 'ink.3', 'return.ink', 'good.ink', 'stop.line', 'stop.bg', 'stop.ink', 'action.bg', 't.3', 't.5', 'u'],
});

add('status-strip', {
  title: 'Status strip',
  desc: ['The light green header of the free counter screen.', 'It says the counter is free and shows today in two numbers.'],
  preview: stage(
    block('Free counter', `<div class="x-strip"><h2>Counter 1 is free</h2><div class="r"><span>Sold today<b>1,234.00</b></span><span>Bills<b>12</b></span></div></div>`)
  ),
  use: ['At the top of the free counter, above the action list rows.', 'For a short heading with two key numbers.'],
  avoid: ['For warnings. Use a note.', 'For a page title on other screens. Use a plain title.'],
  variants: ['One layout. It wraps on narrow screens.'],
  states: ['Static.'],
  example: 'Counter 1 is free. Sold today 1,234.00. Bills 12.',
  do: 'Keep the title in Outfit and the numbers in bold Instrument Sans.',
  dont: 'Do not add buttons to the strip.',
  tokens: ['bg.focus', 'ink.3', 'ink.1', 'font.family.head', 't.4', 't.2', 'space.3', 'u'],
});

add('tag', {
  title: 'Tag',
  desc: ['A small label on a row, like "Coming back, CNTR-1038".', 'Square, no border.'],
  preview: stage(
    row(lab('Variants'), `<span class="x-tag">Scheduled H</span>`, `<span class="x-tag return">Coming back, CNTR-1038</span>`),
    row(lab('In a row'), `<span style="font-weight:500">Dolo 650</span> <span class="x-tag return">Coming back, CNTR-1038</span>`)
  ),
  use: ['Beside a product name to add a short fact.', 'To mark a line that is coming back.'],
  avoid: ['For status of an order. Use a status chip.', 'For a key. Use a keyboard key.'],
  variants: ['Default: bg-strip fill.', 'Return: return-bg fill and return-ink text.'],
  states: ['Static.'],
  example: '"Coming back, CNTR-1038" on a line from an earlier bill.',
  do: 'Keep it to a few words.',
  dont: 'Do not round the tag or give it a border.',
  tokens: ['bg.strip', 'return.bg', 'return.ink', 't.1', 'space.1'],
});

add('status-chip', {
  title: 'Status chip',
  desc: ['A small coloured chip for the state of an order, like waiting or ready.', 'The colour tells the meaning, and the word says it too.'],
  preview: stage(
    row(lab('Variants'), `<span class="x-chip">Draft</span>`, `<span class="x-chip ask">Asked</span>`, `<span class="x-chip warn">Check</span>`, `<span class="x-chip bad">No supplier</span>`, `<span class="x-chip good">Ready</span>`, `<span class="x-chip yellow">Editing</span>`, `<span class="x-chip grey">Closed</span>`)
  ),
  use: ['In Prepare Orders to show where an order is.', 'When a row has one clear state.'],
  avoid: ['For a fact on a line. Use a tag.', 'For a message. Use a note.'],
  variants: ['Default, Ask (return), Warn (careful), Bad (stop), Good, Yellow (entry) and Grey.', 'The Lab also has a violet "Wait" chip with raw colours. It has no token yet.'],
  states: ['Static.'],
  example: 'Prepare Orders: a supplier row marked Ready, another marked No supplier.',
  do: 'Always show the word. Never colour alone.',
  dont: 'Do not invent new chip colours. Use the meaning tokens.',
  tokens: ['bg.strip', 'ink.2', 'return.bg', 'return.ink', 'careful.bg', 'careful.ink-2', 'stop.bg', 'stop.ink', 'good.bg', 'good.ink', 'bg.entry', 'bg.disabled', 't.1', 'u'],
});

add('expiry-highlight', {
  title: 'Expiry highlight',
  desc: ['A careful tint behind an expiry date that is past or under 90 days away.', 'It sits inside the table cell.'],
  preview: stage(
    block('In Closing Stock', `<div class="x-table"><table><thead><tr><th>Product</th><th>Batch</th><th>Expiry</th></tr></thead><tbody><tr><td class="b">Dolo 650</td><td class="m">B2041</td><td>Mar 2028</td></tr><tr><td class="b">Azithral 500</td><td class="m">AZ118</td><td><span class="x-soon">Jan 2027</span></td></tr><tr><td class="b">Pantop 40</td><td class="m">P0912</td><td><span class="x-soon">Dec 2026</span></td></tr></tbody></table></div>`)
  ),
  use: ['On the Expiry column of Closing Stock.', 'For a date that is expired or under 90 days left.'],
  avoid: ['For stock level. Use the stock column.', 'For dates far away.'],
  variants: ['One look: careful-bg fill and careful-ink text, with a little padding.'],
  states: ['Shown or not shown. It has no hover.'],
  example: 'Closing Stock: Azithral 500 expires Jan 2027, so the date is tinted.',
  do: 'Pull the tint left by one unit so the text lines up with the other rows.',
  dont: 'Do not tint the whole row.',
  tokens: ['careful.bg', 'careful.ink', 't.2', 'space.1'],
});

// ---------------- Feedback and overlays ----------------
add('note', {
  title: 'Note',
  desc: ['A short box that tells the user something. The colour says what kind: careful, stop, good, return or plain.', 'It has no icon.'],
  preview: stage(
    row(lab('Careful'), `<div class="x-note careful">Dolo 650 is not in the list. Did you mean Dolo 500?</div>`),
    row(lab('Stop'), `<div class="x-note stop">This discount takes the bill below cost.</div>`),
    row(lab('Good'), `<div class="x-note good">Bill saved. Credit of 120.00 was used.</div>`),
    row(lab('Return'), `<div class="x-note return">Coming back: 32.00 from bill CNTR-1038.</div>`),
    row(lab('Plain'), `<div class="x-note plain">Enter starts the bill.</div>`)
  ),
  use: ['At the top of the medicine dropdown, like "X is not in the list".', 'Inside a screen to say something needs a check.'],
  avoid: ['For a message that must stay briefly. Use a toast.', 'For a long explanation.'],
  variants: ['Careful: check this, never blocks.', 'Stop: cannot go ahead.', 'Good: it worked.', 'Return: money or goods coming back.', 'Plain: neutral information.'],
  states: ['Static. A note does not close.'],
  example: '"Dolo 650 is not in the list" with option rows below it.',
  do: 'Say what is wrong and what to do, in one line.',
  dont: 'Do not use stop for something the user can ignore.',
  tokens: ['careful.bg', 'careful.line', 'careful.ink', 'stop.bg', 'stop.line', 'stop.ink', 'good.bg', 'good.line', 'good.ink', 'return.bg', 'return.ink', 'group.buy', 'bg.page', 'action.ink', 'line.focus', 'space.2', 'u'],
});

add('hint-box', {
  title: 'Hint box',
  desc: ['A friendly box that fills an empty table and says what to do first.', 'It also lists the shortcuts.'],
  preview: stage(
    block('New purchase', `<div class="x-hint">${rd('buy', I.truck)}<span class="tx"><b>New purchase</b>Add the supplier, then type or import the lines. Each line is checked against the order.</span><span class="ks"><span>${kbd('Alt+S')}Supplier</span><span>${kbd('Alt+I')}Import a file</span><span>${kbd('Alt+E')}Bills by email</span></span></div>`)
  ),
  use: ['In an empty Purchase lines table.', 'When a screen needs a first step.'],
  avoid: ['For a list with no results. Use "Nothing here yet".', 'For warnings. Use a note.'],
  variants: ['One layout: icon circle, text, then key chips.'],
  states: ['Static. It goes away when the first line is added.'],
  example: 'New purchase, with Alt+S Supplier, Alt+I Import a file and Alt+E Bills by email.',
  do: 'Keep the title in Outfit and the paragraph in ink-3.',
  dont: 'Do not add a border. It sits quietly on the page colour.',
  tokens: ['bg.page', 'group.buy', 'ink.1', 'ink.2', 'ink.3', 'font.family.head', 't.5', 'space.6', 'u'],
});

add('toast', {
  title: 'Toast',
  desc: ['A short dark message that appears at the top and goes after about 3 seconds.', 'No icon, no close button.'],
  preview: stage(
    block('Default', `<div class="x-toast">Saved. Bill CNTR-1042, Cash 450.00</div>`)
  ),
  use: ['To confirm something quick, like a saved bill.', 'When the user does not need to act.'],
  avoid: ['For an error that needs a fix. Use a note.', 'For anything the user must read twice.'],
  variants: ['One look. The Lab has no colour variants.'],
  states: ['Shows for 2.6 seconds, then goes. It sits above dialogs.'],
  example: 'Saved. Bill CNTR-1042.',
  do: 'Keep it to one line.',
  dont: 'Do not add a close button. Do not use it for stop messages.',
  tokens: ['bg.nav', 'action.on', 'shadow.dialog', 'space.3', 'u'],
});

add('dialog', {
  title: 'Dialog',
  desc: ['A box above the page for a short task, like starting a bill or adding a supplier.', 'It is the one place with a real shadow. There is no dimming behind it.'],
  preview: stage(
    block('Start a bill', `<div class="x-dlg"><header>${rd('', I.doc)}<div><h2>Start the bill</h2><p>Check the customer, then press Enter.</p></div></header><div class="bigm"><span>Net Amount</span><b>450.00</b></div><div class="seg"><span class="on">Cash</span><span>UPI</span><span>Card</span></div><div class="form"><label class="x-fi"><span class="l">Patient's mobile</span><span class="in">98200 12345</span></label><label class="x-fi focus"><span class="l">Patient's name</span><span class="in">Ramesh</span></label></div><footer><span class="tx">Enter starts the bill</span>${btn('Close ' + kbd('Esc'))}${btn('Start ' + kbd('Enter'), 'dark')}</footer></div>`)
  ),
  use: ['For a short task that needs a decision.', 'To pick from a list, like the extra counters under "More".'],
  avoid: ['For a message. Use a toast or a note.', 'For a long form. Use a screen.'],
  variants: ['Header, then optional big money line, tabs, form, facts grid or list rows, then a footer.', 'Quick menu is a dialog with a search header.'],
  states: ['Open. The scrim is clear: it catches clicks but does not dim.', 'Width is 168u, or the screen minus 5u. Top is 16u.'],
  example: 'Start the bill with Net Amount 450.00 on the money highlight and a footer with "Enter starts the bill".',
  do: 'Put a round 10u icon in the header and keep the footer buttons at the right.',
  dont: 'Do not round the corners. Do not dim the page.',
  tokens: ['bg.field', 'bg.focus', 'bg.panel', 'bg.money', 'action.bg', 'shadow.dialog', 'font.family.head', 't.5', 't.7', 'space.4', 'u'],
});

add('quick-menu', {
  title: 'Quick menu',
  desc: ['The Ctrl Space menu. Type to find any screen, or pick a round icon tile.', 'Tiles are grouped, and each group has its own icon colour.'],
  preview: stage(
    block('Open', `<div class="x-quick"><div class="qh">${I.search}<span>Search anything</span></div><div class="grp"><h3>Buy</h3><div class="tiles"><span class="x-app on">${rd('buy', I.truck)}Purchase<small>F9</small></span><span class="x-app">${rd('buy', I.list)}Orders<small>F10</small></span></div></div><div class="grp"><h3>Stock</h3><div class="tiles"><span class="x-app">${rd('stock', I.box)}Closing stock<small>F6</small></span><span class="x-app">${rd('stock', I.time)}Near expiry<small>F7</small></span></div></div><div class="grp"><h3>Reports</h3><div class="tiles"><span class="x-app">${rd('reports', I.chart)}Sale bills<small>F4</small></span></div></div></div>`)
  ),
  use: ['To jump anywhere by typing or picking.', 'Opened by Ctrl Space or the nav search button.'],
  avoid: ['For choices inside a task. Use a dialog.', 'For long lists of items. Use search.'],
  variants: ['Groups: Sell, Buy, Stock, Money, Reports, People, Settings, Masters, each with its own colour.'],
  states: ['Tile hover: bg-page.', 'Selected tile: bg-focus fill and inset 2px line-focus.'],
  example: 'Group Buy: Purchase F9, Orders F10. Group Stock: Closing stock F6.',
  do: 'Show the shortcut under each name.',
  dont: 'Do not rename a group colour. The group tokens are fixed.',
  tokens: ['bg.field', 'line.soft', 'action.bg', 'group.buy', 'group.stock', 'group.reports', 'group.money', 'group.people', 'group.settings', 'group.masters', 'bg.page', 'bg.focus', 'line.focus', 'shadow.dialog', 'ink.3', 't.2', 'u'],
});

add('option-row', {
  title: 'Option row',
  desc: ['A row with a round icon, a name and a line of help. Used when the medicine is not found.', 'The user picks one.'],
  preview: stage(
    block('Not found', `<div class="x-note careful" style="width:min(100%,calc(var(--u)*110))">Dolo 650 is not in the list</div><div class="x-opts"><div class="x-opt on"><i>${I.promise}</i><span><b>Promise Order</b><small>Take the order now, call when it comes</small></span></div><div class="x-opt"><i>${I.plus}</i><span><b>Add to order</b><small>Add to the next supplier order</small></span></div><div class="x-opt"><i>${I.box}</i><span><b>Add a new product</b><small>Create it in the product list</small></span></div></div>`)
  ),
  use: ['In the medicine dropdown when nothing matches.', 'For a short list of next steps with a clear icon.'],
  avoid: ['For a long list of items. Use a table.', 'For payment. Use payment modes.'],
  variants: ['Default: bg-focus icon circle with an action-bg icon.', 'Selected: bg-focus row, inset 2px line-focus, white icon circle.'],
  states: ['Default.', 'Selected.', 'Bad help text turns careful-ink.'],
  example: 'Promise Order, Add to order and Add a new product under the note.',
  do: 'Put the name in weight 600 and the help line in ink-3.',
  dont: 'Do not add a count or a chevron.',
  tokens: ['bg.focus', 'line.focus', 'action.bg', 'bg.field', 'line.soft', 'ink.3', 'careful.ink', 't.2', 'u'],
});

add('field-tooltip', {
  title: 'Field tooltip',
  desc: ['The one custom tooltip. It shows the full value above a field that is focused and has long text.', 'Dark, with white text.'],
  preview: stage(
    block('Above a field', `<div class="x-tipwrap"><div class="x-tip">Flat 12, Shanti Nagar, Opposite the Municipal School, Thane West 400601</div><div class="x-fields" style="min-width:0">${field("Patient's address", 'Flat 12, Shanti Nagar, Oppo...', '', 'focus')}</div></div>`)
  ),
  use: ['When a value is cut off and the field is focused.', 'For text over 24 characters.'],
  avoid: ['For help text. Write it in the label or a note.', 'For every field. Only long values need it.'],
  variants: ['One look. Everything else in the Lab uses the browser title attribute.'],
  states: ['Shows above the field while it has focus and the text is long.'],
  example: "A long Patient's address, shown in full above the field.",
  do: 'Keep the text weight at 500.',
  dont: 'Do not style the browser tooltips. The Lab leaves them alone.',
  tokens: ['bg.nav', 'action.on', 'space.2', 'space.3', 'u'],
});

// ---------------- Empty states ----------------
add('empty-state', {
  title: 'Empty state',
  desc: ['What a screen or list shows when there is nothing yet.', 'Three kinds: a blank screen, a table row and a logged-out page.'],
  preview: stage(
    block('Blank screen', `<div class="x-empty"><h1>Nothing to show</h1><p>Pick a screen from the top, or press Ctrl Space.</p></div>`),
    block('List', `<div class="x-table"><table><thead><tr><th>Product</th><th>Batch</th><th>Expiry</th></tr></thead><tbody><tr><td colspan="3" class="m">Nothing here yet</td></tr></tbody></table></div>`),
    block('Logged out', `<div class="x-empty out">${logoMark.replace('<svg ', '<svg class="mark" ')}<h1>You are logged out</h1><p>Log in again to carry on.</p>${btn('Log in', 'dark')}</div>`)
  ),
  use: ['When a table has no rows.', 'When the user has to log in again.'],
  avoid: ['For an empty purchase table. Use the hint box.', 'For the free counter. It has its own status strip.'],
  variants: ['Blank: centred title in Outfit t6 and a line of ink-3.', 'List: one row, "Nothing here yet".', 'Logged out: 12u logo, title, line, primary button.', 'In a dialog: ink-3 text with 4u padding.'],
  states: ['Static.'],
  example: 'Sale bills with no bills: "Nothing here yet".',
  do: 'Keep it calm. One line and, if needed, one button.',
  dont: 'Do not add illustrations.',
  tokens: ['bg.page', 'ink.3', 'ink.1', 'action.bg', 'font.family.head', 't.6', 'space.3', 'u'],
});

export const COMPONENTS = C;

// The sample screen (docs/sample-app.mjs) reuses the same icons and logo.
export { I as ICONS, logoMark as LOGO_MARK };
