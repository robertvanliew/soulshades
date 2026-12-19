/* Arrange tool, local dev server only. Lets the site owner show what they want:
   reorder, nudge, resize, hide, slide a photo in its frame, and leave notes.
   It never edits the site's code. Each change is saved to .arrange/layout.json,
   one record per page and screen type, for a developer to carry out.

   Blocks are stored by a CSS path from <body>, worked out from the page's
   original order, so reordering doesn't change what a path points to. */

const device = () => (innerWidth > 900 ? 'desktop' : innerWidth > 600 ? 'tablet' : 'phone');
const keyOf = () => `${location.pathname} (${device()})`;
const empty = () => ({ items: {}, orders: {} });
let key = keyOf(), state = empty(), history = [], sel = null, hover = null;
let on = sessionStorage.getItem('arrange') === '1', tool = 'order', saving;
const original = new Map(); // parent -> children as first seen
const styled = new Map();   // element -> the inline values we replaced, one by one (animations own the rest)

/* ── Paths ── */
const kids = p => original.get(p) ?? [...p.children];
function pathOf(el) {
  const out = [];
  for (let e = el; e && e !== document.body; e = e.parentElement) out.unshift(`${e.localName}:${kids(e.parentElement).indexOf(e)}`);
  return out.join('/');
}
function find(p) {
  let e = document.body;
  for (const part of p.split('/')) {
    const [tag, i] = part.split(':');
    e = e && kids(e)[+i];
    if (!e || e.localName !== tag) return null;
  }
  return e;
}
function label(el) {
  const tag = { img: 'Photo', video: 'Video', section: 'Section', footer: 'Footer', header: 'Header', nav: 'Menu', a: 'Link', button: 'Button', p: 'Text', ul: 'List', ol: 'List', li: 'List item', form: 'Form', figure: 'Figure', iframe: 'Player' }[el.localName] ?? (/^h\d$/.test(el.localName) ? 'Heading' : 'Box');
  const t = (el.getAttribute('alt') || el.getAttribute('aria-label') || (/^(section|header|div|article|form|li)$/.test(el.localName) && el.querySelector('h1,h2,h3,strong')?.textContent) || el.querySelector('.shot-cap')?.textContent || (el.querySelector('script') || el.localName === 'main' ? '' : el.textContent) || '').replace(/\s+/g, ' ').trim();
  return t ? `${tag}: ${t.slice(0, 34)}${t.length > 34 ? '…' : ''}` : tag;
}

/* ── Which block is under the pointer ── */
const area = r => r.width * r.height;
function chainAt(x, y) {
  const hits = document.elementsFromPoint(x, y).filter(e => e !== host && e !== document.body && e !== document.documentElement);
  if (!hits.length) return [];
  const media = hits.find(e => /^(img|video|iframe)$/.test(e.localName));
  const start = hits[0].matches('.lb-hit, .ss-hero-overlay, .ss-hero-orb, .ss-hero-content') && media ? media : hits[0];
  const full = document.documentElement.scrollHeight, chain = [];
  for (let e = start; e && e !== document.body; e = e.parentElement) {
    const r = e.getBoundingClientRect();
    if (e.matches('#root, main, svg *') || (r.height > full * 0.7 && r.height > innerHeight * 1.5) || r.width < 12 || r.height < 10) continue;
    const last = chain[0];
    if (last) { const b = last.getBoundingClientRect(); if (Math.abs(area(b) - area(r)) < area(r) * 0.01 && !/^(img|video)$/.test(last.localName)) { chain[0] = e; continue; } }
    chain.unshift(e);
  }
  if (media && !chain.includes(media)) chain.push(media);
  return chain;
}
let chain = [];

/* ── Applying the saved state to the page ── */
function style(el, props) {
  if (!styled.has(el)) styled.set(el, {});
  const was = styled.get(el);
  for (const k in props) { was[k] ??= [el.style.getPropertyValue(k), el.style.getPropertyPriority(k)]; el.style.setProperty(k, props[k], 'important'); }
}
function restore() {
  for (const [el, was] of styled) for (const k in was) if (was[k][0]) el.style.setProperty(k, ...was[k]); else el.style.removeProperty(k);
  styled.clear();
  for (const [p, list] of original) if (p.isConnected) reorder(p, list);
}
/* Moves nodes only within their own parent, so React keeps working. */
function reorder(p, list) { const now = [...p.children]; if (list.some((e, i) => now[i] !== e)) for (const e of list) if (e.parentElement === p) p.appendChild(e); }
function apply() {
  let missing = 0;
  for (const [p, o] of Object.entries(state.orders)) {
    const el = find(p); if (!el) { missing++; continue; }
    if (!original.has(el)) original.set(el, [...el.children]);
    const list = original.get(el); reorder(el, o.order.map(i => list[i]).filter(Boolean));
  }
  for (const [p, it] of Object.entries(state.items)) {
    const el = find(p); if (!el) { missing++; continue; }
    if (it.move) style(el, { translate: `${it.move.x}px ${it.move.y}px`, position: getComputedStyle(el).position === 'static' ? 'relative' : getComputedStyle(el).position, 'z-index': '30' });
    if (it.size) style(el, { width: `${it.size.w}px`, height: `${it.size.h}px`, 'max-width': 'none', 'min-height': '0', 'aspect-ratio': 'auto' });
    if (it.photo) style(el, { 'object-position': `${it.photo.x}% ${it.photo.y}%` });
    if (it.hidden) style(el, on ? { opacity: '0.18', filter: 'grayscale(1)' } : { display: 'none' });
  }
  draw();
  return missing;
}
const refresh = () => { restore(); return apply(); };

/* ── Saving ── */
const count = () => Object.keys(state.items).length + Object.keys(state.orders).length;
function save() {
  clearTimeout(saving); ui.status.textContent = 'Saving…';
  const k = key, value = count() ? { page: location.pathname, device: device(), screen: `${innerWidth}x${innerHeight}`, savedAt: new Date().toISOString(), ...structuredClone(state) } : null;
  saving = setTimeout(() => fetch('/__arrange', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key: k, value }) })
    .then(r => { if (!r.ok) throw 0; ui.status.textContent = count() ? `${count()} change${count() > 1 ? 's' : ''} saved` : 'No changes yet'; })
    .catch(() => { ui.status.textContent = 'Not saved. Is the dev server running?'; }), 200);
}
function change(fn) { history.push(JSON.stringify(state)); if (history.length > 100) history.shift(); fn(); clean(); refresh(); save(); panel(); }
function clean() { for (const [p, it] of Object.entries(state.items)) if (!it.move && !it.size && !it.photo && !it.hidden && !it.note) delete state.items[p]; }
function item(el) { const p = pathOf(el); const r = el.getBoundingClientRect(); return state.items[p] ??= { label: label(el), element: `${el.localName}${el.id ? `#${el.id}` : ''}${[...el.classList].map(c => `.${c}`).join('')}`, was: { x: Math.round(r.x), y: Math.round(r.y + scrollY), w: Math.round(r.width), h: Math.round(r.height) } }; }
const get = el => state.items[pathOf(el)];
async function load() {
  key = keyOf(); history = []; select(null); restore(); original.clear(); state = empty();
  const all = await fetch('/__arrange').then(r => r.json()).catch(() => ({}));
  if (all[key]) state = { items: all[key].items ?? {}, orders: all[key].orders ?? {} };
  ui.status.textContent = count() ? `${count()} change${count() > 1 ? 's' : ''} saved` : 'No changes yet';
  /* Parts of the page arrive late; keep trying for a few seconds. */
  panel();
  for (let i = 0; i < 20 && refresh(); i++) await new Promise(r => setTimeout(r, 400));
}

/* ── The tool's own interface ── */
const host = document.createElement('div');
host.style.cssText = 'position:fixed;inset:0;z-index:2147483647;pointer-events:none';
const root = host.attachShadow({ mode: 'open' });
root.innerHTML = `<style>
*{box-sizing:border-box;margin:0;font:500 14px/1.4 system-ui,sans-serif}
.bar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:min(760px,calc(100vw - 24px));padding:12px;border-radius:14px;background:#fff;color:#1b1b1b;box-shadow:0 12px 44px rgba(0,0,0,.45),0 0 0 1px rgba(0,0,0,.12);pointer-events:auto}
.bar.top{bottom:auto;top:12px}.bar.off{width:auto}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.row+.row,div.more{margin-top:10px}span.row{margin:0}
button{min-height:36px;padding:0 12px;border:1px solid #cfcfcf;border-radius:8px;background:#fff;color:#1b1b1b;cursor:pointer}
button:hover{background:#f1f1f1}button:disabled{opacity:.4;cursor:default}button:focus-visible,textarea:focus-visible{outline:2px solid #0b62d6;outline-offset:2px}
button[aria-pressed=true],.go{background:#0b62d6;border-color:#0b62d6;color:#fff}button[aria-pressed=true]:hover,.go:hover{background:#0953b6}
.sp{flex:1}.st{color:#555;font-weight:400}.crumbs button{min-height:30px;padding:0 9px;font-size:13px;max-width:230px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.hint{color:#444;font-weight:400}textarea{width:100%;height:44px;padding:8px 10px;border:1px solid #bbb;border-radius:8px;color:#111;background:#fff;resize:vertical;font-weight:400}
.box{position:fixed;display:none;border:2px solid #0b62d6;border-radius:3px;pointer-events:none}.hov{border:1px dashed #0b62d6;background:rgba(11,98,214,.08)}
.line{position:fixed;display:none;background:#e0262d;border-radius:3px;pointer-events:none}
.grip{position:absolute;right:-9px;bottom:-9px;width:18px;height:18px;border-radius:5px;border:2px solid #fff;background:#0b62d6;cursor:nwse-resize;pointer-events:auto;box-shadow:0 1px 5px rgba(0,0,0,.5);touch-action:none}
.pin{position:fixed;max-width:220px;padding:4px 8px;border-radius:6px;background:#ffd84a;color:#222;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none;box-shadow:0 1px 6px rgba(0,0,0,.4)}
[hidden]{display:none!important}</style>
<div class="box hov"></div><div class="box cur"><div class="grip" title="Drag to resize"></div></div><div class="line"></div><div class="pins"></div>
<div class="bar" role="region" aria-label="Arrange tool">
 <div class="row"><button data-a="toggle" class="go"></button><span class="more row"><button data-a="undo">Undo</button><button data-a="phone">Phone view</button><button data-a="reset">Start over</button><button data-a="dock" aria-label="Move this panel to the other edge">Move panel</button></span><span class="sp more"></span><span class="st more"></span></div>
 <div class="more"><div class="row crumbs"></div>
 <div class="row tools"><button data-t="order">Reorder</button><button data-t="move">Move freely</button><button data-t="photo">Slide photo in frame</button><button data-a="up">Earlier</button><button data-a="down">Later</button><button data-a="hide"></button><button data-a="clear">Undo this block</button></div>
 <div class="row"><span class="hint"></span></div>
 <div class="row note"><textarea aria-label="Note about this block" placeholder="What should change here? For example: make this bigger, change this wording, use another photo."></textarea></div></div>
</div>`;
const $ = s => root.querySelector(s);
const ui = { bar: $('.bar'), hov: $('.hov'), cur: $('.cur'), grip: $('.grip'), line: $('.line'), pins: $('.pins'), crumbs: $('.crumbs'), tools: $('.tools'), hint: $('.hint'), note: $('.note'), text: $('textarea'), status: $('.st') };
const isMedia = el => !!el && /^(img|video)$/.test(el.localName);

function place(box, el) {
  if (!el || !on || !el.isConnected) { box.style.display = 'none'; return; }
  const r = el.getBoundingClientRect();
  box.style.cssText = `display:block;left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px`;
}
function draw() {
  place(ui.hov, hover === sel ? null : hover); place(ui.cur, sel);
  ui.pins.replaceChildren(...(on ? Object.entries(state.items).filter(([, i]) => i.note).map(([p, i]) => {
    const el = find(p); if (!el) return ''; const r = el.getBoundingClientRect();
    const d = document.createElement('div'); d.className = 'pin'; d.textContent = i.note; d.style.left = `${Math.max(4, r.x + 6)}px`; d.style.top = `${r.y + 6}px`; return d;
  }) : []));
}
function panel() {
  ui.bar.classList.toggle('off', !on);
  root.querySelectorAll('.more').forEach(e => { e.hidden = !on; });
  $('[data-a=toggle]').textContent = on ? 'Done arranging' : 'Arrange this page';
  $('[data-a=undo]').disabled = !history.length; $('[data-a=reset]').disabled = !count();
  $('[data-a=phone]').hidden = device() === 'phone';
  ui.tools.hidden = ui.note.hidden = ui.crumbs.hidden = !sel;
  if (!sel) { ui.hint.textContent = 'Click any part of the page to pick it up. Double-click to pick something smaller inside it.'; return; }
  if (tool === 'photo' && !isMedia(sel)) tool = 'order';
  root.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tool));
  $('[data-t=photo]').hidden = !isMedia(sel);
  const it = get(sel), sib = siblings(sel), i = sib.indexOf(sel);
  $('[data-a=up]').disabled = i < 1; $('[data-a=down]').disabled = i < 0 || i === sib.length - 1;
  $('[data-a=hide]').textContent = it?.hidden ? 'Show again' : 'Remove'; $('[data-a=clear]').disabled = !it;
  ui.hint.textContent = { order: sib.length > 1 ? 'Drag it up, down or sideways. The red line shows where it will land.' : 'This one has nothing beside it to swap with. Pick a bigger block above, or use Move freely.', move: 'Drag it anywhere. Arrow keys nudge it; hold Shift for bigger steps.', photo: 'Drag to choose which part of the photo shows.' }[tool] + ' Drag the blue corner to resize.';
  ui.crumbs.replaceChildren(...chain.map(el => { const b = document.createElement('button'); b.textContent = label(el); b.setAttribute('aria-pressed', el === sel); b.onclick = () => select(el); b.onpointerenter = () => { hover = el; draw(); }; return b; }));
  if (root.activeElement !== ui.text) ui.text.value = it?.note ?? '';
}
function select(el) {
  if (root.activeElement === ui.text) ui.text.blur();
  sel = el; hover = null; draw(); panel();
}
const siblings = el => [...(el.parentElement?.children ?? [])].filter(e => { if (/^(script|style)$/.test(e.localName)) return false; const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; });
function putBefore(el, ref) { // ref null = last
  const p = el.parentElement;
  if (ref === el || ref === el.nextElementSibling) return;
  change(() => {
    if (!original.has(p)) original.set(p, [...p.children]);
    const list = original.get(p), now = [...p.children].filter(e => e !== el);
    now.splice(ref ? now.indexOf(ref) : now.length, 0, el);
    const order = now.map(e => list.indexOf(e)), k = pathOf(p);
    if (order.every((n, i) => n === i)) delete state.orders[k];
    else state.orders[k] = { parent: label(p), element: `${p.localName}${p.id ? `#${p.id}` : ''}${[...p.classList].map(c => `.${c}`).join('')}`, order, names: now.map(label) };
  });
}

root.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.t) { tool = b.dataset.t; return panel(); }
  const sib = sel ? siblings(sel) : [], i = sib.indexOf(sel);
  ({
    toggle() { on = !on; sessionStorage.setItem('arrange', on ? '1' : '0'); document.documentElement.style.cursor = ''; select(null); refresh(); },
    undo() { state = JSON.parse(history.pop()); refresh(); save(); panel(); },
    reset() { if (confirm('Clear every change and note on this page for this screen size?')) change(() => { state = empty(); }); },
    phone() { open(location.href, 'arrange-phone', 'width=390,height=844'); },
    dock() { ui.bar.classList.toggle('top'); },
    up() { putBefore(sel, sib[i - 1]); }, down() { putBefore(sel, sib[i + 2] ?? null); },
    hide() { change(() => { const it = item(sel); it.hidden = !it.hidden; }); },
    clear() { change(() => { delete state.items[pathOf(sel)]; }); },
  })[b.dataset.a]?.();
});
ui.text.addEventListener('change', () => { const el = sel, v = ui.text.value.trim(); if (el && v !== (get(el)?.note ?? '')) change(() => { item(el).note = v; }); });

/* ── Pointer work on the page ── */
const mine = e => e.composedPath().includes(host);
let drag = null;
const stop = e => { e.preventDefault(); e.stopImmediatePropagation(); };
for (const t of ['click', 'mousedown', 'mouseup', 'touchstart', 'submit', 'dragstart', 'auxclick', 'focusin'])
  addEventListener(t, e => { if (on && !mine(e)) { if (t === 'focusin') e.stopImmediatePropagation(); else if (t !== 'touchstart') stop(e); else e.stopImmediatePropagation(); } }, { capture: true, passive: false });

addEventListener('pointerdown', e => {
  if (!on || e.button) return;
  const grip = e.composedPath().includes(ui.grip);
  if (mine(e) && !grip) return;
  stop(e);
  if (grip) { const r = sel.getBoundingClientRect(); drag = { kind: 'size', el: sel, x: e.clientX, y: e.clientY, w: r.width, h: r.height }; return; }
  if (root.activeElement === ui.text) ui.text.blur();
  const c = chainAt(e.clientX, e.clientY); if (!c.length) return;
  const inside = sel && c.includes(sel);
  chain = c; if (!inside) select(c[0]); else panel();
  const it = get(sel);
  drag = { kind: tool, el: sel, x: e.clientX, y: e.clientY, move: it?.move ?? { x: 0, y: 0 }, pos: getComputedStyle(sel).objectPosition.split(' ').map(parseFloat) };
}, true);
addEventListener('dblclick', e => {
  if (!on || mine(e)) return; stop(e);
  chain = chainAt(e.clientX, e.clientY); const i = chain.indexOf(sel); select(chain[Math.min(i + 1, chain.length - 1)] ?? null);
}, true);
addEventListener('pointermove', e => {
  if (!on) return;
  if (!drag) { if (mine(e)) return; const c = chainAt(e.clientX, e.clientY); hover = sel && c.includes(sel) ? c[c.indexOf(sel) + 1] ?? null : c[0] ?? null; return draw(); }
  stop(e);
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.live && Math.hypot(dx, dy) < 5) return;
  drag.live = true; const el = drag.el;
  if (drag.kind === 'move') { drag.out = { x: Math.round(drag.move.x + dx), y: Math.round(drag.move.y + dy) }; style(el, { translate: `${drag.out.x}px ${drag.out.y}px`, 'z-index': '30', ...(getComputedStyle(el).position === 'static' ? { position: 'relative' } : {}) }); }
  if (drag.kind === 'size') { drag.out = { w: Math.max(24, Math.round(drag.w + dx)), h: Math.max(16, Math.round(drag.h + dy)) }; style(el, { width: `${drag.out.w}px`, height: `${drag.out.h}px`, 'max-width': 'none', 'min-height': '0', 'aspect-ratio': 'auto' }); }
  if (drag.kind === 'photo') {
    const r = el.getBoundingClientRect(), nw = el.naturalWidth || el.videoWidth, nh = el.naturalHeight || el.videoHeight;
    if (nw && nh) {
      const s = Math.max(r.width / nw, r.height / nh), ox = nw * s - r.width, oy = nh * s - r.height, cl = v => Math.round(Math.min(100, Math.max(0, v)) * 10) / 10;
      drag.out = { x: ox > 1 ? cl(drag.pos[0] - dx / ox * 100) : drag.pos[0], y: oy > 1 ? cl(drag.pos[1] - dy / oy * 100) : drag.pos[1] };
      style(el, { 'object-position': `${drag.out.x}% ${drag.out.y}%` });
    }
  }
  if (drag.kind === 'order') {
    style(el, { opacity: '0.45' });
    const edge = 70; if (e.clientY < edge) scrollBy(0, -18); else if (e.clientY > innerHeight - edge) scrollBy(0, 18);
    const sib = siblings(el).filter(s => s !== el); let best = null;
    for (const s of sib) {
      const r = s.getBoundingClientRect(), side = sib.some(o => o !== s && Math.abs(o.getBoundingClientRect().y - r.y) < 8) || Math.abs(el.getBoundingClientRect().y - r.y) < 8;
      for (const after of [false, true]) {
        const x = side ? (after ? r.right : r.left) : Math.min(Math.max(e.clientX, r.left), r.right), y = side ? Math.min(Math.max(e.clientY, r.top), r.bottom) : (after ? r.bottom : r.top);
        const d = Math.hypot(e.clientX - x, e.clientY - y);
        if (!best || d < best.d) best = { d, s, after, side, r };
      }
    }
    drag.best = best;
    if (best) { const { r, side, after } = best; ui.line.style.cssText = side ? `display:block;left:${(after ? r.right : r.left) - 2}px;top:${r.y}px;width:4px;height:${r.height}px` : `display:block;left:${r.x}px;top:${(after ? r.bottom : r.top) - 2}px;width:${r.width}px;height:4px`; }
  }
  draw();
}, true);
function end(e) {
  if (!drag) return; const d = drag; drag = null; ui.line.style.display = 'none';
  if (e?.type === 'pointercancel') return void refresh();
  if (!d.live) return;
  if (d.kind === 'order') { refresh(); if (d.best) { const { s, after } = d.best, list = [...s.parentElement.children].filter(c => c !== d.el); putBefore(d.el, after ? list[list.indexOf(s) + 1] ?? null : s); } return; }
  if (!d.out) return;
  /* Measure "was" from the untouched page, not from mid-drag. */
  refresh(); change(() => { item(d.el)[d.kind] = d.out; });
}
addEventListener('pointerup', e => { if (on && drag) { stop(e); end(e); } }, true);
addEventListener('pointercancel', end, true);
addEventListener('keydown', e => {
  if (!on || root.activeElement === ui.text) return;
  if ((e.ctrlKey || e.metaKey) && e.key === 'z') { stop(e); if (history.length) { state = JSON.parse(history.pop()); refresh(); save(); panel(); } return; }
  if (e.key === 'Escape' && !mine(e)) { stop(e); return select(null); }
  const a = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key];
  if (!a || !sel || tool !== 'move') return; stop(e);
  const n = e.shiftKey ? 10 : 1, el = sel;
  change(() => { const it = item(el), m = it.move ?? { x: 0, y: 0 }; it.move = { x: m.x + a[0] * n, y: m.y + a[1] * n }; });
}, true);
addEventListener('scroll', draw, { capture: true, passive: true });
addEventListener('resize', () => { if (keyOf() !== key) load(); else draw(); });
setInterval(() => { if (keyOf() !== key) load(); }, 600);

document.body.append(host);
panel();
if (document.readyState === 'complete') load(); else addEventListener('load', load);
