/* ==========================================================================
   SLENDER.JS — Slenderman pixel cao gầy (theo ảnh mẫu) + 6 xúc tu sau lưng
   Vòng lặp: 2 bé (gái/trai) hiện ở ô ngẫu nhiên → Slenderman nháy glitch
   → dịch chuyển tới bé → 3 xúc tu bên đó vươn ra siết lấy, nhấc lên, nuốt → sang bé tiếp theo.
   3 xúc tu bên kia vẫn uốn lượn. Vùng hoạt động: từ đỉnh khu avatar tới ngay trên chữ lớn (.logo).
   ========================================================================== */
"use strict";
(function () {
  const cv = document.getElementById("sl"); if (!cv) return;
  const hero = cv.parentNode, g = cv.getContext("2d"), rnd = Math.random, U = 3, CELL = 8 * U, root = document.documentElement;
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches;

  const mk = (rows, pal) => { const c = document.createElement("canvas"); c.width = rows[0].length; c.height = rows.length; const x = c.getContext("2d");
    rows.forEach((r, y) => [...r].forEach((ch, i) => { if (pal[ch]) { x.fillStyle = pal[ch]; x.fillRect(i, y, 1, 1); } })); return c; };
  const tint = (c, col) => { const t = document.createElement("canvas"); t.width = c.width; t.height = c.height; const x = t.getContext("2d"); x.drawImage(c, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = col; x.fillRect(0, 0, t.width, t.height); return t; };

  /* Slenderman 11×40: đầu trắng nhẵn không mặt, vest đen, sơ mi trắng + cà vạt đen, tay dài tới gối, chân dài.
     Tỷ lệ cao/rộng ≈ 3.6 : 1 — thuôn dài, không vuông mập.  k = đen, g = ánh vải vest, w = trắng */
  const rep = (s, n) => Array(n).fill(s);
  const SLR = [
    "....www....", "...wwwww...", "...wwwww...", "...wwwww...", "...wwwww...", "...wwwww...", "....www....", "....kwk....",   // đầu + cổ (0–7)
    ".kkkkwkkkk.", ".kkkwkwkkk.", ".k.kwkwk.k.", ".k.kgkgk.k.", ".k.kgkgk.k.",                                                            // vai + ngực (8–12)
    ...rep(".k.kkkkk.k.", 8),                                                                                                               // thân (13–20)
    ".w.kkkkk.w.", ".w.kk.kk.w.",                                                                                                           // bàn tay + hông (21–22)
    ...rep("...kk.kk...", 15),                                                                                                              // chân dài (23–37)
    "..kkk.kkk..", "..kkk.kkk.."                                                                                                            // giày (38–39)
  ];
  const SL = mk(SLR, { k: "#0b0b10", g: "#2b2b38", w: "#ececf4" });
  const GIRL = mk(["..hhhh..", ".hhhhhh.", "hhsssshh", "hhsesehh", ".hssssh.", "..dddd..", ".dddddd.", "sdddddds", ".dddddd.", "..l..l..", "..l..l.."],
    { h: "#6b3a1e", s: "#ffcfa8", e: "#1a1a2a", d: "#ff6fb5", l: "#ffcfa8" });
  const BOY = mk(["..hhhh..", ".hhhhhh.", ".hssssh.", ".sesess.", ".ssssss.", "..bbbb..", ".bbbbbb.", "sbbbbbbs", ".bbbbbb.", "..p..p..", "..p..p.."],
    { h: "#2b2b3a", s: "#ffcfa8", e: "#1a1a2a", b: "#4aa3ff", p: "#2b4a8a" });
  const SR = tint(SL, "#ff3b57"), SC = tint(SL, "#18f0e8");
  const SW = 11 * U, SH = SLR.length * U, KW = 8 * U, KH = 11 * U;

  /* viền sáng quanh Slenderman + xúc tu (lấy màu --acc-3 của bộ màu đang chọn) để nổi trên nền tối */
  let RIMc = "#a855f7", RIM = tint(SL, RIMc);
  const readRim = () => { RIMc = getComputedStyle(root).getPropertyValue("--acc-3").trim() || "#a855f7"; RIM = tint(SL, RIMc); };
  readRim(); new MutationObserver(readRim).observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  let W, H, lim, pill, av, T = 0, ph = "wait", pt = 0, tgt = null, side = 1, ext = 0;
  const S = { x: 0, y: 0, gl: 0, mouth: 0, gulp: 0 }; let kids = [];
  const snap = v => Math.round(v / U) * U, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

  function layout() {
    const dpr = Math.min(2, devicePixelRatio || 1), logo = hero.querySelector(".logo"), nm = hero.querySelector(".name"), ring = hero.querySelector(".ring");
    W = hero.clientWidth; lim = logo.offsetTop - 6; H = lim + 6;           // lim = mốc dưới cùng: ngay trên chữ lớn
    cv.style.width = W + "px"; cv.style.height = H + "px"; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = false;
    pill = { x: nm.offsetLeft - 8, y: nm.offsetTop - 6, w: nm.offsetWidth + 16, h: nm.offsetHeight + 12 };
    av = { x: ring.offsetLeft + ring.offsetWidth / 2, y: ring.offsetTop + ring.offsetHeight / 2, r: 98 };   // 98 = avatar + viền vải khâu bên ngoài
    home();
  }
  const home = () => {                                       // đứng cạnh vòng avatar, phía còn nhiều chỗ hơn
    const right = W - (av.x + av.r + 4 + SW), left = av.x - av.r - 4 - SW, x = right >= left ? av.x + av.r + 4 : av.x - av.r - 4 - SW;
    S.x = clamp(snap(x), 0, W - SW); S.y = clamp(snap(av.y - SH / 2 - 6), 0, lim - SH);
  };

  function spot() {                                          // chọn 1 ô ngẫu nhiên ở nửa dưới (để Slenderman đứng cùng mặt đất), tránh avatar / tên / bé khác
    const y0 = Math.max(0, Math.min(SH - KH, lim - KH));
    for (let i = 0; i < 80; i++) {
      const x = Math.round(rnd() * (W - KW - 8) / CELL) * CELL + 4, y = snap(y0 + rnd() * Math.max(0, lim - KH - y0)), r = { x, y, w: KW, h: KH };
      if (Math.hypot(r.x + KW / 2 - av.x, r.y + KH / 2 - av.y) < av.r + 24 || hit(r, pill) || kids.some(k => hit(r, { x: k.x, y: k.y, w: KW, h: KH }))) continue;
      return r;
    }
    return { x: 6, y: Math.max(0, lim - KH) };
  }
  function spawn() { kids = ["girl", "boy"].map(t => { const s = spot(); return { t, x: s.x, y: s.y, x0: s.x, y0: s.y, a: 0, sc: 1, gone: false }; }); }

  const sc = () => { const b = cv.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight ? b : null; };
  function fx(out) {                                         // mảnh vải đen/trắng khi Slenderman biến mất / hiện ra
    const b = sc(); if (!b || !window.FX) return;
    FX.burst({ rect: { l: b.left + S.x, t: b.top + S.y, w: SW, h: SH }, out, cell: 14, cols: ["#0b0b10", "#0b0b10", "#ececf4", "#ff3b57", "#a855f7"], dur: .7 });
  }
  function teleportTo(k) {                                   // đứng cạnh bé (bên nào đủ chỗ), chân ngang chân
    const L = { x: k.x - SW - U * 2, w: SW }, R = { x: k.x + KW + U * 2, w: SW }, y = clamp(snap(k.y + KH - SH), 0, lim - SH);
    const ok = c => c.x >= 0 && c.x + SW <= W && !hit({ x: c.x, y, w: SW, h: SH }, pill);
    side = ok(L) && (rnd() > .5 || !ok(R)) ? -1 : 1; S.x = snap(side < 0 ? L.x : R.x); S.y = y;
    S.x = clamp(S.x, 0, W - SW);
  }
  const next = p => { ph = p; pt = 0; };
  const mouth = () => ({ x: S.x + SW / 2, y: S.y + 4 * U });

  function step(dt) {
    T += dt; pt += dt; kids.forEach(k => k.a = Math.min(1, k.a + dt * 2.4));
    if (ph === "wait" && pt > 1.1) { tgt = kids.find(k => !k.gone); next("glitch"); }
    else if (ph === "glitch") { S.gl = Math.min(1, pt * 3); if (pt > .9) { fx(true); if (tgt) teleportTo(tgt); else { home(); spawn(); } fx(false); next("tp"); } }
    else if (ph === "tp") { S.gl = Math.max(0, 1 - pt / .35); if (pt > .35) { S.gl = 0; next(tgt ? "reach" : "wait"); } }
    else if (ph === "reach") { ext = Math.min(1, pt / .55); if (pt > .55) next("lift"); }
    else if (ph === "lift") {
      const e = Math.min(1, pt / .7), m = mouth(); tgt.x = tgt.x0 + (m.x - KW / 2 - tgt.x0) * e; tgt.y = tgt.y0 + (m.y - KH * .55 - tgt.y0) * e; if (pt > .7) next("eat");
    } else if (ph === "eat") {
      const e = Math.min(1, pt / .55); S.mouth = 1; tgt.sc = 1 - e; const m = mouth(); tgt.x = m.x - KW * tgt.sc / 2; tgt.y = m.y - KH * tgt.sc * .5;
      if (e >= 1) { tgt.gone = true; kids = kids.filter(k => !k.gone); ext = 0; S.mouth = 0; S.gulp = 1; next("gulp"); }
    } else if (ph === "gulp") { S.gulp = Math.max(0, 1 - pt / .45); if (pt > .5) { tgt = kids[0] || null; next("glitch"); } }
  }

  /* ---------- 6 xúc tu: 3 bên trái + 3 bên phải, gốc ở lưng/vai (vẽ trước thân nên gốc bị che) ---------- */
  /* trạng thái nghỉ: cong xoắn như ảnh mẫu — xúc tu trên cuộn xuống, giữa uốn chữ S, dưới rũ cuộn vào */
  function idlePts(ax, ay, sg, j, agg) {
    const N = 32, step = U, pts = [], breathe = 1 + .22 * Math.sin(T * 1.6 + j * 1.3 + (sg > 0 ? 0 : 2));   // bước = 1 ô → đường liền, không đứt ở đầu nhọn
    let ang = [-1.25, -.5, .4][j], x = 0, y = 0; const kap = [.2, -.13, .17][j] * breathe;
    for (let n = 0; n < N; n++) {
      const t = n / N;
      ang += kap * (.4 + 1.6 * t) * .2 + Math.sin(T * 2.1 * agg + j * 1.9 + n * .36 + (sg > 0 ? 0 : 1.3)) * .03 * (.4 + t) * agg;
      x += Math.cos(ang) * step; y += Math.sin(ang) * step; pts.push([ax + sg * x, ay + y, t]);
    }
    return pts;
  }
  /* trạng thái tóm: vươn từ gốc tới mục tiêu (e = mức vươn 0→1), lượn sóng và nhỏ dần khi đã siết chặt */
  function reachPts(ax, ay, tx, ty, j, e) {
    const N = 40, pts = [], dx = tx - ax, dy = ty - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, bow = (j - 1) * 26 * (1 - .5 * e);
    for (let n = 0; n <= N * e; n++) {
      const u = n / N, w = bow * Math.sin(Math.PI * u) + Math.sin(T * 9 + u * 8 + j * 2) * 5 * (1 - u * .3) * (1 - e * .4);
      pts.push([ax + dx * u + nx * w, ay + dy * u + ny * w, u]);
    }
    return pts;
  }
  function paint(pts) {                                      // lõi đen + viền sáng, thu nhỏ dần về đầu nhọn
    for (const pass of [1, 0]) for (let i = 0; i < pts.length; i++) {
      const q = pts[i], t = q[2], sz = Math.max(U, snap(U * (3.1 - 2.1 * t))) + (i === pts.length - 1 && pts.length > 20 ? U : 0), o = pass ? U * .6 : 0;   // gốc dày → đầu nhọn
      g.globalAlpha = pass ? .85 : 1; g.fillStyle = pass ? RIMc : "#0b0b10"; g.fillRect(snap(q[0]) - o, snap(q[1]) - o, sz + o * 2, sz + o * 2);
    }
    g.globalAlpha = 1;
  }
  function tendrils(y0) {
    const cx = S.x + SW / 2, hunt = tgt && (ph === "reach" || ph === "lift" || ph === "eat"), gs = -side;   // gs: phía bé đang đứng
    for (let n = 0; n < 6; n++) {
      const sg = n < 3 ? -1 : 1, j = n % 3, ax = cx + sg * 1.4 * U, ay = y0 + (8.5 + j * 1.8) * U;
      if (hunt && sg === gs) {                               // 3 xúc tu bên này siết bé: tay / thân / chân
        const kc = { x: tgt.x + KW * tgt.sc / 2, y: tgt.y + KH * tgt.sc / 2 };
        paint(reachPts(ax, ay, kc.x, kc.y + (j - 1) * KH * .28 * tgt.sc, j, ext));
      } else paint(idlePts(ax, ay, sg, j, hunt ? 1.25 : 1));
    }
  }

  function sprite(img, x, y, w, h, a) { g.globalAlpha = a; g.drawImage(img, x, y, w, h); g.globalAlpha = 1; }
  const kidDraw = k => { const s = k.t === "girl" ? GIRL : BOY, w = KW * k.sc, h = KH * k.sc, fl = k.a < 1 ? (rnd() > .4 ? 1 : .3) : 1; if (w > 1) sprite(s, snap(k.x), snap(k.y), w, h, k.a * fl); };

  function draw() {
    g.clearRect(0, 0, W, H);
    const carried = tgt && (ph === "lift" || ph === "eat") ? tgt : null;
    kids.forEach(k => { if (k !== carried) kidDraw(k); });
    const bob = snap(Math.sin(T * 2) * 2), y0 = S.y + (ph === "wait" || ph === "gulp" ? bob : 0);
    tendrils(y0);
    g.save(); g.translate(0, y0 + SH); g.scale(1, 1 - S.gulp * .06); g.translate(0, -(y0 + SH));
    if (S.gl > 0) {                                           // glitch: cắt lát ngang, lệch, bóng đỏ/lục lam, nhấp nháy
      for (let r = 0; r < SLR.length; r += 2) { const dx = (rnd() - .5) * S.gl * 18, a = rnd() > S.gl * .55 ? 1 : .25;
        g.globalAlpha = a; g.drawImage(SL, 0, r, 11, 2, S.x + dx, y0 + r * U, SW, 2 * U); g.globalAlpha = a * .5 * S.gl; g.drawImage(rnd() > .5 ? SR : SC, 0, r, 11, 2, S.x - dx * 1.6, y0 + r * U, SW, 2 * U); }
      g.globalAlpha = 1;
    } else {
      const o = U * .7; g.globalAlpha = .8; for (const [dx, dy] of [[-o, 0], [o, 0], [0, -o], [0, o]]) g.drawImage(RIM, S.x + dx, y0 + dy, SW, SH);
      g.globalAlpha = 1; g.drawImage(SL, S.x, y0, SW, SH);
    }
    if (carried) kidDraw(carried);                            // bé được nhấc lên miệng, vẽ đè lên đầu
    if (S.mouth) { g.fillStyle = "#000"; g.fillRect(S.x + 4 * U, y0 + 2 * U, 3 * U, 4 * U); }   // mở miệng nuốt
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
