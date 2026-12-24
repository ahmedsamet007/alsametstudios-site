// Private galleries. Every photo on the server is encrypted; it is opened here, in the visitor's browser,
// with the key from Ahmed's link plus the store code.
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const form = $('#gate'), field = $('#code'), msg = $('#gate-msg'), btn = $('#gate button'), room = $('#room'), grid = $('#grid'), tabs = $('#years');
  const un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const open = (key, buf) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12));
  const get = async u => { const r = await fetch(u); if (!r.ok) throw new Error('net'); return new Uint8Array(await r.arrayBuffer()); };
  const keep = (st, k, v) => { try { return v === undefined ? st.getItem(k) : v === null ? st.removeItem(k) : st.setItem(k, v); } catch { return null; } };
  let K, list, year;

  const big = new Map(); // photo id -> promise of a blob url
  const photo = id => {
    if (!big.has(id)) {
      const p = get('f/' + id + '.bin').then(b => open(K, b)).then(b => URL.createObjectURL(new Blob([b], { type: 'image/webp' })));
      p.catch(() => big.delete(id)); big.set(id, p);
    }
    return big.get(id);
  };

  const see = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; see.unobserve(e.target);
    const im = e.target.firstElementChild;
    photo(e.target.dataset.id).then(u => { im.src = u; }).catch(() => { setTimeout(() => see.observe(e.target), 3000); });
  }), { rootMargin: '900px 0px' });

  const draw = y => {
    year = y; see.disconnect();
    [...tabs.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.y === y));
    grid.replaceChildren(...list[y].map(([s, , w, h], i) => {
      const b = document.createElement('button'), im = document.createElement('img');
      b.type = 'button'; b.className = 'shot'; b.dataset.id = s; b.style.setProperty('--ar', (w / h).toFixed(3));
      b.setAttribute('aria-label', `Open photo ${i + 1} of ${list[y].length}`); im.alt = ''; im.width = w; im.height = h; im.draggable = false;
      b.append(im); b.onclick = () => view.open(i); see.observe(b); return b;
    }));
    $('#count').textContent = `${list[y].length} photos from Christmas ${y}`;
  };

  const view = photoViewer({
    count: () => list[year].length, small: i => photo(list[year][i][0]), full: i => photo(list[year][i][1]),
    caption: i => `Christmas ${year}, ${i + 1} of ${list[year].length}`,
    file: i => `Zara-Christmas-${year}-${String(i + 1).padStart(3, '0')}.jpg`
  });

  const enter = async raw => {
    K = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    list = JSON.parse(new TextDecoder().decode(await open(K, await get('list.bin'))));
    const st = await window.photoSetup().catch(err => { const c = keep(localStorage, 'photo-setup'); if (c) return JSON.parse(c); throw err; }), rank = st.first || [];
    for (const y in list) {
      list[y] = list[y].filter(([s]) => !(st.hide || {})['z/' + s] && !(st.gone || {})['z/' + s]);
      const at = p => { const i = rank.indexOf('z/' + p[0]); return i < 0 ? 1e6 : i; }; list[y] = list[y].map((p, i) => [p, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map(p => p[0]);
    }
    tabs.replaceChildren(...['2026', '2025', '2024'].map(y => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.y = y; b.textContent = y; b.onclick = () => draw(y); return b; }));
    $('#lock').hidden = true; room.hidden = false; draw('2026'); scrollTo(0, 0);
  };
  $('#leave').onclick = () => { keep(sessionStorage, 'zara-open', null); location.reload(); };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const code = field.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, ''), link = keep(localStorage, 'zara-link') || (location.hash.match(/^#party-([a-z0-9]{10})$/) || [])[1];
    if (!link) { msg.textContent = 'Open this page from the link Ahmed sent you, then type the code again.'; return; }
    if (code.length < 4) { msg.textContent = 'Type the 4 digits of the store code.'; field.focus(); return; }
    btn.disabled = true; msg.textContent = 'Opening…';
    try {
      const c = await (await fetch('lock.json', { cache: 'no-cache' })).json();
      const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(link + ':' + code), 'PBKDF2', false, ['deriveKey']);
      const kek = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: un(c.s), iterations: c.n }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      const raw = await open(kek, un(c.k)); await enter(raw);
      keep(sessionStorage, 'zara-open', btoa(String.fromCharCode(...new Uint8Array(raw))));
    } catch (err) {
      msg.textContent = err.name === 'OperationError' ? 'That is not the store code. Try again.' : 'The photos did not load. Check your connection and try again.';
      field.select();
    } finally { btn.disabled = false; }
  });

  const before = keep(sessionStorage, 'zara-open');
  if (before) enter(un(before)).catch(() => keep(sessionStorage, 'zara-open', null));
})();
