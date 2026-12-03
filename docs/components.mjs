// Component pages: content + static previews. Previews use classes from docs.css (x-*) and Capsule variables only.
const svg = (d, cls = 'x-ico') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  chev: svg('<path d="m6 9 6 6 6-6"/>'),
  info: svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'),
  warn: svg('<path d="m12 3 10 18H2L12 3Z"/><path d="M12 10v5M12 18h.01"/>'),
  cal: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'),
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  close: svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  search: svg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  check: svg('<path d="m5 12 5 5 9-10"/>'),
};
const kbd = (t) => `<kbd class="x-kbd">${t}</kbd>`;
const st = (k, t) => `<span class="x-status ${k}">${t}</span>`;
const btn = (t, c = '', extra = '') => `<button class="x-btn ${c}" ${extra}>${t}</button>`;
const lab = (t) => `<span class="lab">${t}</span>`;
const row = (...x) => `<div class="row">${x.join('')}</div>`;
const stage = (...x) => `<div class="stage">${x.join('')}</div>`;

export const FIGMA_BASE = 'https://www.figma.com/design/oQdaHmgYjO6qlG8c7i1gKU';

export const STOCK = [
  ['critical', 'Critical', 'Stock is below half the reorder level, or it will run out in 7 days or less at the current sales rate.'],
  ['low', 'Low', 'Stock is below the reorder level, or it will run out in 14 days or less.'],
  ['expiring', 'Expiring', 'The earliest batch with stock expires within the near expiry days set in Shop Settings.'],
  ['healthy', 'Healthy', 'Stock is fine and no batch is close to expiry.'],
  ['out', 'Out of stock', 'No packs on the shelf. This is checked first, so it wins over every other status.'],
  ['soon', 'Soon', 'Not an item status. It colours the expiry day tile when a batch has more than 30 days left.'],
];

export const COMPONENT_GROUPS = [
  ['Actions', ['button', 'kbd', 'dropdown-menu', 'toggle']],
  ['Forms', ['input', 'input-group', 'select', 'textarea', 'label-and-field']],
  ['Data display', ['table', 'stock-status-badge', 'badge', 'card', 'empty-state', 'skeleton']],
  ['Feedback and overlays', ['alert', 'toast', 'tooltip', 'dialog', 'sheet']],
  ['Layout', ['tabs', 'separator']],
];

const C = {};
const add = (slug, o) => { C[slug] = { slug, ...o }; };

add('button', {
  title: 'Button',
  desc: ['Starts an action, like saving a bill or confirming a return.', 'One primary button per screen area. The rest use quieter variants.'],
  preview: stage(
    row(lab('Variants'), btn('Save bill'), btn('Outline', 'outline'), btn('Secondary', 'secondary'), btn('Ghost', 'ghost'), btn('Delete', 'destructive'), btn('Link', 'link')),
    row(lab('Sizes'), btn('Small', 'sm'), btn('Default'), btn('Large', 'lg'), btn(I.plus, 'icon outline', 'aria-label="Add"')),
    row(lab('States'), btn('Default'), btn('Hover', 'is-hover'), btn('Focus', 'is-focus'), btn('Disabled', '', 'disabled')),
    row(lab('With shortcut'), btn('Save bill ' + kbd('Alt+P')), btn('Clear counter ' + kbd('Alt+C'), 'outline'), btn('Close ' + kbd('Esc'), 'ghost'))
  ),
  use: ['To start or confirm an action.', 'To submit a form.', 'To show a shortcut next to the action it triggers.'],
  avoid: ['To move to another page. Use a link.', 'To switch a setting on or off. Use a toggle.'],
  variants: ['Default (primary)', 'Outline', 'Secondary', 'Ghost', 'Destructive', 'Link', 'Sizes: xs, sm, default, lg, icon'],
  states: ['Default', 'Hover', 'Focus', 'Pressed', 'Disabled'],
  example: 'Counter Sale: Save bill is the primary button and carries its shortcut, Alt+P.',
  do: 'Keep one primary button in a group and label it with a verb.',
  dont: 'Do not put two primary buttons side by side.',
  tokens: ['brand.primary', 'brand.primary-hover', 'text.on-brand', 'surface.subtle', 'border.default', 'border.focus', 'feedback.danger.subtle', 'feedback.danger.text', 'radius.lg', 'control.height.sm', 'control.height.md', 'control.height.lg', 'font.size.sm', 'font.weight.medium'],
});

add('kbd', {
  title: 'Keyboard key (Kbd)',
  desc: ['Shows a keyboard shortcut as a small key cap.', 'Pharmora is used with the keyboard at the counter, so shortcuts show next to actions.'],
  preview: stage(
    row(lab('Single key'), kbd('F8'), kbd('Esc'), kbd('Enter'), kbd('Del')),
    row(lab('Combination'), kbd('Alt') + '+' + kbd('P'), kbd('Ctrl') + '+' + kbd('Z')),
    row(lab('Inside a button'), btn('Switch ' + kbd('Alt+B'), 'outline')),
    row(lab('Inside a tooltip'), `<span class="x-tip">Customer mobile ${kbd('Alt+M')}</span>`)
  ),
  use: ['Beside an action that has a shortcut.', 'In help text that lists the keys on a screen.'],
  avoid: ['For plain labels or tags. Use a badge.', 'For a shortcut that does not exist.'],
  variants: ['Single key', 'Combination', 'Inside a button', 'Inside a tooltip'],
  states: ['Default only. A key cap is not interactive.'],
  example: 'Counter Sale: Save bill shows Alt+P, Clear counter shows Alt+C and Close shows Esc.',
  do: 'Write keys as they appear on the keyboard: F8, Esc, Alt.',
  dont: 'Do not make a key cap clickable on its own.',
  tokens: ['surface.subtle', 'text.muted', 'border.default', 'brand.subtle', 'brand.subtle-text', 'radius.xs', 'font.size.xs', 'font.weight.semibold'],
});

add('dropdown-menu', {
  title: 'Dropdown menu',
  desc: ['A short list of actions that opens from a button.', 'Use it when a row or toolbar has more actions than fit.'],
  preview: stage(row(`<div class="x-list">
    <div class="lbl">Billing and entries</div>
    <div class="it act"><span>Sale</span>${kbd('F8')}</div>
    <div class="it"><span>Purchase</span>${kbd('F9')}</div>
    <div class="it"><span>Money In</span>${kbd('F6')}</div>
    <div class="it dis"><span>Adjustment</span>${kbd('F7')}</div>
    <div class="hr"></div>
    <div class="it bad"><span>Delete bill</span></div></div>`)),
  use: ['For three to eight related actions.', 'For actions that are used less often.', 'To show the shortcut for each action.'],
  avoid: ['For choosing a value in a form. Use a select.', 'For the main action. Use a button.'],
  variants: ['Item', 'Item with shortcut', 'Group label', 'Separator', 'Destructive item'],
  states: ['Default', 'Highlighted', 'Disabled'],
  example: 'No app screen uses it yet. The Billing menu lists Sale F8 and Purchase F9, which is the pattern to follow.',
  do: 'Put the destructive item last, below a separator.',
  dont: 'Do not nest menus more than one level.',
  tokens: ['surface.raised', 'surface.subtle', 'border.default', 'text.default', 'text.muted', 'feedback.danger.text', 'radius.lg', 'radius.sm', 'shadow.float', 'font.size.sm'],
});

add('toggle', {
  title: 'Toggle',
  desc: ['Switches one thing on or off.', 'The state is on screen all the time. Includes the switch style.'],
  preview: stage(
    row(lab('Toggle button'), `<button class="x-toggle">Round off</button>`, `<button class="x-toggle on">Round off</button>`, `<button class="x-toggle outline">Beep</button>`, `<button class="x-toggle outline on">Beep</button>`),
    row(lab('Sizes'), `<button class="x-toggle sm outline">Small</button>`, `<button class="x-toggle outline">Default</button>`, `<button class="x-toggle lg outline">Large</button>`),
    row(lab('Switch'), `<span class="x-switch"></span>`, `<span class="x-switch on"></span>`, `<span class="x-switch on is-disabled"></span>`)
  ),
  use: ['For a setting that is either on or off.', 'For a view option, like showing a column.'],
  avoid: ['For an action that runs once. Use a button.', 'For picking one of many options. Use tabs or a select.'],
  variants: ['Default', 'Outline', 'Switch', 'Sizes: sm, default, lg'],
  states: ['Off', 'On', 'Hover', 'Focus', 'Disabled'],
  example: 'Shop settings has Round off, Allow negative stock and Beep as on or off choices.',
  do: 'Name the setting, not the action: Round off, not Turn on round off.',
  dont: 'Do not apply a toggle only after a Save click. It should act at once.',
  tokens: ['brand.subtle', 'brand.subtle-text', 'brand.primary', 'surface.subtle', 'border.input', 'text.strong', 'radius.lg', 'radius.full', 'control.height.md', 'motion.duration.base'],
});

add('input', {
  title: 'Input',
  desc: ['A single line of text, a number or a code.', 'Always pair it with a label.'],
  preview: stage(
    row(lab('States'), `<div class="x-input ph">Search medicine</div>`, `<div class="x-input">Paracetamol 500</div>`),
    row(`<div class="x-input is-focus">30</div>`, `<div class="x-input err">abc</div>`, `<div class="x-input ph is-disabled">Disabled</div>`)
  ),
  use: ['For short text such as a name, a number or a code.', 'For search boxes.'],
  avoid: ['For long text. Use a textarea.', 'For a fixed list of choices. Use a select.'],
  variants: ['Text', 'Number', 'Search', 'With placeholder'],
  states: ['Default', 'Filled', 'Focus', 'Error', 'Disabled'],
  example: 'Shop settings: Near expiry days is a number input.',
  do: 'Show the unit in the label, like Near expiry days.',
  dont: 'Do not use the placeholder as the label.',
  tokens: ['surface.raised', 'border.input', 'border.focus', 'text.default', 'text.muted', 'feedback.danger.default', 'radius.lg', 'control.height.md', 'font.size.sm'],
});

add('input-group', {
  title: 'Input group',
  desc: ['An input with a fixed prefix, suffix or key next to it.', 'The parts share one border and one focus ring.'],
  preview: stage(
    row(`<div class="x-group"><span class="add">₹</span><span class="val">1,250.00</span></div>`),
    row(`<div class="x-group"><span class="add plain">${I.search}</span><span class="val ph">Search medicine</span><span class="add plain">${kbd('F3')}</span></div>`),
    row(`<div class="x-group"><span class="val ph">Discount</span><span class="add">%</span></div>`)
  ),
  use: ['When the unit or symbol never changes, like ₹ or %.', 'To show a shortcut inside a search box.'],
  avoid: ['When the extra part is a separate action. Use a button next to the input.'],
  variants: ['Prefix', 'Suffix', 'Icon and key', 'Block (stacked)'],
  states: ['Default', 'Focus', 'Error', 'Disabled'],
  example: 'Not used in an app screen yet. Amount and discount fields are the first candidates.',
  do: 'Keep the prefix short: one symbol or a few letters.',
  dont: 'Do not put long text in the prefix or suffix.',
  tokens: ['surface.raised', 'surface.subtle', 'border.input', 'border.focus', 'text.muted', 'radius.lg', 'control.height.md', 'font.size.sm'],
});

add('select', {
  title: 'Select',
  desc: ['Picks one value from a list of options.', 'Pharmora uses the native select for speed and keyboard use.'],
  preview: stage(
    row(lab('Closed'), `<div class="x-select">Due now ${I.chev}</div>`, `<div class="x-select ph">Choose range ${I.chev}</div>`),
    row(lab('Open'), `<div class="x-list"><div class="it act"><span>Due now</span>${I.check}</div><div class="it"><span>Next 7 days</span></div><div class="it"><span>Next 30 days</span></div></div>`),
    row(lab('States'), `<div class="x-select err">Choose range ${I.chev}</div>`, `<div class="x-select is-disabled">Disabled ${I.chev}</div>`)
  ),
  use: ['To pick one option from four or more.', 'When the list is short and fixed.'],
  avoid: ['For two options. Use tabs or a toggle.', 'For a long list that needs search. Use a combobox.'],
  variants: ['Native select', 'Custom select', 'Sizes: sm, default'],
  states: ['Default', 'Placeholder', 'Open', 'Focus', 'Error', 'Disabled'],
  example: 'Refills Due: a select switches between Due now and Next 7 days.',
  do: 'Order options the way people think about them, soonest first.',
  dont: 'Do not hide the current value behind a label like Select.',
  tokens: ['surface.raised', 'border.input', 'border.focus', 'text.muted', 'feedback.danger.default', 'radius.lg', 'shadow.float', 'control.height.md'],
});

add('textarea', {
  title: 'Textarea',
  desc: ['Several lines of free text, like a note on a bill.', 'It grows with the text.'],
  preview: stage(
    row(lab('States'), `<div class="x-textarea ph">Add a note</div>`, `<div class="x-textarea">Hand over the strip of 10 tablets to the patient.</div>`),
    row(`<div class="x-textarea is-focus ph">Add a note</div>`, `<div class="x-textarea err">Too long</div>`, `<div class="x-textarea ph is-disabled">Disabled</div>`)
  ),
  use: ['For notes and remarks.', 'When the text can run past one line.'],
  avoid: ['For short values. Use an input.'],
  variants: ['Default', 'Auto height'],
  states: ['Default', 'Filled', 'Focus', 'Error', 'Disabled'],
  example: 'Not used in an app screen yet. A bill note is the likely first use.',
  do: 'Show a character limit if there is one.',
  dont: 'Do not make it so tall that it hides the form below.',
  tokens: ['surface.raised', 'border.input', 'border.focus', 'text.default', 'text.muted', 'feedback.danger.default', 'radius.lg', 'font.size.sm'],
});

add('label-and-field', {
  title: 'Label and field',
  desc: ['A label, a control and one line of help or error, grouped.', 'It keeps spacing and wording the same on every form.'],
  preview: stage(
    row(lab('Vertical'), `<div class="x-field"><span class="x-label">Mobile number or email</span><div class="x-input ph">98200 12345</div><span class="x-help">We send a code to this number.</span></div>`),
    row(lab('Error'), `<div class="x-field"><span class="x-label">Code from WhatsApp</span><div class="x-input err">123</div><span class="x-err">Enter all 6 digits.</span></div>`),
    row(lab('Horizontal'), `<div class="x-field row"><span class="x-label">Near expiry days</span><div class="x-input" style="max-width:120px">30</div></div>`)
  ),
  use: ['Around every input, select and textarea.', 'To show help or an error under a control.'],
  avoid: ['For a label inside a table cell. Use the column heading.'],
  variants: ['Vertical', 'Horizontal', 'Responsive (switches by width)'],
  states: ['Default', 'With help', 'Error', 'Disabled'],
  example: 'Sign in: Mobile number or email and Code from WhatsApp are labelled fields.',
  do: 'Say what is wrong and how to fix it in the error line.',
  dont: 'Do not show an error before the person has tried to submit.',
  tokens: ['text.strong', 'text.muted', 'feedback.danger.text', 'spacing.sm', 'font.size.sm', 'font.size.xs', 'font.weight.medium'],
});

add('table', {
  title: 'Table',
  desc: ['Rows and columns for lists such as stock, bills and batches.', 'Numbers align right. Rows can carry a stock tint.'],
  preview: stage(`<div class="scroll"><table class="x-table"><thead><tr><th>Item</th><th>Batch</th><th>Expiry</th><th class="num">Stock</th><th>Status</th></tr></thead><tbody>
    <tr class="critical"><td>Paracetamol 500 mg</td><td class="muted">B2041</td><td>Mar 2027</td><td class="num">4 strips</td><td>${st('critical', 'Critical')}</td></tr>
    <tr class="expiring"><td>Cetirizine 10 mg</td><td class="muted">C0917</td><td>Dec 2026</td><td class="num">38 strips</td><td>${st('expiring', 'Expiring')}</td></tr>
    <tr><td>Metformin 500 mg</td><td class="muted">M3310</td><td>Aug 2028</td><td class="num">120 strips</td><td>${st('healthy', 'Healthy')}</td></tr>
    <tr><td>Azithromycin 250 mg</td><td class="muted">A7702</td><td>Jun 2028</td><td class="num">0 strips</td><td>${st('out', 'Out of stock')}</td></tr></tbody></table></div>`),
  use: ['For lists with the same fields on every row.', 'When people compare values across rows.'],
  avoid: ['For a layout. Use a grid.', 'For one item with many fields. Use a card.'],
  variants: ['Default', 'Row tint: critical, expiring', 'Header, body, footer', 'Selected row'],
  states: ['Default row', 'Hover row', 'Selected row', 'Tinted row'],
  example: 'Dashboard: the stock table tints critical and expiring rows.',
  do: 'Right-align numbers and use the same unit in a column.',
  dont: 'Do not tint a row for any reason other than stock status.',
  tokens: ['surface.raised', 'surface.subtle', 'border.default', 'text.muted', 'stock.critical.subtle', 'stock.expiring.subtle', 'radius.lg', 'spacing.md', 'font.size.sm'],
});

add('stock-status-badge', {
  title: 'Stock status badge',
  desc: ['A pill with a dot that tells the stock state of one item.', 'Colour and word always go together, so it works without colour.'],
  preview: stage(
    row(lab('Statuses'), ...STOCK.slice(0, 5).map(s => st(s[0], s[1]))),
    row(lab('Custom label'), st('expiring', 'Expired'), st('soon', '45 days')),
  ),
  use: ['To show the stock state of an item or batch.', 'In tables, cards and lists.'],
  avoid: ['For other feedback such as saved or failed. Use an alert or a badge.', 'For a colour with no stock meaning.'],
  variants: STOCK.map(s => `${s[1]}: ${s[2]}`),
  states: ['Default only. A badge is not interactive.'],
  example: 'Dashboard: every item in the stock table carries one status. Out of stock wins, then critical, expiring, low, healthy.',
  do: 'Use the stock.* tokens so light and dark both pass contrast.',
  dont: 'Do not use the danger colour for stock. Use stock.critical.',
  tokens: ['stock.critical.subtle', 'stock.critical.text', 'stock.low.subtle', 'stock.low.text', 'stock.expiring.subtle', 'stock.expiring.text', 'stock.soon.subtle', 'stock.soon.text', 'stock.healthy.subtle', 'stock.healthy.text', 'stock.out.subtle', 'stock.out.text', 'radius.full', 'font.size.xs'],
});

add('badge', {
  title: 'Badge',
  desc: ['A small label for a tag, a count or a short note.', 'For stock states use the stock status badge instead.'],
  preview: stage(
    row(lab('Variants'), `<span class="x-badge">Default</span>`, `<span class="x-badge secondary">Secondary</span>`, `<span class="x-badge destructive">Destructive</span>`, `<span class="x-badge outline">Outline</span>`, `<span class="x-badge ghost">Ghost</span>`, `<span class="x-badge link">Link</span>`),
    row(lab('Tagged note'), `<span class="x-badge warn">Needs check</span>`, `<span class="x-badge outline">H1</span>`, `<span class="x-badge secondary">3 new</span>`)
  ),
  use: ['To tag an item, like a drug schedule.', 'To show a count.'],
  avoid: ['To show stock state. Use the stock status badge.', 'For an action. Use a button.'],
  variants: ['Default', 'Secondary', 'Destructive', 'Outline', 'Ghost', 'Link'],
  states: ['Default', 'Hover (only when it is a link)'],
  example: 'GST Centre: an outline badge marks a file that needs a check.',
  do: 'Keep it to one or two words.',
  dont: 'Do not stack more than two badges on one row.',
  tokens: ['brand.primary', 'text.on-brand', 'surface.subtle', 'feedback.danger.subtle', 'feedback.danger.text', 'border.default', 'radius.full', 'font.size.xs', 'font.weight.medium'],
});

add('card', {
  title: 'Card',
  desc: ['A raised surface that groups related content.', 'Used for the Dashboard figures and lists.'],
  preview: stage(row(
    `<div class="x-card"><h4>Low stock</h4><p>Selling faster than stock lasts</p><div class="kpi">12</div><p>3 below reorder point</p></div>`,
    `<div class="x-card flat"><h4>Flat card</h4><p>Border only, no shadow. Use inside other cards or in dense lists.</p><div class="foot">${btn('Cancel', 'outline sm')}${btn('Order', 'sm')}</div></div>`,
    `<div class="x-card float"><h4>Floating card</h4><p>Larger shadow, for content that sits above the page.</p></div>`
  )),
  use: ['To group one topic: a figure, a list or a form.', 'To make a block clickable as a whole.'],
  avoid: ['To wrap the whole page.', 'To nest more than one card deep.'],
  variants: ['Default (shadow.card)', 'Flat', 'Floating (shadow.float)', 'Sizes: default, sm'],
  states: ['Default', 'Hover (when clickable)', 'Focus'],
  example: 'Dashboard: Low stock, Expiring soon and Out of stock are cards.',
  do: 'Give each card a title that says what it counts.',
  dont: 'Do not put a shadow on every card in a dense list.',
  tokens: ['surface.raised', 'border.default', 'layout.card-radius', 'layout.gutter', 'shadow.card', 'shadow.float', 'text.strong', 'text.muted', 'font.size.lg'],
});

add('empty-state', {
  title: 'Empty state',
  desc: ['Tells people why a list is empty and what to do next.', 'Good news is empty too, so the tone can be calm.'],
  preview: stage(row(
    `<div class="x-empty"><div class="ic">${I.cal}</div><h4>Nothing expiring</h4><p>No batch expires in the next 30 days.</p>${btn('Batch stock', 'outline')}</div>`,
    `<div class="x-empty compact"><h4>No entries yet</h4><p>Bills and vouchers for this ledger show here.</p>${btn('Money in ' + kbd('F5'), 'sm')}</div>`
  )),
  use: ['When a list or report has no rows.', 'To point to the next action.'],
  avoid: ['For loading. Use a skeleton.', 'For an error. Use an alert.'],
  variants: ['Default', 'Compact (inside a card or table)', 'With action and shortcut'],
  states: ['Default only.'],
  example: 'Dashboard: Nothing expiring offers a Batch stock button. A ledger with no rows says No entries yet.',
  do: 'Name the list in the title and offer one action.',
  dont: 'Do not say Oops or blame the person.',
  tokens: ['surface.raised', 'border.input', 'stock.healthy.subtle', 'stock.healthy.text', 'text.strong', 'text.muted', 'layout.card-radius', 'radius.md', 'font.size.md'],
});

add('skeleton', {
  title: 'Skeleton',
  desc: ['A grey placeholder that holds the shape of content while it loads.', 'It pulses slowly and stops when reduced motion is on.'],
  preview: stage(row(
    `<div class="x-card flat"><div class="x-skel" style="height:18px;width:40%"></div><div class="x-skel" style="height:34px;width:30%;margin-top:var(--cap-spacing-md)"></div><div class="x-skel" style="height:12px;width:80%;margin-top:var(--cap-spacing-md)"></div></div>`,
    `<div style="width:100%;max-width:420px;display:grid;gap:var(--cap-spacing-sm)"><div class="x-skel" style="height:36px"></div><div class="x-skel" style="height:36px"></div><div class="x-skel" style="height:36px"></div></div>`
  )),
  use: ['While a table or card loads.', 'When the final layout is known.'],
  avoid: ['For loads under a second.', 'For empty lists. Use an empty state.'],
  variants: ['Line', 'Block', 'Card', 'Table rows'],
  states: ['Pulsing', 'Static (reduced motion)'],
  example: 'Not used in an app screen yet.',
  do: 'Match the size of the real content.',
  dont: 'Do not keep a skeleton on screen after the data fails to load.',
  tokens: ['surface.subtle', 'radius.sm', 'radius.md'],
});

add('alert', {
  title: 'Alert',
  desc: ['A note inside the page that explains something or warns.', 'It stays until the problem is fixed or the person moves on.'],
  preview: stage(
    row(`<div class="x-alert">${I.info}<div><b>Nothing is sent</b><span>Marking a form as filed is a note in your own records.</span></div></div>`),
    row(`<div class="x-alert warn">${I.warn}<div><b>Sync is waiting</b><span>Bills are saved here and will sync when the connection is back.</span></div></div>`),
    row(`<div class="x-alert destructive">${I.warn}<div><b>Batch has expired</b><span>Return it to the supplier from Expiry.</span></div></div>`)
  ),
  use: ['To explain a step on a screen.', 'To warn about a state that needs attention.'],
  avoid: ['For a short confirmation. Use a toast.', 'For a blocking question. Use a dialog.'],
  variants: ['Default', 'Warning', 'Destructive'],
  states: ['Default only.'],
  example: 'GST Centre: a short note with a title explains each step.',
  do: 'Start with what happened, then what to do.',
  dont: 'Do not stack more than two alerts on one screen.',
  tokens: ['surface.raised', 'border.default', 'stock.low.subtle', 'stock.low.text', 'feedback.danger.default', 'feedback.danger.text', 'text.strong', 'text.muted', 'radius.lg', 'font.size.sm'],
});

add('toast', {
  title: 'Toast',
  desc: ['A short message that appears at the bottom and goes away by itself.', 'Use it for results of an action, not for things that need a decision.'],
  preview: stage(
    row(`<span class="x-toast">Bill saved</span>`, `<span class="x-toast bad">Batch B2041 has expired</span>`)
  ),
  use: ['To confirm a saved bill or a finished action.', 'To say why an action did not go through, in one line.'],
  avoid: ['For long text or steps.', 'For anything the person must answer.'],
  variants: ['Default', 'Error'],
  states: ['Entering', 'Visible', 'Leaving'],
  example: 'Billing: picking an expired batch shows a red toast, Batch has expired.',
  do: 'Keep it to one short line.',
  dont: 'Do not put a button in a toast that is the only way to do the task.',
  tokens: ['text.default', 'surface.background', 'feedback.danger.default', 'text.on-brand', 'shadow.float', 'radius.md', 'font.size.md', 'motion.duration.base'],
});

add('tooltip', {
  title: 'Tooltip',
  desc: ['A small hint that shows on hover or focus.', 'It names a control or shows its shortcut.'],
  preview: stage(
    row(`<div style="display:grid;gap:var(--cap-spacing-sm);justify-items:start">${btn('Mobile', 'outline')}<span class="x-tip">Customer's mobile ${kbd('Alt+M')}</span></div>`,
      `<div style="display:grid;gap:var(--cap-spacing-sm);justify-items:start">${btn(I.close, 'icon ghost', 'aria-label="Close"')}<span class="x-tip">Close</span></div>`)
  ),
  use: ['To name an icon-only button.', 'To show a shortcut.'],
  avoid: ['For information people must read. Put it on the page.', 'On touch screens as the only help.'],
  variants: ['Text', 'Text with shortcut'],
  states: ['Hidden', 'Visible on hover and focus'],
  example: 'Counter Sale: hints like Customer\'s mobile (Alt+M) show on hover today as plain title text.',
  do: 'Keep it under six words.',
  dont: 'Do not put links or buttons inside a tooltip.',
  tokens: ['text.default', 'surface.background', 'radius.sm', 'font.size.xs', 'font.weight.medium'],
});

add('dialog', {
  title: 'Dialog',
  desc: ['A box over the page that asks for a decision.', 'Use it when the person must answer before going on.'],
  preview: `<div class="x-frame"><div class="x-dialog"><h4>Mark GSTR-3B as filed</h4><p>Do this only after it is filed on the GST portal. This is a note in your own records. Nothing is sent anywhere.</p><div class="foot">${btn('Cancel ' + kbd('Esc'), 'outline')}${btn('Mark as filed ' + kbd('Enter'))}</div></div></div>`,
  use: ['To confirm an action that is hard to undo.', 'To collect one short input before going on.'],
  avoid: ['For news that needs no answer. Use a toast.', 'For long forms. Use a page or a sheet.'],
  variants: ['Confirm', 'Form', 'Destructive confirm'],
  states: ['Open', 'Closing'],
  example: 'GST Centre: Mark GSTR-3B as filed asks to confirm before it saves a note.',
  do: 'Put the safe choice first, on the left, and name the action on the main button.',
  dont: 'Do not open a dialog from inside another dialog.',
  tokens: ['surface.raised', 'shadow.float', 'layout.card-radius', 'text.strong', 'text.muted', 'font.size.lg', 'spacing.xl'],
});

add('sheet', {
  title: 'Sheet',
  desc: ['A panel that slides in from an edge of the screen.', 'Use it for details or a longer form that keeps the page visible behind.'],
  preview: `<div class="x-frame sheet"><div class="x-sheet"><h4>Batch details</h4><p>Batch B2041 · Mar 2027</p><div class="x-sep"></div><p>4 strips left. Purchase rate and supplier show here.</p>${btn('Close', 'outline')}</div></div>`,
  use: ['For details of one row, like a batch.', 'For a form that is too long for a dialog.', 'As the menu on a phone.'],
  avoid: ['For a quick yes or no. Use a dialog.'],
  variants: ['Right (default)', 'Left', 'Top', 'Bottom (phone)'],
  states: ['Open', 'Closing'],
  example: 'Not used in an app screen yet.',
  do: 'Give it a title and a clear way to close.',
  dont: 'Do not put the main screen task in a sheet.',
  tokens: ['surface.raised', 'border.default', 'shadow.float', 'text.strong', 'text.muted', 'motion.duration.slow', 'motion.easing.out-soft'],
});

add('tabs', {
  title: 'Tabs',
  desc: ['Switches between views of the same content.', 'Only one tab is active at a time.'],
  preview: stage(
    row(lab('Default'), `<div class="x-tabs"><span>7 days</span><span class="on">30 days</span><span>90 days</span></div>`),
    row(lab('Line'), `<div class="x-tabs line"><span class="on">Sales</span><span>Purchases</span><span>Returns</span></div>`)
  ),
  use: ['To switch a range or a view.', 'For two to five choices.'],
  avoid: ['To move between pages. Use links.', 'For more than five choices. Use a select.'],
  variants: ['Default (pill)', 'Line'],
  states: ['Active', 'Inactive', 'Hover', 'Focus', 'Disabled'],
  example: 'Dashboard: 7 days, 30 days and 90 days switch the range of the chart.',
  do: 'Keep labels to one or two words.',
  dont: 'Do not change the page layout when a tab changes.',
  tokens: ['surface.subtle', 'surface.raised', 'text.strong', 'text.muted', 'border.default', 'shadow.card', 'radius.lg', 'radius.md', 'control.height.sm'],
});

add('separator', {
  title: 'Separator',
  desc: ['A thin line that splits content into groups.', 'It is decoration, not structure.'],
  preview: stage(
    row(lab('Horizontal'), `<div style="width:100%;display:grid;gap:var(--cap-spacing-md)"><span>Cash in hand</span><div class="x-sep"></div><span>Bank</span></div>`),
    row(lab('Vertical'), `<span>Counter 1</span><div class="x-sep v"></div><span>Counter 2</span><div class="x-sep v"></div><span>Counter 3</span>`)
  ),
  use: ['To split groups inside a menu or card.', 'To separate inline items.'],
  avoid: ['Between every row of a list. Use spacing.'],
  variants: ['Horizontal', 'Vertical'],
  states: ['Default only.'],
  example: 'Not used in an app screen yet.',
  do: 'Use spacing first. Add a line only when groups still blur together.',
  dont: 'Do not use a separator as a heading.',
  tokens: ['border.default', 'spacing.md'],
});

export const COMPONENTS = C;
