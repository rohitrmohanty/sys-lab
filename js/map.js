/* The Lands Between Tome: an original, generated map. Each Part is a landmass and each chapter a place on it. */
(function () {
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function coast(cx, cy, rx, ry, seed, k) {
    const r = rng(seed), N = 28, ph = [r() * 6.28, r() * 6.28, r() * 6.28, r() * 6.28], pts = [];
    for (let i = 0; i < N; i++) {
      const t = i / N * Math.PI * 2;
      const n = 1 + k * (0.09 * Math.sin(3 * t + ph[0]) + 0.07 * Math.sin(5 * t + ph[1]) + 0.05 * Math.sin(8 * t + ph[2]) + 0.03 * Math.sin(13 * t + ph[3]));
      pts.push([cx + Math.cos(t) * rx * n, cy + Math.sin(t) * ry * n]);
    }
    let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
    for (let i = 0; i < N; i++) {
      const p0 = pts[(i - 1 + N) % N], p1 = pts[i], p2 = pts[(i + 1) % N], p3 = pts[(i + 2) % N];
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return d + 'Z';
  }
  const LAY = {
    wide: { W: 1000, H: 700, fs: 17,
      lands: [
        { part: 'code', c: [500, 125, 310, 88], seed: 11, label: [500, 52], at: { cronjobs: [290, 140], flink: [430, 112], services: [570, 140], bffs: [710, 112] } },
        { part: 1, c: [270, 410, 215, 175], seed: 23, label: [270, 252], at: { network: [175, 345], compute: [295, 330], storage: [175, 440], kubernetes: [315, 425], automation: [225, 515], platform: [350, 505] } },
        { part: 2, c: [745, 420, 195, 150], seed: 37, label: [745, 282], at: { hester: [680, 370], huang: [810, 375], region: [695, 470], mdm: [815, 470] } },
        { part: 'side', c: [500, 640, 0, 0], seed: 5, label: [500, 598], isles: { security: [190, 642], privacy: [390, 656], upkeep: [610, 642], watch: [810, 656] } }
      ] },
    tall: { W: 600, H: 1000, fs: 21, isle: 56, nocompass: true,
      lands: [
        { part: 'code', c: [300, 105, 255, 72], seed: 11, label: [300, 38], at: { cronjobs: [95, 120], flink: [225, 92], services: [375, 120], bffs: [505, 92] } },
        { part: 1, c: [300, 345, 250, 135], seed: 23, label: [300, 232], at: { network: [135, 295], compute: [300, 280], storage: [465, 295], kubernetes: [135, 390], automation: [300, 405], platform: [465, 390] } },
        { part: 2, c: [300, 650, 240, 105], seed: 37, label: [300, 560], at: { hester: [140, 625], huang: [460, 625], region: [140, 705], mdm: [460, 705] } },
        { part: 'side', c: [300, 900, 0, 0], seed: 5, label: [300, 840], isles: { security: [80, 905], privacy: [230, 935], upkeep: [380, 905], watch: [520, 935] } }
      ] }
  };
  const short = t => t.replace(/\s*\(.*\)/, '');
  const names = { 1: 'Two hosts', 2: 'All four', code: 'Workloads', side: 'Side quests' };
  const roman = { 1: 'I', 2: 'II', code: 'III', side: '' };
  window.tomeMap = function (TOME, stat) {
    const L = LAY[innerWidth < 640 ? 'tall' : 'wide'], esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const iw = L.isle || 78;
    let g = '';
    for (let x = 0; x <= L.W; x += 50) g += `<line x1="${x}" y1="0" x2="${x}" y2="${L.H}"/>`;
    for (let y = 0; y <= L.H; y += 50) g += `<line x1="0" y1="${y}" x2="${L.W}" y2="${y}"/>`;
    let out = `<svg class="tmap" viewBox="0 0 ${L.W} ${L.H}" role="img" aria-label="Map of the Tome: each part is a land and each chapter a place on it">
      <defs><radialGradient id="sea" cx="50%" cy="45%" r="75%"><stop offset="0" style="stop-color:var(--sea1)"/><stop offset="1" style="stop-color:var(--bg)"/></radialGradient>
      <linearGradient id="land" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--land1)"/><stop offset="1" style="stop-color:var(--land2)"/></linearGradient></defs>
      <rect width="${L.W}" height="${L.H}" fill="url(#sea)"/><g class="grat">${g}</g>`;
    L.lands.forEach(ld => {
      const [cx, cy, rx, ry] = ld.c, items = ld.at || ld.isles, isles = !!ld.isles;
      if (isles) {
        Object.entries(items).forEach(([id, p], i) => { const a = coast(p[0], p[1], iw, iw * .52, 50 + i * 7, 1.1); out += `<path class="shelf" d="${coast(p[0], p[1], iw + 14, iw * .52 + 12, 50 + i * 7, 1.1)}"/><path class="land" d="${a}"/>`; });
      } else {
        out += `<path class="shelf" d="${coast(cx, cy, rx * 1.08, ry * 1.12, ld.seed, 1)}"/><path class="land" d="${coast(cx, cy, rx, ry, ld.seed, 1)}"/><path class="ridge" d="${coast(cx, cy, rx * 0.8, ry * 0.78, ld.seed + 3, 1.6)}"/>`;
      }
      const p = TOME.parts.find(x => String(x.id) === String(ld.part));
      out += `<text class="land-name" x="${ld.label[0]}" y="${ld.label[1]}" text-anchor="middle" font-size="${L.fs + 3}">${roman[ld.part] ? roman[ld.part] + ' · ' : ''}${esc(names[ld.part])}</text>`;
      Object.entries(items).forEach(([id, pos]) => {
        const ch = TOME.chapters.find(c => c.id === id); if (!ch) return;
        const st = stat(ch), pct = st.total ? st.strong / st.total : 0, cls = pct >= 0.8 ? 'done' : (st.strong || st.shaky || st.weak) ? 'part' : 'new';
        out += `<a href="#/ch/${esc(id)}" class="mk ${cls}"><title>${esc(ch.title)}: ${st.strong} of ${st.total} strong</title>
          <circle class="halo" cx="${pos[0]}" cy="${pos[1]}" r="${L.fs * 1.1}"/><circle class="pin" cx="${pos[0]}" cy="${pos[1]}" r="${L.fs * 0.55}"/>
          <text x="${pos[0]}" y="${pos[1] + L.fs * 1.9}" text-anchor="middle" font-size="${L.fs}">${esc(short(ch.title))}</text></a>`;
      });
    });
    const cx = L.W - 70, cy = 70;
    if (!L.nocompass) out += `<g class="compass" transform="translate(${cx},${cy})"><circle r="26"/><path d="M0,-34L7,0L0,34L-7,0Z"/><path d="M-34,0L0,-7L34,0L0,7Z"/><text y="-40" text-anchor="middle" font-size="14">N</text></g>`;
    return out + '</svg>';
  };
})();
