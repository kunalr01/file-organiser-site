(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = s => document.querySelector(s);

  // ---- hero: every dot is a file. Undo in the toast makes the mess again, and it sorts itself again. ----
  if ($('#dots')) { const toast = $('#toast'), say = n => { $('#toast-t').textContent = `Tidied ${n.toLocaleString('en')} files`; };
  const field = DioDots($('#dots'), {
    host: $('#hero'), hold: 800,
    place: (W, H) => W <= 860
      ? { size: Math.min(W * 1.12, 640), x: (W - Math.min(W * 1.12, 640)) / 2, y: H - Math.min(W * 1.12, 640) * .68, gap: 7 }
      : (s => ({ size: s, x: W - s * .985, y: H - s * .86, gap: Math.max(8, s / 78) }))(Math.min(W * .56, H)),
    onTidy: n => { say(n); toast.classList.add('show'); }
  });
  if (reduce) toast.remove();
  $('#again')?.addEventListener('click', () => { toast.classList.remove('show'); track('demo_used', { action: 'mess' }); field.mess(); }); }

  // ---- pull apart ----
  if ($('#pull')) {
    const K = ['documents', 'images', 'videos', 'installers', 'archives'];
    const F = [['Signed contract','PDF',0],['IMG_4821','HEIC',1],['GST return Nov','XLSX',0],['Payslip Nov','PDF',0],['logo-v2','PNG',1],['Zoom','PKG',3],['brand-film','MOV',2],['Q4 review','KEY',0],['Contract_v3_FINAL','DOCX',0],['photos-goa','ZIP',4],['Invoice 112','PDF',0],['Screenshot 10.32','PNG',1],['scan_0042','PDF',0],['Flight ticket','PDF',0],['Untitled 7','DOCX',0],['school-form','PDF',0],['wedding-clip','MP4',2],['Figma','DMG',3],['tax-2025','ZIP',4],['passport','JPG',1]];
    let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const cols = innerWidth < 620 ? 4 : 13, rows = innerWidth < 620 ? 6 : 6;
    let h = '', n = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const [name, ext, k] = F[(n++ * 7 + r) % F.length];
      h += `<div class="sheet" style="--k:var(--kind-${K[k]});left:${((c + .5 + (rnd() - .5) * .9) / cols * 100).toFixed(1)}%;top:${((r + .6 + (rnd() - .5) * .8) / rows * 100).toFixed(1)}%;transform:rotate(${((rnd() - .5) * 34).toFixed(1)}deg);z-index:${rnd() * 30 | 0}"><i>${ext}</i><span>${name}.${ext.toLowerCase()}</span></div>`;
    }
    $('#mess').innerHTML = h; $('#mess').style.cssText = 'position:absolute;inset:0;isolation:isolate';
    const pull = $('#pull'), wipe = $('#wipe');
    let held = false;
    const set = v => { pull.style.setProperty('--x', v); wipe.value = v; wipe.setAttribute('aria-valuetext', `${100 - Math.round(v)}% tidied`); };
    wipe.step = .1;
    wipe.addEventListener('input', () => { if (!held) track('demo_used', { action: 'wipe' }); held = true; set(+wipe.value); });
    wipe.addEventListener('pointerdown', () => { held = true; });
    const rest = innerWidth <= 980 ? 18 : 34;
    if (reduce) set(rest); else {
      set(96);
      const io = new IntersectionObserver(([e]) => {
        if (!e.isIntersecting) return; io.disconnect();
        const t0 = performance.now() + 350;
        (function go(t) { if (held) return; const p = Math.min(1, Math.max(0, (t - t0) / 1700)); set(96 - (96 - rest) * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(go); })(t0);
      }, { threshold: .45 });
      io.observe(pull);
    }
  }

  // ---- the sorting line ----
  if ($('#iso')) {
    const { at, box, folder, solid, flat, plane } = DioIso, svg = $('#iso');
    const ink = '#0E1420', rail = '#7C8798', grey = '#D9DEE6';
    const ride = (inner, from, to, t, d, cls = '') => { const a = at(...from), b = at(...to); return `<g class="ride ${cls}" style="--x0:${a[0]}px;--y0:${a[1]}px;--x1:${b[0]}px;--y1:${b[1]}px;--t:${t}s;--d:${d}s">${inner}</g>`; };
    let g = '';
    // Things that react to the pointer: only still outlines (base and top) catch it. The part that lifts ignores it,
    // or it would move out from under the pointer, drop back and flicker.
    const catcher = (foot, z) => flat(foot, z, 'fill="transparent"');
    const hot = (inner, foot, z) => catcher(foot, 0) + catcher(foot, z) + `<g class="lift">${inner}</g>`;
    // A Chrome profile's badge, lying flat on a surface at height z.
    const badge = (l, c, x, y, z, r = 17) => `<g transform="${plane(x, y, z)}"><circle r="${r}" fill="${c}"/><text y="${(r * .38).toFixed(1)}" text-anchor="middle" font-family="Geist, system-ui" font-size="${(r * 1.1).toFixed(1)}" font-weight="600" fill="#fff">${l}</text></g>`;
    const strip = (x, y0, y1, w) => flat([[x - w, y0], [x + w, y0], [x + w, y1], [x - w, y1]], 0, `fill="#FFFFFF" stroke="${rail}"`);
    // out: named folders, a Chrome profile's own folder (Work, Freelance) among the file-type folders
    const named = (name, c, z) => `<g transform="${plane(0, 8, z)}"><text y="6" text-anchor="middle" font-family="Geist, system-ui" font-size="17" font-weight="600" letter-spacing="-.2" fill="#fff">${name}</text></g>`;
    const out = [['Images', '#9B51E0'], ['Work', '#2F6BFF'], ['Documents', '#2F6BFF'], ['Freelance', '#A0703C'], ['Videos', '#E2457A'], ['Installers', '#5B5BD6'],
      ['Audio', '#E8830C'], ['Archives', '#A0703C'], ['Design', '#0E9C9B']];
    [-130, 130].forEach((x, i) => {
      g += strip(x, -1300, 0, 58);
      for (let k = 0; k < 6; k++) {
        const [name, c] = out[(k + i * 3) % out.length];
        const f = solid(folder(-54, -40, 108, 80, 9, 14), 0, 16, { top: c, side: grey }) + named(name, c, 16);
        g += ride(hot(f, box(-54, -40, 108, 80, 9), 16), [x, -60], [x, -1260], 18, -k * 3 - i * 1.5, 'hit');
      }
    });
    g += strip(0, 0, 1200, 80);
    // Dio
    g += '<g class="dio hit">';
    g += flat(box(-178, -126, 392, 312, 44), 0, 'fill="#0E1420" opacity=".07"');
    g += solid(box(-190, -150, 380, 300, 40), 0, 74, { side: '#FFFFFF', side2: grey });
    const slot = [at(-66, 150, 2), at(66, 150, 2), at(66, 150, 30), at(-66, 150, 30)];
    g += `<path d="M${slot.map(p => p.join(' ')).join('L')}Z" fill="${ink}"/>`;
    g += flat(box(-128, -98, 256, 196, 26), 74, `fill="#F4F6F8" stroke="${rail}"`);
    g += [88, 186].map(z => catcher(folder(-110, -80, 220, 160, 18, 28), z)).join('');
    [['#157E5A', '#0B7A55', 88, 0], ['#22C08A', '#157E5A', 130, 5], ['#54E8B2', '#22C08A', 172, 10]].forEach(([top, side, z, hh], i) => {
      g += `<g class="hover" style="--h:${hh};--d:${-i * .35}s"><g class="lift" style="--n:${i + 1}">${solid(folder(-110, -80, 220, 160, 18, 28), z, 14, { top, side })}</g></g>`;
    });
    g += '</g>';
    // in: everyone's files, mixed, sliding into the slot
    const clip = [at(-200, 150, 8), at(200, 150, 8), at(200, 1400, 8), at(-200, 1400, 8)];
    // a modern file card: a tinted tile with the kind's symbol, and the format on a solid label
    const line = (d, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    const sym = {
      text: c => line('M-11 -9H11M-11 0H11M-11 9H3', c),
      sheet: c => line('M-12 -10H12V10H-12ZM-12 -1H12M-2 -10V10', c),
      image: c => `<circle cx="-6" cy="-6" r="4" fill="${c}"/><path d="M-14 11L-4 -1L3 6L7 2L14 11Z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`,
      video: c => `<path d="M-7 -11L12 0L-7 11Z" fill="${c}" stroke="${c}" stroke-width="4" stroke-linejoin="round"/>`,
      audio: c => line('M-5 8V-9L11 -12V5', c) + `<circle cx="-9" cy="8" r="5" fill="${c}"/><circle cx="7" cy="5" r="5" fill="${c}"/>`,
      zip: c => line('M0 -13V-9M0 -4V0', c) + `<rect x="-5" y="4" width="10" height="10" rx="3" fill="${c}"/>`,
      app: c => line('M0 -12V4M-8 -3L0 5L8 -3M-11 12H11', c),
      design: c => `<rect x="-12" y="-12" width="11" height="11" rx="3" fill="${c}"/><circle cx="7" cy="-6.5" r="6" fill="${c}" opacity=".65"/><path d="M0 1L11 13H-11Z" fill="${c}" opacity=".85" transform="translate(0 1)"/>`
    };
    const art = (kind, ext, c) => `<rect x="-23" y="-35" width="46" height="42" rx="12" fill="${c}" opacity=".14"/><g transform="translate(0 -14)">${sym[kind](c)}</g>`
      + `<rect x="-30" y="16" width="60" height="24" rx="12" fill="${c}"/><text y="33.5" text-anchor="middle" font-family="Geist, system-ui" font-size="14.5" font-weight="700" letter-spacing=".6" fill="#fff">${ext}</text>`;
    // symbol, format, colour, and for a Chrome profile with its own folder, that profile's badge in the corner
    const F = [['text', 'PDF', '#E5484D', 'W', '#2F6BFF'], ['image', 'JPG', '#9B51E0'], ['video', 'MOV', '#E2457A'], ['sheet', 'XLSX', '#12915A', 'F', '#A0703C'], ['app', 'DMG', '#5B5BD6'],
      ['audio', 'MP3', '#E8830C'], ['text', 'DOCX', '#2F6BFF'], ['zip', 'ZIP', '#A0703C'], ['design', 'FIG', '#0E9C9B']];
    const paper = box(-42, -52, 84, 104, 14);
    const speed = 940 / 14, gap = 140, far = 80 + gap * F.length, t = (far - 80) / speed;
    g += `<clipPath id="slot"><path d="M${clip.map(p => p.join(' ')).join('L')}Z"/></clipPath><g clip-path="url(#slot)">`;
    F.forEach(([kind, ext, c, l, pc], k) => {
      const sheet = solid(paper, 0, 7, { side: '#D3D9E2', stroke: '#9AA4B4' })
        + `<g transform="${plane(0, 0, 7)}">${art(kind, ext, c)}</g>` + (l ? badge(l, pc, -38, -48, 7, 14) : '');
      const shadow = flat(box(-34, -44, 86, 108, 16), 0, `fill="${ink}" opacity=".07"`);
      g += ride(shadow + hot(sheet, paper, 7), [0, far], [0, 80], t.toFixed(2), (-k * t / F.length).toFixed(2), 'in hit');
    });
    g += '</g>';
    const size = () => {
      const narrow = innerWidth <= 980;
      svg.setAttribute('viewBox', narrow ? '-400 -410 830 830' : (svg.dataset.view || '-770 -530 1280 900'));
      svg.setAttribute('preserveAspectRatio', narrow ? 'xMidYMid slice' : 'xMidYMax slice');
    };
    svg.innerHTML = g; size(); addEventListener('resize', size);
    // click: a file or folder hops; Dio throws its lids up and the belts run fast for a moment
    let calm;
    svg.addEventListener('click', e => {
      const hit = e.target.closest('.hit');
      if (!hit || reduce) return;
      const dio = hit.classList.contains('dio');
      hit.querySelectorAll('.lift').forEach((el, i) => el.animate([
        { transform: getComputedStyle(el).transform, easing: 'cubic-bezier(.2,.7,.3,1)' },
        { transform: `translateY(${dio ? -(i + 1) * 34 : -56}px)`, offset: dio ? .22 : .4, easing: 'cubic-bezier(.45,0,.25,1)' }
      ], { duration: dio ? 1600 : 520, delay: i * 60 }));
      if (!dio) return;
      const belt = svg.getAnimations({ subtree: true }).filter(a => a.animationName?.startsWith('ride'));
      const t0 = performance.now();
      cancelAnimationFrame(calm);
      (function slow(t) { // from 5x, easing back to normal speed
        const p = Math.min(1, Math.max(0, (t - t0) / 2600));
        belt.forEach(a => a.updatePlaybackRate(1 + 4 * (1 - p) ** 2));
        if (p < 1) calm = requestAnimationFrame(slow);
      })(t0);
    });
    new IntersectionObserver(([e]) => svg.classList.toggle('paused', !e.isIntersecting)).observe(svg);
  }

  // ---- search & filter demo: same matching as the app (every word, any field, case and accents ignored) ----
  {
    const C = {Finance:'var(--folder-leaf)', Documents:'var(--kind-documents)', Images:'var(--kind-images)', Installers:'var(--kind-installers)', Screenshots:'var(--kind-installers)', Work:'var(--kind-documents)', Freelance:'var(--kind-archives)'};
    const rows = [
      {name:'statement_83721.pdf', folder:'Finance', tags:['Finance'], back:false},
      {name:'2026-11-29 Airtel Invoice.pdf', was:'scan_0042.pdf', folder:'Documents', tags:['Red'], back:false},
      {name:'Signed contract.pdf', folder:'Work › Documents', tags:[], back:false},
      {name:'GST return Nov.xlsx', folder:'Freelance › Documents', tags:[], back:false},
      {name:'Payslip Nov.pdf', folder:'Finance', tags:['Finance'], back:false},
      {name:'Flight ticket.pdf', folder:'Documents', tags:[], back:true},
      {name:'IMG_4821.HEIC', folder:'Images', tags:[], back:false},
      {name:'Zoom.pkg', folder:'Installers', tags:[], back:false},
      {name:'Screenshot 2026-11-29 at 10.00.png', folder:'Screenshots › 2026-11', tags:[], back:false}
    ];
    const fold = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const esc = t => t.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const colour = f => C[f.split(/[ ›]/)[0]] || 'var(--control-border)';
    const q = $('#q'), show = $('#show'), hits = $('#hits'), chipsEl = $('#fchips');
    let folder = null, used = false;
    const folders = ['All folders', ...new Set(rows.map(r => r.folder.split(' › ')[0]))];
    chipsEl.innerHTML = folders.map((f, i) => `<button type="button" class="fchip" data-f="${i ? esc(f) : ''}" aria-pressed="${i === 0}">${esc(f)}</button>`).join('');
    const mark = (text, terms) => {
      let out = esc(text);
      for (const t of terms) {
        const i = fold(text).indexOf(t);
        if (i >= 0) out = esc(text.slice(0, i)) + '<mark>' + esc(text.slice(i, i + t.length)) + '</mark>' + esc(text.slice(i + t.length));
        if (i >= 0) break;
      }
      return out;
    };
    function render() {
      const terms = fold(q.value).split(/\s+/).filter(Boolean);
      const st = show.value;
      show.classList.toggle('on', st !== 'Everything');
      const list = rows.filter(r => {
        const fields = [r.name, r.was || '', r.folder, ...r.tags].map(fold);
        return terms.every(t => fields.some(f => f.includes(t)))
          && (st === 'Everything' || (st === 'Put Back') === r.back)
          && (!folder || r.folder.split(' › ')[0] === folder);
      });
      hits.innerHTML = list.length ? list.map(r => `<li class="hit${r.back ? ' back' : ''}">
          <span class="nm">${mark(r.name, terms)}</span>
          ${r.was ? `<span class="was">was ${mark(r.was, terms)}</span>` : ''}
          <span class="where">${r.back ? '<span class="st">Put back</span>' : ''}<span class="chip" style="--k:${colour(r.folder)}">${esc(r.folder)}</span>${r.tags.map(t => `<span class="tagdot" style="--tc:var(--danger)">${esc(t)}</span>`).join('')}</span>
        </li>`).join('')
        : `<li class="nohit">No tidied files match${q.value.trim() ? ` “${esc(q.value.trim())}”` : ''} with this filter.<br><button type="button" class="soft" id="clear">Clear search and filter</button></li>`;
    }
    function touch() { if (!used) { used = true; track('search_used'); } }
    q.addEventListener('input', () => { touch(); render(); });
    show.addEventListener('change', () => { touch(); render(); });
    chipsEl.addEventListener('click', e => {
      const b = e.target.closest('.fchip'); if (!b) return;
      touch(); folder = b.dataset.f || null;
      chipsEl.querySelectorAll('.fchip').forEach(x => x.setAttribute('aria-pressed', x === b));
      render();
    });
    hits.addEventListener('click', e => {
      if (e.target.id !== 'clear') return;
      q.value = ''; show.value = 'Everything'; folder = null;
      chipsEl.querySelectorAll('.fchip').forEach((x, i) => x.setAttribute('aria-pressed', i === 0));
      render(); q.focus();
    });
    document.querySelectorAll('.try [data-q]').forEach(b => b.addEventListener('click', () => { q.value = b.dataset.q; touch(); render(); }));
    q.addEventListener('keydown', e => { if (e.key === 'Escape') { q.value = ''; render(); } });
    render();
  }

  // ---- timeline undo ----
  document.querySelectorAll('[data-row]').forEach(row => {
    const b = row.querySelector('.soft'), w = row.querySelector('.what'), orig = w.textContent;
    b.addEventListener('click', () => {
      row.classList.add('back'); w.textContent = 'All put back';
      setTimeout(() => { row.classList.remove('back'); w.textContent = orig; }, 2600);
    });
  });

  // ---- copy command ----
  $('#copy').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText($('#cmd').textContent); e.target.textContent = 'Copied'; }
    catch { e.target.textContent = 'Select and copy'; }
    setTimeout(() => e.target.textContent = 'Copy command', 1800);
  });

  // ---- A/B events. Goal: "checkout_clicked" (buttons that will open checkout). ----
  document.querySelectorAll('[data-cta]').forEach(a => a.addEventListener('click', () =>
    track(a.hasAttribute('data-checkout') ? 'checkout_clicked' : 'cta_clicked', { place: a.dataset.cta })));
  // ---- tell Dodo Payments which visitor is buying, so DataFast can credit the sale to where they came from ----
  // The cookie only exists after a yes to cookies. pointerdown also covers middle-click and "Open in new tab".
  document.querySelectorAll('[data-checkout]').forEach(a => ['pointerdown', 'click'].forEach(type => a.addEventListener(type, () => {
    const id = document.cookie.match(/(?:^|; )datafast_visitor_id=([^;]+)/)?.[1];
    if (!id) return;
    const url = new URL(a.href);
    url.searchParams.set('metadata_datafast_visitor_id', decodeURIComponent(id));
    a.href = url;
  })));
  const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); track('pricing_seen'); } }, {threshold:.3});
  seen.observe(document.querySelector('#pricing'));


  // ---- the nav is dark glass over night artwork, light everywhere else ----
  const nav = $('#nav'), nights = [...document.querySelectorAll('.hero, .privacy, .end-in')];
  let tick = false;
  const tone = () => { tick = false; const y = 50; nav.classList.toggle('dark', nights.some(n => { const b = n.getBoundingClientRect(); return b.top <= y && b.bottom >= y; })); };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(tone); } }, { passive: true });
  tone();

  // ---- the download starts as normal; this thank-you card opens on top of the page ----
  const dl = $('#dl');
  document.querySelectorAll('a[href$="/Dio.dmg"]:not([data-nomodal])').forEach(a => a.addEventListener('click', () => { if (!dl.open) dl.showModal(); }));
  dl.addEventListener('click', e => { if (e.target === dl || e.target.closest('[data-close]')) dl.close(); });
})();
