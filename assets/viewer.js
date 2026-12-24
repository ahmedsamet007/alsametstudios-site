// Full-screen photo viewer: swipe, pinch, double tap, wheel, drag, keyboard, and an optional download button.
// photoViewer({ count, small(i), full(i), caption(i), file?(i) }) returns { open(i) }. small/full may return promises.
window.photoViewer = src => {
  'use strict';
  const tx = (en, nl) => document.documentElement.lang === 'nl' ? nl : en;
  const lb = document.querySelector('.lb'), q = s => lb.querySelector(s);
  const stage = q('.stage'), im = q('.stage img'), cap = q('.bar p'), dl = q('.dl'), dlt = q('.dl span'), zb = q('.zoom'), fb = q('.full');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let at = 0, s = 1, x = 0, y = 0, job = null, pushed = false;

  const fit = () => {
    const W = stage.clientWidth, H = stage.clientHeight, w = im.naturalWidth || +im.dataset.w || 3, h = im.naturalHeight || +im.dataset.h || 2, k = Math.min(W / w, H / h);
    return { W, H, w: w * k, h: h * k };
  };
  const put = (soft) => {
    const f = fit(), mx = Math.max(0, (f.w * s - f.W) / 2), my = Math.max(0, (f.h * s - f.H) / 2);
    if (s > 1) { x = Math.max(-mx, Math.min(mx, x)); y = Math.max(-my, Math.min(my, y)); }
    im.style.transition = soft && !calm ? 'transform .24s cubic-bezier(.2,.7,.2,1)' : 'none';
    im.style.transform = `translate(${x}px,${y}px) scale(${s})`;
    lb.classList.toggle('zoomed', s > 1.01); zb.setAttribute('aria-pressed', s > 1.01); zb.setAttribute('aria-label', s > 1.01 ? tx('Zoom out', 'Uitzoomen') : tx('Zoom in', 'Inzoomen'));
  };
  const home = soft => { s = 1; x = y = 0; put(soft); };
  // keep the point under the finger or cursor where it is
  const zoomAt = (n, cx, cy, soft) => {
    n = Math.max(1, Math.min(7, n)); const r = stage.getBoundingClientRect(), px = cx - r.left - r.width / 2, py = cy - r.top - r.height / 2;
    x = px - (px - x) * n / s; y = py - (py - y) * n / s; s = n; if (s === 1) x = y = 0; put(soft);
  };
  const middle = () => { const r = stage.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  const jpeg = async url => {
    const bm = await createImageBitmap(await (await fetch(url)).blob()), c = document.createElement('canvas');
    c.width = bm.width; c.height = bm.height; c.getContext('2d').drawImage(bm, 0, 0);
    return new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('jpeg')), 'image/jpeg', .94));
  };

  const show = async i => {
    at = (i + src.count()) % src.count(); const me = at; home(); job = null;
    cap.textContent = src.caption(at); im.alt = cap.textContent; if (dl) { dlt.textContent = 'Download'; dl.disabled = false; }
    lb.classList.add('busy');
    try {
      const a = await src.small(me); if (at !== me) return; im.src = a;
      const b = await src.full(me); if (at !== me) return;
      const n = new Image(); n.src = b; await n.decode(); if (at !== me) return; im.src = b; put();
      if (src.file) { job = jpeg(b); job.catch(() => {}); }
    } catch { if (at === me) cap.textContent = src.caption(me) + tx('. Check your connection, the sharp version did not load', '. Controleer je verbinding, de scherpe versie is niet geladen'); }
    if (at === me) lb.classList.remove('busy');
    for (const d of [1, -1]) Promise.resolve(src.full((me + d + src.count()) % src.count())).then(u => { new Image().src = u; }).catch(() => {});
  };
  const step = async d => {
    if (!calm) { im.style.transition = 'transform .16s ease-in'; im.style.transform = `translate(${-d * stage.clientWidth}px,0)`; await new Promise(r => setTimeout(r, 160)); }
    im.removeAttribute('src'); show(at + d);
  };

  const shut = () => { if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (lb.open) lb.close(); };
  lb.addEventListener('close', () => { lb.classList.remove('bare'); if (pushed) { pushed = false; history.back(); } });
  addEventListener('popstate', () => { if (lb.open) { pushed = false; shut(); } });

  q('.prev').onclick = () => step(-1); q('.next').onclick = () => step(1); q('.shut').onclick = shut;
  zb.onclick = () => s > 1.01 ? home(true) : zoomAt(2.5, ...middle(), true);
  if (!lb.requestFullscreen || !document.fullscreenEnabled) fb.hidden = true;
  fb.onclick = () => document.fullscreenElement ? document.exitFullscreen() : lb.requestFullscreen().catch(() => { fb.hidden = true; });
  document.addEventListener('fullscreenchange', () => { fb.setAttribute('aria-label', document.fullscreenElement ? tx('Leave full screen', 'Volledig scherm verlaten') : tx('Full screen', 'Volledig scherm')); home(); });
  addEventListener('resize', () => { if (lb.open) home(); });
  lb.addEventListener('keydown', e => {
    const k = { ArrowRight: () => step(1), ArrowLeft: () => step(-1), '+': () => zoomAt(s * 1.5, ...middle(), true), '=': () => zoomAt(s * 1.5, ...middle(), true), '-': () => zoomAt(s / 1.5, ...middle(), true), 0: () => home(true) }[e.key];
    if (k) { e.preventDefault(); k(); }
  });

  if (dl) {
    dl.hidden = !src.file;
    dl.onclick = async () => {
      const me = at; dl.disabled = true; dlt.textContent = 'Saving…';
      try {
        const b = await (job || (job = Promise.resolve(src.full(me)).then(jpeg))), name = src.file(me), f = new File([b], name, { type: 'image/jpeg' });
        if (ios && navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f] }); // iPhone: "Save Image" puts it in Photos
        else { const a = document.createElement('a'), u = URL.createObjectURL(b); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
        if (at === me) dlt.textContent = 'Saved';
      } catch (e) { if (at === me) dlt.textContent = e.name === 'AbortError' ? 'Download' : tx('Try again', 'Opnieuw'); }
      dl.disabled = false; setTimeout(() => { if (at === me) dlt.textContent = 'Download'; }, 2200);
    };
  }

  // fingers and mouse
  const P = new Map(); let g = null, tap = null, lastTap = 0, wait = 0;
  const pair = () => { const [a, b] = [...P.values()]; return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
  stage.addEventListener('pointerdown', e => {
    if (e.button) return; stage.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (P.size === 1) { tap = { x: e.clientX, y: e.clientY, t: Date.now(), moved: false }; g = { x, y }; }
    else if (P.size === 2) { tap = null; g = { ...pair(), s }; }
  });
  stage.addEventListener('pointermove', e => {
    if (!P.has(e.pointerId)) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (P.size === 2) { const n = pair(); x += n.x - g.x; y += n.y - g.y; g.x = n.x; g.y = n.y; zoomAt(g.s * n.d / g.d, n.x, n.y); return; }
    if (P.size !== 1 || !tap) return;
    const dx = e.clientX - tap.x, dy = e.clientY - tap.y; if (Math.hypot(dx, dy) > 8) tap.moved = true; if (!tap.moved) return;
    if (s > 1.01) { x = g.x + dx; y = g.y + dy; put(); }
    else { tap.way = tap.way || (Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'); im.style.transition = 'none'; im.style.transform = tap.way === 'x' ? `translate(${dx}px,0)` : `translate(0,${Math.max(0, dy)}px)`; }
  });
  const up = e => {
    if (!P.delete(e.pointerId)) return;
    if (P.size === 1) { const r = [...P.values()][0]; tap = { x: r.x, y: r.y, t: 0, moved: true }; g = { x, y }; return; }
    if (P.size || !tap) return; const t = tap, dx = e.clientX - t.x, dy = e.clientY - t.y, fast = Date.now() - t.t < 260; tap = null;
    if (e.type === 'pointercancel') { put(true); return; }
    if (t.moved) {
      if (s > 1.01 || !t.way) return;
      if (t.way === 'x' && Math.abs(dx) > (fast ? 30 : 80)) step(dx < 0 ? 1 : -1);
      else if (t.way === 'y' && dy > (fast ? 60 : 130)) shut(); else home(true);
      return;
    }
    const now = Date.now(); clearTimeout(wait);
    if (now - lastTap < 300) { lastTap = 0; s > 1.01 ? home(true) : zoomAt(2.8, e.clientX, e.clientY, true); }
    else { lastTap = now; wait = setTimeout(() => { lb.classList.toggle('bare'); requestAnimationFrame(() => put()); }, 300); } // one tap: only the photo
  };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  stage.addEventListener('wheel', e => { e.preventDefault(); zoomAt(s * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0022)), e.clientX, e.clientY); }, { passive: false });
  lb.addEventListener('gesturestart', e => e.preventDefault());
  im.draggable = false;

  return { open: i => { im.removeAttribute('src'); lb.showModal(); if (!pushed) { history.pushState({ photo: 1 }, ''); pushed = true; } show(i); } };
};
