// Private galleries. Every photo on the server is encrypted; it is opened here, in the visitor's browser,
// with the store code.
(() => {
  'use strict';
  const NL = document.documentElement.lang === 'nl', tx = (en, nl) => NL ? nl : en;
  const $ = s => document.querySelector(s);
  const form = $('#gate'), field = $('#code'), msg = $('#gate-msg'), btn = $('#gate button'), room = $('#room'), grid = $('#grid'), tabs = $('#years');
  const un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const open = (key, buf) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12));
  const get = async u => { const r = await fetch('/photography/zara/' + u); if (!r.ok) throw new Error('net'); return new Uint8Array(await r.arrayBuffer()); };
  const keep = (st, k, v) => { try { return v === undefined ? st.getItem(k) : v === null ? st.removeItem(k) : st.setItem(k, v); } catch { return null; } };
  const albums = $('#albums'), ALBUMS = [['2026', 'Christmas'], ['h2026', 'Halloween'], ['2025', 'Christmas'], ['2024', 'Christmas']];
  const word = y => ALBUMS.find(a => a[0] === y)[1], yr = y => y.slice(-4), shown = y => word(y) === 'Christmas' ? tx('Christmas', 'Kerst') : word(y), name = y => `${shown(y)} ${yr(y)}`;
  const COVER = { h2026: '99e5435f54b30a8548', 2026: '7b52ce786ca43c1978', 2025: '5fbecd139ec920f4b9', 2024: 'debdc52b1bf1a32e37' }; // the cover of each album; the dashboard can change it
  let K, list, year, covers = {};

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
    [...tabs.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.y === (y || ''))); tabs.hidden = !y; albums.hidden = !!y; grid.hidden = !y;
    $('#album').textContent = y ? name(y) : 'Zara'; $('#count').hidden = !y; if (!y) { grid.replaceChildren(); return; }
    grid.replaceChildren(...list[y].map(([s, , w, h], i) => {
      const b = document.createElement('button'), im = document.createElement('img');
      b.type = 'button'; b.className = 'shot'; b.dataset.id = s; b.style.setProperty('--ar', (w / h).toFixed(3));
      b.setAttribute('aria-label', `Open ${tx('photo', 'foto')} ${i + 1} ${tx('of', 'van')} ${list[y].length}`); im.alt = ''; im.width = w; im.height = h; im.draggable = false;
      b.append(im); b.onclick = () => view.open(i); see.observe(b); return b;
    }));
    $('#count').textContent = `${list[y].length} ${tx('photos', 'foto’s')}`;
  };

  // the albums
  const shelf = () => albums.replaceChildren(...ALBUMS.filter(([y]) => (list[y] || []).length).map(([y]) => {
    const b = document.createElement('button'), im = document.createElement('img'), p = list[y].find(x => 'z/' + x[0] === covers['z' + y]) || list[y].find(x => x[0] === COVER[y]) || list[y][0];
    b.type = 'button'; b.className = 'album ' + word(y).toLowerCase(); b.setAttribute('aria-label', `${name(y)}, ${list[y].length} ${tx('photos', 'foto’s')}`); im.alt = '';
    b.innerHTML = `<span class="art" aria-hidden="true"><b>${yr(y)}</b><i>${shown(y)}</i></span><small>${list[y].length} ${tx('photos', 'foto’s')}</small>`; b.prepend(im);
    photo(p[0]).then(u => { im.src = u; return photo(p[1]); }).then(u => { im.src = u; }).catch(() => {});
    b.onclick = () => go(y); return b;
  }));
  const go = y => { history.pushState({ album: y }, ''); draw(y); scrollTo(0, 0); };
  addEventListener('popstate', e => { const y = (e.state && e.state.album) || null; if (list && !(e.state && e.state.photo) && y !== year) { draw(y); scrollTo(0, 0); } });

  const view = photoViewer({
    count: () => list[year].length, small: i => photo(list[year][i][0]), full: i => photo(list[year][i][1]),
    caption: i => `${name(year)}, ${i + 1} of ${list[year].length}`,
    file: i => `Zara-${word(year)}-${yr(year)}-${String(i + 1).padStart(3, '0')}.jpg`
  });

  const enter = async raw => {
    K = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
    list = JSON.parse(new TextDecoder().decode(await open(K, await get('list.bin'))));
    const st = await window.photoSetup().catch(err => { const c = keep(localStorage, 'photo-setup'); if (c) return JSON.parse(c); throw err; }), rank = st.first || []; covers = st.cover || {};
    for (const y in list) {
      list[y] = list[y].filter(([s]) => !(st.hide || {})['z/' + s] && !(st.gone || {})['z/' + s]);
      const at = p => { const i = rank.indexOf('z/' + p[0]); return i < 0 ? 1e6 : i; }; list[y] = list[y].map((p, i) => [p, i]).sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]).map(p => p[0]);
    }
    tabs.replaceChildren(...['', ...ALBUMS.map(a => a[0]).filter(y => (list[y] || []).length)].map(y => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.y = y; b.textContent = y ? (word(y) === 'Halloween' ? 'Halloween' : yr(y)) : tx('All albums', 'Alle albums'); b.onclick = () => go(y); return b; }));
    $('#lock').hidden = true; room.hidden = false; shelf(); draw((history.state && history.state.album) || null); scrollTo(0, 0);
  };
  $('#leave').onclick = () => { keep(sessionStorage, 'zara-open', null); location.reload(); };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const code = field.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
    if (code.length < 4) { msg.textContent = tx('Type the 4 digits of the store code.', 'Vul de 4 cijfers van de winkelcode in.'); field.focus(); return; }
    btn.disabled = true; msg.textContent = 'Opening…';
    try {
      const c = await (await fetch('/photography/zara/lock.json', { cache: 'no-cache' })).json();
      const base = await crypto.subtle.importKey('raw', new TextEncoder().encode('zara:' + code), 'PBKDF2', false, ['deriveKey']);
      const kek = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: un(c.s), iterations: c.n }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      const raw = await open(kek, un(c.k)); await enter(raw);
      keep(sessionStorage, 'zara-open', btoa(String.fromCharCode(...new Uint8Array(raw))));
    } catch (err) {
      msg.textContent = err.name === 'OperationError' ? tx('That is not the store code. Try again.', 'Dat is niet de winkelcode. Probeer het opnieuw.') : tx('The photos did not load. Check your connection and try again.', 'De foto’s zijn niet geladen. Controleer je verbinding en probeer het opnieuw.');
      field.select();
    } finally { btn.disabled = false; }
  });

  const before = keep(sessionStorage, 'zara-open');
  if (before) enter(un(before)).catch(() => keep(sessionStorage, 'zara-open', null));
})();
