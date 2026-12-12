/* ==========================================================================
   SLENDER.JS — Slenderman pixel vuông (thay quái vật cũ quanh avatar)
   Vòng lặp: 2 bé (gái/trai) hiện ở ô ngẫu nhiên → Slenderman nháy glitch
   → dịch chuyển tới bé → xúc tu tóm tay, nhấc lên, nuốt → sang bé tiếp theo.
   Vùng hoạt động: từ đỉnh khu avatar tới ngay trên chữ lớn (.logo) — không đè lên chữ.
   ========================================================================== */
"use strict";
(function () {
  const cv = document.getElementById("sl"); if (!cv) return;
  const hero = cv.parentNode, g = cv.getContext("2d"), rnd = Math.random, U = 3, CELL = 8 * U;
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;

  const mk = (rows, pal) => { const c = document.createElement("canvas"); c.width = rows[0].length; c.height = rows.length; const x = c.getContext("2d");
    rows.forEach((r, y) => [...r].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i, y, 1, 1); } })); return c; };
  const tint = (c, col) => { const t = document.createElement("canvas"); t.width = c.width; t.height = c.height; const x = t.getContext("2d"); x.drawImage(c, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = col; x.fillRect(0, 0, t.width, t.height); return t; };

  const SL = mk(["...kkkk...", "..kwwwwk..", "..kwwwwk..", "..kwwwwk..", "..kwwwwk..", "...kwwk...", "....kk....", "...kkkk...", "..kkrrkk..", ".kkkkrkkk.", ".kkkkrkkk.", ".kkkkrkkk.",
    ".kkkkrkkk.", ".kkkkkkkk.", ".kkkkkkkk.", "..kkkkkk..", "..kkkkkk..", "..kk..kk..", "..kk..kk..", "..kk..kk..", "..kk..kk..", "..kk..kk..", "..kk..kk..", ".kkk..kkk."],
    { k: "#0b0b10", w: "#ececf4", r: "#ff3b57" });
  const GIRL = mk(["..hhhh..", ".hhhhhh.", "hhssssh h".replace(" ", ""), "hhsesehh", ".hssssh.", "..dddd..", ".dddddd.", "sdddddds", ".dddddd.", "..l..l..", "..l..l.."],
    { h: "#6b3a1e", s: "#ffcfa8", e: "#1a1a2a", d: "#ff6fb5", l: "#ffcfa8" });
  const BOY = mk(["..hhhh..", ".hhhhhh.", ".hssssh.", ".sesess.", ".ssssss.", "..bbbb..", ".bbbbbb.", "sbbbbbbs", ".bbbbbb.", "..p..p..", "..p..p.."],
    { h: "#2b2b3a", s: "#ffcfa8", e: "#1a1a2a", b: "#4aa3ff", p: "#2b4a8a" });
  const SR = tint(SL, "#ff3b57"), SC = tint(SL, "#18f0e8");
  const SW = 10 * U, SH = 24 * U, KW = 8 * U, KH = 11 * U;

  let W, H, lim, pill, av, T = 0, ph = "wait", pt = 0, tgt = null, side = 1, ext = 0;
  const S = { x: 0, y: 0, gl: 0, mouth: 0, gulp: 0 }; let kids = [];
  const snap = v => Math.round(v / U) * U, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function layout() {
    const dpr = Math.min(2, devicePixelRatio || 1), logo = hero.querySelector(".logo"), nm = hero.querySelector(".name"), ring = hero.querySelector(".ring");
    W = hero.clientWidth; lim = logo.offsetTop - 6; H = lim + 6;           // lim = mốc dưới cùng: ngay trên chữ lớn
    cv.style.width = W + "px"; cv.style.height = H + "px"; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false;
    pill = { x: nm.offsetLeft - 8, y: nm.offsetTop - 6, w: nm.offsetWidth + 16, h: nm.offsetHeight + 12 };
    av = { x: ring.offsetLeft + ring.offsetWidth / 2, y: ring.offsetTop + ring.offsetHeight / 2, r: 84 };
    home();
  }
  const home = () => { S.x = clamp(snap(av.x + 56), 0, W - SW); S.y = clamp(snap(av.y - SH / 2 - 6), 0, lim - SH); };

  function spot() {                                         // chọn 1 ô vuông ngẫu nhiên, tránh avatar / tên / bé khác
    for (let i = 0; i < 80; i++) {
      const x = Math.round(rnd() * (W - KW - 8) / CELL) * CELL + 4, y = Math.round(rnd() * (lim - KH) / CELL) * CELL, r = { x, y: Math.min(y, lim - KH), w: KW, h: KH };
      if (Math.hypot(r.x + KW / 2 - av.x, r.y + KH / 2 - av.y) < av.r + 24 || hit(r, pill) || kids.some(k => hit(r, { x: k.x, y: k.y, w: KW, h: KH }))) continue;
      return r;
    }
    return { x: 6, y: 0 };
  }
  function spawn() { kids = ["girl", "boy"].map(t => { const s = spot(); return { t, x: s.x, y: s.y, x0: s.x, y0: s.y, a: 0, sc: 1, gone: false }; }); }

  const sc = () => { const b = cv.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight ? b : null; };
  function fx(out) {                                         // hạt pixel khi Slenderman biến mất / hiện ra
    const b = sc(); if (!b || !window.FX) return;
    FX.burst({ rect: { l: b.left + S.x, t: b.top + S.y, w: SW, h: SH }, out, n: 50, size: 3, cols: ["#0b0b10", "#ececf4", "#ff3b57", "#a855f7"], dur: .7 });
  }
  function teleportTo(k) {                                   // đứng cạnh bé (bên nào đủ chỗ), chân ngang chân
    const L = { x: k.x - SW - U * 2, w: SW }, R = { x: k.x + KW + U * 2, w: SW }, y = clamp(snap(k.y + KH - SH), 0, lim - SH);
    const ok = c => c.x >= 0 && c.x + SW <= W && !hit({ x: c.x, y, w: SW, h: SH }, pill);
    side = ok(L) && (rnd() > .5 || !ok(R)) ? -1 : 1; S.x = snap(side < 0 ? L.x : R.x); S.y = y;
    S.x = clamp(S.x, 0, W - SW);
  }
  const next = p => { ph = p; pt = 0; };
  const hand = k => ({ x: k.x + (side < 0 ? KW : 0) - (side < 0 ? 0 : 0), y: k.y + 7 * U + U / 2 });
  const mouth = () => ({ x: S.x + SW / 2, y: S.y + 4 * U });

  function step(dt) {
    T += dt; pt += dt; kids.forEach(k => k.a = Math.min(1, k.a + dt * 2.4));
    if (ph === "wait" && pt > 1.1) { tgt = kids.find(k => !k.gone); next("glitch"); }
    else if (ph === "glitch") { S.gl = Math.min(1, pt * 3); if (pt > .9) { fx(true); if (tgt) teleportTo(tgt); else { home(); spawn(); } fx(false); next("tp"); } }
    else if (ph === "tp") { S.gl = Math.max(0, 1 - pt / .35); if (pt > .35) { S.gl = 0; next(tgt ? "reach" : "wait"); } }
    else if (ph === "reach") { ext = Math.min(1, pt / .5); if (pt > .5) next("lift"); }
    else if (ph === "lift") {
      const e = Math.min(1, pt / .7), m = mouth(); tgt.x = tgt.x0 + (m.x - KW / 2 - tgt.x0) * e; tgt.y = tgt.y0 + (m.y - KH * .55 - tgt.y0) * e; if (pt > .7) next("eat");
    } else if (ph === "eat") {
      const e = Math.min(1, pt / .55); S.mouth = 1; tgt.sc = 1 - e; const m = mouth(); tgt.x = m.x - KW * tgt.sc / 2; tgt.y = m.y - KH * tgt.sc * .5;
      if (e >= 1) { tgt.gone = true; kids = kids.filter(k => !k.gone); ext = 0; S.mouth = 0; S.gulp = 1; next("gulp"); }
    } else if (ph === "gulp") { S.gulp = Math.max(0, 1 - pt / .45); if (pt > .5) { tgt = kids[0] || null; next("glitch"); } }
  }

  function tentacle(a, b, e) {
    const n = 18; for (const pass of [1, 0]) for (let i = 0; i <= n * e; i++) {
      const t = i / n, w = Math.sin(T * 7 + i * .8) * (1 - t) * 5, x = a.x + (b.x - a.x) * t + w * .4, y = a.y + (b.y - a.y) * t + w, sz = Math.max(U, snap(U * (1.9 - t * 1.1)));
      g.fillStyle = pass ? "#a855f7" : "#0b0b10"; const o = pass ? 1 : 0; g.fillRect(snap(x) - o, snap(y) - o, sz + o * 2, sz + o * 2);
    }
  }
  function sprite(img, x, y, w, h, a) { g.globalAlpha = a; g.drawImage(img, x, y, w, h); g.globalAlpha = 1; }

  function draw() {
    g.clearRect(0, 0, W, H);
    kids.forEach(k => { const s = k.t === "girl" ? GIRL : BOY, w = KW * k.sc, h = KH * k.sc, fl = k.a < 1 ? (rnd() > .4 ? 1 : .3) : 1; if (w > 1) sprite(s, snap(k.x), snap(k.y), w, h, k.a * fl); });
    const bob = snap(Math.sin(T * 2) * 2), y0 = S.y + (ph === "wait" || ph === "gulp" ? bob : 0);
    if (tgt && (ph === "reach" || ph === "lift" || ph === "eat")) {
      const hd = hand(tgt), sh = { x: S.x + SW / 2 + side * 2 * U, y: y0 + 9 * U }; tentacle(sh, ph === "reach" ? { x: sh.x + (hd.x - sh.x) * ext, y: sh.y + (hd.y - sh.y) * ext } : hd, 1);
    }
    g.save(); g.translate(0, y0 + SH); g.scale(1, 1 - S.gulp * .06); g.translate(0, -(y0 + SH));
    if (S.gl > 0) {                                           // glitch: cắt lát ngang, lệch, bóng đỏ/lục lam, nhấp nháy
      for (let r = 0; r < 24; r += 2) { const dx = (rnd() - .5) * S.gl * 18, a = rnd() > S.gl * .55 ? 1 : .25;
        g.globalAlpha = a; g.drawImage(SL, 0, r, 10, 2, S.x + dx, y0 + r * U, SW, 2 * U); g.globalAlpha = a * .5 * S.gl; g.drawImage(rnd() > .5 ? SR : SC, 0, r, 10, 2, S.x - dx * 1.6, y0 + r * U, SW, 2 * U); }
      g.globalAlpha = 1;
    } else g.drawImage(SL, S.x, y0, SW, SH);
    if (S.mouth) { g.fillStyle = "#000"; g.fillRect(S.x + 4 * U, y0 + 3 * U, 2 * U, 3 * U); }   // mở miệng nuốt
    g.restore();
  }

  layout(); spawn(); kids.forEach(k => k.a = 1);
  addEventListener("load", layout); new ResizeObserver(layout).observe(hero);
  if (RM) { draw(); return; }
  let last = 0, on = true;
  const loop = t => { if (!on) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; step(dt); draw(); requestAnimationFrame(loop); };
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !on) { on = true; last = performance.now(); requestAnimationFrame(loop); } on = v; }).observe(cv);
  requestAnimationFrame(loop);
})();
