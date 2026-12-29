'use strict';
// Egen strekkodeleser for EAN-13, EAN-8 og UPC-A. Leser hele kamerabildet i full oppløsning,
// langs mange linjer i flere vinkler, så koden ikke trenger å ligge rett i ruta.
const Leser = (() => {
  const L = ['3211', '2221', '2122', '1411', '1132', '1231', '1114', '1312', '1213', '3112'].map(s => [...s].map(Number));
  const G = L.map(a => [...a].reverse());
  const PAR = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
  const sjekk = k => [...k].reverse().reduce((s, d, i) => s + d * (i % 2 ? 3 : 1), 0) % 10 === 0;

  // Kanter der lysstyrken krysser en lokal terskel. Gir {x: posisjoner, ned: første kant går fra lys til mørk}
  function terskel(s) {
    const n = s.length, B = Math.max(12, n / 28 | 0), m = Math.ceil(n / B), lo = [], hi = [];
    for (let b = 0; b < m; b++) { let a = 255, c = 0; for (let i = b * B; i < Math.min(n, b * B + B); i++) { if (s[i] < a) a = s[i]; if (s[i] > c) c = s[i]; } lo.push(a); hi.push(c); }
    const t = lo.map((_, b) => { const a = Math.min(lo[b], lo[b - 1] ?? 255, lo[b + 1] ?? 255), c = Math.max(hi[b], hi[b - 1] ?? 0, hi[b + 1] ?? 0); return c - a < 22 ? a - 5 : (a + c) / 2; });
    const x = []; let ned = null, p = 0;
    for (let i = 0; i < n; i++) {
      const f = i / B - .5, b = Math.max(0, Math.min(m - 1, Math.floor(f))), q = Math.max(0, Math.min(1, f - b)), d = s[i] - (t[b] * (1 - q) + (t[b + 1] ?? t[b]) * q);
      if (i && (d < 0) !== (p < 0)) { if (ned === null) ned = d < 0; x.push(i - 1 + p / (p - d)); }
      p = d;
    }
    return {x, ned};
  }
  // Kanter der lysstyrken endrer seg raskest. Tåler mer uskarphet.
  function flanker(s) {
    const n = s.length, g = new Float32Array(n); let mx = 0;
    for (let i = 2; i < n - 2; i++) { g[i] = (s[i + 1] - s[i - 1]) * 2 + s[i + 2] - s[i - 2]; mx = Math.max(mx, Math.abs(g[i])); }
    if (mx < 40) return {x: [], ned: null};
    const e = [];
    for (let i = 1; i < n - 1; i++) {
      const a = Math.abs(g[i]); if (a < mx * .13 || a < Math.abs(g[i - 1]) || a <= Math.abs(g[i + 1])) continue;
      const y0 = Math.abs(g[i - 1]), y2 = Math.abs(g[i + 1]), ned = g[i] < 0, k = {x: i + (y0 - y2) / (2 * (y0 - 2 * a + y2) || 1), a, ned}, f = e[e.length - 1];
      if (f && f.ned === ned) { if (a > f.a) e[e.length - 1] = k; } else e.push(k);
    }
    return {x: e.map(k => k.x), ned: e[0]?.ned ?? null};
  }

  function siffer(w, j, begge) {
    const sum = w[j] + w[j + 1] + w[j + 2] + w[j + 3]; let b1 = 9, b2 = 9, hvem = null;
    for (const [navn, T] of begge ? [['L', L], ['G', G]] : [['R', L]]) for (let d = 0; d < 10; d++) {
      let f = 0; for (let q = 0; q < 4; q++) f += Math.abs(w[j + q] * 7 / sum - T[d][q]);
      if (f < b1) { b2 = b1; b1 = f; hvem = [d, navn]; } else if (f < b2) b2 = f;
    }
    return b1 < 1.5 && b2 - b1 > .2 ? hvem : null;
  }
  function tolk(x, ned) {
    for (let i = ned ? 0 : 1; i < x.length; i += 2) for (const [R, M, midt] of [[59, 95, 27], [43, 67, 19]]) {
      if (i + R >= x.length) continue;
      const m = (x[i + R] - x[i]) / M; if (m < .9) continue;
      if (i && x[i] - x[i - 1] < 3.5 * m || i + R + 1 < x.length && x[i + R + 1] - x[i + R] < 3.5 * m) continue;
      const w = []; for (let r = 0; r < R; r++) w.push(x[i + r + 1] - x[i + r]);
      const vakt = [0, 1, 2, midt, midt + 1, midt + 2, midt + 3, midt + 4, R - 3, R - 2, R - 1];
      if (vakt.some(r => w[r] < .25 * m || w[r] > 2 * m)) continue;
      const snitt = o => { const v = vakt.filter(r => r % 2 === o); return v.reduce((s, r) => s + w[r], 0) / v.length; };
      const u = Math.max(-.45 * m, Math.min(.45 * m, (snitt(0) - snitt(1)) / 2));     // streker som er tykkere enn mellomrom
      const k = w.map((v, r) => r % 2 ? v + u : v - u), h = (midt - 3) / 4; let ut = '', par = '', ok = true;
      for (let d = 0; d < h && ok; d++) { const s = siffer(k, 3 + d * 4, h === 6); if (s) { ut += s[0]; par += s[1]; } else ok = false; }
      for (let d = 0; d < h && ok; d++) { const s = siffer(k, midt + 5 + d * 4, false); if (s) ut += s[0]; else ok = false; }
      if (!ok) continue;
      if (h === 6) { const f = PAR.indexOf(par); if (f < 0) continue; ut = f + ut; }
      if (sjekk(ut)) return ut;
    }
    return null;
  }
  function linje(s) {
    for (const finn of [terskel, flanker]) {
      const {x, ned} = finn(s); if (x.length < 44) continue;
      const k = tolk(x, ned) || tolk(x.map(v => s.length - v).reverse(), x.length % 2 ? !ned : ned);
      if (k) return k;
    }
    return null;
  }

  // Leser ett bilde. Gir et kart fra kode til antall linjer som leste den.
  function bilde(data, W, H, tett = 9) {
    const lys = (x, y) => { const i = (y * W + x) * 4; return data[i] * .3 + data[i + 1] * .59 + data[i + 2] * .11; };
    const treff = {};
    for (const grad of [0, 12, -12, 90, 28, -28, 78, 102]) {
      const a = grad * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), bred = Math.abs(W * n) + Math.abs(H * c);
      for (let l = 0; l < tett; l++) {
        const o = ((l + .5) / tett - .5) * bred * .86, ox = W / 2 - n * o, oy = H / 2 + c * o;
        // delen av linja som ligger inni bildet
        let t0 = -1e9, t1 = 1e9;
        for (const [p, d, mx] of [[ox, c, W - 3], [oy, n, H - 3]]) { if (Math.abs(d) < 1e-6) { if (p < 2 || p > mx) t1 = t0; continue; } const u = (2 - p) / d, v = (mx - p) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); }
        const len = Math.floor(t1 - t0); if (len < 100) continue;
        const s = new Float32Array(len);
        for (let i = 0; i < len; i++) {
          let v = 0;
          for (let q = -1; q <= 1; q++) {
            const x = Math.max(0, Math.min(W - 2, ox + c * (t0 + i) - n * q * 1.5)), y = Math.max(0, Math.min(H - 2, oy + n * (t0 + i) + c * q * 1.5)), X = x | 0, Y = y | 0, fx = x - X, fy = y - Y;
            v += (lys(X, Y) * (1 - fx) + lys(X + 1, Y) * fx) * (1 - fy) + (lys(X, Y + 1) * (1 - fx) + lys(X + 1, Y + 1) * fx) * fy;
          }
          s[i] = v / 3;
        }
        const k = linje(s); if (k) treff[k] = (treff[k] || 0) + 1;
      }
      if (Object.values(treff).some(v => v >= 3)) break;
    }
    return treff;
  }

  // Leser et vanlig foto, for når kameraet ikke får det til
  async function foto(fil) {
    const url = URL.createObjectURL(fil), img = new Image();
    try {
      img.src = url; await img.decode();
      for (const maks of [1400, 2400, 800]) {
        const f = Math.min(1, maks / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
        c.width = img.naturalWidth * f | 0; c.height = img.naturalHeight * f | 0;
        const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(img, 0, 0, c.width, c.height);
        const t = Object.entries(bilde(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, 41)).sort((a, b) => b[1] - a[1]);
        if (t[0]?.[1] >= 2) return t[0][0];
      }
    } catch {} finally { URL.revokeObjectURL(url); }
    return null;
  }

  // Starter kameraet i et <video>. treff(kode) kalles når koden er sikker.
  async function start(video, treff) {
    const strom = await navigator.mediaDevices.getUserMedia({audio: false, video: {facingMode: {ideal: 'environment'}, width: {ideal: 1920}, height: {ideal: 1080}}});
    const spor = strom.getVideoTracks()[0], kan = spor.getCapabilities?.() || {}, c = document.createElement('canvas'), x = c.getContext('2d', {willReadFrequently: true});
    let stoppet = false, stemmer = [];
    const stopp = () => { stoppet = true; spor.stop(); video.srcObject = null; };
    const sett = o => spor.applyConstraints({advanced: [o]}).catch(() => {});
    try { video.srcObject = strom; await video.play(); } catch (f) { if (f.name !== 'AbortError') { stopp(); throw f; } }
    if (kan.focusMode?.includes?.('continuous')) sett({focusMode: 'continuous'});
    const runde = () => {
      if (stoppet) return; const vw = video.videoWidth, vh = video.videoHeight, bw = video.clientWidth, bh = video.clientHeight;
      if (vw && bw && api.paa) {
        const f = Math.max(bw / vw, bh / vh), w = Math.min(vw, bw / f) | 0, h = Math.min(vh, bh / f) | 0;      // bare det du ser
        const k = Math.min(1, 1280 / Math.max(w, h)); c.width = w * k | 0; c.height = h * k | 0;
        x.drawImage(video, (vw - w) / 2, (vh - h) / 2, w, h, 0, 0, c.width, c.height);
        const na = Date.now(); stemmer = stemmer.filter(s => na - s.t < 1500);
        for (const [kode, n] of Object.entries(bilde(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height))) stemmer.push({t: na, kode, n: Math.min(n, 3)});
        const sum = {}; let alle = 0; for (const s of stemmer) { sum[s.kode] = (sum[s.kode] || 0) + s.n; alle += s.n; }
        const best = Object.entries(sum).sort((a, b) => b[1] - a[1])[0];
        if (best && best[1] >= (best[0].length === 8 ? 5 : 3) && best[1] >= alle * .75) { stemmer = []; treff(best[0]); }
      }
      setTimeout(runde, 60);
    };
    const api = {paa: true, stopp, spor, zoom: kan.zoom?.max > 1 ? {min: kan.zoom.min || 1, max: Math.min(5, kan.zoom.max)} : null, lykt: !!kan.torch, settZoom: z => sett({zoom: z}), settLykt: p => sett({torch: p}), nullstill: () => { stemmer = []; }};
    runde(); return api;
  }
  return {start, foto, bilde};
})();
