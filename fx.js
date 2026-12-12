/* ==========================================================================
   FX.JS — hệ thống hạt pixel dùng chung (window.FX)
   1) Cuộn xuống: hạt bay từ mọi hướng vào, ghép thành từng khối nội dung
   2) Cuộn lên  : khối tan thành hạt, dạt ra 2 bên lề màn hình
   3) Nền       : bụi pixel ghép / tan theo hướng cuộn
   Avatar (avatar.js) và Slenderman (slender.js) cũng gọi FX.burst().
   ========================================================================== */
"use strict";
(function () {
  const RM = matchMedia("(prefers-reduced-motion:reduce)").matches, rnd = Math.random;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || "#ff3b57";
  const palette = () => [css("--acc"), css("--acc-3"), "#ffffff", css("--tint")];
  const MAX = 4500;                                   // tối đa số hạt cùng lúc

  if (RM) {                                           // giảm chuyển động: chỉ hiện/ẩn thường
    window.FX = { burst() {}, palette, RM };
    window.pxReveal = e => e.target.classList.toggle("in", e.intersectionRatio >= .14);
    return;
  }

  const cv = document.createElement("canvas"); cv.id = "pix"; document.body.appendChild(cv);
  const g = cv.getContext("2d"), P = []; let run = false, last = 0, W = 0, H = 0;
  const fit = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  fit(); addEventListener("resize", fit);
  const easeOut = t => 1 - Math.pow(1 - t, 3), easeIn = t => t * t;

  /* o = { el, follow, rect:{l,t,w,h}, v0, vs, out, n, size, cols, sample(u,v), disc, snap, alpha, dur, cb } */
  function burst(o) {
    const r = o.rect || (() => { const b = o.el.getBoundingClientRect(); return { l: b.left, t: b.top, w: b.width, h: b.height }; })();
    const n = Math.min(o.n, MAX - P.length); if (n <= 0) return;
    const grp = { n, cb: o.cb }, cols = o.cols || palette(), s = o.size || 4, v0 = o.v0 || 0, vs = o.vs == null ? 1 : o.vs;
    for (let i = 0; i < n; i++) {
      let u = rnd(), v = rnd();
      if (o.disc) { const a = rnd() * 6.283, d = Math.sqrt(rnd()) * .5; u = .5 + Math.cos(a) * d; v = .5 + Math.sin(a) * d; }
      const c = o.sample ? o.sample(u, v) : cols[rnd() * cols.length | 0];
      const p = { el: o.follow ? o.el : null, u: v0 === 0 && vs === 1 ? u : u, v: v0 + v * vs, out: !!o.out, t: -rnd() * .35,
        dur: (o.dur || 1) * (.75 + rnd() * .5), s, c, a: o.alpha || .95, ph: rnd() * 6.28, grp };
      let tx = r.l + u * r.w, ty = o.follow && o.el ? 0 : r.t + p.v * r.h;
      if (o.snap) { tx = Math.round(tx / o.snap) * o.snap; ty = Math.round(ty / o.snap) * o.snap; }
      p.tx = tx; p.ty = ty;
      if (p.out) {                                    // tan: dạt về lề trái / phải gần nhất
        const side = tx < W / 2 ? -1 : 1, dist = (side < 0 ? tx : W - tx) + 30;
        p.dx = side * dist * (.35 + rnd() * .65); p.dy = (rnd() - .5) * 90 - 20;
      } else {                                        // ghép: bay từ mọi hướng vào
        const a = rnd() * 6.283, d = 160 + rnd() * Math.max(W, H) * .55; p.dx = Math.cos(a) * d; p.dy = Math.sin(a) * d;
      }
      P.push(p);
    }
    if (!run) { run = true; last = performance.now(); requestAnimationFrame(tick); }
  }

  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; g.clearRect(0, 0, W, H);
    let cur = "";
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i]; p.t += dt; if (p.t < 0) continue;
      const k = p.t / p.dur;
      if (k >= 1 || (p.el && !p.el.isConnected)) { P[i] = P[P.length - 1]; P.pop(); if (--p.grp.n === 0 && p.grp.cb) p.grp.cb(); continue; }
      let x = p.tx, y = p.ty;
      if (p.el) { const b = p.el.getBoundingClientRect(); x = b.left + p.u * b.width; y = b.top + p.v * b.height; }   // bám theo khi trang đang cuộn
      const e = p.out ? easeIn(k) : easeOut(k);
      if (p.out) { x += p.dx * e; y += p.dy * e + Math.sin(k * 9 + p.ph) * 7 * k; } else { x += p.dx * (1 - e); y += p.dy * (1 - e); }
      g.globalAlpha = p.a * (p.out ? 1 - k : k < .8 ? Math.min(1, k * 3) : (1 - k) / .2);
      if (p.c !== cur) g.fillStyle = cur = p.c;
      g.fillRect(Math.round(x / p.s) * p.s, Math.round(y / p.s) * p.s, p.s, p.s);
    }
    g.globalAlpha = 1;
    if (P.length) requestAnimationFrame(tick); else { run = false; g.clearRect(0, 0, W, H); }
  }

  /* ---------- khối nội dung: ghép khi hiện, tan khi ẩn ---------- */
  function reveal(el, out) {
    const r = el.getBoundingClientRect(), top = Math.max(r.top, 0), bot = Math.min(r.bottom, H);
    if (bot - top < 8 || r.height < 1) return;
    burst({ el, follow: !out, out, rect: { l: r.left, t: top, w: r.width, h: bot - top }, v0: (top - r.top) / r.height, vs: (bot - top) / r.height,
      n: Math.max(40, Math.min(520, r.width * (bot - top) / 140 | 0)), size: 4, dur: out ? .9 : 1 });
  }
  window.pxReveal = e => {
    const el = e.target, c = el.classList, quiet = performance.now() - (window.pxQuiet || 0) < 450;
    if (e.intersectionRatio >= .14 && !c.contains("in")) { c.remove("out"); c.add("in"); if (!quiet) reveal(el, false); }
    else if (e.intersectionRatio < .14 && c.contains("in") && e.boundingClientRect.top > H * .4) { c.remove("in"); c.add("out"); reveal(el, true); }
  };

  /* ---------- nền: bụi pixel ghép vào lưới chấm khi cuộn xuống, tan ra lề khi cuộn lên ---------- */
  let ly = scrollY, acc = 0;
  addEventListener("scroll", () => {
    acc += scrollY - ly; ly = scrollY;
    if (Math.abs(acc) < 140 || P.length > MAX - 900) return;
    burst({ rect: { l: 0, t: 0, w: W, h: H }, out: acc < 0, n: 150, size: 3, snap: 22, alpha: .55, dur: 1.2 }); acc = 0;
  }, { passive: true });

  window.FX = { burst, palette, RM };
})();
