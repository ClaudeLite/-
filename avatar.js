/* ==========================================================================
   AVATAR.JS — avatar ảnh / video (tối đa 4) + vòng đếm giờ + nhiễu sóng màu khi đổi
   Cấu hình trong config.js:  avatar: { dir:"icon/", list:["ava","ava2",{name:"ava3", focus:"50% 20%"}], seconds:15, focus:"50% 30%" }
   (file nằm trong thư mục icon/ — CONFIG.iconBase).
   • Video được CHIẾU thẳng trong khuôn tròn avatar: video chạy ẩn, từng khung hình vẽ vào khuôn (tự lặp, tắt tiếng) nên không bao giờ hiện
     ô xem video / nút toàn màn hình, kể cả trong trình duyệt điện thoại không cho phát inline.
   • focus = điểm của khung hình được giữ ở giữa khuôn: "x% y%". Mặc định "50% 30%" (lấy phần trên khung hình
     nơi thường có mặt người). Nếu không khai báo focus và trình duyệt hỗ trợ dò mặt (FaceDetector) thì tự canh theo mặt.
   ========================================================================== */
"use strict";
(function () {
  const av = document.getElementById("avatar"), ring = av && av.parentNode; if (!av) return;
  /* hỗ trợ: avatar:{ dir, list:["ava",{name:"ava2",seconds:25,focus:"50% 20%"}], seconds, focus } | avatars:[...] + avatarSeconds | avatar:"ten" */
  const A = CONFIG.avatar, cfg = A && typeof A === "object" ? A : { list: CONFIG.avatars || [A], seconds: CONFIG.avatarSeconds };
  const list = (cfg.list || []).filter(Boolean).slice(0, 4).map(x => typeof x === "string" ? { name: x } : x);
  if (!list.length) return;
  const DIR = cfg.dir || CONFIG.iconBase, SEC = cfg.seconds || 12, rnd = Math.random, FOCUS = cfg.focus || "50% 30%";
  let SEEK = false; try { SEEK = localStorage.getItem("hd-av-seek") === "1"; } catch (e) {}
  const isVid = u => /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(u);
  /* không ghi đuôi file → tự dò .mp4 .png .jpg .jpeg .webp */
  const urls = n => (/\.\w{3,4}$/.test(n) || isAbs(n) ? [n] : [".mp4", ".png", ".jpg", ".jpeg", ".webp"].map(e => n + e)).map(f => asset(f, DIR));

  /* "x% y%" → [0..1, 0..1] */
  const parseFocus = s => { const m = String(s || "").match(/(-?[\d.]+)%?\s+(-?[\d.]+)%?/); return m ? [Math.min(1, Math.max(0, m[1] / 100)), Math.min(1, Math.max(0, m[2] / 100))] : [.5, .3]; };
  const setFocus = (m, f) => { m._f = f; m.style.objectPosition = f[0] * 100 + "% " + f[1] * 100 + "%"; };

  async function load(item) {
    for (const u of urls(item.name)) { const m = await loadOne(u); if (m) { m._item = item; return m; } }
    return null;
  }
  function loadOne(u) {
    return new Promise(res => {
      if (isVid(u)) {
        /* video chạy ẨN (ngoài màn hình), từng khung hình được vẽ vào <canvas> trong khuôn avatar → không bao giờ hiện ô xem video / nút toàn màn hình */
        const v = document.createElement("video");
        v.muted = v.loop = v.playsInline = true; v.controls = false; v.disablePictureInPicture = true; v.preload = "auto";
        ["muted", "playsinline", "webkit-playsinline", "disablepictureinpicture", "disableremoteplayback"].forEach(a => v.setAttribute(a, ""));
        v.setAttribute("x-webkit-airplay", "deny"); v.tabIndex = -1;
        v.style.cssText = "position:fixed;left:-8px;top:-8px;width:2px;height:2px;opacity:0;pointer-events:none";
        document.body.appendChild(v);
        const c = document.createElement("canvas"); c.width = c.height = 340; c._v = v; c._ctx = c.getContext("2d"); c._seek = SEEK;
        let done = false;
        const ok = () => { if (!done) { done = true; res(c); } }, bad = () => { if (!done) { done = true; v.remove(); res(null); } };
        /* trình duyệt không cho phát inline (bật toàn màn hình) → thoát ngay, chuyển sang chế độ tua từng khung, nhớ cho lần sau */
        const toSeek = () => { SEEK = true; c._seek = true; try { localStorage.setItem("hd-av-seek", "1"); } catch (e) {} try { v.pause(); if (v.webkitExitFullscreen) v.webkitExitFullscreen(); } catch (e) {} };
        v.addEventListener("webkitbeginfullscreen", () => { try { v.webkitExitFullscreen(); } catch (e) {} toSeek(); });
        v.addEventListener("webkitendfullscreen", () => { if (c._seek) try { v.pause(); } catch (e) {} });
        v.addEventListener("loadeddata", ok); v.addEventListener("canplay", ok); v.addEventListener("loadedmetadata", () => setTimeout(ok, 800)); v.onerror = bad;
        v.src = u;
        if (!SEEK) {
          const p = v.play(); if (p && p.catch) p.catch(() => {});
          setTimeout(() => { if (v.webkitDisplayingFullscreen) toSeek(); }, 350);
          setTimeout(() => { if (!c._seek && v.paused) c._seek = true; }, 1600);          // bị chặn tự phát → tua từng khung
        }
      } else { const i = new Image(); i.alt = ""; i.draggable = false; i.onload = () => res(i); i.onerror = () => res(null); i.src = u; }
    });
  }
  const sizeOf = m => { const e = m._v || m; return e.videoWidth ? [e.videoWidth, e.videoHeight] : [e.naturalWidth, e.naturalHeight]; };

  /* tự canh theo khuôn mặt (nếu trình duyệt hỗ trợ và chưa khai báo focus) */
  async function autoFocus(m) {
    if (!("FaceDetector" in window) || (m._item && m._item.focus) || cfg.focus) return;
    try {
      const [w, h] = sizeOf(m); if (!w || !h) return;
      const f = (await new FaceDetector({ fastMode: true, maxDetectedFaces: 1 }).detect(m._v || m))[0]; if (!f) return;
      const b = f.boundingBox, s = Math.min(w, h), pos = (c, len) => len > s ? Math.min(1, Math.max(0, ((c / s) - .5) / (len / s - 1))) : .5;
      setFocus(m, [pos(b.x + b.width / 2, w), pos(b.y + b.height / 2, h)]);
    } catch (e) { /* không hỗ trợ → giữ focus mặc định */ }
  }

  /* lấy màu thật của avatar (lưới 48×48, đúng vùng đang hiển thị trong khuôn) để mảnh vải mang đúng màu ảnh */
  function sampler(m) {
    try {
      const N = 48, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"), [w, h] = sizeOf(m), s = Math.min(w, h), f = m._f || [.5, .5];
      x.drawImage(m._v || m, (w - s) * f[0], (h - s) * f[1], s, s, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data;
      return (u, v) => { const i = ((v * N | 0) * N + (u * N | 0)) * 4; return `rgb(${d[i] & 240 | 8},${d[i + 1] & 240 | 8},${d[i + 2] & 240 | 8})`; };
    } catch (e) { return null; }
  }
  const onScreen = () => { const b = av.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight && window.FX && !FX.RM; };
  const wave = (out, m) => new Promise(res => {
    if (!onScreen()) return res();
    FX.burst({ el: av, follow: true, disc: true, out, n: 1500, size: 3, sample: sampler(m) || null, cols: FX.palette(), dur: 1.1, alpha: 1, cb: res });
  });

  /* nhiễu sóng màu kiểu tivi mất tín hiệu: ảnh uốn lượn theo sóng, hạt màu và dải màu chạy dọc. Không rung khung. */
  const N = 180, tv = document.createElement("canvas"); tv.className = "tv"; tv.width = tv.height = N;
  const tx = tv.getContext("2d"), grain = document.createElement("canvas"); grain.width = grain.height = 90;
  const gx = grain.getContext("2d"), dots = gx.createImageData(90, 90);
  let tvRun = 0, t0 = 0;
  function tvDraw() {
    const t = performance.now(), k = Math.min(1, (t - t0) / 200) * (tv._end ? Math.max(0, (tv._end - t) / 350) : 1);   // mạnh dần rồi nhạt dần
    tx.clearRect(0, 0, N, N);
    const m = av.firstElementChild;
    if (m) {
      const w = m.naturalWidth || m.width, h = m.naturalHeight || m.height, sq = Math.min(w, h), f = m._f || [.5, .3];
      if (sq) for (let y = 0; y < N; y += 3) {
        const dx = (Math.sin(y / 11 + t / 60) * 9 + Math.sin(y / 4 - t / 35) * 4) * k;
        tx.drawImage(m, (w - sq) * f[0], (h - sq) * f[1] + y / N * sq, sq, sq * 3 / N, dx, y, N, 3);
      }
    }
    const p = dots.data;
    for (let i = 0; i < p.length; i += 4) { p[i] = Math.random() * 255; p[i + 1] = Math.random() * 255; p[i + 2] = Math.random() * 255; p[i + 3] = 255; }
    gx.putImageData(dots, 0, 0);
    tx.globalAlpha = .7 * k; tx.drawImage(grain, 0, 0, N, N);
    tx.globalAlpha = .4 * k;
    ["#f22", "#ff2", "#2f4", "#2ff", "#24f", "#f2f"].forEach((c, n) => { tx.fillStyle = c; tx.fillRect(0, (n * 14 + t / 3) % (N + 40) - 20, N, 9); });
    tx.globalAlpha = 1;
    tvRun = requestAnimationFrame(tvDraw);
  }
  function tvOn() {
    Object.assign(tv.style, { left: av.offsetLeft + "px", top: av.offsetTop + "px", width: av.offsetWidth + "px", height: av.offsetHeight + "px" });
    ring.appendChild(tv); tv._end = 0; t0 = performance.now(); cancelAnimationFrame(tvRun); tvDraw();
    return new Promise(r => setTimeout(r, 450));
  }
  function tvOff() { cancelAnimationFrame(tvRun); tv.remove(); }

  /* vòng đếm giờ quanh avatar */
  ring.insertAdjacentHTML("beforeend", '<svg class="tmr" viewBox="0 0 220 220" aria-hidden="true"><circle class="t0" cx="110" cy="110" r="84"/><circle class="t1" cx="110" cy="110" r="84" pathLength="1"/></svg>');
  const fg = ring.querySelector(".t1"); let anim, cur = null, idx = -1, busy = false;
  function timer() { if (anim) anim.cancel(); if (list.length < 2) { ring.querySelector(".tmr").style.display = "none"; return; }
    anim = fg.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 1 }], { duration: (list[idx] && list[idx].seconds || SEC) * 1000, easing: "linear", fill: "forwards" }); anim.onfinish = rotate; }

  function put(m) {
    setFocus(m, parseFocus(m._item && m._item.focus || FOCUS));
    m.style.opacity = 0; av.textContent = "";
    if (cur && cur._v && cur !== m) { try { cur._v.pause(); cur._v.remove(); } catch (e) {} }
    av.appendChild(m); cur = m; autoFocus(m);
  }
  async function rotate() {
    if (busy) return; busy = true;
    let n = idx, m = null;                                   // bỏ qua tên chưa có file
    for (const k of list.map((_, k) => k).filter(k => k !== idx).sort(() => rnd() - .5)) { if ((m = await load(list[k]))) { n = k; break; } }
    if (!m) { await tvOn(); tvOff(); timer(); busy = false; return; }
    await tvOn();                                   // nhiễu như tivi
    put(m); idx = n; m.style.opacity = 1;
    tv._end = performance.now() + 450; await new Promise(r => setTimeout(r, 450)); tvOff(); timer(); busy = false;             // mảnh vải ghép lại thành avatar mới
  }

  /* vẽ từng khung hình của video ẩn vào canvas trong khuôn avatar (cắt vuông theo focus) */
  const pump = () => {
    const c = cur;
    if (c && c._v && !document.hidden) { const v = c._v, w = v.videoWidth, h = v.videoHeight;
      if (w && v.readyState >= 2) { const s = Math.min(w, h), f = c._f || [.5, .3]; try { c._ctx.drawImage(v, (w - s) * f[0], (h - s) * f[1], s, s, 0, 0, c.width, c.height); } catch (e) {} } }
    requestAnimationFrame(pump);
  };
  requestAnimationFrame(pump);
  /* chế độ tua: không gọi play() (nên không bao giờ bật toàn màn hình), cứ ~0.1s tua tới 1 khung */
  setInterval(() => { const c = cur; if (c && c._seek && c._v && c._v.duration > 0 && !c._v.seeking && !document.hidden) { const v = c._v; try { v.pause(); v.currentTime = (v.currentTime + .1) % v.duration; } catch (e) {} } }, 100);
  /* trình duyệt chặn tự phát: chạm lần đầu / quay lại tab thì thử phát tiếp (chỉ khi KHÔNG ở chế độ tua) */
  const kick = () => { const c = cur; if (c && c._v && !c._seek && c._v.paused) { const p = c._v.play(); if (p && p.catch) p.catch(() => {}); } };
  addEventListener("pointerdown", kick, { passive: true }); document.addEventListener("visibilitychange", kick);

  window.avatarNext = rotate;
  (async function init() {
    for (let i = 0; i < list.length; i++) { const m = await load(list[i]); if (m) { idx = i; put(m); m.style.opacity = 1; break; } }
    timer();
  })();
})();

/* ===== Vòng thánh giá phát sáng quay quanh avatar. Vòng đếm giờ vẫn chạy, chỉ được ẩn đi. ===== */
(function () {
  const c = document.getElementById("orb"); if (!c) return;
  const css = document.createElement("style");
  css.textContent = ".avatar{border:4px solid #cfd4e4!important;box-shadow:0 0 14px rgba(255,235,240,.55),0 0 34px rgba(190,60,70,.45)!important}.tmr,.aura{opacity:0!important;animation:none!important}";
  document.head.appendChild(css);
  const g = c.getContext("2d"), S = 340, M = S / 2, D = Math.min(devicePixelRatio || 1, 2), TAU = Math.PI * 2;
  c.width = c.height = S * D;
  /* vẽ sẵn một cây thánh giá đầu loe, tâm đỏ, quầng trắng */
  const cross = document.createElement("canvas"); cross.width = cross.height = 160;
  const x = cross.getContext("2d"); x.translate(80, 72);
  const arm = (turn, len) => { x.save(); x.rotate(turn); x.moveTo(-5, 0); x.lineTo(-13, -len); x.lineTo(0, -len + 6); x.lineTo(13, -len); x.lineTo(5, 0); x.restore(); };
  x.beginPath(); arm(0, 36); arm(Math.PI / 2, 34); arm(Math.PI, 50); arm(-Math.PI / 2, 34);
  x.fillStyle = "#fff"; x.shadowColor = "#fff"; x.shadowBlur = 22; x.fill(); x.shadowBlur = 8; x.fill();
  x.beginPath(); x.arc(0, 0, 6, 0, TAU); x.fillStyle = "#d8303c"; x.shadowColor = "#ff5060"; x.fill();
  function draw(ms) {
    const t = ms / 1000, breathe = .5 + .5 * Math.sin(t * 1.8);
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, S, S);
    const aura = g.createRadialGradient(M, M, 70, M, M, 136);              // vầng sáng hình vành khăn
    [[0, 0], [.2, .06], [.55, .1], [.68, .34 + breathe * .14], [.8, .12], [1, 0]].forEach(([p, a]) => aura.addColorStop(p, `rgba(255,190,190,${a})`));
    g.fillStyle = aura; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 8; i++) {
      const a = t * .32 + i * TAU / 8 - Math.PI / 2, r = 101;
      g.save(); g.translate(M + Math.cos(a) * r, M + Math.sin(a) * r); g.rotate(a + Math.PI / 2);   // đầu thánh giá hướng ra ngoài
      const k = 38 + Math.sin(t * 2.4 + i * 1.3) * 2;
      g.drawImage(cross, -k / 2, -k * .45, k, k); g.restore();
    }
  }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true;
  if (window.IntersectionObserver) new IntersectionObserver(e => visible = e[0].isIntersecting).observe(c);
  (function loop(ms) { if (visible || still) draw(ms || 0); if (!still) requestAnimationFrame(loop); })();
})();
