/* Dio's dot field: every dot is a file. They start as a mess and sort themselves into the three folders of the logo. */
window.DioDots = function (canvas, opts) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  // The folders, in the logo's own 100-unit space, front last.
  const P = [
    'M29 4H38.4C45.02 4 44.25 12 51.4 12H71A9 9 0 0 1 80 21V43A9 9 0 0 1 71 52H29A9 9 0 0 1 20 43V13A9 9 0 0 1 29 4Z',
    'M23 21H36.16C42.78 21 42.01 29 49.16 29H77A10 10 0 0 1 87 39V63A10 10 0 0 1 77 73H23A10 10 0 0 1 13 63V31A10 10 0 0 1 23 21Z',
    'M17 40H33.6C40.22 40 39.45 48 46.6 48H83A12 12 0 0 1 95 60V83A12 12 0 0 1 83 95H17A12 12 0 0 1 5 83V52A12 12 0 0 1 17 40Z'
  ].map(d => new Path2D(d));
  const COL = ['#157E5A', '#22C08A', '#54E8B2', '#FFFFFF', '#D9DEE6', '#A3ADBD'];
  const sprites = COL.map(c => {
    const s = document.createElement('canvas'); s.width = s.height = 48;
    const x = s.getContext('2d'); x.fillStyle = c; x.beginPath(); x.arc(24, 24, 23, 0, 7); x.fill();
    return s;
  });
  const probe = document.createElement('canvas').getContext('2d');
  const inPath = (k, u, v) => probe.isPointInPath(P[k], u, v);
  const near = (k, u, v, w) => { probe.lineWidth = w; return probe.isPointInStroke(P[k], u, v); };
  const noise = (x, y) => (Math.sin(x * .13 + Math.sin(y * .09) * 1.7) + Math.sin(y * .17 - x * .05 + 1.3) + Math.sin((x + y) * .07 + 4)) / 3;
  const ease = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

  let W = 0, H = 0, dots = [], raf = 0, visible = true, state = 'mess', t0 = 0, nextFall = 0;
  const ptr = { x: -999, y: -999 };

  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const { x: x0, y: y0, size, gap: g } = opts.place(W, H), s = size / 100;
    dots = [];
    for (let y = y0 + 2 * s; y < Math.min(H + g, y0 + 97 * s); y += g) for (let x = x0 + 4 * s; x < Math.min(W + g, x0 + 97 * s); x += g) {
      const u = (x - x0) / s, v = (y - y0) / s, n = noise(u, v);
      let c, r;
      if (inPath(2, u, v)) {
        const rim = near(2, u, v, 4.2), t = (v - 40) / 55;
        // The front folder is clear glass: the green one behind it shows through, and light falls off to the lower right.
        const sheen = Math.max(0, 1 - Math.abs((u - v * .55) - 8) / 9) * .07;
        c = rim ? 3 : inPath(1, u, v - 1) && !near(1, u, v - 1, 3) ? 2 : 3;
        r = rim ? .46 : .41 - t * .2 - (u - 50) * .0012 + sheen + n * .025;
      } else if (near(2, u, v, 6)) continue;
      else if (inPath(1, u, v)) { const t = (v - 21) / 30; c = near(1, u, v, 3) || t < .32 ? 2 : 1; r = .45 - t * .14 + n * .03; }
      else if (near(1, u, v, 6)) continue;
      else if (inPath(0, u, v)) { const t = (v - 4) / 22; c = near(0, u, v, 2.6) ? 1 : 0; r = .44 - t * .1 + n * .03; }
      else continue;
      dots.push({ tx: x, ty: y, r: Math.max(.8, r * g), c, sx: Math.random() * W, sy: Math.random() * H * 1.02, x: 0, y: 0, p: 0, ox: 0, oy: 0, fx: 0, fy: 0, d: Math.random() * .5 + (v / 100) * -.35 + .35, dur: 1.1 + Math.random() * .5, at: 0, b: (Math.random() - .5) * 120, fall: false });
    }
    for (const d of dots) { d.x = d.fx = d.sx; d.y = d.fy = d.sy; if (reduce || state === 'tidy') { d.x = d.tx; d.y = d.ty; d.p = 1; } }
    if (opts.onCount) opts.onCount(dots.length);
  }
  function tidy(now) { state = 'tidy'; for (const d of dots) { d.fx = d.x; d.fy = d.y; d.p = 0; d.at = now + d.d * 1000; d.len = d.dur * 1000; d.mess = false; } nextFall = now + 4000; }
  function mess(now) { state = 'mess'; for (const d of dots) { d.sx = Math.random() * W; d.sy = Math.random() * H; d.fx = d.x; d.fy = d.y; d.p = 1; d.q = 0; d.at = now + Math.random() * 160; d.len = 620; d.mess = true; } }

  function frame(now) {
    raf = 0;
    if (!t0) { t0 = now; }
    ctx.clearRect(0, 0, W, H);
    let moving = 0;
    for (const d of dots) {
      if (d.at) {
        const k = Math.min(1, Math.max(0, (now - d.at) / d.len));
        if (d.mess) {
          const e = 1 - Math.pow(1 - k, 3);
          d.x = d.fx + (d.sx - d.fx) * e; d.y = d.fy + (d.sy - d.fy) * e; d.p = 1 - e;
        } else {
          const e = ease(k), dx = d.tx - d.fx, dy = d.ty - d.fy, l = Math.hypot(dx, dy) || 1, a = Math.sin(Math.PI * e) * d.b * Math.min(1, l / 400);
          d.x = d.fx + dx * e - dy / l * a; d.y = d.fy + dy * e + dx / l * a; d.p = e;
        }
        if (k < 1) moving++; else { d.at = 0; d.fall = false; }
      }
      const dx = d.x + d.ox - ptr.x, dy = d.y + d.oy - ptr.y, q = dx * dx + dy * dy;
      if (q < 8100) { const l = Math.sqrt(q) || 1, f = (90 - l) * .055; d.ox += dx / l * f; d.oy += dy / l * f; }
      d.ox *= .9; d.oy *= .9;
      const r = d.fall ? d.r * .6 + 1.4 * (1 - d.p) + d.r * .4 * d.p : d.r * (.34 + .66 * d.p);
      ctx.globalAlpha = d.fall ? 1 : .42 + .58 * d.p;
      ctx.drawImage(sprites[d.fall && d.p < .9 ? 3 : d.c], d.x + d.ox - r, d.y + d.oy - r, r * 2, r * 2);
    }
    ctx.globalAlpha = 1;
    if (state === 'tidy' && now > nextFall) { // a new download drops in and files itself
      const d = dots[Math.random() * dots.length | 0];
      if (d && !d.at) { d.fx = d.tx + (Math.random() - .5) * 60; d.fy = -12; d.p = 0; d.at = now; d.len = 1500; d.b = 0; d.fall = true; d.mess = false; }
      nextFall = now + 160 + Math.random() * 260;
    }
    if (!moving && tidying && state === 'tidy') { tidying = false; opts.onTidy && opts.onTidy(dots.length); }
    if (visible && !document.hidden && !reduce) raf = requestAnimationFrame(frame);
  }
  let tidying = false;
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const host = opts.host || canvas;
  host.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const b = canvas.getBoundingClientRect(); ptr.x = e.clientX - b.left; ptr.y = e.clientY - b.top; });
  host.addEventListener('pointerleave', () => { ptr.x = ptr.y = -999; });
  document.addEventListener('visibilitychange', kick);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }).observe(canvas);
  let lastW = 0, lastH = 0;
  new ResizeObserver(() => { if (canvas.clientWidth === lastW && Math.abs(canvas.clientHeight - lastH) < 90) return; lastW = canvas.clientWidth; lastH = canvas.clientHeight; build(); kick(); }).observe(canvas);
  build(); kick();
  if (reduce) state = 'tidy'; else setTimeout(() => { tidying = true; tidy(performance.now()); kick(); }, opts.hold || 700);
  return {
    mess() { if (reduce || state === 'mess') return; mess(performance.now()); setTimeout(() => { tidying = true; tidy(performance.now()); }, 1500); kick(); },
    get count() { return dots.length; }
  };
};
