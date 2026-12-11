/* Draws the collage at any instant: window.seek(seconds). Same input, same picture. */
(() => {
  const DURATION = 15;
  const ENTER = 0.65;
  const tall = innerHeight > innerWidth;
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

  /* Where a panel goes: columns on wide screens; on tall screens the left half goes on top. */
  const rect = (a, b) => {
    const W = innerWidth, H = innerHeight;
    if (!tall) return [a * W / 100, 0, (b - a) * W / 100 + 1, H];
    const top = H * 0.5;
    if (a === 0) return [0, 0, W, top + 1];                       // left column(s): upper half
    if (a === 35) return [0, top, W / 2 + 1, H - top];            // three-part scene: lower left
    if (a === 60) return [W / 2, top, W / 2, H - top];            // three-part scene: lower right
    const from = (a - 50) * 2, to = (b - 50) * 2;                 // right half: lower half
    return [from * W / 100, top, (to - from) * W / 100 + 1, H - top];
  };

  const panels = $$(".panel").map((el) => {
    const [x, y, w, h] = rect(+el.dataset.a, +el.dataset.b);
    Object.assign(el.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
    const box = el.querySelector(".box");
    const bw = +box.dataset.w, bh = +box.dataset.h;
    const photo = box.querySelector(":scope > .photo");
    if (photo) el.querySelector(".slide").prepend(photo);          // photographs fill the panel itself
    const scale = Math.max(w / bw, h / bh);
    box.style.transform = `scale(${scale}) translate(${-bw / 2}px, ${-bh / 2}px)`;
    return { el, w, h, start: +el.dataset.start, from: el.dataset.from, slide: el.querySelector(".slide"), moving: $$(".move,.photo", el) };
  });

  window.seek = (t) => {
    panels.forEach((p) => {
      const local = t - p.start;
      p.el.style.visibility = local >= 0 ? "visible" : "hidden";
      if (local < 0) return;
      const rest = 1 - ease(Math.min(1, local / ENTER));
      const dx = p.from === "right" ? rest * p.w : p.from === "left" ? -rest * p.w : 0;
      const dy = p.from === "up" ? rest * p.h : p.from === "down" ? -rest * p.h : 0;
      p.slide.style.transform = `translate(${dx}px, ${dy}px)`;
      const age = Math.min(local, 6);
      p.moving.forEach((m) => {
        const d = m.dataset;
        const zoom = 1 + (+d.zoom || 0) * age;
        m.style.transform = `translate(${(+d.dx || 0) * age}px, ${(+d.dy || 0) * age}px) rotate(${(+d.rot || 0) * age}deg) scale(${zoom})`;
      });
    });
  };
  window.DURATION = DURATION;
  if (location.search.includes("title")) document.getElementById("title").style.display = "flex";
  window.seek(+(new URLSearchParams(location.search).get("t") || 0));
  if (location.search.includes("play")) {
    const t0 = performance.now();
    const loop = (now) => { window.seek(((now - t0) / 1000) % DURATION); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
})();
