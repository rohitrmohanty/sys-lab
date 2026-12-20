(() => {
'use strict';

/* ---------- helpers ---------- */
const DAY = 864e5, INTERVALS = [0, 1, 3, 7, 14, 30], KEY = 'syslab.v1', MASTERED = 4;
const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const dayKey = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };

/* ---------- data ---------- */
const decks = (window.DECKS || []).map(d => {
  d.cards = d.cards.map(c => {
    const o = { tag: c[0], q: c[1], a: c[2], n: c[3] || '', x: c[4] || [] };
    o.id = d.id + ':' + hash(o.q); o.deck = d;
    o.typeable = o.a.length <= 80 && o.a.indexOf('\n') < 0;
    return o;
  });
  d.tags = [...new Set(d.cards.map(c => c.tag))];
  return d;
});
const deckById = id => decks.find(d => d.id === id);

/* ---------- storage ---------- */
let S = load();
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.cards) return s; } catch (e) {} return { cards: {}, days: {} }; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function bump() { const k = dayKey(); S.days[k] = (S.days[k] || 0) + 1; }
function record(id, ok) {
  const p = S.cards[id] || { b: 0, d: 0, s: 0, c: 0 };
  p.s++; if (ok) { p.c++; p.b = Math.min(5, p.b + 1); } else p.b = 0;
  p.d = Date.now() + INTERVALS[p.b] * DAY;
  S.cards[id] = p; bump(); save();
}
function streak() {
  let n = 0, t = Date.now();
  if (!S.days[dayKey(t)]) t -= DAY;
  while (S.days[dayKey(t)]) { n++; t -= DAY; }
  return n;
}
function deckStats(d) {
  const now = Date.now(); let m = 0, l = 0, n = 0, due = 0;
  d.cards.forEach(c => { const p = S.cards[c.id]; if (!p) { n++; return; } if (p.b >= MASTERED) m++; else l++; if (p.d <= now) due++; });
  return { m, l, n, due, total: d.cards.length };
}

/* ---------- answer checking ---------- */
function norm(s, d) { s = s.trim().replace(/\s+/g, ' ').replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/'/g, '"'); return d.ci ? s.toLowerCase() : s; }
function isCorrect(c, d, input) {
  const n = norm(input, d), all = [c.a, ...c.x];
  if (n && all.some(a => norm(a, d) === n)) return true;
  if (d.code && n) { const sq = x => x.replace(/\s+/g, ''); return all.some(a => sq(norm(a, d)) === sq(n)); }
  return false;
}

/* ---------- routing ---------- */
let keyHandler = null;
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (keyHandler) keyHandler(e);
});
const cfgs = {};
const cfgFor = d => cfgs[d.id] || (cfgs[d.id] = { tags: new Set(d.tags), n: 10 });

function route() {
  keyHandler = null; sess = null;
  const [r, a, b] = location.hash.replace(/^#\/?/, '').split('/');
  window.scrollTo(0, 0);
  if (r === 'deck' && deckById(a)) return deckView(deckById(a));
  if (r === 'play' && deckById(a)) return startSession(deckById(a), b || 'flash');
  if (r === 'browse' && deckById(a)) return browseView(deckById(a));
  if (r === 'subnet') return subnetView();
  if (r === 'map') return mapView();
  if (r === 'today') return startToday();
  if (r === 'settings') return settingsView();
  homeView();
}
window.addEventListener('hashchange', route);

/* ---------- home ---------- */
function homeView() {
  const now = Date.now();
  let mastered = 0, due = 0;
  decks.forEach(d => { const s = deckStats(d); mastered += s.m; due += s.due; });
  const today = S.days[dayKey()] || 0;
  app.innerHTML = `
    <h1>Drill the stuff you keep forgetting.</h1>
    <p class="sub">Spaced-repetition flashcards, quizzes and type-the-command practice for the terminal, the network and the cluster.</p>
    <div class="stats">
      <div class="stat"><b>${streak()}</b><span>day streak</span></div>
      <div class="stat"><b>${today}</b><span>answers today</span></div>
      <div class="stat"><b>${mastered}</b><span>cards mastered</span></div>
      <div class="stat"><b>${due}</b><span>due for review</span></div>
    </div>
    ${todayCard()}
    <h2>Decks</h2>
    <div class="grid">
      ${decks.map(d => { const s = deckStats(d); return `
        <a class="tile" href="#/deck/${d.id}">
          <div class="ico">${d.icon}</div><h3>${esc(d.title)}</h3><p>${esc(d.blurb)}</p>
          <div class="bar"><i class="m" style="width:${s.m / s.total * 100}%"></i><i style="width:${s.l / s.total * 100}%"></i></div>
          <div class="meta"><span>${s.m}/${s.total} mastered</span>${s.due ? `<span class="due">${s.due} due</span>` : ''}</div>
        </a>`; }).join('')}
      <a class="tile" href="#/subnet">
        <div class="ico">🧮</div><h3>Subnet Lab</h3><p>Endless generated drills: masks, CIDR, network and broadcast addresses, binary.</p>
        <div class="meta"><span>generated · never runs out</span></div>
      </a>
    </div>`;
}

/* ---------- deck page ---------- */
function deckView(d) {
  const cfg = cfgFor(d), s = deckStats(d);
  app.innerHTML = `
    <a href="#/">← all decks</a>
    <h1>${d.icon} ${esc(d.title)}</h1>
    <p class="sub">${esc(d.blurb)} · ${s.total} cards · ${s.m} mastered · ${s.l} learning · ${s.n} new${s.due ? ` · <b>${s.due} due</b>` : ''}</p>
    <h2>Topics</h2>
    <div class="chips" id="chips">${d.tags.map(t => `<button class="chip" data-t="${esc(t)}" aria-pressed="${cfg.tags.has(t)}">${esc(t)}</button>`).join('')}</div>
    <h2>Session length</h2>
    <div class="seg" id="len">${[10, 20, 0].map(n => `<button data-n="${n}" aria-pressed="${cfg.n === n}">${n || 'all'}</button>`).join('')}</div>
    <h2>Pick a mode</h2>
    <div class="modes">
      <button class="mode" data-m="flash"><b>🃏 Flashcards</b><span>See the prompt, recall, flip, grade yourself.</span></button>
      <button class="mode" data-m="quiz"><b>🔘 Multiple choice</b><span>Pick the right answer from four.</span></button>
      <button class="mode" data-m="type"><b>⌨️ Type it</b><span>Type the exact command or answer.</span></button>
      <button class="mode" data-m="browse"><b>📖 Cheat sheet</b><span>Browse and search every card.</span></button>
    </div>`;
  const chips = document.getElementById('chips');
  chips.onclick = e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const t = b.dataset.t;
    if (cfg.tags.has(t)) { if (cfg.tags.size > 1) cfg.tags.delete(t); } else cfg.tags.add(t);
    chips.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', cfg.tags.has(x.dataset.t)));
  };
  document.getElementById('len').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    cfg.n = +b.dataset.n;
    document.querySelectorAll('#len button').forEach(x => x.setAttribute('aria-pressed', +x.dataset.n === cfg.n));
  };
  app.querySelectorAll('.mode').forEach(b => b.onclick = () => {
    location.hash = b.dataset.m === 'browse' ? `#/browse/${d.id}` : `#/play/${d.id}/${b.dataset.m}`;
  });
}

/* ---------- sessions ---------- */
let sess = null;

function buildQueue(d, mode) {
  const cfg = cfgFor(d), now = Date.now();
  let pool = d.cards.filter(c => cfg.tags.has(c.tag));
  if (mode === 'type') pool = pool.filter(c => c.typeable);
  const due = pool.filter(c => S.cards[c.id] && S.cards[c.id].d <= now).sort((a, b) => S.cards[a.id].b - S.cards[b.id].b);
  const fresh = shuffle(pool.filter(c => !S.cards[c.id]));
  const rest = pool.filter(c => S.cards[c.id] && S.cards[c.id].d > now).sort((a, b) => S.cards[a.id].d - S.cards[b.id].d);
  let q = due.concat(fresh, rest);
  if (cfg.n > 0) q = q.slice(0, cfg.n);
  return shuffle(q);
}

function startSession(d, mode) {
  const queue = buildQueue(d, mode);
  if (!queue.length) { app.innerHTML = `<a href="#/deck/${d.id}">← back</a><p class="sub">No cards match those topics.</p>`; return; }
  sess = { d, mode, queue, i: 0, right: 0, wrong: 0, missed: [], retried: new Set(), total: queue.length };
  next();
}
function head() {
  const s = sess, pct = Math.round(s.i / s.queue.length * 100);
  return `<div class="sesshead"><a href="${s.today ? '#/' : '#/deck/' + s.d.id}" aria-label="Quit session">✕</a><div class="bar"><i style="width:${pct}%"></i></div><span>${Math.min(s.i + 1, s.queue.length)}/${s.queue.length}</span></div>`;
}
function grade(c, ok) {
  record(c.id, ok);
  if (ok) sess.right++;
  else { sess.wrong++; sess.missed.push(c); if (!sess.retried.has(c.id)) { sess.retried.add(c.id); sess.queue.push(c); } }
}
function advance() { sess.i++; next(); }
function next() {
  keyHandler = null;
  if (sess.i >= sess.queue.length) return summary();
  const c = sess.queue[sess.i];
  let m = sess.mode;
  if (m === 'today') { const p = S.cards[c.id]; m = !p ? 'flash' : (c.typeable && p.b >= 2 ? 'type' : 'quiz'); }
  ({ flash: renderFlash, quiz: renderQuiz, type: renderType }[m] || renderFlash)(c);
}
function bind(fns) { app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => fns[b.dataset.k] && fns[b.dataset.k]()); }
const answerBlock = c => `<div class="ans"><code>${esc(c.a)}</code>${c.x.length ? `<div class="alts">also: ${c.x.map(esc).join(' · ')}</div>` : ''}${c.n ? `<p class="note">${esc(c.n)}</p>` : ''}</div>`;

function renderFlash(c) {
  let flipped = false;
  const draw = () => {
    app.innerHTML = head() + `<div class="card"><div class="tag">${esc(c.tag)}</div><div class="q">${esc(c.q)}</div>${flipped ? answerBlock(c) : ''}</div>` +
      (flipped
        ? `<div class="row"><button class="btn bad" data-k="miss">Missed it<kbd>1</kbd></button><button class="btn good" data-k="hit">Got it<kbd>2</kbd></button></div>`
        : `<div class="row"><button class="btn primary" data-k="flip">Show answer<kbd>Space</kbd></button></div>`);
    bind({ flip, miss: () => { grade(c, false); advance(); }, hit: () => { grade(c, true); advance(); } });
  };
  const flip = () => { flipped = true; draw(); };
  keyHandler = e => {
    if (!flipped) { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flip(); } }
    else if (e.key === '1' || e.key === 'ArrowLeft') { grade(c, false); advance(); }
    else if (e.key === '2' || e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); grade(c, true); advance(); }
  };
  draw();
}

function distractors(d, c, n) {
  const bad = new Set([c.a, ...c.x]);
  const pool = d.cards.filter(o => !bad.has(o.a));
  const ordered = shuffle(pool.filter(o => o.tag === c.tag)).concat(shuffle(pool.filter(o => o.tag !== c.tag)));
  const seen = new Set(), out = [];
  for (const o of ordered) { if (seen.has(o.a)) continue; seen.add(o.a); out.push(o.a); if (out.length === n) break; }
  return out;
}

function renderQuiz(c) {
  const opts = shuffle([c.a, ...distractors(c.deck, c, 3)]);
  let done = false;
  app.innerHTML = head() + `<div class="card"><div class="tag">${esc(c.tag)}</div><div class="q">${esc(c.q)}</div></div>
    <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}"><kbd>${i + 1}</kbd><code>${esc(o)}</code></button>`).join('')}</div>
    <div id="fb"></div>`;
  const buttons = [...app.querySelectorAll('.opt')];
  const choose = i => {
    if (done || !buttons[i]) return; done = true;
    const ok = opts[i] === c.a;
    grade(c, ok);
    buttons.forEach((b, j) => { b.disabled = true; if (opts[j] === c.a) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
    document.getElementById('fb').innerHTML = `<div class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Correct' : 'Not quite'}</div>${c.n ? `<p class="note" style="margin-left:0">${esc(c.n)}</p>` : ''}<div class="row left"><button class="btn primary" data-k="next">Next<kbd>Enter</kbd></button></div>`;
    bind({ next: advance });
  };
  buttons.forEach((b, i) => b.onclick = () => choose(i));
  keyHandler = e => {
    if (!done && /^[1-4]$/.test(e.key)) choose(+e.key - 1);
    else if (done && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); advance(); }
  };
}

function renderType(c) {
  let checked = false;
  app.innerHTML = head() + `<div class="card"><div class="tag">${esc(c.tag)}</div><div class="q">${esc(c.q)}</div></div>
    <div class="typebox"><span class="prompt">$</span><input id="in" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer" placeholder="type your answer"></div>
    <div id="fb"></div>
    <div class="row left" id="acts"><button class="btn primary" data-k="check">Check<kbd>Enter</kbd></button><button class="btn" data-k="skip">I don't know</button></div>`;
  const input = document.getElementById('in'); input.focus();
  const reveal = ok => {
    checked = true; input.readOnly = true;
    grade(c, ok);
    document.getElementById('fb').innerHTML = `<div class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Correct' : 'Not quite'}</div>${answerBlock(c).replace('class="ans"', 'class="ans" style="text-align:left;margin-top:8px"')}`;
    document.getElementById('acts').innerHTML = `<button class="btn primary" data-k="next">Next<kbd>Enter</kbd></button>`;
    bind({ next: advance });
  };
  const check = () => reveal(isCorrect(c, c.deck, input.value));
  bind({ check: () => { if (!checked) check(); }, skip: () => { if (!checked) reveal(false); } });
  keyHandler = e => { if (e.key === 'Enter') { e.preventDefault(); checked ? advance() : check(); } };
}

function summary() {
  const s = sess, d = s.d, total = s.right + s.wrong, pct = total ? Math.round(s.right / total * 100) : 0;
  const uniq = [...new Map(s.missed.map(c => [c.id, c])).values()];
  keyHandler = e => { if (e.key === 'Enter') location.hash = location.hash === '#/play/' + d.id + '/' + s.mode ? '' : location.hash; };
  app.innerHTML = `<div class="summary"><h1>Session complete</h1><div class="score">${pct}%</div>
    <p class="sub">${s.right} correct · ${s.wrong} missed</p></div>
    ${uniq.length ? `<h2>Review these</h2><div class="missed">${uniq.map(c => `<div>${esc(c.q)}<code>${esc(c.a)}</code></div>`).join('')}</div>` : '<p class="sub" style="text-align:center">Clean run. 🎉</p>'}
    <div class="row"><button class="btn primary" data-k="again">Another round</button>${s.today ? '' : `<a class="btn" href="#/deck/${d.id}">Back to deck</a>`}<a class="btn" href="#/map">Map</a><a class="btn" href="#/">Home</a></div>`;
  keyHandler = null;
  bind({ again: () => (s.today ? startToday() : startSession(d, s.mode)) });
}

/* ---------- cheat sheet ---------- */
function browseView(d) {
  app.innerHTML = `<a href="#/deck/${d.id}">← ${esc(d.title)}</a><h1>${d.icon} ${esc(d.title)} cheat sheet</h1>
    <input id="f" type="search" placeholder="Filter…" aria-label="Filter cards" style="width:100%;margin-top:10px"><div class="list" id="l"></div>`;
  const l = document.getElementById('l');
  const draw = () => {
    const q = document.getElementById('f').value.toLowerCase();
    const rows = d.cards.filter(c => !q || (c.q + ' ' + c.a + ' ' + c.tag + ' ' + c.x.join(' ')).toLowerCase().includes(q));
    l.innerHTML = rows.map(c => `<div class="item"><div>${esc(c.q)}<small>${esc(c.tag)}${c.n ? ' · ' + esc(c.n) : ''}</small></div><div><code>${esc(c.a)}</code></div></div>`).join('') || '<div class="item">No matches.</div>';
  };
  document.getElementById('f').oninput = draw; draw();
}

/* ---------- subnet lab ---------- */
const ip2n = o => o.reduce((x, y) => x * 256 + y, 0);
const n2ip = n => [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255].join('.');
const maskN = p => p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0;
const randIp = () => pick([() => [10, rnd(0, 255), rnd(0, 255), rnd(1, 254)], () => [172, rnd(16, 31), rnd(0, 255), rnd(1, 254)], () => [192, 168, rnd(0, 255), rnd(1, 254)]])();

function genSubnet(level) {
  const t = pick(['mask', 'cidr', 'hosts', 'net', 'bcast', 'first', 'bin']);
  let p = level === 'easy' ? pick([8, 16, 24]) : rnd(16, 30);
  if (t === 'hosts') p = level === 'easy' ? rnd(24, 30) : rnd(16, 30);
  const ipo = randIp(), ipn = ip2n(ipo), m = maskN(p), net = (ipn & m) >>> 0, bc = (net | (~m >>> 0)) >>> 0;
  const ipS = ipo.join('.');
  switch (t) {
    case 'mask': return { q: `Netmask for /${p}?`, a: [n2ip(m)], why: `/${p} = ${p} one-bits then ${32 - p} zero-bits → ${n2ip(m)}` };
    case 'cidr': return { q: `CIDR prefix length for netmask ${n2ip(m)}?`, a: [String(p)], why: `${n2ip(m)} has ${p} leading one-bits → /${p}`, hint: 'e.g. 24 or /24' };
    case 'hosts': return { q: `Usable hosts in a /${p}?`, a: [String(Math.pow(2, 32 - p) - 2)], why: `2^${32 - p} − 2 = ${Math.pow(2, 32 - p) - 2} (minus network and broadcast)` };
    case 'net': return { q: `Network address of ${ipS}/${p}?`, a: [n2ip(net)], why: `${ipS} AND ${n2ip(m)} = ${n2ip(net)}` };
    case 'bcast': return { q: `Broadcast address of ${ipS}/${p}?`, a: [n2ip(bc)], why: `Network ${n2ip(net)} with the last ${32 - p} bits set to 1 → ${n2ip(bc)}` };
    case 'first': return { q: `First usable host in ${ipS}/${p}?`, a: [n2ip(net + 1)], why: `Network address ${n2ip(net)} + 1 = ${n2ip(net + 1)}` };
    default: {
      const v = level === 'easy' ? pick([1, 2, 4, 8, 16, 32, 64, 128, 192, 224, 240, 255]) : rnd(0, 255);
      const bin = v.toString(2).padStart(8, '0');
      const why = `Place values 128 64 32 16 8 4 2 1 → ${bin} = ${v}`;
      return Math.random() < 0.5
        ? { q: `Convert ${v} to 8-bit binary`, a: [bin], why, strip: true }
        : { q: `Convert ${bin} to decimal`, a: [String(v)], why };
    }
  }
}

function subnetView() {
  let level = 'easy', score = 0, tries = 0, run = 0, best = 0, cur = null, checked = false;
  app.innerHTML = `<a href="#/">← all decks</a><h1>🧮 Subnet Lab</h1><p class="sub">Generated questions, so you can drill as long as you like.</p>
    <div class="seg" id="lv"><button data-l="easy" aria-pressed="true">easy</button><button data-l="hard" aria-pressed="false">harder</button></div>
    <div id="stage" style="margin-top:18px"></div>`;
  document.getElementById('lv').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; level = b.dataset.l;
    document.querySelectorAll('#lv button').forEach(x => x.setAttribute('aria-pressed', x.dataset.l === level));
    nextQ();
  };
  const stage = document.getElementById('stage');
  const nextQ = () => {
    cur = genSubnet(level); checked = false;
    stage.innerHTML = `<div class="sesshead"><span>score ${score}/${tries}</span><span>streak ${run}</span><span>best ${best}</span></div>
      <div class="card"><div class="tag">subnet</div><div class="q">${esc(cur.q)}</div></div>
      <div class="typebox"><span class="prompt">&gt;</span><input id="in" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer" placeholder="${esc(cur.hint || 'your answer')}"></div>
      <div id="fb"></div>
      <div class="row left" id="acts"><button class="btn primary" data-k="check">Check<kbd>Enter</kbd></button><button class="btn" data-k="skip">Show me</button></div>`;
    document.getElementById('in').focus();
    bind({ check, skip: () => { if (!checked) reveal(false); } });
  };
  const clean = s => s.trim().replace(/^\//, '').replace(/,/g, '').replace(/\s+/g, '');
  const reveal = ok => {
    checked = true; tries++; if (ok) { score++; run++; best = Math.max(best, run); } else run = 0;
    bump(); save();
    document.getElementById('in').readOnly = true;
    document.getElementById('fb').innerHTML = `<div class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Correct' : 'Answer: ' + esc(cur.a[0])}</div><div class="why">${esc(cur.why)}</div>`;
    document.getElementById('acts').innerHTML = `<button class="btn primary" data-k="next">Next<kbd>Enter</kbd></button>`;
    bind({ next: nextQ });
  };
  const check = () => {
    if (checked) return;
    const v = clean(document.getElementById('in').value);
    const trim = s => s.replace(/^0+(?=.)/, '');
    reveal(cur.strip ? trim(v) === trim(cur.a[0]) : v === cur.a[0]);
  };
  keyHandler = e => { if (e.key === 'Enter') { e.preventDefault(); checked ? nextQ() : check(); } };
  nextQ();
}

/* ---------- settings ---------- */
function settingsView() {
  const total = Object.keys(S.cards).length, answers = Object.values(S.days).reduce((a, b) => a + b, 0);
  app.innerHTML = `<a href="#/">← all decks</a><h1>Your progress</h1>
    <p class="sub">Stored in this browser's localStorage. Nothing is sent anywhere. ${total} cards seen · ${answers} answers all-time.</p>
    <div class="row left">
      <button class="btn" data-k="export">Export JSON</button>
      <label class="btn">Import JSON<input type="file" id="imp" accept="application/json" hidden></label>
      <button class="btn danger" data-k="reset">Reset everything</button>
    </div><p class="hint" id="msg"></p>`;
  const msg = t => document.getElementById('msg').textContent = t;
  bind({
    export: () => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }));
      const a = document.createElement('a'); a.href = url; a.download = 'syslab-progress.json'; a.click(); URL.revokeObjectURL(url);
    },
    reset: () => { if (confirm('Delete all progress? This cannot be undone.')) { S = { cards: {}, days: {} }; save(); msg('Progress cleared.'); } }
  });
  document.getElementById('imp').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { try { const j = JSON.parse(r.result); if (!j.cards || !j.days) throw 0; S = j; save(); msg('Imported.'); } catch (x) { msg('That file is not a SysLab export.'); } };
    r.readAsText(f);
  };
}


/* ---------- the map (stations, prerequisites, Today) ---------- */
const STATIONS = [];
(window.PATH ? window.PATH.lines : []).forEach(line => {
  const d = deckById(line.deck); if (!d) return;
  line.stations.forEach((st, i) => {
    STATIONS.push({ key: line.deck + ':' + st.t, line, deck: d, tag: st.t, title: st.title, n: i + 1,
      needs: (i ? [line.deck + ':' + line.stations[i - 1].t] : []).concat(st.needs || []) });
  });
});
const stationByKey = k => STATIONS.find(s => s.key === k);
const stationCards = st => st.deck.cards.filter(c => c.tag === st.tag);
function stationProgress(st) {
  const cs = stationCards(st); let strong = 0, seen = 0;
  cs.forEach(c => { const p = S.cards[c.id]; if (p) { seen++; if (p.b >= 3) strong++; } });
  return { total: cs.length, strong, seen };
}
const passed = st => { const p = stationProgress(st); return p.total > 0 && p.strong / p.total >= 0.8; };
const unlocked = st => st.needs.every(k => { const n = stationByKey(k); return !n || passed(n); });
const stationState = st => passed(st) ? 'passed' : !unlocked(st) ? 'locked' : stationProgress(st).seen ? 'learning' : 'ready';

function todayPlan() {
  const now = Date.now(), all = [];
  decks.forEach(d => d.cards.forEach(c => all.push(c)));
  const due = all.filter(c => S.cards[c.id] && S.cards[c.id].d <= now).sort((a, b) => S.cards[a.id].b - S.cards[b.id].b);
  const reviews = due.slice(0, 25);
  const fresh = [];
  STATIONS.forEach(st => { if (unlocked(st) && !passed(st)) stationCards(st).forEach(c => { if (!S.cards[c.id]) fresh.push(c); }); });
  const room = due.length > 25 ? 3 : 10;
  return { reviews, fresh: fresh.slice(0, room), dueTotal: due.length, freshTotal: fresh.length };
}
function startToday() {
  const p = todayPlan(), queue = shuffle(p.reviews.concat(p.fresh));
  if (!queue.length) { app.innerHTML = '<a href="#/">← home</a><h1>All caught up</h1><p class="sub">Nothing is due and no new stations are open. Pass more stations on the <a href="#/map">map</a> or practise any deck freely.</p>'; return; }
  sess = { d: queue[0].deck, today: true, mode: 'today', queue, i: 0, right: 0, wrong: 0, missed: [], retried: new Set(), total: queue.length };
  next();
}
function todayCard() {
  const p = todayPlan(), n = p.reviews.length + p.fresh.length;
  return `<h2>Today</h2><div class="today"><div><b>${p.dueTotal}</b> due for review · <b>${p.fresh.length}</b> new from open stations<div class="hint">New cards come as a quick look first, then come back as questions: multiple choice at first, typing once you've got them twice.</div></div>
    <div class="row"><a class="btn primary" href="#/today">${n ? 'Start today (' + n + ')' : 'Nothing due'}</a><a class="btn" href="#/map">Open the map</a></div></div>`;
}

function mapView() {
  const open = STATIONS.filter(s => stationState(s) === 'ready' || stationState(s) === 'learning').length;
  const done = STATIONS.filter(passed).length;
  app.innerHTML = `<a href="#/">← home</a><h1>The map</h1>
    <p class="sub">${done} of ${STATIONS.length} stations passed · ${open} open. A station is passed once 80% of its cards are strong (answered right on 3 reviews running). Each station needs the one before it on its line, and some need a station on another line.</p>
    <div class="legend"><span><i class="dot passed"></i>passed</span><span><i class="dot learning"></i>learning</span><span><i class="dot ready"></i>ready</span><span><i class="dot locked"></i>locked</span></div>
    ${window.PATH.lines.map(line => { const d = deckById(line.deck); if (!d) return ''; return `
      <div class="line" style="--c:${line.color}"><div class="lname"><span class="lcode">${esc(line.code)}</span>${esc(d.title)}</div>
      <div class="track">${STATIONS.filter(s => s.line === line).map(st => { const state = stationState(st), p = stationProgress(st);
        const need = st.needs.map(stationByKey).filter(n => n && !passed(n)).map(n => n.line.code + n.n);
        return `<button class="stn ${state}" data-k="${esc(st.key)}" aria-label="${esc(st.title)}, ${state}"><span class="dot ${state}">${state === 'passed' ? '✓' : esc(line.code) + st.n}</span><b>${esc(st.title)}</b><small>${state === 'locked' ? 'needs ' + need.join(', ') : p.strong + '/' + p.total + ' strong'}</small></button>`; }).join('')}</div></div>`; }).join('')}`;
  app.querySelectorAll('.stn').forEach(b => b.onclick = () => {
    const st = stationByKey(b.dataset.k), cfg = cfgFor(st.deck);
    cfg.tags = new Set([st.tag]); cfg.n = 0; location.hash = '#/deck/' + st.deck.id;
  });
}

route();
})();
