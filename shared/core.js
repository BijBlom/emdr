/* Gedeelde code voor de behandelaar- en cliëntpagina: bewegingen, tekenen, klikjes en reactietaken. */
(function () {
  const BALL = 'hdejvor';
  const TYPES = [
    { id: 'h', n: 'Horizontaal' },
    { id: 'v', n: 'Verticaal' },
    { id: 'd', n: 'Diagonaal' },
    { id: 'o', n: 'Cirkel' },
    { id: 'e', n: 'Liggende acht' },
    { id: 'r', n: 'Willekeurig' },
    { id: 'j', n: 'Sprongen' },
    { id: 'a', n: 'Alleen klikjes' },
    { id: 'b', n: 'Vlinderknuffel' },
    { id: 'c', n: 'Terugtellen' },
    { id: 'l', n: 'Letters noemen' }
  ];
  const TASK = {
    h: 'Volg het balletje met je ogen, hoofd stil', v: 'Volg het balletje met je ogen, hoofd stil',
    d: 'Volg het balletje met je ogen, hoofd stil', o: 'Volg het balletje met je ogen, hoofd stil',
    e: 'Volg het balletje met je ogen, hoofd stil', r: 'Volg het balletje met je ogen, hoofd stil',
    j: 'Volg het balletje zo snel als je kunt', a: 'Ogen dicht, volg de klikjes',
    b: 'Armen gekruist, tik mee: links, rechts', c: 'Tel hardop terug, zo snel en precies als je kunt',
    l: 'Noem elke letter hardop'
  };
  const XTASK = {
    '': 'Geen, alleen volgen',
    space: 'Spatie of tik bij groen, niet bij blauw',
    click: 'Tik op het balletje als het groen wordt',
    tap2: 'Tik 1× bij groen, 2× snel bij blauw',
    spot: 'Tik op het vakje dat ergens oplicht'
  };
  const XC = { g: '#3fd68b', b: '#5aa9ff' };
  const BALLCOL = '#c8946f';
  const LET = 'ABDEFGHKLMNPRSTUVZ';

  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  function newState(seed, n) {
    const R = rng(seed);
    return { R, dir: n % 2 ? -1 : 1, cnt: 150 + Math.floor(R() * 80), step: R() < 0.6 ? 7 : 3 };
  }

  function stim(type, f, t, st) {
    const k = Math.floor(2 * f * t), th = 2 * Math.PI * f * t, x = -Math.cos(th);
    const r = { k, side: k % 2 ? 1 : -1, x: 0, y: 0 };
    if (type === 'h') { r.x = x; }
    else if (type === 'd') { r.x = x; r.y = x * st.dir * 0.8; }
    else if (type === 'e') { r.x = x; r.y = Math.sin(2 * th) * 0.5; }
    else if (type === 'v') { r.y = x * 0.9; }
    else if (type === 'o') { r.x = x; r.y = Math.sin(th) * st.dir * 0.85; }
    else if (type === 'r') {
      if (!st.rp) { const q = () => [(0.45 + st.R() * 0.9) * 2 * Math.PI, st.R() * 7]; st.rp = [q(), q(), q(), q()]; }
      const P = st.rp, g = a => Math.sin(a[0] * f * t + a[1]);
      r.x = Math.max(-1, Math.min(1, 0.65 * g(P[0]) + 0.35 * g(P[1])));
      r.y = Math.max(-1, Math.min(1, 0.6 * g(P[2]) + 0.35 * g(P[3])));
      r.side = r.x < 0 ? -1 : 1;
      if (st.rs !== r.side) { st.rs = r.side; st.rk = (st.rk || 0) + 1; }
      r.k = st.rk || 0;
    }
    else if (type === 'j') {
      if (st.jk !== k) { st.jk = k; st.jx = (st.R() * 0.9 + 0.1) * (k % 2 ? 1 : -1); st.jy = st.R() * 1.6 - 0.8; }
      r.x = st.jx; r.y = st.jy; r.side = Math.sign(st.jx);
    }
    return r;
  }

  function fit(c) {
    const r = c.getBoundingClientRect(), d = devicePixelRatio || 1;
    const W = Math.round(r.width * d), H = Math.round(r.height * d);
    if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    return [c.getContext('2d'), c.width, c.height, d];
  }

  // tekent één frame; size in css-pixels
  function paint(cv, type, t, st, f, size, small) {
    const [ctx, w, h, d] = fit(cv); ctx.clearRect(0, 0, w, h);
    const sz = size * d * (small ? 0.45 : 1), fs = small ? 0.45 : 1;
    if (BALL.includes(type)) {
      const s = stim(type, f, t, st), m = Math.max(sz * 2, 40 * fs * d);
      const px = w / 2 + s.x * (w / 2 - m), py = h / 2 + s.y * (h / 2 - m);
      ctx.beginPath(); ctx.arc(px, py, sz, 0, 7); ctx.fillStyle = st.col || BALLCOL; ctx.fill();
      st.px = px / d; st.py = py / d; st.ps = sz / d;
      if (st.ring) { ctx.beginPath(); ctx.arc(px, py, sz * 1.8, 0, 7); ctx.strokeStyle = st.ring; ctx.lineWidth = 3 * d; ctx.stroke(); }
      if (st.spot) { const z = 56 * d * fs; ctx.fillStyle = '#ffd84a'; ctx.fillRect(st.spot.x * w - z / 2, st.spot.y * h - z / 2, z, z); }
      return s;
    }
    const k = Math.floor(2 * f * t), side = k % 2 ? 1 : -1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (type === 'a') {
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.beginPath(); ctx.arc(w / 2 + side * w * 0.3, h / 2, sz * 1.6, 0, 7); ctx.fill();
      ctx.fillStyle = '#c9b8a9'; ctx.font = `${16 * d * fs}px Figtree, sans-serif`; ctx.fillText('Ogen dicht, luister naar links en rechts', w / 2, h / 2);
      return { k, side };
    }
    if (type === 'b') {
      const bw = w * 0.38;
      ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.fillRect(w * 0.06, h * 0.15, bw, h * 0.7); ctx.fillRect(w * 0.56, h * 0.15, bw, h * 0.7);
      ctx.fillStyle = BALLCOL; ctx.fillRect(side < 0 ? w * 0.06 : w * 0.56, h * 0.15, bw, h * 0.7);
      ctx.fillStyle = '#2e2823'; ctx.font = `700 ${Math.min(h * 0.2, 48 * d)}px Figtree, sans-serif`;
      ctx.fillText(side < 0 ? 'L' : 'R', side < 0 ? w * 0.06 + bw / 2 : w * 0.56 + bw / 2, h / 2);
      return { k, side };
    }
    if (type === 'c') {
      ctx.fillStyle = '#f3ece6'; ctx.font = `700 ${Math.min(h * 0.28, 110 * d)}px Figtree, sans-serif`; ctx.fillText(st.cnt, w / 2, h / 2);
      ctx.font = `${Math.min(18 * d * fs, h * 0.08)}px Figtree, sans-serif`; ctx.fillStyle = '#c9b8a9';
      ctx.fillText(`hardop terug in stappen van ${st.step}`, w / 2, h / 2 + Math.min(h * 0.22, 90 * d));
      return { k: -1 };
    }
    if (type === 'l') {
      if (st.lk !== k) { st.lk = k; st.L = LET[Math.floor(st.R() * LET.length)]; }
      ctx.fillStyle = '#f3ece6'; ctx.font = `700 ${Math.min(h * 0.25, 90 * d)}px Figtree, sans-serif`;
      ctx.fillText(st.L, w / 2 + side * w * 0.32, h / 2);
      return { k, side };
    }
  }

  /* klikjes */
  let ac = null;
  function audioOn() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) { ac = null; } }
  function click(pan, vol) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner();
    o.frequency.value = 660; p.pan.value = pan;
    const t = ac.currentTime, v = vol * 0.6 + 0.001;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
    o.connect(g).connect(p).connect(ac.destination); o.start(t); o.stop(t + 0.08);
  }

  /* reactietaken: x = {hit,mis,err,ev,next,rt} */
  function xNew() { return { hit: 0, mis: 0, err: 0, ev: null, next: 2, rt: 0 }; }
  function xTick(m, x, st, now) {
    if (!m) return false; let changed = false;
    if (x.ev && now - x.ev.t > (m === 'tap2' ? 1.8 : 1.5)) {
      if (m === 'tap2' && !x.ev.ok) { x.ev.n ? x.err++ : x.mis++; } else if (x.ev.tgt && !x.ev.ok) x.mis++;
      x.ev = null; st.col = null; st.spot = null; changed = true;
    }
    if (st.ring && now - x.rt > 0.35) st.ring = null;
    if (!x.ev && now >= x.next) {
      const c = Math.random() < 0.65 ? 'g' : 'b';
      x.ev = { t: now, c, tgt: m === 'spot' || m === 'tap2' || c === 'g', ok: false, n: 0, need: c === 'g' ? 1 : 2 };
      if (m === 'spot') st.spot = { x: 0.12 + Math.random() * 0.76, y: 0.15 + Math.random() * 0.7 }; else st.col = XC[c];
      x.next = now + 1.6 + Math.random() * 2.2;
    }
    return changed;
  }
  // kind: 'key' (val ' ') of 'tap' (val {x,y,w,h})
  function xResp(m, x, st, now, kind, val) {
    if (!m) return false; const ev = x.ev; let good = false;
    const anyTap = kind === 'tap' || val === ' ';
    if (m === 'tap2' && anyTap) {
      if (!ev) { x.err++; st.ring = '#ff5a5a'; }
      else { ev.n++; if (ev.n === ev.need) { ev.ok = true; x.hit++; st.ring = '#3fd68b'; st.col = null; } else if (ev.n > ev.need) { if (ev.ok) { ev.ok = false; x.hit--; } x.err++; st.ring = '#ff5a5a'; } else st.ring = '#f3ece6'; }
      x.rt = now; return true;
    }
    if (m === 'space' && anyTap) good = !!ev && ev.c === 'g' && !ev.ok;
    else if (m === 'click' && kind === 'tap') good = !!ev && ev.c === 'g' && !ev.ok && Math.hypot(val.x - st.px, val.y - st.py) < Math.max(44, st.ps * 3);
    else if (m === 'spot' && kind === 'tap') good = !!ev && !ev.ok && !!st.spot && Math.abs(val.x - st.spot.x * val.w) < 44 && Math.abs(val.y - st.spot.y * val.h) < 44;
    else return false;
    if (good) { ev.ok = true; x.hit++; st.col = null; st.spot = null; st.ring = '#3fd68b'; } else { x.err++; st.ring = '#ff5a5a'; }
    x.rt = now; return true;
  }

  /* verbinding */
  const PREFIX = 'bijblom-emdr-';
  const ALPH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  function newCode() { const a = new Uint32Array(6); crypto.getRandomValues(a); return Array.from(a, v => ALPH[v % ALPH.length]).join(''); }
  function fmtCode(c) { return c.slice(0, 3) + '-' + c.slice(3); }
  function cleanCode(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); }
  // test: ?peerhost=localhost&peerport=9000
  function peerOpts() {
    const q = new URLSearchParams(location.search), o = { debug: 0 };
    if (q.get('peerhost')) { o.host = q.get('peerhost'); o.port = +q.get('peerport') || 9000; o.path = '/'; o.secure = false; }
    return o;
  }
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  window.EMDR = { BALL, TYPES, TASK, XTASK, newState, stim, paint, fit, audioOn, click, xNew, xTick, xResp, PREFIX, newCode, fmtCode, cleanCode, peerOpts, esc };
})();
