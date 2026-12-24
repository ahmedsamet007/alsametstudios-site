// Photo dashboard. Reads and writes one settings document (site/photos); only Ahmed's Google account may write it.
// { cover: {section: photo}, first: [photo], hide: {photo: time}, gone: {photo: file} }. Zara photos are "z/<id>".
(async () => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s), ME = 'ahmedsamet22@gmail.com';
  const DOC = 'https://firestore.googleapis.com/v1/projects/alsamet-website/databases/(default)/documents/site/photos';
  const AR = { people: 'الناس', studio: 'الاستوديو', events: 'المناسبات', streets: 'الشوارع', food: 'الأكل', products: 'المنتجات', aerial: 'من الجو' };
  const I = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const TRASH = 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', STAR = 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.500 9h.01', UP = 'M5 4h14M12 20V9m-5 5 5-5 5 5', HOME = 'm4 11 8-7 8 7v9h-5v-6H9v6H4z', BACK = 'M9 7 4 12l5 5M4 12h10a5 5 0 0 1 5 5v1', X = 'm6 6 12 12M18 6 6 18', EYE = 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5', LOCK = 'M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3';
  const many = n => n === 1 ? 'صورة وحدة' : n === 2 ? 'صورتين' : n < 11 ? `${n} صور` : `${n} صورة`;
  const COVER = { zh2026: 'z/99e5435f54b30a8548', z2026: 'z/7b52ce786ca43c1978', z2025: 'z/5fbecd139ec920f4b9', z2024: 'z/debdc52b1bf1a32e37' };
  let cats = [], home = '', st = {}, sec = 'people', sel = new Set(), order = [], last = null, zara = null;

  // ---------- saved settings
  const clean = s => ({ cover: {}, first: [], hide: {}, gone: {}, ...s });
  const read = async () => {
    const r = await fetch(DOC, { cache: 'no-store', headers: { authorization: 'Bearer ' + await adminAuth.token() } });
    if (r.status === 404) return { s: clean({}), at: null }; if (!r.ok) throw new Error('read');
    const j = await r.json(); return { s: clean(JSON.parse(j.fields.data.stringValue)), at: j.updateTime };
  };
  const note = (t, bad) => { $('#state').textContent = t; $('#state').classList.toggle('bad', !!bad); };
  let line = Promise.resolve(), waiting = 0;
  const change = fn => { // shows the change at once, then saves it on top of whatever is stored now
    fn(st); waiting++; note('جاري الحفظ…');
    line = line.then(async () => {
      for (let go = 0; ; go++) {
        try {
          const { s, at } = await read(); fn(s);
          const r = await fetch(`${DOC}?currentDocument.${at ? 'updateTime=' + encodeURIComponent(at) : 'exists=false'}`, { method: 'PATCH', headers: { authorization: 'Bearer ' + await adminAuth.token(), 'content-type': 'application/json' }, body: JSON.stringify({ fields: { data: { stringValue: JSON.stringify(s) } } }) });
          if (!r.ok) throw new Error('save'); if (!--waiting) { st = s; note('محفوظ ومنشور'); } return;
        } catch { if (go === 2) { waiting--; note('ما انحفظ آخر تعديل. تأكد من النت وجرب مرة ثانية', true); try { st = (await read()).s; } catch { /* offline */ } sel.clear(); draw(); return; } await new Promise(r => setTimeout(r, 900)); }
      }
    });
    draw();
  };
  addEventListener('beforeunload', e => { if (waiting) e.preventDefault(); });

  // ---------- Zara photos (encrypted, opened here with the store code)
  const un = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), Z = '/photography/zara/';
  const open = (k, b) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12));
  const bin = async u => { const r = await fetch(u); if (!r.ok) throw new Error('net'); return new Uint8Array(await r.arrayBuffer()); };
  const blobs = new Map();
  const secret = id => { if (!blobs.has(id)) { const p = bin(Z + 'f/' + id + '.bin').then(b => open(zara.key, b)).then(b => URL.createObjectURL(new Blob([b], { type: 'image/webp' }))); p.catch(() => blobs.delete(id)); blobs.set(id, p); } return blobs.get(id); };
  const unlock = async raw => {
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']), years = JSON.parse(new TextDecoder().decode(await open(key, await bin(Z + 'list.bin'))));
    zara = { key, years, full: {} }; for (const y in years) for (const [s, f] of years[y]) zara.full['z/' + s] = f;
  };
  $('#gate').addEventListener('submit', async e => {
    e.preventDefault(); const msg = $('#gate-msg'), btn = $('#gate button'), code = $('#code').value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, '');
    btn.disabled = true; msg.textContent = '';
    try {
      const c = await (await fetch(Z + 'lock.json', { cache: 'no-cache' })).json(), base = await crypto.subtle.importKey('raw', new TextEncoder().encode('zara:' + code), 'PBKDF2', false, ['deriveKey']);
      const kek = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: un(c.s), iterations: c.n }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']), raw = await open(kek, un(c.k));
      await unlock(raw); try { sessionStorage.setItem('zara-open', btoa(String.fromCharCode(...new Uint8Array(raw)))); } catch { /* private mode */ } $('#code').value = ''; draw();
    } catch (err) { msg.textContent = err.name === 'OperationError' ? 'الكود غلط، جرب مرة ثانية.' : 'الصور ما تحملت. تأكد من النت وجرب مرة ثانية.'; }
    btn.disabled = false;
  });

  // ---------- what is in each section
  const off = id => id in st.hide || id in st.gone, isZ = id => id.startsWith('z/');
  const src = (id, big) => isZ(id) ? secret(big ? zara.full[id] : id.slice(2)) : Promise.resolve(`/assets/photo/${id}${big ? '' : '-s'}.webp`);
  const sorted = ids => [...st.first.filter(x => ids.includes(x)), ...ids.filter(x => !st.first.includes(x))];
  const cover = c => { const id = st.cover[c.id]; return id && !off(id) ? id : !off(c.cover) ? c.cover : c.sets.flatMap(s => s[1]).find(x => !off(x)); };
  const zcover = k => { const id = st.cover[k]; return id && !off(id) ? id : !off(COVER[k]) ? COVER[k] : ((zara.years[k.slice(1)] || []).map(p => 'z/' + p[0]).find(x => !off(x))); };
  const homeNow = () => st.cover.home && !off(st.cover.home) ? st.cover.home : home;
  const sets = () => {
    if (sec === 'trash') return [['', Object.keys(st.hide).filter(id => !(id in st.gone) && (!isZ(id) || (zara && zara.full[id]))).sort((a, b) => st.hide[b] - st.hide[a])]];
    if (sec[0] === 'z') return zara ? [['', sorted((zara.years[sec.slice(1)] || []).map(p => 'z/' + p[0])).filter(id => !off(id))]] : [];
    return cats.find(c => c.id === sec).sets.map(([t, ids]) => [t, sorted(ids).filter(id => !off(id))]).filter(s => s[1].length);
  };

  // ---------- drawing
  const see = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; see.unobserve(e.target); src(e.target.dataset.id).then(u => { $('img', e.target).src = u; }).catch(() => setTimeout(() => see.observe(e.target), 3000)); }), { rootMargin: '700px 0px' });
  const tiles = new Map();
  const tile = id => {
    if (tiles.has(id)) return tiles.get(id);
    const t = document.createElement('div'); t.className = 'tile'; t.dataset.id = id;
    t.innerHTML = `<button type="button" class="pick"><img alt="" draggable="false"></button><em hidden></em><button type="button" class="eye" aria-label="افتح الصورة كبيرة">${I(EYE)}</button>`;
    $('.pick', t).onclick = e => {
      if (e.shiftKey && last && order.includes(last)) { const a = order.indexOf(last), b = order.indexOf(id); order.slice(Math.min(a, b), Math.max(a, b) + 1).forEach(x => sel.add(x)); }
      else sel.has(id) ? sel.delete(id) : sel.add(id);
      last = id; mark();
    };
    $('.eye', t).onclick = () => view.open(order.indexOf(id)); see.observe(t); tiles.set(id, t); return t;
  };
  const mark = () => {
    const c = cats.find(x => x.id === sec), cov = c ? cover(c) : sec[0] === 'z' && zara ? zcover(sec) : null, hm = homeNow();
    order.forEach((id, i) => {
      const t = tile(id), b = $('.pick', t), tag = sec === 'trash' ? '' : [id === cov && 'الغلاف', id === hm && 'الرئيسية', st.first.includes(id) && 'في البداية'].filter(Boolean)[0];
      b.setAttribute('aria-pressed', sel.has(id)); b.setAttribute('aria-label', `حدد الصورة ${i + 1}`); $('em', t).hidden = !tag; $('em', t).textContent = tag || '';
    });
    const n = sel.size, ids = [...sel], pinned = n && ids.every(id => st.first.includes(id)), B = [];
    if (n) $('#toast').hidden = true;
    if (sec === 'trash') B.push(['', BACK, 'رجعها للموقع', restore], ['del', TRASH, 'احذفها نهائياً', forever]);
    else {
      B.push(['del', TRASH, `احذف ${many(n)}`, remove]);
      if (n === 1) B.push(['', STAR, 'غلاف القسم', () => done(s => { s.cover[sec] = ids[0]; }, 'صارت غلاف القسم')]);
      if (c && n === 1) B.push(['', HOME, 'الصفحة الرئيسية', () => done(s => { s.cover.home = ids[0]; }, 'صارت صورة الصفحة الرئيسية')]);
      B.push(['', UP, pinned ? 'رجع ترتيبها' : 'خليها أول الصور', () => done(s => { s.first = s.first.filter(x => !ids.includes(x)); if (!pinned) s.first.unshift(...order.filter(x => ids.includes(x))); }, pinned ? 'رجعت لترتيبها' : 'صارت أول الصور')]);
    }
    B.push(['', X, 'إلغاء', () => { sel.clear(); mark(); }]);
    $('#bar').hidden = !n; $('#bar').replaceChildren(...B.map(([k, d, t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.className = k; b.innerHTML = I(d) + `<span>${t}</span>`; b.onclick = f; return b; }));
    $('#all').hidden = !order.length; $('#all').textContent = n && n === order.length ? 'إلغاء التحديد' : 'حدد الكل';
    if (order.length) $('#info').textContent = n ? `محدد ${many(n)} من ${order.length}` : `${many(order.length)}. اضغط عشان تحدد`;
  };
  const draw = () => {
    const nav = [...cats.map(c => [c.id, AR[c.id], c.sets.flatMap(s => s[1]).filter(id => !off(id)).length, cover(c)]), ...[['2026', 'زارا 2026'], ['h2026', 'هالوين 2026'], ['2025', 'زارا 2025'], ['2024', 'زارا 2024']].map(([y, t]) => ['z' + y, t, zara ? (zara.years[y] || []).filter(p => !off('z/' + p[0])).length : 'مقفل', null]), ['trash', 'المحذوفات', Object.keys(st.hide).filter(id => !(id in st.gone)).length, null]];
    const old = $('#secs').scrollLeft;
    $('#secs').replaceChildren(...nav.map(([id, t, n, c]) => {
      const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-current', id === sec); b.innerHTML = `<i>${c ? `<img alt="" src="/assets/photo/${c}-s.webp">` : I(id === 'trash' ? TRASH : LOCK)}</i><b>${t}</b><small>${n}</small>`;
      b.onclick = () => { sec = id; sel.clear(); last = null; $('#toast').hidden = true; draw(); scrollTo(0, 0); }; return b;
    })); $('#secs').scrollLeft = old;
    $('#name').textContent = nav.find(x => x[0] === sec)[1];
    const shut = sec[0] === 'z' && !zara, G = shut ? [] : sets(); order = G.flatMap(g => g[1]); $('#gate').hidden = !shut; $('#info').textContent = '';
    const hid = sec === 'trash' && !zara ? Object.keys(st.hide).filter(id => isZ(id) && !(id in st.gone)).length : 0;
    $('#photos').replaceChildren(...G.flatMap(([t, ids]) => { const d = document.createElement('div'); d.className = 'tiles'; d.append(...ids.map(tile)); if (!t || G.length < 2) return [d]; const h = document.createElement('h2'); h.textContent = t; return [h, d]; }));
    if (!shut && (!order.length || hid)) { const p = document.createElement('p'); p.className = 'none'; p.textContent = hid ? `عندك ${many(hid)} محذوفة من زارا. افتح قسم زارا بالكود أول، وبعدها تشوفها هنا.` : sec === 'trash' ? 'ما في صور محذوفة. أي صورة تحذفها تجي هنا وتقدر ترجعها.' : 'كل صور هذا القسم محذوفة. تلقاها في المحذوفات.'; $('#photos').append(p); }
    mark();
  };

  // ---------- actions
  let timer = 0;
  const toast = (t, undo) => { const el = $('#toast'); $('span', el).textContent = t; $('button', el).hidden = !undo; $('button', el).onclick = () => { el.hidden = true; undo(); }; el.hidden = false; clearTimeout(timer); timer = setTimeout(() => { el.hidden = true; }, 8000); };
  const done = (fn, t) => { const was = { cover: { ...st.cover }, first: [...st.first] }; sel.clear(); change(fn); toast(t, () => change(s => { s.cover = { ...was.cover }; s.first = [...was.first]; })); };
  const back = ids => change(s => ids.forEach(id => { delete s.hide[id]; }));
  const remove = () => { const ids = [...sel], now = Date.now(); sel.clear(); change(s => ids.forEach(id => { s.hide[id] = now; })); toast(`انحذفت ${many(ids.length)} من الموقع`, () => back(ids)); };
  const restore = () => { const ids = [...sel]; sel.clear(); back(ids); toast(`رجعت ${many(ids.length)} للموقع`); };
  const forever = () => {
    const ids = [...sel], d = $('#ask'); $('h2', d).textContent = `تحذف ${many(ids.length)} نهائياً؟`; $('p', d).textContent = 'ما تقدر ترجعها من هنا بعدها. ملفاتها تنمسح من الموقع خلال ساعات.'; $('.yes', d).textContent = 'احذفها نهائياً';
    $('.no', d).onclick = () => d.close(); $('.yes', d).onclick = () => { d.close(); sel.clear(); change(s => ids.forEach(id => { s.gone[id] = isZ(id) ? zara.full[id] : 1; delete s.hide[id]; s.first = s.first.filter(x => x !== id); for (const k in s.cover) if (s.cover[k] === id) delete s.cover[k]; })); toast(`انحذفت ${many(ids.length)} نهائياً`); }; d.showModal();
  };
  $('#all').onclick = () => { if (sel.size === order.length) sel.clear(); else order.forEach(id => sel.add(id)); mark(); };
  addEventListener('keydown', e => { if ($('.lb').open || $('#ask').open || e.target.tagName === 'INPUT') return; if (e.key === 'Escape' && sel.size) { sel.clear(); mark(); } if (e.key === 'Delete' && sel.size && sec !== 'trash') remove(); });

  const pick = document.createElement('button'); pick.type = 'button'; pick.className = 'mark'; $('.lb .tools .dl').after(pick); let cur = 0;
  const pickText = () => { const on = sel.has(order[cur]); pick.setAttribute('aria-pressed', on); pick.textContent = on ? 'محددة' : 'حددها'; };
  pick.onclick = () => { const id = order[cur]; sel.has(id) ? sel.delete(id) : sel.add(id); last = id; pickText(); mark(); };
  const view = photoViewer({ count: () => order.length, small: i => src(order[i]), full: i => src(order[i], true), caption: i => { cur = i; pickText(); return `${i + 1} / ${order.length}`; } });

  // ---------- door
  const say = t => { $('#door-msg').textContent = t; }, enter = $('#enter');
  enter.onclick = async () => { enter.disabled = true; say(''); try { await adminAuth.enter(); } catch (e) { say(e.code === 'auth/popup-blocked' ? 'المتصفح منع نافذة جوجل. اسمح بالنوافذ المنبثقة وجرب مرة ثانية.' : /closed|cancelled/.test(e.code) ? '' : 'ما كمل الدخول. جرب مرة ثانية، وإذا فاتحه من داخل تطبيق افتحه في كروم أو سفاري.'); } enter.disabled = false; };
  $('#leave').onclick = async () => { await line; await adminAuth.leave(); location.reload(); };
  adminAuth.watch(async u => {
    if (!u) { enter.disabled = false; return; }
    if ((u.email || '').toLowerCase() !== ME) { await adminAuth.leave(); say(`اللوحة تفتح بحساب ${ME} بس. اختار هذا الحساب.`); return; }
    enter.disabled = true; say('جاري فتح اللوحة…');
    try {
      const [p, d] = await Promise.all([fetch('/admin/photos.json', { cache: 'no-cache' }).then(r => r.json()), read()]); home = p.pop().cover; cats = p; st = d.s;
      try { const k = sessionStorage.getItem('zara-open'); if (k) await unlock(un(k)); } catch { zara = null; }
      $('#door').hidden = true; $('#app').hidden = false; draw();
    } catch { say('الصور ما تحملت. تأكد من النت وحدّث الصفحة.'); }
  });
})();
