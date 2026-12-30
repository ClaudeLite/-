/* Âm thanh khi chạm. Đổi tiếng: thay file sound/dew.mp3. VOLUME từ 0 đến 1. */
"use strict";
(function () {
  const FILE = "sound/dew.mp3", VOLUME = 1;
  const TARGET = "button, a, [role=button], select, summary, .card, .stat, label";
  const AC = window.AudioContext || window.webkitAudioContext;
  let ctx, gain, buf, on = true;
  try { on = localStorage.getItem("hd-tap") !== "0"; } catch (e) {}
  if (AC) {
    ctx = new AC(); gain = ctx.createGain(); gain.gain.value = VOLUME; gain.connect(ctx.destination);
    fetch(FILE).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); })
      .then(a => new Promise((ok, no) => ctx.decodeAudioData(a, ok, no)))
      .then(b => buf = b).catch(() => console.warn("Không nạp được " + FILE));
  }
  function play() {
    if (!on || !buf) return;
    if (ctx.state !== "running") ctx.resume();            // iPhone chỉ mở âm thanh sau lần chạm đầu
    const s = ctx.createBufferSource(); s.buffer = buf; s.connect(gain); s.start();
  }
  /* "click" không chạy khi vuốt cuộn. Bắt ở pha đầu để các bảng bật lên cũng kêu. */
  document.addEventListener("click", e => { if (e.isTrusted && e.target.closest && e.target.closest(TARGET)) play(); }, true);

  /* nút bật tắt âm chạm, đặt cạnh nút menu */
  const menu = document.getElementById("menu"); if (!menu) return;
  const b = document.createElement("button"); b.className = "sq"; b.type = "button";
  const icon = () => {
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="' + (on ? "M16.5 9a4 4 0 010 6" : "M17 10l4 4M21 10l-4 4") + '"/></svg>';
    b.setAttribute("aria-label", on ? "Tắt âm chạm" : "Bật âm chạm");
  };
  b.onclick = () => { on = !on; try { localStorage.setItem("hd-tap", on ? "1" : "0"); } catch (e) {} icon(); play(); };
  icon(); menu.parentNode.insertBefore(b, menu);
})();
