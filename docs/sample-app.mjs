// The sample Counter sale screen. Built only from Capsule components (the x-* classes in docs.css) and Capsule tokens.
// The table, the bill and the counters are drawn by docs/sample.js from the data in that file, so every number adds up.
// Layout follows the Lab (docs/LAB-COMPONENT-SPEC.md, section 29): work column, people rows below it, bill column 72u wide.
import { ICONS as I, LOGO_MARK } from './components.mjs';

const kbd = t => `<span class="x-key">${t}</span>`;
const tab = (t, view, on = '') => `<div class="x-tab ${on}" data-view="${view}" role="tab" tabindex="0" aria-selected="${on ? 'true' : 'false'}"><span>${t}</span><span class="x">${I.close}</span></div>`;
const act = (icon, t, k, id) => `<button class="x-act" data-act="${id}">${icon}${t} ${kbd(k)}</button>`;
const mode = (icon, t, on = '') => `<button class="x-mode ${on}" data-mode="${t}">${icon}${t}</button>`;
const fld = (id, l, hint, v = '', extra = '') => `<label class="x-field ${extra}" data-field="${id}"><span class="l"><span>${l}</span><span>${hint}</span></span><input class="v" id="f-${id}" value="${v}" autocomplete="off"></label>`;
const app = (g, icon, t, k, view = '') => `<button class="x-app" ${view ? `data-go="${view}"` : 'data-soon'}><span class="x-rd ${g}">${icon}</span>${t}<small>${k}</small></button>`;

export function sampleApp() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Counter sale · Capsule sample</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=Outfit:wght@500;600&display=swap">
<link rel="stylesheet" href="../capsule.css"><link rel="stylesheet" href="../docs.css">
</head>
<body class="sx">
<div class="sx-app">
<header class="x-nav sx-nav">
  <div class="x-logo">${LOGO_MARK}<span class="wd">Pharmora</span></div>
  <div class="x-tabs" role="tablist">${tab('Counter sale', 'sale', 'on')}${tab('Purchase', 'purchase')}${tab('Closing stock', 'stock')}<span class="x-newtab">${I.plus}</span></div>
  <button class="x-search" id="open-quick">${I.search}<span class="lbl">Search anything</span>${kbd('Ctrl Space')}</button>
  <div class="x-store"><span><b>Shree Medico</b><small>Synced just now</small></span><i>${I.user}</i></div>
</header>

<main class="sx-view" data-view="sale">
<div class="sx-sale">
  <section class="sx-work">
    <div class="sx-findwrap">
      <label class="x-find" id="find">${I.search}<input class="in" id="find-in" placeholder="Type a medicine name, or scan" autocomplete="off">${kbd('F2')}</label>
      <div class="sx-drop" id="drop" hidden></div>
    </div>
    <div class="x-strip" id="strip"></div>
    <div class="x-note careful sx-note" id="sch-note" hidden></div>
    <div class="sx-panel" id="panel"></div>
    <div class="sx-stock" id="stockbar"></div>
    <div class="x-acts">${act(I.promise, 'Promise Order', 'Alt+O', 'promise')}${act(I.list, 'Add to order', 'Alt+L', 'order')}${act(I.ret, 'Return', 'Alt+F2', 'return')}${act(I.swap, 'Substitute', 'F3', 'substitute')}</div>
  </section>

  <section class="sx-people">
    <div class="x-fields"><span class="sx-ico"><span class="x-rd sm people">${I.user}</span></span>${fld('mobile', "Patient's mobile", 'Alt+M')}${fld('name', "Patient's name", 'Name')}<label class="x-field sx-tipf" data-field="address"><span class="x-tip" id="addr-tip" hidden></span><span class="l"><span>Patient's address</span><span>House, area</span></span><input class="v" id="f-address" autocomplete="off"></label><button class="x-small sx-hist" data-act="history">History ${kbd('Alt+H')}</button></div>
    <div class="x-fields"><span class="sx-ico"><span class="x-rd sm money">${I.doc}</span></span>${fld('doctor', "Doctor's name", 'Name')}${fld('docaddr', "Doctor's address", 'Clinic, area')}${fld('docphone', "Doctor's phone", '')}${fld('rxdate', 'Prescription date', 'Choose')}</div>
  </section>

  <aside class="sx-bill">
    <div class="x-counters" id="counters"></div>
    <div class="x-slip" id="slip"></div>
    <div class="x-duo"><label class="x-box"><span class="l">Discount %</span><input class="v" id="disc" inputmode="decimal"></label><label class="x-box"><span class="l">Less</span><input class="v" id="less" inputmode="decimal"></label></div>
    <div class="sx-extras">
      <div class="x-dd" id="dd"><span class="sx-ddl">Salesman</span><button class="btn" id="dd-btn" aria-haspopup="listbox" aria-expanded="false"><span id="dd-val">Anil</span>${I.chev}</button><div class="x-ddl" id="dd-list" role="listbox" hidden><div class="hi" data-v="Anil">Anil ${I.check}</div><div data-v="Meena">Meena</div><div data-v="Owner">Owner</div></div></div>
      <label class="x-switch"><span class="x-track on" id="wa"></span>Send bill on WhatsApp</label>
      <label class="x-check"><input type="checkbox" id="print" checked>Print the bill</label>
    </div>
    <div class="x-net" id="net"><span>Net Amount</span><span>0.00</span></div>
    <div class="x-modes" id="modes">${mode(I.cash, 'Cash', 'on')}${mode(I.upi, 'UPI')}${mode(I.card, 'Card')}${mode(I.credit, 'Credit')}${mode(I.split, 'Split')}</div>
    <button class="x-save" id="save"><span class="tx"><b id="save-t">Save</b><small id="save-s"></small></span><span class="k">Alt+P</span></button>
  </aside>
</div>
</main>

<main class="sx-view sx-pad" data-view="purchase" hidden>
  <div class="x-hint"><span class="x-rd buy">${I.truck}</span><span class="tx"><b>New purchase</b>Add the supplier, then type or import the lines. Each line is checked against the order.</span><span class="ks"><span>${kbd('Alt+S')}Supplier</span><span>${kbd('Alt+I')}Import a file</span><span>${kbd('Alt+E')}Bills by email</span></span></div>
  <div class="x-empty sx-grow"><h1>No lines yet</h1><p>This sample shows the Counter sale only. Press Ctrl Space to go back.</p><button class="x-btn dark" data-go="sale">Back to Counter sale</button></div>
</main>

<main class="sx-view sx-pad" data-view="stock" hidden>
  <div class="x-empty sx-grow"><h1>Nothing to show</h1><p>Pick a screen from the top, or press Ctrl Space.</p><button class="x-btn" data-go="sale">Back to Counter sale</button></div>
</main>
</div>

<div class="sx-over" id="quick" hidden>
  <div class="x-quick" role="dialog" aria-label="Search anything">
    <div class="qh">${I.search}<input id="quick-in" placeholder="Search anything" autocomplete="off">${kbd('Esc')}</div>
    <div class="grp"><h3>Sell</h3><div class="tiles">${app('sell', I.cash, 'Counter sale', 'F1', 'sale')}${app('sell', I.ret, 'Returns', 'F2')}</div></div>
    <div class="grp"><h3>Buy</h3><div class="tiles">${app('buy', I.truck, 'Purchase', 'F9', 'purchase')}${app('buy', I.list, 'Orders', 'F10')}</div></div>
    <div class="grp"><h3>Stock</h3><div class="tiles">${app('stock', I.box, 'Closing stock', 'F6', 'stock')}${app('stock', I.time, 'Near expiry', 'F7')}</div></div>
    <div class="grp"><h3>Reports</h3><div class="tiles">${app('reports', I.chart, 'Sale bills', 'F4')}${app('people', I.user, 'Customers', 'F5')}</div></div>
  </div>
</div>

<div class="sx-over" id="dlg" hidden>
  <div class="x-dlg" role="dialog" aria-labelledby="dlg-h">
    <header><span class="x-rd money">${I.doc}</span><div><h2 id="dlg-h">Add the doctor</h2><p id="dlg-p">This bill has a prescription medicine. You can still save without it.</p></div></header>
    <div class="bigm"><span>Net Amount</span><b id="dlg-net">0.00</b></div>
    <div class="form"><label class="x-fi focus"><span class="l">Doctor's name</span><input class="in" id="dlg-doc" autocomplete="off" placeholder="As on the prescription"></label><label class="x-fi"><span class="l">Prescription date</span><input class="in" id="dlg-date" autocomplete="off"></label></div>
    <footer><span class="tx">Enter saves the bill</span><button class="x-btn" id="dlg-close">Close ${kbd('Esc')}</button><button class="x-btn" id="dlg-skip">Save without</button><button class="x-btn dark" id="dlg-save">Save ${kbd('Enter')}</button></footer>
  </div>
</div>

<div class="sx-toastwrap"><div class="x-toast" id="toast" role="status" hidden></div></div>
<script src="sample.js"></script>
</body></html>`;
}
