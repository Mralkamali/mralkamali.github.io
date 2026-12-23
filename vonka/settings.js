// Staff settings: hide items, change prices, set sale prices. Opened with seven quick taps in the top left corner.
// Only the changes are stored (on this device), so new defaults in menu.js still come through for everything else.
const Settings = (() => {
  const KEY = 'vonka-settings', app = window.VonkaApp;      // VonkaApp: storage supplied by the Android app
  let cfg = {};
  try { cfg = JSON.parse((app ? app.load() : localStorage.getItem(KEY)) || '{}') || {}; } catch {}
  for (const k of ['off', 'price', 'sale']) if (!cfg[k] || typeof cfg[k] !== 'object') cfg[k] = {};
  function save() {
    const s = JSON.stringify(cfg);
    try { if (app) return app.save(s); localStorage.setItem(KEY, s); return true; } catch { return false; }
  }

  /* What the menu reads */
  const items = MENU.flatMap(c => c.items);
  const itemOf = r => items.find(i => i.id === r.split(':')[0]);
  const extra = i => i.option && !i.option.total ? i.option.choices[1] : null;
  const shown = k => !cfg.off[k];
  // One or more prices for a line: an item, each size of an item, or an extra
  function prices(k) {
    if (k === 'milk') return [field(k, '', MILK.price)];
    if (k.endsWith('+')) return [field(k, '', extra(itemOf(k.slice(0, -1)))[1])];
    const i = itemOf(k);
    return i.option && i.option.total ? i.option.choices.map((c, n) => field(k + '#' + n, c[0], c[1])) : [field(k, '', i.price)];
  }
  function field(key, label, base) {
    const price = key in cfg.price ? cfg.price[key] : base, s = cfg.sale[key];
    return { key, label, base, price, sale: s > 0 && s < price ? s : null };
  }
  const IDLES = [30, 60, 120, 180, 300], idle = () => IDLES.includes(cfg.idle) ? cfg.idle : 60;   // seconds
  const fmt = n => Number.isInteger(n) ? String(n) : n.toFixed(2);
  const lines = c => (c.layout ? c.layout.reduce((a, b) => a.concat(b.rows || b), []) : c.items.map(i => i.id));
  const nameOf = k => k === 'milk' ? 'Milk Alternative' : k.endsWith('+') ? `${itemOf(k.slice(0, -1)).name}, Extra ${extra(itemOf(k.slice(0, -1)))[0]}`
    : (k.endsWith(':Iced') ? 'Iced ' : '') + itemOf(k).name;

  /* Panel */
  const el = document.getElementById('admin');
  const TABS = MENU.map(c => [c.id, c.name]).concat([['extras', 'Extras'], ['general', 'General']]);
  let onClose = () => {}, tab = TABS[0][0], pin = null, edit = null, note = '', fails = 0, lockedUntil = 0, sure = false;
  const btn = (act, text, cls = '', data = '') => `<button class="${cls}" data-act="${act}" ${data}>${text}</button>`;
  const pad = dot => `<div class="pad" dir="ltr">${[1, 2, 3, 4, 5, 6, 7, 8, 9, dot ? '.' : '', 0, '⌫'].map(k => k === '' ? '<span></span>' : btn('key', k, '', `data-k="${k}"${k === '⌫' ? ' aria-label="Delete"' : ''}`)).join('')}</div>`;
  const toggle = (k, name) => `<button class="sw" role="switch" aria-checked="${shown(k)}" aria-label="${name}" data-act="toggle" data-k="${k}"><i></i></button>`;
  const money = f => f.sale === null ? fmt(f.price) : `<s>${fmt(f.price)}</s> <em>${fmt(f.sale)}</em>`;
  const entry = k => `<div class="ln${shown(k) ? '' : ' off'}">${toggle(k, nameOf(k))}<button class="ed" data-act="edit" data-k="${k}"><bdi>${nameOf(k)}</bdi><span class="m" dir="ltr">${prices(k).map(money).join(' · ')}</span><span class="go">Edit</span></button></div>`;

  function draw() {
    const top = el.querySelector('.body') ? el.querySelector('.body').scrollTop : 0;
    el.innerHTML = `<div class="bar"><h2>Menu settings</h2>${edit ? '' : btn('close', pin ? 'Back' : 'Done', 'main')}</div>` + (pin ? pinView() : edit ? editView() : listView());
    const b = el.querySelector('.body'); if (b) b.scrollTop = top;
  }
  const pinView = () => `<div class="box"><p>${{ ask: 'Enter your PIN', new: 'Choose a 4-digit PIN', again: 'Enter the PIN again to confirm' }[pin.step]}</p>
    <div class="dots" dir="ltr">${[0, 1, 2, 3].map(n => `<i class="${n < pin.v.length ? 'on' : ''}"></i>`).join('')}</div><p class="note" role="status">${note}</p>${pad(false)}</div>`;
  function listView() {
    const c = MENU.find(x => x.id === tab);
    const body = c ? `<div class="ln all${shown('cat:' + c.id) ? '' : ' off'}">${toggle('cat:' + c.id, c.name)}<span class="ed"><bdi>Whole category</bdi></span></div>${lines(c).map(entry).join('')}`
      : tab === 'extras' ? ['milk'].concat(items.filter(extra).map(i => i.id + '+')).map(entry).join('')
      : `<div class="wide"><p>Return to the video after no touch for</p><div class="chips">${IDLES.map(t => `<button data-act="idle" data-k="${t}" aria-pressed="${t === idle()}">${t < 60 ? t + ' sec' : t / 60 + ' min'}</button>`).join('')}</div></div>
         ${btn('pin', 'Change PIN', 'wide')}${app ? btn('android', 'Android settings', 'wide') : ''}
         ${btn('restore', sure ? 'Are you sure? Tap again to reset all prices and items' : 'Reset all prices and items', 'wide' + (sure ? ' warn' : ''))}`;
    return `<div class="tabs">${TABS.map(t => `<button data-act="tab" data-k="${t[0]}" aria-pressed="${t[0] === tab}">${t[1]}</button>`).join('')}</div>
      <p class="note" role="status">${note}</p><div class="body">${body}</div>`;
  }
  function editView() {
    const cell = (f, n, w) => btn('pick', f[w] || '–', 'val' + (edit.n === n && edit.w === w ? ' on' : ''), `data-n="${n}" data-w="${w}" dir="ltr" aria-label="${w === 'price' ? 'Price' : 'Sale price'} ${f.label}"`);
    return `<div class="box wideBox"><h3><bdi>${nameOf(edit.k)}</bdi></h3>
      <div class="cols${edit.f[0].label ? ' sizes' : ''}">${edit.f[0].label ? '<span></span>' : ''}<span>Price</span><span>Sale price</span>
      ${edit.f.map((f, n) => (f.label ? `<span dir="ltr">${f.label}</span>` : '') + cell(f, n, 'price') + cell(f, n, 'sale')).join('')}</div>
      <div class="chips"><span>Discount</span> ${[10, 20, 25, 30, 50].map(p => btn('cut', `<bdi dir="ltr">${p}%</bdi>`, '', `data-k="${p}"`)).join('')}${btn('nosale', 'No discount')}</div>
      <p class="note" role="status">${note}</p>${pad(true)}
      <div class="acts">${btn('save', 'Save', 'main')}${btn('cancel', 'Cancel')}${btn('orig', 'Original price')}</div></div>`;
  }

  function key(k) {
    note = '';
    if (pin) {
      if (Date.now() < lockedUntil) { note = 'Wait 30 seconds and try again'; return; }
      pin.v = k === '⌫' ? pin.v.slice(0, -1) : pin.v + k;
      if (pin.v.length < 4) return;
      const v = pin.v; pin.v = '';
      if (pin.step === 'new') pin = { step: 'again', v: '', first: v };
      else if (pin.step === 'again') {
        if (v !== pin.first) { pin = { step: 'new', v: '' }; note = 'The PINs do not match. Try again.'; }
        else { cfg.pin = v; pin = null; stored('PIN saved'); }
      } else if (v === cfg.pin) { pin = null; fails = 0; }
      else { note = 'Wrong PIN'; if (++fails >= 5) { fails = 0; lockedUntil = Date.now() + 30000; note = 'Wait 30 seconds and try again'; } }
      return;
    }
    const f = edit.f[edit.n]; let v = edit.fresh ? '' : f[edit.w];
    edit.fresh = false;
    v = k === '⌫' ? v.slice(0, -1) : v + k;
    if (v === '.') v = '0.';
    if (/^\d{0,4}(\.\d{0,2})?$/.test(v)) f[edit.w] = v.replace(/^0+(?=\d)/, '');
  }
  function stored(ok) { note = save() ? ok : 'The change could not be saved on this device'; }
  function load(k, original) {
    edit = { k, n: 0, w: 'price', fresh: true, f: prices(k).map(f => ({ key: f.key, label: f.label, base: f.base,
      price: fmt(original ? f.base : f.price), sale: original || f.sale === null ? '' : fmt(f.sale) })) };
  }
  function commit() {
    for (const f of edit.f) {
      const p = parseFloat(f.price), s = parseFloat(f.sale);
      if (!(p > 0)) { note = 'Enter a price first'; return; }
      if (s >= p || s === 0) { note = 'The sale price must be lower than the price and above zero'; return; }
    }
    for (const f of edit.f) {
      const p = parseFloat(f.price), s = parseFloat(f.sale);
      if (p === f.base) delete cfg.price[f.key]; else cfg.price[f.key] = p;
      if (s > 0) cfg.sale[f.key] = s; else delete cfg.sale[f.key];
    }
    edit = null; stored('Saved');
  }

  el.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const { act, k, n, w } = b.dataset, wasSure = sure;
    sure = false; if (act !== 'key') note = '';
    if (act === 'key') key(k);
    else if (act === 'close') { close(); return onClose(); }
    else if (act === 'tab') { tab = k; el.querySelector('.body').scrollTop = 0; }
    else if (act === 'toggle') { if (shown(k)) cfg.off[k] = 1; else delete cfg.off[k]; stored(''); }
    else if (act === 'edit') load(k);
    else if (act === 'pick') { edit.n = +n; edit.w = w; edit.fresh = true; }
    else if (act === 'cut') { edit.f.forEach(f => { const p = parseFloat(f.price); if (p > 0) f.sale = fmt(Math.round(p * (100 - k)) / 100); }); edit.fresh = true; }
    else if (act === 'nosale') { edit.f.forEach(f => { f.sale = ''; }); edit.fresh = true; }
    else if (act === 'orig') load(edit.k, true);
    else if (act === 'cancel') edit = null;
    else if (act === 'save') commit();
    else if (act === 'idle') { cfg.idle = +k; stored('Saved'); }
    else if (act === 'pin') pin = { step: 'new', v: '' };
    else if (act === 'android') { app.androidSettings(); return; }
    else if (act === 'restore') { if (wasSure) { cfg.off = {}; cfg.price = {}; cfg.sale = {}; stored('All prices and items reset'); } else sure = true; }
    draw();
  });
  function open() { if (!el.hidden) return; pin = { step: cfg.pin ? 'ask' : 'new', v: '' }; edit = null; note = ''; sure = false; tab = TABS[0][0]; el.hidden = false; draw(); }
  function close() { el.hidden = true; el.innerHTML = ''; edit = null; pin = null; }

  return { idle, shown, prices, fmt, open, close, isOpen: () => !el.hidden, set onClose(f) { onClose = f; } };
})();
