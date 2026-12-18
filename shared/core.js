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
    spot: 'Tik op het vakje dat ergens oplicht',
    side: 'Rood balletje, driehoek of vierkant: tik aan die kant (of A / L)'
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
      const w = st.rw || (st.rw = { a: [0, 0], b: [0, 0], t0: 0, T: 0, i: 0 });
      while (t >= w.t0 + w.T) {
        w.a = w.b; let b, n = 0;
        do { b = [st.R() * 2 - 1, st.R() * 1.8 - 0.9]; n++; } while (Math.hypot(b[0] - w.a[0], b[1] - w.a[1]) < 0.9 && n < 20);
        w.b = b; w.t0 += w.T; w.T = Math.hypot(b[0] - w.a[0], b[1] - w.a[1]) / (3.5 * f) + 0.04; w.i++;
      }
      const u = Math.min(1, (t - w.t0) / w.T), e = u * u * (3 - 2 * u);
      r.x = w.a[0] + (w.b[0] - w.a[0]) * e; r.y = w.a[1] + (w.b[1] - w.a[1]) * e; r.side = w.b[0] < 0 ? -1 : 1; r.k = w.i;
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
      if (st.shape) {
        const q = st.shape, z = 34 * d * fs, cx = q.x * w, cy = q.y * h; ctx.beginPath();
        if (q.k === 'tri') { ctx.moveTo(cx, cy - z); ctx.lineTo(cx + z, cy + z * 0.8); ctx.lineTo(cx - z, cy + z * 0.8); ctx.closePath(); ctx.fillStyle = '#ffd84a'; }
        else { ctx.rect(cx - z * 0.8, cy - z * 0.8, z * 1.6, z * 1.6); ctx.fillStyle = '#5aa9ff'; }
        ctx.fill();
      }
      st.cw = w / d;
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
      x.ev = null; st.col = null; st.spot = null; st.shape = null; changed = true;
    }
    if (st.ring && now - x.rt > 0.35) st.ring = null;
    if (!x.ev && now >= x.next) {
      if (m === 'side') {
        const k = ['red', 'tri', 'sq'][Math.floor(Math.random() * 3)], sd = Math.random() < 0.5 ? -1 : 1;
        x.ev = { t: now, kind: k, side: sd, tgt: true, ok: false };
        if (k === 'red') st.col = '#e23b3b'; else st.shape = { k, x: sd < 0 ? 0.08 + Math.random() * 0.25 : 0.67 + Math.random() * 0.25, y: 0.2 + Math.random() * 0.6 };
        x.next = now + 1.6 + Math.random() * 2.2; return changed;
      }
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
    if (m === 'side') {
      const sd = kind === 'tap' ? (val.x < val.w / 2 ? -1 : 1) : ({ a: -1, arrowleft: -1, l: 1, arrowright: 1 })[val];
      if (!sd) return false;
      const want = ev && (ev.kind === 'red' ? (st.px < (st.cw || innerWidth) / 2 ? -1 : 1) : ev.side);
      good = !!ev && !ev.ok && sd === want; if (good) st.shape = null;
    }
    else if (m === 'space' && anyTap) good = !!ev && ev.c === 'g' && !ev.ok;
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

  /* Verbinding via openbare MQTT-servers (twee tegelijk, voor zekerheid).
     Alleen besturingssignalen, versleuteld (AES-GCM) met een sleutel uit de sessiecode. */
  const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
  const te = new TextEncoder(), td = new TextDecoder();
  const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
  async function channel({ code, role, onMsg, onNet }) {
    const q = new URLSearchParams(location.search);
    const urls = q.get('broker') ? [q.get('broker')] : BROKERS;
    const base = 'bijblom-emdr/v1/' + hex(await crypto.subtle.digest('SHA-256', te.encode('bijblom-emdr|' + code))).slice(0, 32);
    const km = await crypto.subtle.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: te.encode(base), iterations: 100000, hash: 'SHA-256' }, km, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    const me = role === 't' ? 't' : 'c', other = me === 't' ? 'c' : 't';
    const seen = new Set(), order = [];
    let closed = false;
    async function enc(o) { const iv = crypto.getRandomValues(new Uint8Array(12)); const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, te.encode(JSON.stringify(o)))); const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12); return out; }
    async function dec(b) { const u = new Uint8Array(b); if (u.length < 13) return null; try { return JSON.parse(td.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12) }, key, u.slice(12)))); } catch (e) { return null; } }
    const clients = urls.map(url => {
      const opt = { clientId: 'bb' + Math.random().toString(36).slice(2, 12), clean: true, keepalive: 20, reconnectPeriod: 2500, connectTimeout: 8000, protocolVersion: 4 };
      if (me === 't') opt.will = { topic: base + '/p', payload: new Uint8Array(0), retain: true, qos: 0 };
      const c = window.mqtt.connect(url, opt);
      c.on('connect', () => { c.subscribe([base + '/' + other, base + '/p'], { qos: 0 }); net(); if (me === 't' && !closed) presence(c); });
      c.on('close', net); c.on('offline', net); c.on('error', () => {});
      c.on('message', async (topic, payload) => {
        if (closed) return;
        if (topic === base + '/p') { onMsg && onMsg({ t: '_presence', on: payload.length > 0 }); return; }
        const o = await dec(payload); if (!o || !o.id || seen.has(o.id)) return;
        seen.add(o.id); order.push(o.id); if (order.length > 300) seen.delete(order.shift());
        onMsg && onMsg(o);
      });
      return c;
    });
    function net() { onNet && onNet(clients.filter(c => c.connected).length); }
    function presence(c) { c.publish(base + '/p', te.encode('1'), { retain: true, qos: 0 }); }
    return {
      async send(o) { if (closed) return; const m = Object.assign({ id: Math.random().toString(36).slice(2, 12) }, o); const b = await enc(m); clients.forEach(c => { if (c.connected) c.publish(base + '/' + me, b, { qos: 0 }); }); },
      connected() { return clients.some(c => c.connected); },
      close() { if (closed) return; closed = true; clients.forEach(c => { try { if (me === 't' && c.connected) c.publish(base + '/p', new Uint8Array(0), { retain: true, qos: 0 }); c.end(false); } catch (e) {} }); }
    };
  }
  function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  window.EMDR = { BALL, TYPES, TASK, XTASK, newState, stim, paint, fit, audioOn, click, xNew, xTick, xResp, PREFIX, newCode, fmtCode, cleanCode, peerOpts, esc, channel };
})();
