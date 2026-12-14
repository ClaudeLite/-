/* Bảng điều khiển nhạc kiểu Liquid Glass. Bấm nốt nhạc ở trình phát để mở. */
"use strict";
(function () {
  const d = document.createElement("dialog"); d.id = "mp";
  d.innerHTML = '<i class="grip"></i><div class="art">♫</div><b class="nm"></b><input type="range" max="1000" value="0" aria-label="Tua bài"><div class="tm"><span></span><span></span></div><div class="ctl"><button data-a="shuf">Trộn</button><button data-a="prev" aria-label="Bài trước">⏮︎</button><button data-a="play" class="big" aria-label="Phát hoặc dừng"></button><button data-a="next" aria-label="Bài kế">⏭︎</button><button data-a="one">Lặp 1</button></div><div class="ls"></div>';
  document.body.appendChild(d);
  const q = s => d.querySelector(s), seek = q("input"), tm = d.querySelectorAll(".tm span");
  const name = u => decodeURIComponent(u.split("/").pop()).replace(/\.\w+$/, "");
  const fm = s => isFinite(s) ? Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0") : "0:00";
  let sig = "", drag = false;
  function draw() {
    if (!d.open) return;
    q(".nm").textContent = musicUrl ? name(musicUrl) : "Chưa có nhạc";
    q(".big").textContent = playing ? "❚❚" : "▶\uFE0E"; d.classList.toggle("on", playing);
    q('[data-a="shuf"]').classList.toggle("sel", mShuf); q('[data-a="one"]').classList.toggle("sel", mOne);
    const t = au ? au.currentTime : 0, len = au ? au.duration : 0;
    tm[0].textContent = fm(t); tm[1].textContent = "-" + fm(len - t);
    if (!drag) seek.value = t / len * 1000 || 0;
    const s = mList.length + ":" + mi;
    if (s !== sig) { sig = s; q(".ls").replaceChildren(...mList.map((u, i) => { const b = document.createElement("button"); b.textContent = name(u); b.dataset.i = i; if (i === mi) b.className = "sel"; return b; })); }
  }
  setInterval(draw, 250);
  seek.oninput = () => { drag = true; if (au && au.duration) au.currentTime = seek.value / 1000 * au.duration; };
  seek.onchange = () => drag = false;
  d.onclick = e => {
    if (e.target === d) { const r = d.getBoundingClientRect(); if (e.clientY < r.top) d.close(); return; }
    const b = e.target.closest("button"); if (!b) { if (e.target.className === "grip") d.close(); return; }
    const a = b.dataset.a;
    if (b.dataset.i) setTrack(+b.dataset.i);
    else if (a === "play") playing ? pauseMusic() : playMusic();
    else if (a === "prev") prevTrack(); else if (a === "next") stepTrack(1);
    else if (a === "shuf") mShuf = !mShuf; else if (a === "one") mOne = !mOne;
    draw();
  };
  /* nút mở rộng trên trình phát nhỏ */
  const up = document.createElement("span"); up.className = "m"; up.setAttribute("role", "button"); up.tabIndex = 0; up.setAttribute("aria-label", "Mở bảng nhạc");
  up.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>';
  up.style.cursor = "pointer"; up.onclick = () => { d.showModal(); draw(); };
  up.onkeydown = e => { if (e.key === "Enter") up.onclick(); };
  document.getElementById("player").appendChild(up);
  document.querySelectorAll("#player .m, #player .eq").forEach(el => { el.style.cursor = "pointer"; el.onclick = () => { d.showModal(); draw(); }; });
})();
