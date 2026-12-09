/* A tiny isometric drawing kit. x runs down-right, y runs down-left, z is up. */
window.DioIso = (() => {
  const C = Math.cos(Math.PI / 6);
  const at = (x, y, z = 0) => [(x - y) * C, (x + y) / 2 - z];
  const line = pts => 'M' + pts.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L') + 'Z';
  // Outlines are lists of [x, y] on the ground, clockwise.
  function box(x, y, w, d, r) {
    const out = [], N = 8;
    [[x + w - r, y + r, -90], [x + w - r, y + d - r, 0], [x + r, y + d - r, 90], [x + r, y + r, 180]].forEach(([cx, cy, a0]) => {
      for (let i = 0; i <= N; i++) { const a = (a0 + 90 * i / N) * Math.PI / 180; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    });
    return out;
  }
  // The logo's folder shape, w by d, standing with its tab at the far edge.
  function folder(x, y, w, d, r, tab) {
    const b = box(x, y + tab, w, d - tab, r), s = [];
    const top = box(x, y, w * .42, tab + r * 2, r).slice(27); // far-left corner of the tab
    s.push(...top);
    const x1 = x + w * .36;
    for (let i = 0; i <= 10; i++) { const t = i / 10, e = t * t * (3 - 2 * t); s.push([x1 + t * w * .14, y + tab * e]); }
    return s.concat(b.slice(0, 27));
  }
  // A solid with a flat top. Returns SVG markup.
  function solid(o, z, h, { top = '#FFFFFF', side = '#D9DEE6', side2 = side, stroke = '#0E1420', sw = 1, opacity = 1, cls = '' } = {}) {
    let g = '';
    const n = o.length, st = `stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"`;
    let run = [], runs = [];
    for (let i = 0; i < n * 2; i++) { // walls that face the viewer
      const a = o[i % n], b = o[(i + 1) % n], nx = b[1] - a[1], ny = -(b[0] - a[0]);
      if (nx + ny > 1e-6) run.push(i); else if (run.length) { runs.push(run); run = []; if (i >= n) break; }
    }
    const R = runs.length > 1 && runs[0][0] === 0 ? runs[1] : runs[0];
    const list = h ? (runs.length > 1 ? runs.filter((r, i) => i > 0 || r[0] !== 0) : runs) : [];
    const seen = new Set();
    list.forEach(r => {
      if (seen.has(r[0] % n)) return; seen.add(r[0] % n);
      const ids = r.concat(r[r.length - 1] + 1).map(i => o[i % n]);
      const left = ids.map(p => at(p[0], p[1], z + h)), low = ids.map(p => at(p[0], p[1], z)).reverse();
      let k = r.findIndex(i => { const a = o[i % n], b = o[(i + 1) % n]; return (a[0] - b[0]) > (b[1] - a[1]); });
      if (k < 0) k = r.length;
      g += `<path d="${line(left.concat(low))}" fill="${side}" ${st}/>`;
      if (side2 !== side && k < ids.length) {
        const A = ids.slice(k);
        if (A.length > 1) g += `<path d="${line(A.map(p => at(p[0], p[1], z + h)).concat(A.map(p => at(p[0], p[1], z)).reverse()))}" fill="${side2}"/>`;
        g += `<path d="${line(left.concat(low))}" fill="none" ${st}/>`;
      }
    });
    g += `<path d="${line(o.map(p => at(p[0], p[1], z + h)))}" fill="${top}" ${st}/>`;
    return `<g class="${cls}" opacity="${opacity}">${g}</g>`;
  }
  const flat = (o, z, attrs) => `<path d="${line(o.map(p => at(p[0], p[1], z)))}" ${attrs}/>`;
  const plane = (x, y, z) => { const [a, b] = at(x, y, z); return `matrix(${C} .5 ${-C} .5 ${a.toFixed(1)} ${b.toFixed(1)})`; };
  return { at, box, folder, solid, flat, plane };
})();
