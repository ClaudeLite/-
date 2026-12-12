/* ==========================================================================
   AVATAR.JS — avatar ảnh / video (tối đa 4) + vòng đếm giờ + tan pixel khi đổi
   Cấu hình trong config.js:  avatars: ["ava.mp4","ava2.png","ava3.png","ava4.mp4"],  avatarSeconds: 12
   (file nằm trong thư mục icon/ — CONFIG.iconBase). Không khai báo avatars thì dùng CONFIG.avatar như cũ.
   ========================================================================== */
"use strict";
(function () {
  const av = document.getElementById("avatar"), ring = av && av.parentNode; if (!av) return;
  /* hỗ trợ: avatar:{ dir, list:["ava",{name:"ava2",seconds:25}], seconds } | avatars:[...] + avatarSeconds | avatar:"ten" */
  const A = CONFIG.avatar, cfg = A && typeof A === "object" ? A : { list: CONFIG.avatars || [A], seconds: CONFIG.avatarSeconds };
  const list = (cfg.list || []).filter(Boolean).slice(0, 4).map(x => typeof x === "string" ? { name: x } : x);
  if (!list.length) return;
  const DIR = cfg.dir || CONFIG.iconBase, SEC = cfg.seconds || 12, rnd = Math.random;
  const isVid = u => /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(u);
  /* không ghi đuôi file → tự dò .mp4 .png .jpg .jpeg .webp */
  const urls = n => (/\.\w{3,4}$/.test(n) || isAbs(n) ? [n] : [".mp4", ".png", ".jpg", ".jpeg", ".webp"].map(e => n + e)).map(f => asset(f, DIR));

  async function load(item) {
    for (const u of urls(item.name)) { const m = await loadOne(u); if (m) return m; }
    return null;
  }
  function loadOne(u) {
    return new Promise(res => {
      if (isVid(u)) { const v = document.createElement("video"); v.muted = v.loop = v.playsInline = v.autoplay = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.preload = "auto";
        v.oncanplay = () => res(v); v.onerror = () => res(null); v.src = u; const p = v.play(); if (p && p.catch) p.catch(() => {}); }
      else { const i = new Image(); i.alt = ""; i.onload = () => res(i); i.onerror = () => res(null); i.src = u; }
    });
  }
  const sizeOf = m => m.videoWidth ? [m.videoWidth, m.videoHeight] : [m.naturalWidth, m.naturalHeight];

  /* lấy màu thật của avatar (lưới 48×48) để hạt pixel mang đúng màu ảnh */
  function sampler(m) {
    try {
      const N = 48, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"), [w, h] = sizeOf(m), s = Math.min(w, h);
      x.drawImage(m, (w - s) / 2, (h - s) / 2, s, s, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data;
      return (u, v) => { const i = ((v * N | 0) * N + (u * N | 0)) * 4; return `rgb(${d[i] & 240 | 8},${d[i + 1] & 240 | 8},${d[i + 2] & 240 | 8})`; };
    } catch (e) { return null; }
  }
  const onScreen = () => { const b = av.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight && window.FX && !FX.RM; };
  const wave = (out, m) => new Promise(res => {
    if (!onScreen()) return res();
    FX.burst({ el: av, follow: true, disc: true, out, n: 1500, size: 3, sample: sampler(m) || null, cols: FX.palette(), dur: 1.1, alpha: 1, cb: res });
  });

  /* vòng đếm giờ quanh avatar */
  ring.insertAdjacentHTML("beforeend", '<svg class="tmr" viewBox="0 0 220 220" aria-hidden="true"><circle class="t0" cx="110" cy="110" r="84"/><circle class="t1" cx="110" cy="110" r="84" pathLength="1"/></svg>');
  const fg = ring.querySelector(".t1"); let anim, cur = null, idx = -1, busy = false;
  function timer() { if (anim) anim.cancel(); if (list.length < 2) { ring.querySelector(".tmr").style.display = "none"; return; }
    anim = fg.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 1 }], { duration: (list[idx] && list[idx].seconds || SEC) * 1000, easing: "linear", fill: "forwards" }); anim.onfinish = rotate; }

  function put(m) { m.style.opacity = 0; av.textContent = ""; av.appendChild(m); cur = m; }
  async function rotate() {
    if (busy) return; busy = true;
    let n; do { n = rnd() * list.length | 0; } while (n === idx && list.length > 1);
    const m = await load(list[n]);                           // tải trước, tải xong mới tan
    if (!m) { idx = n; timer(); busy = false; return; }
    if (cur) { const old = cur; await wave(true, old).then(() => {}); }   // hạt tan ra 2 bên
    if (cur) cur.style.opacity = 0;
    put(m); idx = n; m.style.transition = "opacity .5s"; requestAnimationFrame(() => { setTimeout(() => m.style.opacity = 1, 700); });
    await wave(false, m); timer(); busy = false;             // hạt ghép lại thành avatar mới
  }

  (async function init() {
    for (let i = 0; i < list.length; i++) { const m = await load(list[i]); if (m) { idx = i; put(m); m.style.opacity = 1; break; } }
    timer();
  })();
})();
