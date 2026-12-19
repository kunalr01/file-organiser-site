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
    const F = [['Signed contract','PDF',0],['IMG_4821','HEIC',1],['Tax return 2025','XLSX',0],['Receipt Nov','PDF',0],['logo-v2','PNG',1],['Zoom','PKG',3],['brand-film','MOV',2],['Q4 review','KEY',0],['Contract_v3_FINAL','DOCX',0],['photos-goa','ZIP',4],['Invoice 112','PDF',0],['Screenshot 10.32','PNG',1],['scan_0042','PDF',0],['Flight ticket','PDF',0],['Untitled 7','DOCX',0],['school-form','PDF',0],['wedding-clip','MP4',2],['Figma','DMG',3],['tax-2025','ZIP',4],['passport','JPG',1]];
    let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const cols = innerWidth < 620 ? 4 : 13, rows = innerWidth < 620 ? 6 : 6;
    let h = '', n = 0;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const [, ext, k] = F[(n++ * 7 + r) % F.length];
      h += `<div class="sheet${k === 1 ? ' img' : ''}" style="--k:var(--kind-${K[k]});left:${((c + .5 + (rnd() - .5) * .9) / cols * 100).toFixed(1)}%;top:${((r + .6 + (rnd() - .5) * .8) / rows * 100).toFixed(1)}%;transform:rotate(${((rnd() - .5) * 34).toFixed(1)}deg);z-index:${rnd() * 30 | 0}"><i>${ext}</i></div>`;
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
      {name:'2026-11-29 Electric Bill.pdf', was:'scan_0042.pdf', folder:'Documents', tags:['Red'], back:false},
      {name:'Signed contract.pdf', folder:'Work › Documents', tags:[], back:false},
      {name:'Tax return 2025.xlsx', folder:'Freelance › Documents', tags:[], back:false},
      {name:'Receipt Nov.pdf', folder:'Finance', tags:['Finance'], back:false},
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
    let swapT;
    document.querySelectorAll('.try [data-q]').forEach(b => b.addEventListener('click', () => {
      touch();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { q.value = b.dataset.q; render(); return; }
      // fade the old results out, type the new search in, then let the new rows rise in one by one
      clearTimeout(swapT); hits.classList.remove('in'); hits.classList.add('out');
      q.value = b.dataset.q;
      swapT = setTimeout(() => {
        render(); hits.classList.remove('out'); void hits.offsetWidth; hits.classList.add('in');
        swapT = setTimeout(() => hits.classList.remove('in'), 700);
      }, 160);
    }));
    q.addEventListener('keydown', e => { if (e.key === 'Escape') { q.value = ''; render(); } });
    render();
  }

  // ---- timeline undo ----
  document.querySelectorAll('[data-row]').forEach(row => {
    const b = row.querySelector('.soft'), w = row.querySelector('.what'), orig = w.innerHTML;
    b.addEventListener('click', () => {
      if (row.classList.contains('back')) return;
      const slow = !matchMedia('(prefers-reduced-motion: reduce)').matches, t = slow ? 180 : 0;
      // text fades out, swaps while invisible, then fades back in
      const swap = fn => { w.style.opacity = 0; setTimeout(() => { fn(); w.style.opacity = 1; }, t); };
      row.style.minHeight = row.offsetHeight + 'px'; // the row keeps its height while its text is one line shorter
      row.classList.add('back'); swap(() => { w.textContent = 'All put back'; });
      setTimeout(() => {
        row.classList.remove('back'); swap(() => { w.innerHTML = orig; });
        setTimeout(() => { row.style.minHeight = ''; }, t + 40);
      }, 2600);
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

  // ---- the download asks for an email first, then starts and this thank-you card takes its place ----
  // If the sign-up service is down, the download still starts: a broken form must not cost a download.
  const dl = $('#dl'), form = $('#dl-form'), email = $('#dl-email'), err = $('#dl-err'), send = form.querySelector('[type=submit]');
  const DMG = 'https://downloads.getdio.app/Dio.dmg';
  const openDl = () => { dl.dataset.step = sessionStorage.getItem('dio-signed-up') ? 'done' : 'ask'; err.textContent = ''; email.removeAttribute('aria-invalid'); if (!dl.open) dl.showModal(); if (dl.dataset.step === 'ask') email.focus(); else startDownload('reopen'); };
  // Where they came from: ?utm_source=... if there is one, else the website that linked here (never getdio.app itself).
  const cameFrom = () => { const q = new URLSearchParams(location.search).get('utm_source'); if (q) return q;
    try { const h = new URL(document.referrer).hostname.replace(/^www\./, ''); return h && !/(^|\.)getdio\.app$/.test(h) ? h : ''; } catch { return ''; } };
  // Counted in DataFast as download_started, so downloads can be traced to where visitors came from.
  // how: 'form' after the email step, 'reopen' when the card opens again in the same visit, 'again' for the Download again link.
  const startDownload = how => { track('download_started', { how }); const a = document.createElement('a'); a.href = DMG; a.hidden = true; a.setAttribute('data-nomodal', ''); document.body.append(a); a.click(); a.remove(); };
  document.querySelectorAll('a[href$="/Dio.dmg"]:not([data-nomodal])').forEach(a => a.addEventListener('click', e => { e.preventDefault(); openDl(); }));
  dl.querySelectorAll('a[href$="/Dio.dmg"][data-nomodal]').forEach(a => a.addEventListener('click', () => track('download_started', { how: 'again' })));
  if (location.hash === '#download') { history.replaceState(null, '', location.pathname + location.search); openDl(); }
  dl.addEventListener('click', e => { if (e.target === dl || e.target.closest('[data-close]')) dl.close(); });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const value = email.value.trim();
    if (!/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value)) { err.textContent = 'Enter a valid email, like you@example.com'; email.setAttribute('aria-invalid', 'true'); email.focus(); return; }
    err.textContent = ''; email.removeAttribute('aria-invalid'); send.disabled = true;
    try {
      const res = await fetch('https://signup.getdio.app/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: value, found: form.found.value, source: cameFrom(), website: form.website.value }) });
      if (res.status === 400) { err.textContent = 'That email doesn\u2019t look right. Check it and try again.'; email.setAttribute('aria-invalid', 'true'); email.focus(); return; }
      track('email_given');
    } catch { /* offline or blocked: let the download start anyway */ }
    finally { send.disabled = false; }
    sessionStorage.setItem('dio-signed-up', '1');
    dl.dataset.step = 'done';
    startDownload('form');
  });

  // ---- how it works: scroll drives the scene (0 scattered, .5 inside Dio, 1 in folders) ----
  if ($('#hws')) {
    const sec = $('#hws'), stage = $('#hws-stage'), scat = $('#hws-scatter'), dio = $('#hws-dio'), fol = $('#hws-folders');
    const D = { Work: ['documents', '#doc'], Freelance: ['archives', '#doc'], Screenshots: ['images', '#photo'], WhatsApp: ['images', '#photo'], Documents: ['documents', '#doc'], Installers: ['installers', '#box'] };
    fol.innerHTML = Object.entries(D).map(([n, [k, i]]) => `<div class="hws-f" data-n="${n}" style="--k:var(--kind-${k})"><span class="badge"><svg><use href="${i}"/></svg></span><b>${n}</b><strong>0</strong></div>`).join('');
    const W = 'var(--kind-documents)', Fr = 'var(--kind-archives)', A = 'var(--kind-images)', O = 'var(--control-border)';
    const F = [['Signed contract.pdf', W, 'Work'], ['Brief v3.docx', W, 'Work'], ['Tax return 2025.xlsx', Fr, 'Freelance'], ['Invoice 112.pdf', Fr, 'Freelance'], ['logo-v2.png', Fr, 'Freelance'], ['Q4 invoice.pdf', W, 'Work'],
      ['Screenshot 10.32.png', A, 'Screenshots'], ['Screenshot 11.05.png', A, 'Screenshots'], ['WhatsApp Image.png', A, 'WhatsApp'], ['WhatsApp Audio.opus', A, 'WhatsApp'], ['Q4 review.pdf', A, 'Documents'],
      ['scan_0042.pdf', O, 'Documents'], ['Zoom.pkg', O, 'Installers'], ['Figma.dmg', O, 'Installers'], ['tax-2025.zip', O, 'Documents'], ['Flight ticket.pdf', O, 'Documents']];
    let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const files = F.map(([name, k, dest], i) => { const el = document.createElement('div'); el.className = 'hf'; el.style.setProperty('--k', k);
      const ext = name.split('.').pop(), ic = /png|jpg/.test(ext) ? '#photo' : /pkg|dmg|zip/.test(ext) ? '#box' : /opus/.test(ext) ? '#i-music' : '#doc';
      el.innerHTML = (k === W ? '<i class="av">W</i>' : k === Fr ? '<i class="av">F</i>' : `<i class="ico"><svg><use href="${ic}"/></svg></i>`) + name; el.setAttribute('aria-hidden', 'true'); stage.appendChild(el);
      return { el, dest, i, st: rnd(), rot: (rnd() - .5) * 14 }; });
    const cnt = {}; Object.keys(D).forEach(n => cnt[n] = 0);
    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
    let geo, wires = [];
    const wsvg = $('#hws-wires'), NS = 'http://www.w3.org/2000/svg';
    const measure = () => {
      const s = stage.getBoundingClientRect(), c = r => ({ x: r.left - s.left + r.width / 2, y: r.top - s.top + r.height / 2 });
      const sr = scat.getBoundingClientRect(), n = files.length, cols = sr.width < 520 ? 2 : 4, rows = Math.ceil(n / cols), cw = sr.width / cols, small = sr.width < 520, top = small ? 8 : 34, rh = Math.max(small ? 30 : 34, (sr.height - top) / rows);
      geo = { dio: c(dio.getBoundingClientRect()), fol: {} };
      fol.querySelectorAll('.hws-f').forEach(f => geo.fol[f.dataset.n] = c(f.getBoundingClientRect()));
      // curved wires from the bottom of the Dio card to the top of each folder badge
      wsvg.setAttribute('viewBox', `0 0 ${s.width} ${s.height}`); wsvg.textContent = ''; wires = [];
      const dr = dio.getBoundingClientRect(), x0 = dr.left - s.left + dr.width / 2, y0 = dr.bottom - s.top;
      let wi = 0; fol.querySelectorAll('.hws-f').forEach(f => { const b = f.querySelector('.badge').getBoundingClientRect(), x1 = b.left - s.left + b.width / 2, y1 = b.top - s.top - 3, m = (y0 + y1) / 2;
        const d = `M${x0.toFixed(1)} ${y0.toFixed(1)} C${x0.toFixed(1)} ${m.toFixed(1)} ${x1.toFixed(1)} ${m.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
        const base = document.createElementNS(NS, 'path'), hi = document.createElementNS(NS, 'path'), dot = document.createElementNS(NS, 'circle');
        base.setAttribute('d', d); base.setAttribute('class', 'base'); hi.setAttribute('d', d); hi.setAttribute('class', 'hi'); dot.setAttribute('r', 3); dot.setAttribute('cx', x1); dot.setAttribute('cy', y1);
        const mk = document.createElementNS(NS, 'mask'), mp = document.createElementNS(NS, 'path'), id = 'hwm' + (wi++);
        mk.setAttribute('id', id); mk.setAttribute('maskUnits', 'userSpaceOnUse'); mk.setAttribute('x', 0); mk.setAttribute('y', 0); mk.setAttribute('width', s.width); mk.setAttribute('height', s.height);
        mp.setAttribute('d', d); mp.setAttribute('stroke', '#fff'); mp.setAttribute('stroke-width', 8); mp.setAttribute('fill', 'none'); mk.append(mp); hi.setAttribute('mask', `url(#${id})`);
        wsvg.append(mk, base, hi, dot); const len = mp.getTotalLength(); mp.style.strokeDasharray = len; wires.push({ hi: mp, dot, len }); });
      files.forEach((f, i) => { const col = i % cols, row = (i / cols) | 0; const hw = f.el.offsetWidth / 2 + 6; f.s = { x: Math.min(sr.right - s.left - hw, Math.max(sr.left - s.left + hw, sr.left - s.left + (col + .5) * cw + (f.rot * (small ? .5 : 1.6)))), y: sr.top - s.top + top + (row + .5) * rh + (small ? 0 : (i * 37) % 11 - 5) };
        f.rr = small ? f.rot * .3 : f.rot; f.m = { x: geo.dio.x + ((i % 3) - 1) * 8, y: geo.dio.y + ((i % 4) - 1.5) * 8 }; });
    };
    const steps = [...document.querySelectorAll('.hws-steps li')], folEls = [...fol.children];
    const draw = p => {
      if (!geo) measure();
      const counts = {}; Object.keys(D).forEach(n => counts[n] = 0);
      files.forEach(f => {
        const intro = ease(clamp(p / .12 - f.st * .6)), c = ease(clamp((p - .30 - f.st * .14) / .16)), o = ease(clamp((p - .66 - f.st * .16) / .16)), e = geo.fol[f.dest];
        let x, y, s, op, r;
        if (o > 0) { x = f.m.x + (e.x - f.m.x) * o; y = f.m.y + (e.y - f.m.y) * o; s = .5 + .5 * Math.min(1, o * 1.4); op = o < .9 ? clamp(o * 3) : (1 - (o - .9) * 10); r = 0; if (o >= .999) counts[f.dest]++; }
        else { x = f.s.x + (f.m.x - f.s.x) * c; y = f.s.y + (f.m.y - f.s.y) * c; s = 1 - .65 * c; op = intro * (1 - c * c); r = f.rr * (1 - c); }
        f.el.style.opacity = op.toFixed(3); f.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${r.toFixed(1)}deg) scale(${s.toFixed(3)})`;
      });
      folEls.forEach(el => { const n = el.dataset.n, v = counts[n], t = el.lastElementChild; if (+t.textContent !== v) { t.textContent = v; el.classList.remove('hit'); void el.offsetWidth; el.classList.add('hit'); } });
      const rv = ease(clamp(p / .14)).toFixed(3); dio.style.opacity = rv; fol.style.opacity = rv; wsvg.style.opacity = rv;
      const wp = ease(clamp((p - .6) / .32)); wires.forEach(w => { w.hi.style.strokeDashoffset = (w.len * (1 - wp)).toFixed(1); w.dot.style.opacity = wp > .98 ? 1 : 0; });
      dio.style.setProperty('--g', (Math.sin(clamp((p - .28) / .45) * Math.PI)).toFixed(3));
      scat.querySelector('.hws-legend').style.opacity = clamp(1 - (p - .08) / .12);
      $('#hws-done').style.opacity = clamp((p - .93) / .06);
      const s = p < .3 ? 0 : p < .64 ? 1 : 2; steps.forEach((li, i) => li.classList.toggle('on', i === s));
    };
    const onScroll = () => { const r = sec.getBoundingClientRect(); draw(clamp(-r.top / Math.max(1, r.height - innerHeight + 132) / .9)); };
    if (reduce) { sec.classList.add('hws-static'); const go = () => { measure(); draw(1); }; go(); addEventListener('resize', go); }
    else { let raf = 0; const tick = () => { raf = 0; onScroll(); }; const q = () => raf || (raf = requestAnimationFrame(tick));
      addEventListener('scroll', q, { passive: true }); addEventListener('resize', () => { geo = null; q(); }); document.fonts?.ready.then(() => { geo = null; q(); }); onScroll(); }
  }
})();
