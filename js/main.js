(() => {
'use strict';

/* ---------- helpers ---------- */
const DAY = 864e5, INTERVALS = [0, 1, 3, 7, 14, 30], KEY = 'syslab.v1';
const SLOW = { type: 10000, tap: 5000, reverse: 5000 };
const app = document.getElementById('app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const uniq = cs => [...new Map(cs.map(c => [c.id, c])).values()];
const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const dayKey = (t = Date.now()) => { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const secs = ms => (ms / 1000).toFixed(1) + 's';

/* ---------- data ---------- */
const TOME = window.TOME || { parts: [], chapters: [], bosses: [], repo: '' };
const decks = (window.DECKS || []).map(d => {
  d.cards = d.cards.map(c => {
    const o = { tag: c[0], q: c[1], a: c[2], n: c[3] || '', x: c[4] || [], f: Array.isArray(c[5]) ? c[5] : (c[5] && c[5].only) || [], closed: !!(c[5] && c[5].only), not: (c[5] && c[5].not) || [] };
    o.id = d.id + ':' + hash(o.q); o.deck = d;
    o.typeable = o.a.length <= 80 && o.a.indexOf('\n') < 0;
    return o;
  });
  d.tags = [...new Set(d.cards.map(c => c.tag))];
  return d;
});
const deckById = id => decks.find(d => d.id === id);
const chapterById = id => TOME.chapters.find(c => c.id === id);
const skillById = id => { for (const c of TOME.chapters) for (const s of c.skills) if (s.id === id) return { ch: c, s }; return null; };
const keyCards = {};
decks.forEach(d => d.cards.forEach(c => (keyCards[d.id + ':' + c.tag] = keyCards[d.id + ':' + c.tag] || []).push(c)));
const usedBy = {};
TOME.chapters.forEach(ch => ch.skills.forEach(s => s.prep.forEach(k => (usedBy[k] = usedBy[k] || []).push({ ch, s }))));
const keyTitle = k => { const [d, t] = k.split(':'); const dk = deckById(d); return (dk ? dk.title : d) + ' · ' + t; };
const skillCards = s => uniq(s.prep.concat(['flame:' + s.id, 'stars:' + s.id]).flatMap(k => keyCards[k] || []));
const chapterCards = ch => uniq(ch.skills.flatMap(skillCards));

function scopeCards(scope) {
  const p = scope.split(':');
  if (p[0] === 'ch') { const c = chapterById(p[1]); return c ? chapterCards(c) : []; }
  if (p[0] === 'sk') { const r = skillById(p[1]); return r ? skillCards(r.s) : []; }
  if (p[0] === 'dk') { const d = deckById(p[1]); return d ? d.cards : []; }
  if (p[0] === 'tg') return keyCards[p[1] + ':' + p[2]] || [];
  return [];
}
const scopeLabel = scope => { const p = scope.split(':'); if (p[0] === 'ch') return (chapterById(p[1]) || {}).title; if (p[0] === 'dk') return (deckById(p[1]) || {}).title; if (p[0] === 'sk') return (skillById(p[1]) || { s: {} }).s.title; return keyTitle(p[1] + ':' + p[2]); };

/* ---------- storage and strength ---------- */
let S = load();
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.cards) return s; } catch (e) {} return { cards: {}, days: {} }; }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
function bump() { const k = dayKey(); S.days[k] = (S.days[k] || 0) + 1; }
// Strong: last four answers right and quick. Weak: a miss in the last two. Otherwise shaky. Never answered: new.
function cstat(c) {
  const p = S.cards[c.id]; if (!p) return 'new';
  const h = p.h || [];
  if (h.length >= 4 && h.slice(-4).every(x => x === 'r')) return 'strong';
  if (h.slice(-2).includes('w')) return 'weak';
  return 'shaky';
}
function record(c, ok, ms, mode) {
  const now = Date.now(), p = S.cards[c.id] || { b: 0, d: 0, s: 0, c: 0, h: [] };
  p.h = p.h || [];
  const slow = ok && !!SLOW[mode] && ms > SLOW[mode];
  p.s++; if (ok) p.c++;
  p.h = p.h.concat(!ok ? 'w' : slow ? 's' : 'r').slice(-6);
  if (!ok) p.b = 0;
  else if (!slow && p.d <= now) p.b = Math.min(5, p.b + 1);   // right, quick and due: move out. Early or slow: keep the gap.
  if (!ok || p.d <= now) p.d = now + INTERVALS[p.b] * DAY;
  S.cards[c.id] = p; bump(); save();
  return slow;
}
function streak() { let n = 0, t = Date.now(); if (!S.days[dayKey(t)]) t -= DAY; while (S.days[dayKey(t)]) { n++; t -= DAY; } return n; }
function setStats(cards) {
  const now = Date.now(), r = { strong: 0, shaky: 0, weak: 0, fresh: 0, due: 0, total: cards.length };
  cards.forEach(c => { const k = cstat(c); if (k === 'new') r.fresh++; else r[k]++; const p = S.cards[c.id]; if (p && p.d <= now) r.due++; });
  return r;
}
const barHtml = st => `<div class="bar"><i class="g" style="width:${st.total ? st.strong / st.total * 100 : 0}%"></i><i style="width:${st.total ? (st.shaky + st.weak) / st.total * 100 : 0}%"></i></div>`;

/* ---------- answer checking ---------- */
function norm(s, d) { s = s.trim().replace(/\s+/g, ' ').replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/'/g, '"'); return d.ci ? s.toLowerCase() : s; }
function isCorrect(c, input) {
  const d = c.deck, n = norm(input, d), all = [c.a, ...c.x];
  if (n && all.some(a => norm(a, d) === n)) return true;
  if (d.code && n) { const sq = x => x.replace(/\s+/g, ''); return all.some(a => sq(norm(a, d)) === sq(n)); }
  return false;
}

/* ---------- routing ---------- */
let keyHandler = null, sess = null;
document.addEventListener('keydown', e => { if (!e.metaKey && !e.ctrlKey && !e.altKey && keyHandler) keyHandler(e); });
const trainCfg = { scopes: new Set(TOME.chapters.map(c => 'ch:' + c.id)), n: 10 };
function practice(scope) { trainCfg.scopes = new Set([scope]); location.hash = '#/train'; }

function route() {
  keyHandler = null; sess = null;
  const [r, a] = location.hash.replace(/^#\/?/, '').split('/');
  window.scrollTo(0, 0);
  if (r === 'ch' && chapterById(a.split('#')[0])) return chapterView(chapterById(a.split('#')[0]));
  if (r === 'deck' && deckById(a)) return deckView(deckById(a));
  if (r === 'train') return trainView();
  if (r === 'play') return startFree(a || 'tap');
  if (r === 'today') return startToday();
  if (r === 'subnet') return subnetView();
  if (r === 'settings') return settingsView();
  homeView();
}
window.addEventListener('hashchange', route);
function bindPractice() { app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => practice(b.dataset.p)); }

/* ---------- home: contents ---------- */
function homeView() {
  const all = uniq(decks.flatMap(d => d.cards)), st = setStats(all);
  let n = 0;
  const rows = ch => { n++; const s = setStats(chapterCards(ch)); return `<li><a class="toc-row" href="#/ch/${ch.id}"><span class="num">${n}</span><span><b>${esc(ch.title)}</b><small>${esc(ch.why)}</small></span><span class="pg">${s.strong}/${s.total} strong${barHtml(s)}</span></a></li>`; };
  const part = p => `<h2>${esc(p.title)}</h2><p class="sub">${esc(p.why)}</p><ol class="toc">${TOME.chapters.filter(c => c.part === p.id).map(rows).join('')}</ol>` +
    TOME.bosses.filter(b => b.phase === p.id).map(b => `<div class="boss"><b>${esc(b.title)}</b>${esc(b.do)}</div>`).join('');
  app.innerHTML = `
    <div class="crumb">Companion to the Lands Between Lab</div>
    <h1>The Lands Between Tome</h1>
    <p class="sub">Everything you need to know before each skill in the lab, and for the cronjobs, Flink jobs, services and BFFs that run on it. A reference you can read and a trainer you can practise with.</p>
    <div class="stats">
      <div class="stat"><b>${streak()}</b><span>day streak</span></div>
      <div class="stat"><b>${S.days[dayKey()] || 0}</b><span>answers today</span></div>
      <div class="stat"><b>${st.strong}</b><span>of ${st.total} strong</span></div>
      <div class="stat"><b>${st.due}</b><span>due for review</span></div>
    </div>
    <div class="mapwrap">${window.tomeMap(TOME, ch => setStats(chapterCards(ch)))}</div>
    <p class="hint" style="text-align:center">Tap a place to open its chapter. Gold is strong, dim is new.</p>
    ${todayCard()}
    ${TOME.parts.map(part).join('')}
    <h2>Appendix: the decks</h2><p class="sub">The same cards sorted by tool. Useful when you want to read or practise one subject on its own.</p>
    <ol class="toc">${decks.map(d => { const s = setStats(d.cards); return `<li><a class="toc-row" href="#/deck/${d.id}"><span class="num">${d.icon}</span><span><b>${esc(d.title)}</b><small>${esc(d.blurb)}</small></span><span class="pg">${s.strong}/${s.total} strong${barHtml(s)}</span></a></li>`; }).join('')}
      <li><a class="toc-row" href="#/subnet"><span class="num">🧮</span><span><b>Subnet Lab</b><small>Endless generated drills: masks, CIDR, network and broadcast addresses, binary.</small></span><span class="pg">generated</span></a></li></ol>`;
  bindTodayHome();
}

/* ---------- chapter ---------- */
function refList(cards) {
  return `<div class="list">${cards.map(c => `<div class="item"><div><span class="dot ${cstat(c)}"></span>${esc(c.q)}${c.n ? `<small>${esc(c.n)}</small>` : ''}</div><div><code>${esc(c.a)}</code>${c.x.length ? `<small>also: ${c.x.map(esc).join(' · ')}</small>` : ''}</div></div>`).join('')}</div>`;
}
function applyTheme() {
  const v = S.view || 'golden';
  document.body.classList.toggle('flame', v === 'flame'); document.body.classList.toggle('stars', v === 'stars');
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.body).getPropertyValue('--bg').trim() || '#0b0804';
  document.querySelectorAll('.viewbar button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v));
}
function setView(v) { S.view = v; save(); applyTheme(); if (/^#?\/?$|^#\/(ch\/.*)?$/.test(location.hash)) route(); }
const LAB_SITE = 'https://rohitrmohanty.github.io/lands-between-lab/';
const VIEWS = [['golden', 'Golden Order', 'Build it'], ['flame', 'Frenzied Flame', 'Attack it'], ['stars', 'Age of Stars', 'Catch it']];
function skillBody(s, v) {
  const line = (k, t) => `<p><b class="k">${k}</b> ${esc(t)}</p>`;
  if (v === 'flame') {
    const a = s.attack; if (!a) return '<p class="hint">No attack surface recorded.</p>';
    return `<p><span class="chip surf ${esc(a.surface)}">${esc(a.surface)} surface</span></p>${line('Why', a.why)}${line('Try', a.try)}${line('Fix', a.fix)}`;
  }
  if (v === 'stars') {
    const d = s.defend; if (!d) return '<p class="hint">Nothing to catch: this skill has no attack surface.</p>';
    return `${line('Signal', d.signal)}${line('Alert', d.alert)}${line('Respond', d.respond)}`;
  }
  return `${s.why ? `<p class="why">${esc(s.why)}</p>` : ''}<p>${esc(s.do)}</p><p class="proof"><b>Proof</b> ${esc(s.proof)}</p>${s.break ? `<p class="proof"><b>Break it</b> ${esc(s.break)}</p>` : ''}`;
}
function chapterView(ch) {
  const v = S.view || 'golden';
  const i = TOME.chapters.indexOf(ch), prev = TOME.chapters[i - 1], nxt = TOME.chapters[i + 1], cs = chapterCards(ch), st = setStats(cs);
  app.innerHTML = `
    <a class="crumb" href="#/">← Contents</a>
    <h1>${i + 1}. ${esc(ch.title)}</h1>
    <p class="sub">${esc(ch.why)}${ch.aws ? ` <i>Cloud twin: ${esc(ch.aws)}.</i>` : ''}</p>
    <div class="row left" style="margin-top:0"><button class="btn primary" data-p="ch:${ch.id}">Practise this chapter (${cs.length})</button>${ch.file ? `<a class="btn" href="${LAB_SITE}#${esc(ch.id)}${v === 'golden' ? '' : '-' + (v === 'flame' ? 'flame' : 'stars')}" target="_blank" rel="noopener">Open in the lab: ${esc(VIEWS.find(x => x[0] === v)[1])}</a><a class="btn" href="${esc(TOME.repo)}/blob/main/${esc(ch.file)}" target="_blank" rel="noopener">Edit skills (GitHub)</a>` : ''}</div>
    <p class="hint">${st.strong} strong · ${st.shaky + st.weak} learning · ${st.fresh} new. Each skill lists what to know first. Open a topic to read its cards.</p>
    <div class="chips views" role="group" aria-label="View">${VIEWS.map(x => `<button class="chip" data-v="${x[0]}" aria-pressed="${x[0] === v}">${x[1]} <small>${x[2]}</small></button>`).join('')}</div>
    <p class="hint">${v === 'golden' ? 'Build it: why it matters, what to do, how to prove it and how to break it.' : v === 'flame' ? 'The same skill from an attacker’s side. Probe only machines and networks you own.' : 'How you would see that attack and what to do first.'}</p>
    ${ch.skills.map((s, j) => `
      <section class="skill" id="${esc(s.id)}">
        <header><h3>${i + 1}.${j + 1} ${esc(s.title)}</h3><span class="sid">${esc(s.id)}</span></header>
        ${skillBody(s, v)}
        ${v !== 'golden' ? '' : s.prep.map(k => { const cc = keyCards[k] || [], ss = setStats(cc); return `<details><summary>Know first: ${esc(keyTitle(k))}<small>${ss.strong}/${ss.total} strong</small></summary>${refList(cc)}</details>`; }).join('')}
        <div class="row left">${v === 'golden' ? `<button class="btn small" data-p="sk:${esc(s.id)}">Practise this skill (${skillCards(s).length})</button>` : (keyCards[(v === 'flame' ? 'flame:' : 'stars:') + s.id] || []).length ? `<button class="btn small" data-p="tg:${v === 'flame' ? 'flame' : 'stars'}:${esc(s.id)}">Practise ${v === 'flame' ? 'attacks' : 'alerts'} (${keyCards[(v === 'flame' ? 'flame:' : 'stars:') + s.id].length})</button>` : ''}</div>
      </section>`).join('')}
    <div class="row" style="justify-content:space-between">${prev ? `<a class="btn" href="#/ch/${prev.id}">← ${esc(prev.title)}</a>` : '<span></span>'}${nxt ? `<a class="btn" href="#/ch/${nxt.id}">${esc(nxt.title)} →</a>` : ''}</div>`;
  bindPractice();
  app.querySelectorAll('.views .chip').forEach(b => b.onclick = () => setView(b.dataset.v));
}

/* ---------- deck reference ---------- */
function deckView(d) {
  const st = setStats(d.cards);
  app.innerHTML = `
    <a class="crumb" href="#/">← Contents</a>
    <h1>${d.icon} ${esc(d.title)}</h1>
    <p class="sub">${esc(d.blurb)} · ${d.cards.length} cards · ${st.strong} strong</p>
    <div class="row left" style="margin-top:0"><button class="btn primary" data-p="dk:${d.id}">Practise this deck</button></div>
    <input id="f" type="search" placeholder="Filter this deck…" aria-label="Filter cards" style="width:100%;margin-top:14px">
    <div id="secs">${d.tags.map(t => { const k = d.id + ':' + t, u = usedBy[k] || [], seen = new Set();
      return `<section data-t="${esc(t)}"><h2>${esc(t)}</h2>
        ${u.length ? `<p class="used">Used by: ${u.filter(x => !seen.has(x.s.id) && seen.add(x.s.id)).map(x => `<a href="#/ch/${x.ch.id}">${esc(x.s.id)}</a>`).join(', ')}</p>` : ''}
        <div class="list">${d.cards.filter(c => c.tag === t).map(c => `<div class="item" data-s="${esc((c.q + ' ' + c.a + ' ' + c.x.join(' ') + ' ' + c.n).toLowerCase())}"><div><span class="dot ${cstat(c)}"></span>${esc(c.q)}${c.n ? `<small>${esc(c.n)}</small>` : ''}</div><div><code>${esc(c.a)}</code>${c.x.length ? `<small>also: ${c.x.map(esc).join(' · ')}</small>` : ''}</div></div>`).join('')}</div>
        <div class="row left" style="margin-top:8px"><button class="btn small" data-p="tg:${esc(k)}">Practise ${esc(t)}</button></div></section>`; }).join('')}</div>`;
  document.getElementById('f').oninput = e => {
    const q = e.target.value.toLowerCase();
    app.querySelectorAll('#secs section').forEach(sec => {
      let any = false;
      sec.querySelectorAll('.item').forEach(it => { const hit = !q || it.dataset.s.includes(q); it.hidden = !hit; any = any || hit; });
      sec.hidden = !any;
    });
  };
  bindPractice();
}

/* ---------- Today ---------- */
// Today works on a focus: everything, one part, one chapter or one deck. Chips on the Practice page can set it too.
let todayScopes = null;
const FOCUS_LABEL = { all: 'Everything, in lab order' };
function focusScopes(f) {
  f = f || S.focus || 'all';
  if (f === 'all') return null;
  if (f.startsWith('part:')) return TOME.chapters.filter(c => String(c.part) === f.slice(5)).map(c => 'ch:' + c.id);
  return [f];
}
function focusName(f) {
  f = f || S.focus || 'all';
  if (f.startsWith('part:')) { const p = TOME.parts.find(x => String(x.id) === f.slice(5)); return p ? p.title : f; }
  return FOCUS_LABEL[f] || scopeLabel(f) || f;
}
function todayPlan(scopes) {
  scopes = scopes === undefined ? (todayScopes || focusScopes()) : scopes;
  const now = Date.now(), inScope = scopes ? new Set(scopes.flatMap(scopeCards).map(c => c.id)) : null;
  const all = uniq(decks.flatMap(d => d.cards)).filter(c => !inScope || inScope.has(c.id));
  const due = all.filter(c => S.cards[c.id] && S.cards[c.id].d <= now).sort((a, b) => S.cards[a.id].b - S.cards[b.id].b);
  const weak = all.filter(c => cstat(c) === 'weak').length;
  // New cards come in lab order: chapter by chapter, skill by skill.
  const order = scopes ? uniq(scopes.flatMap(scopeCards)) : uniq(TOME.chapters.flatMap(chapterCards));
  const room = due.length > 25 || weak > 8 ? 3 : 10;
  // Building blocks: at most 3 new cards per topic a day, and none from a topic whose seen cards are mostly shaky.
  const topicKey = c => c.deck.id + ':' + c.tag;
  const seen = {}, wk = {};
  all.forEach(c => { if (S.cards[c.id]) { const k = topicKey(c); seen[k] = (seen[k] || 0) + 1; if (cstat(c) === 'weak') wk[k] = (wk[k] || 0) + 1; } });
  const taken = {}, fresh = [];
  for (const c of order) {
    if (S.cards[c.id]) continue;
    const k = topicKey(c);
    if (seen[k] && (wk[k] || 0) / seen[k] > 0.5) continue;
    if ((taken[k] || 0) >= 3) continue;
    taken[k] = (taken[k] || 0) + 1;
    if (fresh.length < room) fresh.push(c);
  }
  const freshAll = order.filter(c => !S.cards[c.id]);
  return { reviews: due.slice(0, 25), fresh, dueTotal: due.length, weak, freshTotal: freshAll.length };
}
function focusSelect() {
  const f = S.focus || 'all';
  const opt = (v, t) => `<option value="${esc(v)}"${v === f ? ' selected' : ''}>${esc(t)}</option>`;
  return `<label class="focus"><span>Focus</span><select id="focus">
    ${opt('all', 'Everything, in lab order')}
    <optgroup label="Parts">${TOME.parts.map(p => opt('part:' + p.id, p.title)).join('')}</optgroup>
    <optgroup label="Chapters">${TOME.chapters.map(c => opt('ch:' + c.id, c.title)).join('')}</optgroup>
    <optgroup label="Decks">${decks.map(d => opt('dk:' + d.id, d.title)).join('')}</optgroup></select></label>`;
}
function todayBody(p, label, controls) {
  const n = p.reviews.length + p.fresh.length;
  const next = p.fresh[0] ? `Next new topic: <b>${esc(p.fresh[0].deck.title)} · ${esc(p.fresh[0].tag)}</b>.` : (p.freshTotal ? 'New cards are paused until your shaky topics improve.' : 'You have seen every card here.');
  const slow = p.weak > 8 ? ` <i>${p.weak} cards are slipping, so only a few new ones.</i>` : '';
  return `<div class="today"><div class="tl">${esc(label)}</div>${controls || ''}
    <div class="tcount"><span><b>${p.dueTotal}</b> due</span><span><b>${p.fresh.length}</b> new</span><span><b>${p.freshTotal}</b> unseen here</span></div>
    <div class="hint">${next}${slow} New cards are shown first, then come back as questions a few cards later.</div>
    <div class="row left"><button class="btn primary" id="tgo"${n ? '' : ' disabled'}>${n ? 'Start (' + n + ')' : 'Nothing due'}</button></div></div>`;
}
function todayCard() {
  return `<h2>Today</h2><div id="tbox">${todayBody(todayPlan(focusScopes()), 'Working on: ' + focusName(), focusSelect())}</div>`;
}
function bindTodayHome() {
  const box = document.getElementById('tbox'); if (!box) return;
  const draw = () => {
    box.innerHTML = todayBody(todayPlan(focusScopes()), 'Working on: ' + focusName(), focusSelect());
    document.getElementById('focus').onchange = e => { S.focus = e.target.value; save(); draw(); };
    document.getElementById('tgo').onclick = () => { todayScopes = null; location.hash = '#/today'; };
  };
  draw();
}
function todayForSelection() {
  const sc = [...trainCfg.scopes], p = todayPlan(sc);
  const label = sc.length ? 'For your selection below (' + sc.length + ' picked)' : 'Pick something below first';
  return `<h2>Today, for this selection</h2><div id="tbox">${todayBody(p, label)}</div>`;
}
function bindTodayTrain() {
  const box = document.getElementById('tbox'); if (!box) return;
  const draw = () => {
    box.innerHTML = todayBody(todayPlan([...trainCfg.scopes]), trainCfg.scopes.size ? 'For your selection below (' + trainCfg.scopes.size + ' picked)' : 'Pick something below first');
    document.getElementById('tgo').onclick = () => { todayScopes = [...trainCfg.scopes]; location.hash = '#/today'; };
  };
  box.redraw = draw; draw();
}
function startToday() {
  const p = todayPlan(), queue = shuffle(p.reviews).concat(p.fresh);
  if (!queue.length) { app.innerHTML = '<a class="crumb" href="#/">← Contents</a><h1>All caught up</h1><p class="sub">Nothing is due and no new cards are waiting for this focus. Change the focus on the <a href="#/">contents page</a>, or try <a href="#/train">free practice</a>.</p>'; return; }
  begin({ mode: 'today', queue, today: true, quit: '#/', again: startToday });
}

/* ---------- trainer set-up ---------- */
function trainView() {
  const sc = trainCfg.scopes;
  const cards = () => uniq([...sc].flatMap(scopeCards));
  app.innerHTML = `
    <a class="crumb" href="#/">← Contents</a>
    <h1>Practice</h1>
    <p class="sub">Pick what to practise, then how.</p>
    ${todayForSelection()}
    <h2>What to practise</h2>
    <div class="row left" style="margin-top:0"><button class="btn small" data-a="all">All chapters</button><button class="btn small" data-a="none">Clear</button></div>
    <p class="hint">Chapters</p>
    <div class="chips" id="c1">${TOME.chapters.map((c, i) => `<button class="chip" data-s="ch:${c.id}" aria-pressed="${sc.has('ch:' + c.id)}">${i + 1}. ${esc(c.title)}</button>`).join('')}</div>
    <p class="hint">Decks</p>
    <div class="chips" id="c2">${decks.map(d => `<button class="chip" data-s="dk:${d.id}" aria-pressed="${sc.has('dk:' + d.id)}">${esc(d.title)}</button>`).join('')}</div>
    ${[...sc].filter(s => /^(sk|tg):/.test(s)).map(s => `<div class="chips"><button class="chip" data-s="${esc(s)}" aria-pressed="true">${esc(scopeLabel(s))} ✕</button></div>`).join('')}
    <p class="hint" id="cnt"></p>
    <h2>Questions per round</h2>
    <div class="seg" id="len">${[10, 20, 0].map(n => `<button data-n="${n}" aria-pressed="${trainCfg.n === n}">${n || 'all'}</button>`).join('')}</div>
    <h2>Mode</h2>
    <div class="modes">
      <button class="mode" data-m="tap"><b>Tap</b><span>See the task, tap the right command or answer from four.</span></button>
      <button class="mode" data-m="type"><b>Type</b><span>See the task, type the exact command. Whitespace and quote style are forgiven.</span></button>
      <button class="mode" data-m="reverse"><b>Reverse</b><span>See the command, tap what it does from four look-alike tasks.</span></button>
      <button class="mode" data-m="mixed"><b>Mixed</b><span>Tap and Reverse questions mixed, as in Today.</span></button>
      <button class="mode" data-m="flash"><b>Flashcards</b><span>Recall it, flip, and grade yourself honestly.</span></button>
      <a class="mode" href="#/subnet" style="text-decoration:none"><b>Subnet Lab</b><span>Generated masks, CIDR, network and broadcast drills.</span></a>
    </div>`;
  const count = () => { const cs = cards(); document.getElementById('cnt').textContent = `${cs.length} cards selected (${cs.filter(c => c.typeable).length} can be typed).`; };
  const toggle = e => { const b = e.target.closest('.chip'); if (!b) return; const s = b.dataset.s; sc.has(s) ? sc.delete(s) : sc.add(s); b.setAttribute('aria-pressed', sc.has(s)); count(); const tb = document.getElementById('tbox'); if (tb && tb.redraw) tb.redraw(); };
  app.querySelectorAll('.chips').forEach(c => c.onclick = toggle);
  app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { sc.clear(); if (b.dataset.a === 'all') TOME.chapters.forEach(c => sc.add('ch:' + c.id)); trainView(); });
  document.getElementById('len').onclick = e => { const b = e.target.closest('button'); if (!b) return; trainCfg.n = +b.dataset.n; app.querySelectorAll('#len button').forEach(x => x.setAttribute('aria-pressed', +x.dataset.n === trainCfg.n)); };
  app.querySelectorAll('button.mode').forEach(b => b.onclick = () => { if (!cards().length) return; location.hash = '#/play/' + b.dataset.m; });
  count();
  bindTodayTrain();
}

/* ---------- sessions ---------- */
function buildQueue(cards, mode, n) {
  const now = Date.now();
  let pool = uniq(cards);
  if (mode === 'type') pool = pool.filter(c => c.typeable);
  const due = pool.filter(c => S.cards[c.id] && S.cards[c.id].d <= now).sort((a, b) => S.cards[a.id].b - S.cards[b.id].b);
  const fresh = shuffle(pool.filter(c => !S.cards[c.id]));
  const rest = pool.filter(c => S.cards[c.id] && S.cards[c.id].d > now).sort((a, b) => S.cards[a.id].d - S.cards[b.id].d);
  let q = due.concat(fresh, rest);
  if (n > 0) q = q.slice(0, n);
  return shuffle(q);
}
function startFree(mode) {
  const pool = uniq([...trainCfg.scopes].flatMap(scopeCards));
  const queue = buildQueue(pool, mode, trainCfg.n);
  if (!queue.length) { app.innerHTML = '<a class="crumb" href="#/train">← Practice</a><p class="sub">No cards match that selection.</p>'; return; }
  begin({ mode, queue, quit: '#/train', again: () => startFree(mode) });
}
function begin(o) {
  sess = Object.assign({ i: 0, right: 0, wrong: 0, missed: [], slowList: [], times: [], retried: new Set(), introduced: new Set() }, o);
  next();
}
function head() {
  const s = sess, pct = Math.round(s.i / s.queue.length * 100);
  return `<div class="sesshead"><a href="${s.quit}" aria-label="Quit">✕</a><div class="bar" style="margin:0"><i style="width:${pct}%"></i></div><span>${Math.min(s.i + 1, s.queue.length)}/${s.queue.length}</span></div>`;
}
function modeFor(c) {
  const m = sess.mode, p = S.cards[c.id];
  if (m === 'today') {
    if (!p && !sess.introduced.has(c.id)) return 'intro';
    if (c.typeable && p && p.b >= 2) return 'type';
    return p && Math.random() < (cstat(c) === 'weak' ? 0.6 : 0.35) ? 'reverse' : 'tap';
  }
  if (m === 'mixed') return p && Math.random() < 0.5 ? 'reverse' : 'tap';
  if (m === 'type' && !c.typeable) return 'tap';
  return m;
}
function next() {
  keyHandler = null;
  if (sess.i >= sess.queue.length) return summary();
  const c = sess.queue[sess.i];
  let m = modeFor(c);
  if (m === 'reverse' && revOptions(c, 3).length < 2) m = 'tap';
  sess.cur = m; sess.t0 = Date.now();
  ({ intro: renderIntro, flash: renderFlash, tap: renderTap, reverse: renderReverse, type: renderType }[m] || renderTap)(c);
}
function grade(c, ok) {
  const ms = Date.now() - sess.t0, slow = record(c, ok, ms, sess.cur);
  if (SLOW[sess.cur]) sess.times.push(ms);
  if (ok) { sess.right++; if (slow) sess.slowList.push(c); }
  else { sess.wrong++; sess.missed.push(c); if (!sess.retried.has(c.id)) { sess.retried.add(c.id); sess.queue.splice(Math.min(sess.i + 4, sess.queue.length), 0, c); } }
  return slow;
}
const advance = () => { sess.i++; next(); };
function bind(fns) { app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => fns[b.dataset.k] && fns[b.dataset.k]()); }
const answerBlock = c => `<div class="ans"><code>${esc(c.a)}</code>${c.x.length ? `<div class="alts">also: ${c.x.map(esc).join(' · ')}</div>` : ''}${c.n ? `<p class="note">${esc(c.n)}</p>` : ''}</div>`;
const tagLine = c => `<div class="tag">${esc(c.deck.title)} · ${esc(c.tag)}</div>`;

function renderIntro(c) {
  app.innerHTML = head() + `<div class="card">${tagLine(c)}<div class="tag" style="color:var(--good)">New</div><div class="q">${esc(c.q)}</div>${answerBlock(c)}</div>
    <div class="row"><button class="btn primary" data-k="go">Got it<kbd>Enter</kbd></button></div>`;
  const go = () => { sess.introduced.add(c.id); sess.queue.splice(Math.min(sess.i + 4, sess.queue.length), 0, c); advance(); };
  bind({ go });
  keyHandler = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
}

function renderFlash(c) {
  let flipped = false;
  const draw = () => {
    app.innerHTML = head() + `<div class="card">${tagLine(c)}<div class="q">${esc(c.q)}</div>${flipped ? answerBlock(c) : ''}</div>` +
      (flipped ? `<div class="row"><button class="btn bad" data-k="miss">Missed it<kbd>1</kbd></button><button class="btn good" data-k="hit">Got it<kbd>2</kbd></button></div>`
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

// Wrong options are the closest look-alikes: similar wording, same first word, same topic and similar length,
// so you cannot get there by elimination. A little randomness keeps them varied from run to run.
const toks = t => (t.toLowerCase().match(/[a-z0-9_.\/-]+/g) || []);
function jacc(a, b) { const A = new Set(toks(a)), B = new Set(toks(b)); let h = 0; A.forEach(t => { if (B.has(t)) h++; }); return A.size + B.size ? h / (A.size + B.size - h) : 0; }
function sim(a, b) {
  const A = toks(a), B = toks(b); if (!A.length || !B.length) return 0;
  const sa = new Set(A), sb = new Set(B); let hit = 0; sa.forEach(t => { if (sb.has(t)) hit++; });
  const jac = hit / (sa.size + sb.size - hit);
  const first = A[0] === B[0] ? 1 : 0, two = first && A[1] && A[1] === B[1] ? 1 : 0;
  const lr = Math.min(a.length, b.length) / Math.max(a.length, b.length);
  const shp = t => t.replace(/[0-9]+/g, '9').replace(/[A-Za-z_]+/g, 'a').replace(/\s+/g, ' ');
  const shape = shp(a) === shp(b) ? 3 : 0;
  return 3 * jac + 1.5 * first + 1 * two + 1.5 * lr + shape;
}
function closest(c, n, field, base, skip) {
  // View decks (flame, stars) group cards by skill; compare like with like instead: probes with probes, alerts with alerts.
  const kindOf = q => q.split(' ').slice(0, 2).join(' ');
  const norm = t => t.toLowerCase().replace(/[^a-z0-9 ]/g, '');
  const nearDup = v => c.deck.bykind && (norm(v).includes(norm(base)) || norm(base).includes(norm(v)) || jacc(v, base) >= 0.5);
  const pool = c.deck.cards.filter(o => o.id !== c.id && !skip.has(o[field]) && (!c.deck.bykind || kindOf(o.q) === kindOf(c.q)) && !nearDup(o[field]));
  const seen = new Set(), cand = [];
  const pre = (x, y) => { let i = 0; while (i < x.length && i < y.length && x[i] === y[i]) i++; return i / Math.max(x.length, y.length); };
  pool.forEach(o => {
    if (seen.has(o[field])) return; seen.add(o[field]);
    const v = o[field], lr = Math.min(v.length, base.length) / Math.max(v.length, base.length);
    // Look-alike answer, look-alike question, same topic, shared opening: the things that actually get confused.
    const sc = 1.6 * sim(v, base) + 1.2 * sim(field === 'a' ? o.q : o.a, field === 'a' ? c.q : c.a) + (!c.deck.bykind && o.tag === c.tag ? 3 : 0) + 3 * pre(v.toLowerCase(), base.toLowerCase());
    cand.push({ v, lr, sc: sc + Math.random() * 0.4 });
  });
  let good = cand.filter(x => x.lr >= 0.4);
  if (!good.length) good = cand.filter(x => x.lr >= 0.2).length ? cand.filter(x => x.lr >= 0.2) : cand;
  return good.sort((x, y) => y.sc - x.sc).slice(0, n).map(x => x.v);
}
function distractors(c, n) {
  const bad = new Set([c.a, ...c.x, ...c.not]), hand = shuffle(c.f.filter(v => !bad.has(v))).slice(0, n);
  if (c.closed) return hand;
  return hand.concat(hand.length < n ? closest(c, n - hand.length, 'a', c.a, new Set([...bad, ...hand])) : []);
}
function revOptions(c, n) { const not = new Set(c.not); return closest(c, n, 'q', c.q, new Set([c.q, ...c.deck.cards.filter(o => not.has(o.a)).map(o => o.q)])); }

function choiceView(c, prompt, opts, correct, mono) {
  let done = false;
  app.innerHTML = head() + `<div class="card">${tagLine(c)}${prompt}</div>
    <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}"><kbd>${i + 1}</kbd>${mono ? `<code>${esc(o)}</code>` : `<span class="t">${esc(o)}</span>`}</button>`).join('')}</div><div id="fb"></div>`;
  const buttons = [...app.querySelectorAll('.opt')];
  const choose = i => {
    if (done || !buttons[i]) return; done = true;
    const ok = opts[i] === correct, slow = grade(c, ok);
    buttons.forEach((b, j) => { b.disabled = true; if (opts[j] === correct) b.classList.add('right'); else if (j === i) b.classList.add('wrong'); });
    document.getElementById('fb').innerHTML = `<div class="verdict ${ok ? 'ok' : 'no'}">${ok ? (slow ? 'Correct, but slow' : 'Correct') : 'Not quite'}</div>${answerBlock(c).replace('class="ans"', 'class="ans" style="margin-top:8px"')}<div class="row left"><button class="btn primary" data-k="next">Next<kbd>Enter</kbd></button></div>`;
    bind({ next: advance });
  };
  buttons.forEach((b, i) => b.onclick = () => choose(i));
  keyHandler = e => {
    if (!done && /^[1-4]$/.test(e.key)) choose(+e.key - 1);
    else if (done && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); advance(); }
  };
}
const renderTap = c => choiceView(c, `<div class="q">${esc(c.q)}</div>`, shuffle([c.a, ...distractors(c, 3)]), c.a, true);
const renderReverse = c => c.closed || c.deck.cards.some(o => o !== c && o.a === c.a) ? renderTap(c) : choiceView(c, `<div class="big">${esc(c.a)}</div><div class="sub" style="margin:0">What does this do or answer?</div>`, shuffle([c.q, ...revOptions(c, 3)]), c.q, false);

function renderType(c) {
  let checked = false;
  app.innerHTML = head() + `<div class="card">${tagLine(c)}<div class="q">${esc(c.q)}</div></div>
    <div class="typebox"><span class="prompt">$</span><input id="in" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Your answer" placeholder="type your answer"></div>
    <div id="fb"></div>
    <div class="row left" id="acts"><button class="btn primary" data-k="check">Check<kbd>Enter</kbd></button><button class="btn" data-k="skip">I don't know</button></div>`;
  const input = document.getElementById('in'); input.focus();
  const reveal = ok => {
    checked = true; input.readOnly = true;
    const slow = grade(c, ok);
    document.getElementById('fb').innerHTML = `<div class="verdict ${ok ? 'ok' : 'no'}">${ok ? (slow ? 'Correct, but slow' : 'Correct') : 'Not quite'}</div>${answerBlock(c).replace('class="ans"', 'class="ans" style="text-align:left;margin-top:8px"')}`;
    document.getElementById('acts').innerHTML = `<button class="btn primary" data-k="next">Next<kbd>Enter</kbd></button>`;
    bind({ next: advance });
  };
  bind({ check: () => { if (!checked) reveal(isCorrect(c, input.value)); }, skip: () => { if (!checked) reveal(false); } });
  keyHandler = e => { if (e.key === 'Enter') { e.preventDefault(); checked ? advance() : reveal(isCorrect(c, input.value)); } };
}

function summary() {
  const s = sess, total = s.right + s.wrong, pct = total ? Math.round(s.right / total * 100) : 0;
  const missed = uniq(s.missed), slow = uniq(s.slowList).filter(c => !missed.includes(c)), drill = missed.concat(slow);
  const avg = s.times.length ? secs(s.times.reduce((a, b) => a + b, 0) / s.times.length) : null;
  const list = (t, cs, note) => cs.length ? `<h2>${t}</h2><div class="missed">${cs.map(c => `<div>${esc(c.q)}<code>${esc(c.a)}</code>${c.n ? `<small>${esc(c.n)}</small>` : ''}</div>`).join('')}</div><p class="hint">${note}</p>` : '';
  app.innerHTML = `<div class="summary"><h1>Round complete</h1><div class="score">${pct}%</div>
    <p class="sub">${s.right} right · ${s.wrong} missed${avg ? ` · average answer ${avg}` : ''}</p></div>
    ${list('Missed', missed, 'These come back sooner.')}${list('Right, but slow', slow, `Over ${SLOW.tap / 1000}s (${SLOW.type / 1000}s typing). A slow right answer doesn't move a card's review date.`)}
    ${drill.length ? '' : '<p class="sub" style="text-align:center">Clean and quick. Nicely done.</p>'}
    <div class="row"><button class="btn primary" data-k="again">Another round</button>${drill.length ? `<button class="btn" data-k="drill">Drill these (${drill.length})</button>` : ''}<a class="btn" href="${s.quit}">${s.today ? 'Contents' : 'Practice'}</a></div>`;
  keyHandler = null;
  bind({ again: s.again, drill: () => begin({ mode: s.today || s.mode === 'tap' ? 'mixed' : s.mode, queue: shuffle(drill.filter(c => s.mode !== 'type' || c.typeable)), quit: s.quit, again: s.again }) });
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
  const ipo = randIp(), ipn = ip2n(ipo), m = maskN(p), net = (ipn & m) >>> 0, bc = (net | (~m >>> 0)) >>> 0, ipS = ipo.join('.');
  switch (t) {
    case 'mask': return { q: `Netmask for /${p}?`, a: [n2ip(m)], why: `/${p} = ${p} one-bits then ${32 - p} zero-bits → ${n2ip(m)}` };
    case 'cidr': return { q: `CIDR prefix length for netmask ${n2ip(m)}?`, a: [String(p)], why: `${n2ip(m)} has ${p} leading one-bits → /${p}`, hint: 'e.g. 24 or /24' };
    case 'hosts': return { q: `Usable hosts in a /${p}?`, a: [String(Math.pow(2, 32 - p) - 2)], why: `2^${32 - p} − 2 = ${Math.pow(2, 32 - p) - 2} (minus network and broadcast)` };
    case 'net': return { q: `Network address of ${ipS}/${p}?`, a: [n2ip(net)], why: `${ipS} AND ${n2ip(m)} = ${n2ip(net)}` };
    case 'bcast': return { q: `Broadcast address of ${ipS}/${p}?`, a: [n2ip(bc)], why: `Network ${n2ip(net)} with the last ${32 - p} bits set to 1 → ${n2ip(bc)}` };
    case 'first': return { q: `First usable host in ${ipS}/${p}?`, a: [n2ip(net + 1)], why: `Network address ${n2ip(net)} + 1 = ${n2ip(net + 1)}` };
    default: {
      const v = level === 'easy' ? pick([1, 2, 4, 8, 16, 32, 64, 128, 192, 224, 240, 255]) : rnd(0, 255);
      const bin = v.toString(2).padStart(8, '0'), why = `Place values 128 64 32 16 8 4 2 1 → ${bin} = ${v}`;
      return Math.random() < 0.5 ? { q: `Convert ${v} to 8-bit binary`, a: [bin], why, strip: true } : { q: `Convert ${bin} to decimal`, a: [String(v)], why };
    }
  }
}

function subnetView() {
  let level = 'easy', score = 0, tries = 0, run = 0, best = 0, cur = null, checked = false;
  app.innerHTML = `<a class="crumb" href="#/train">← Practice</a><h1>Subnet Lab</h1><p class="sub">Generated questions, so you can drill as long as you like. Lab: net-ip, net-vlan.</p>
    <div class="seg" id="lv"><button data-l="easy" aria-pressed="true">easy</button><button data-l="hard" aria-pressed="false">harder</button></div>
    <div id="stage" style="margin-top:18px"></div>`;
  document.getElementById('lv').onclick = e => {
    const b = e.target.closest('button'); if (!b) return; level = b.dataset.l;
    app.querySelectorAll('#lv button').forEach(x => x.setAttribute('aria-pressed', x.dataset.l === level)); nextQ();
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
    bump(); save(); document.getElementById('in').readOnly = true;
    document.getElementById('fb').innerHTML = `<div class="verdict ${ok ? 'ok' : 'no'}">${ok ? 'Correct' : 'Answer: ' + esc(cur.a[0])}</div><div class="why">${esc(cur.why)}</div>`;
    document.getElementById('acts').innerHTML = `<button class="btn primary" data-k="next">Next<kbd>Enter</kbd></button>`;
    bind({ next: nextQ });
  };
  const check = () => {
    if (checked) return;
    const v = clean(document.getElementById('in').value), trim = s => s.replace(/^0+(?=.)/, '');
    reveal(cur.strip ? trim(v) === trim(cur.a[0]) : v === cur.a[0]);
  };
  keyHandler = e => { if (e.key === 'Enter') { e.preventDefault(); checked ? nextQ() : check(); } };
  nextQ();
}

/* ---------- progress / settings ---------- */
function settingsView() {
  const seen = Object.keys(S.cards).length, answers = Object.values(S.days).reduce((a, b) => a + b, 0);
  app.innerHTML = `<a class="crumb" href="#/">← Contents</a><h1>Your progress</h1>
    <p class="sub">Stored in this browser's localStorage. Nothing is sent anywhere. ${seen} cards seen · ${answers} answers all-time.</p>
    <div class="row left">
      <button class="btn" data-k="export">Export JSON</button>
      <label class="btn">Import JSON<input type="file" id="imp" accept="application/json" hidden></label>
      <button class="btn danger" data-k="reset">Reset everything</button>
    </div><p class="hint" id="msg"></p>`;
  const msg = t => document.getElementById('msg').textContent = t;
  bind({
    export: () => { const url = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' })); const a = document.createElement('a'); a.href = url; a.download = 'tome-progress.json'; a.click(); URL.revokeObjectURL(url); },
    reset: () => { if (confirm('Delete all progress? This cannot be undone.')) { S = { cards: {}, days: {} }; save(); msg('Progress cleared.'); } }
  });
  document.getElementById('imp').onchange = e => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = () => { try { const j = JSON.parse(r.result); if (!j.cards || !j.days) throw 0; S = j; save(); msg('Imported.'); } catch (x) { msg('That file is not a Tome export.'); } };
    r.readAsText(f);
  };
}

document.querySelectorAll('.viewbar button').forEach(b => b.onclick = () => setView(b.dataset.v));
applyTheme();
route();
})();
