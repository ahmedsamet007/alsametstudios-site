/* /digital/ : rooms you can enter, and the live interfaces inside. Stock is shared between map, watch and app. */
(() => {
const nl = document.documentElement.lang == 'nl', L = (a, b) => nl ? b : a, A = '/assets/digital/', calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
const I = {
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/></svg>', back: '<svg viewBox="0 0 24 24"><path d="m14.500 5-7 7 7 7"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>', minus: '<svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg>',
  wave: '<svg viewBox="0 0 24 24"><path d="M6 9.500a3.500 3.500 0 0 1 0 5M10 7a7 7 0 0 1 0 10M14 4.500a10.500 10.500 0 0 1 0 15"/></svg>'};
const sb = '<div class="sb" aria-hidden="true"><span>9:41</span><span>5G</span></div>';

/* ---------------------------------------------------------------- Azaria: one stock, three screens */
const S = [
  {id: 'rings', n: L('Ring set', 'Ringenset'), at: 'A3', q: 5, m: 8, p: 20}, {id: 'necklace', n: L('Coin necklace', 'Muntketting'), at: 'A1', q: 7, m: 10, p: 18},
  {id: 'bangles', n: L('Gold bangles', 'Gouden armbanden'), at: 'B1', q: 5, m: 12, p: 14}, {id: 'watch', n: L('Leather watch', 'Leren horloge'), at: 'B3', q: 2, m: 6, p: 39},
  {id: 'scarf', n: L('Olive scarf', 'Olijfgroene sjaal'), at: 'C2', q: 9, m: 12, p: 12}, {id: 'turban', n: L('Turban and clips', 'Tulband en clips'), at: 'C1', q: 0, m: 10, p: 16},
  {id: 'sand', n: L('Sand abaya', 'Zandkleurige abaya'), at: 'D1', q: 3, m: 8, p: 49}, {id: 'olive', n: L('Olive abaya', 'Olijfgroene abaya'), at: 'D3', q: 6, m: 8, p: 52}];
const subs = new Set, tell = () => subs.forEach(f => f()), left = p => p.q ? L(`${p.q} left`, `nog ${p.q}`) : L('Sold out', 'Uitverkocht'), shelf = p => L('Shelf ', 'Plank ') + p.at;
const pic = p => `url(${A}az-${p.id}.webp)`;
let wanted = null;

const APPS = {
map(st) {
  // isometric stockroom: x to the right-down, y to the left-down, z up
  const X = (x, y, z = 0) => [470 + (x - y) * .866, 178 + (x + y) * .5 - z], P = (...a) => a.map(q => X(...q).map(v => v.toFixed(1)).join()).join(' ');
  const poly = (pts, f, c = '') => `<polygon points="${pts}" fill="${f}"${c}/>`;
  const box = (x, y, z, w, d, h, c) => poly(P([x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]), c[0]) + poly(P([x, y + d, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x, y + d, z]), c[1]) + poly(P([x + w, y, z + h], [x + w, y + d, z + h], [x + w, y + d, z], [x + w, y, z]), c[2]);
  const wood = ['#D9AE74', '#B98A50', '#96693A'], green = ['#9BA277', '#7F875B', '#666D46'];
  const U = {A: [30, 20], B: [270, 20], C: [30, 210], D: [270, 210]}, bays = {};
  let h = poly(P([-20, -20], [530, -20], [530, 400], [-20, 400]), '#6E6A4E') + poly(P([-20, -20, 150], [530, -20, 150], [530, -20], [-20, -20]), '#55523A') + poly(P([-20, -20, 150], [-20, 400, 150], [-20, 400], [-20, -20]), '#4A4732');
  h += poly(P([210, 400], [260, 400], [260, 380], [210, 380]), '#E48A63') + `<polyline class="rt" pathLength="1" points=""/>`;
  for (const u of 'ABCD') { const [x, y] = U[u];
    h += box(x, y, 0, 200, 62, 14, wood);
    for (const b of [1, 2, 3]) { const bx = x + 6 + (b - 1) * 65, k = u + b, p = S.find(s => s.at == k), c = X(bx + 29, y + 31, 74); bays[k] = [bx + 29, y + 62, c];
      h += `<g class="bay" data-k="${k}" tabindex="0" role="button" aria-label="${p ? esc(p.n) + ', ' : ''}${L('shelf', 'plank')} ${k}"><g class="bx">${box(bx, y + 5, 14, 58, 52, 26, green)}${box(bx, y + 5, 42, 58, 52, 26, p ? ['#E8C99A', '#CDA873', '#AE8955'] : green)}</g><text x="${X(bx + 29, y + 62, 28)[0]}" y="${X(bx + 29, y + 62, 28)[1] + 6}">${k}</text></g>`; } }
  for (const [x, y] of [[130, 130], [370, 130], [250, 310]]) { const [a, b] = X(x, y, 168); h += `<g><ellipse cx="${a}" cy="${b}" rx="20" ry="9" fill="#F5ECE0"/><path d="M${a - 13} ${b + 3}a13 9 0 0 0 26 0Z" fill="#D67B59"/><line x1="${a}" x2="${a}" y1="${b - 9}" y2="${b - 60}" stroke="#F5ECE0" stroke-opacity=".5" stroke-width="2"/></g>`; }
  h += '<g class="hotw" hidden><circle class="wave" r="78"/><circle class="wave" r="78"/><circle class="wave" r="78"/></g>';
  const w = el(`<div class="mapw"><svg class="iso" viewBox="90 0 860 640">${h}</svg><div class="pick">${S.map(p => `<button type="button" data-p="${p.id}" aria-label="${esc(p.n)}" title="${esc(p.n)}" style="background-image:${pic(p)}"></button>`).join('')}</div>
  <div class="flow" aria-live="polite">${[L('Tag on the box', 'Tag op de doos'), L('Reader overhead', 'Lezer erboven'), L('Watch', 'Horloge'), L('App', 'App')].map(t => `<div><b>${t}</b><span></span></div>`).join('')}</div></div>`);
  st.append(w); const rt = $('.rt', w), hw = $('.hotw', w), fl = $$('.flow div', w); let tm = [], cur;
  const words = p => { const t = [p ? p.n : L('No tag here yet', 'Hier nog geen tag'), p ? L('Heard on ', 'Gehoord op ') + p.at : L('Silent', 'Stil'), p ? shelf(p) : '', p ? left(p) : '']; fl.forEach((d, i) => $('span', d).textContent = t[i]); };
  const show = (k) => { cur = k; const p = S.find(s => s.at == k), [bx, by, c] = bays[k]; wanted = p || null;
    $$('.bay', w).forEach(b => b.classList.toggle('hot', b.dataset.k == k)); $$('.pick button', w).forEach(b => b.setAttribute('aria-pressed', !!p && b.dataset.p == p.id));
    const aisle = by < 150 ? 145 : 330, pts = [[235, 392], [235, aisle], [bx, aisle], [bx, by + 14]]; rt.classList.remove('go'); rt.setAttribute('points', P(...pts)); rt.getBoundingClientRect(); rt.classList.add('go');
    hw.hidden = !p; $$('circle', hw).forEach(o => { o.setAttribute('cx', c[0]); o.setAttribute('cy', c[1] - 12); o.style.transformOrigin = `${c[0]}px ${c[1] - 12}px`; });
    words(p); tm.forEach(clearTimeout); fl.forEach(d => d.classList.remove('p')); tm = p ? fl.map((d, i) => setTimeout(() => { fl.forEach(x => x.classList.remove('p')); d.classList.add('p'); }, 350 + i * 420)) : []; };
  w.addEventListener('click', e => { const b = e.target.closest('.bay'), p = e.target.closest('[data-p]'); if (b) show(b.dataset.k); if (p) show(S.find(s => s.id == p.dataset.p).at); });
  w.addEventListener('keydown', e => { const b = e.target.closest('.bay'); if (b && /^( |Enter)$/.test(e.key)) { e.preventDefault(); show(b.dataset.k); } });
  subs.add(() => words(S.find(s => s.at == cur))); show((wanted || S[0]).at); return () => { if (wanted && wanted.at != cur) show(wanted.at); };
},

watch(st) {
  st.innerHTML = `<div class="pairs"><div class="wt" data-h="580"><i></i><div class="f"><div class="s" aria-live="polite"></div></div></div></div>`;
  const s = $('.s', st); let n = 0, t;
  const home = () => { s.innerHTML = `<div class="tm">9:41</div><img class="lg" src="${A}azaria.svg" alt="Azaria"><div class="ds" style="margin-top:14px">${L('Good morning, Ahmed', 'Goedemorgen, Ahmed')}</div><div class="bt"><button type="button" class="m" data-a="scan">Scan</button></div>`; };
  const scan = () => { s.innerHTML = `<div class="tm">${L('Come near a box', 'Kom dicht bij een doos')}</div><div class="rings"><i></i><i></i><i></i>${I.wave.replace('<svg', '<svg style="width:54px;height:54px"')}</div>`; clearTimeout(t); t = setTimeout(() => hit(S[n++ % S.length]), calm ? 500 : 1700); };
  const hit = p => { wanted = p; s.innerHTML = `<div class="hit" style="background-image:${pic(p)}"></div><div class="nm">${p.n}</div><div class="ds"><b>${left(p)}</b>, ${L('shelf', 'plank')} ${p.at}</div><div class="bt"><button type="button" data-a="sell"${p.q ? '' : ' disabled'} aria-label="${L('Take one out', 'Eentje eruit')}">−1</button><button type="button" class="m" data-a="scan">Scan</button></div>`; s.p = p; };
  s.addEventListener('click', e => { const a = e.target.closest('[data-a]')?.dataset.a; if (a == 'scan') scan(); if (a == 'sell' && s.p.q) { s.p.q--; tell(); hit(s.p); } }); home();
},

app(st) {
  st.innerHTML = `<div class="pairs"><div class="dev"><div class="scr az">${sb}<img class="lg" src="${A}azaria.svg" alt="Azaria"><div class="hi">${L('Good morning, Ahmed', 'Goedemorgen, Ahmed')}</div><div class="find"><input type="search" placeholder="${L('Name or shelf', 'Naam of plank')}" aria-label="${L('Search stock', 'Zoek in de voorraad')}"><button type="button" aria-label="${L('Scan a tag', 'Scan een tag')}">${I.wave}</button></div><div class="fl">${[L('All', 'Alles'), L('Low', 'Bijna op'), L('Sold out', 'Op')].map((x, i) => `<button type="button" aria-pressed="${!i}">${x}</button>`).join('')}</div><div class="gr"></div></div></div></div>`;
  const scr = $('.scr', st), g = $('.gr', st), q = $('input', st); let f = 0, open;
  const list = () => { const v = q.value.trim().toLowerCase(), r = S.filter(p => (!v || (p.n + ' ' + p.at).toLowerCase().includes(v)) && (f == 0 || (f == 1 ? p.q && p.q / p.m <= .45 : !p.q)));
    g.innerHTML = r.map(p => `<button type="button" class="tile${p.q ? '' : ' zero'}" data-p="${p.id}" style="--l:${p.q / p.m * 100}%"><span class="lvl dry" style="background-image:${pic(p)}"></span><span class="lvl wet" style="background-image:${pic(p)}"></span><b>${p.n}<small>${left(p)}, ${p.at}</small></b></button>`).join('') || `<p style="grid-column:1/-1;padding:20px 4px">${L('Nothing here. Try another name or shelf.', 'Niets gevonden. Probeer een andere naam of plank.')}</p>`; };
  const sheet = p => { $('.azs', scr)?.remove(); open = p; if (!p) return; wanted = p;
    const h = el(`<div class="azs" style="--l:${p.q / p.m * 100}%"><button type="button" class="bk" data-a="back" aria-label="${L('Back', 'Terug')}">${I.back}</button><div class="pcx"><span class="lvl dry" style="background-image:${pic(p)}"></span><span class="lvl wet" style="background-image:${pic(p)}"></span></div><div class="in"><h4>${p.n}</h4><div class="loc">${shelf(p)}, € ${p.p}</div><div class="cnt"><button type="button" data-a="-1" aria-label="${L('One less', 'Eén minder')}">${I.minus}</button><output><span>${p.q}</span><small>${L('of', 'van')} ${p.m}</small></output><button type="button" data-a="1" aria-label="${L('One more', 'Eén meer')}">${I.plus}</button></div><button type="button" class="wbtn" data-a="map">${L('Show me the shelf', 'Laat de plank zien')}</button></div></div>`); scr.append(h); };
  st.addEventListener('click', e => { const t = e.target.closest('[data-p]'), a = e.target.closest('[data-a]')?.dataset.a, i = $$('.fl button', st).indexOf(e.target);
    if (t) sheet(S.find(p => p.id == t.dataset.p)); if (e.target.closest('.find button')) sheet(S[Math.random() * S.length | 0]);
    if (i >= 0) { f = i; $$('.fl button', st).forEach((b, k) => b.setAttribute('aria-pressed', k == i)); list(); }
    if (a == 'back') { sheet(); list(); } if (a == 'map') view(0); if (a == 1 || a == -1) { open.q = Math.max(0, Math.min(open.m, open.q + +a)); tell(); } });
  q.addEventListener('input', list); subs.add(() => { list(); const h = $('.azs', scr); if (h && open) { h.style.setProperty('--l', open.q / open.m * 100 + '%'); $('output span', h).textContent = open.q; } }); list();
},

plan(st) {
  const sh = [[60, 60, 200, 46], [320, 60, 200, 46], [580, 60, 200, 46], [60, 190, 46, 190], [230, 200, 160, 50], [230, 310, 160, 50], [480, 200, 50, 160], [620, 200, 50, 160], [750, 190, 46, 190]];
  const cells = sh.flatMap(([x, y, w, h]) => { const o = [], s = 11.5; for (let a = x + s; a < x + w; a += 23) for (let b = y + s; b < y + h; b += 23) o.push([a, b]); return o; }), R = 168;
  let rd = [[180, 170], [430, 280]];
  const w = el(`<div class="planw"><svg viewBox="0 0 860 560" role="img" aria-label="${L('Shop floor plan with RFID readers', 'Winkelplattegrond met RFID-lezers')}"><path d="M22 22H838V538H500M380 538H22V22" fill="none" stroke="#3E3B28" stroke-width="9"/><path d="M380 538a120 120 0 0 1 120-0" fill="none" stroke="#3E3B28" stroke-width="2" stroke-dasharray="5 6"/>${sh.map(([x, y, a, b]) => `<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="5" fill="#E3D3B4"/>`).join('')}<g class="ce"></g><rect x="60" y="446" width="170" height="54" rx="8" fill="#4A4A4A"/><text x="145" y="479" text-anchor="middle" fill="#fff" font-size="18" font-weight="600">${L('Checkout', 'Kassa')}</text><path d="M624 512V444M712 512V444M800 512V444M624 512H800" fill="none" stroke="#9B7CB6" stroke-width="7" stroke-linecap="round"/><text x="712" y="430" text-anchor="middle" fill="#5f4478" font-size="18" font-weight="600">${L('Fitting rooms', 'Paskamers')}</text><g class="rs"></g></svg><div class="bar2"><strong></strong><span></span><button type="button" data-a="add">${L('Add a reader', 'Lezer toevoegen')}</button><button type="button" data-a="del">${L('Remove one', 'Lezer weghalen')}</button></div></div>`);
  st.append(w); const v = $('svg', w), rs = $('.rs', w), ce = $('.ce', w); let hold = -1;
  const draw = () => { let n = 0; ce.innerHTML = cells.map(([x, y]) => { const ok = rd.some(r => Math.hypot(r[0] - x, r[1] - y) < R); n += ok; return `<rect x="${x - 9.5}" y="${y - 9.5}" width="19" height="19" rx="3" fill="${ok ? '#7F875B' : '#fff'}" stroke="#7F875B66"/>`; }).join('');
    rs.innerHTML = rd.map((r, i) => `<g class="rd" data-i="${i}" tabindex="0" role="button" aria-label="${L('Reader', 'Lezer')} ${i + 1}"><circle cx="${r[0]}" cy="${r[1]}" r="${R}" fill="#8FBC6F" fill-opacity=".2" stroke="#6b9a4d" stroke-width="2"/><circle cx="${r[0]}" cy="${r[1]}" r="24" fill="#D67B59" stroke="#fff" stroke-width="4"/><path d="M${r[0] - 6} ${r[1] - 5}a7 7 0 0 1 0 10M${r[0] + 1} ${r[1] - 9}a13 13 0 0 1 0 18" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`).join('');
    const c = Math.round(n / cells.length * 100); $('strong', w).textContent = c + '%'; $('.bar2 span', w).textContent = c == 100 ? L(`of the shelves covered with ${rd.length} readers`, `van de planken bereikt met ${rd.length} lezers`) : L(`of the shelves heard by ${rd.length} reader${rd.length > 1 ? 's' : ''}`, `van de planken gehoord door ${rd.length} lezer${rd.length > 1 ? 's' : ''}`); };
  const at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(v.getScreenCTM().inverse()); return [Math.max(40, Math.min(820, p.x)), Math.max(40, Math.min(520, p.y))]; };
  v.addEventListener('pointerdown', e => { const g = e.target.closest('.rd'), p = at(e); if (g) { let b = 1e9; rd.forEach((r, i) => { const d = Math.hypot(r[0] - p[0], r[1] - p[1]); if (d < b) b = d, hold = i; }); v.setPointerCapture(e.pointerId); e.preventDefault(); } });
  v.addEventListener('pointermove', e => { if (hold >= 0) { rd[hold] = at(e); draw(); } }); for (const x of ['pointerup', 'pointercancel']) v.addEventListener(x, () => hold = -1);
  v.addEventListener('keydown', e => { const g = e.target.closest('.rd'), d = {ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20]}[e.key]; if (g && d) { e.preventDefault(); e.stopPropagation(); const i = +g.dataset.i; rd[i] = [rd[i][0] + d[0], rd[i][1] + d[1]]; draw(); $$('.rd', w)[i].focus(); } });
  w.addEventListener('click', e => { const a = e.target.dataset.a; if (a == 'add' && rd.length < 6) rd.push([[690, 300], [560, 120], [300, 420], [150, 400]][rd.length - 2] || [430, 280]); if (a == 'del' && rd.length > 1) rd.pop(); if (a) draw(); }); draw();
},

/* ---------------------------------------------------------------- Zadco */
zadco(st) {
  const W = {
    en: {h: 'What do you need today?', b: 'Place order', g: ['Tomatoes', 'Fruit', 'Flatbread', 'Olive oil', 'Beef', 'Milk'], s: ['Sent to the shop', 'Accepted', 'Being packed', 'On its way', 'Delivered'], again: 'Order again', wait: 'New orders appear here', nw: 'New order', acc: 'Accept order', pack: 'Packed', go: 'Hand to courier', dn: 'Delivered', open: 'Open', busy: 'In progress', tot: 'Total'},
    nl: {h: 'Wat heb je vandaag nodig?', b: 'Bestellen', g: ['Tomaten', 'Fruit', 'Platbrood', 'Olijfolie', 'Rundvlees', 'Melk'], s: ['Verstuurd naar de winkel', 'Geaccepteerd', 'Wordt ingepakt', 'Onderweg', 'Bezorgd'], again: 'Opnieuw bestellen', wait: 'Nieuwe bestellingen komen hier binnen', nw: 'Nieuwe bestelling', acc: 'Bestelling accepteren', pack: 'Ingepakt', go: 'Naar de bezorger', dn: 'Bezorgd', open: 'Open', busy: 'Bezig', tot: 'Totaal'},
    ar: {h: 'ماذا تحتاج اليوم؟', b: 'اطلب الآن', g: ['طماطم', 'فواكه', 'خبز', 'زيت زيتون', 'لحم بقر', 'حليب'], s: ['وصل الطلب إلى المتجر', 'تم القبول', 'قيد التجهيز', 'في الطريق', 'تم التوصيل'], again: 'اطلب مرة أخرى', wait: 'الطلبات الجديدة تظهر هنا', nw: 'طلب جديد', acc: 'قبول الطلب', pack: 'تم التجهيز', go: 'تسليم للمندوب', dn: 'تم التوصيل', open: 'مفتوح', busy: 'قيد التنفيذ', tot: 'المجموع'},
    tr: {h: 'Bugün ne lazım?', b: 'Sipariş ver', g: ['Domates', 'Meyve', 'Pide ekmeği', 'Zeytinyağı', 'Dana eti', 'Süt'], s: ['Markete iletildi', 'Kabul edildi', 'Hazırlanıyor', 'Yolda', 'Teslim edildi'], again: 'Tekrar sipariş ver', wait: 'Yeni siparişler burada görünür', nw: 'Yeni sipariş', acc: 'Siparişi kabul et', pack: 'Hazır', go: 'Kuryeye ver', dn: 'Teslim edildi', open: 'Açık', busy: 'Sürüyor', tot: 'Toplam'}};
  const im = ['vegetables', 'fruit', 'bakery', 'oils', 'meat', 'dairy'], pr = [249, 395, 150, 695, 1090, 135], bag = {0: 1}, eur = c => '€ ' + (c / 100).toFixed(2).replace('.', nl ? ',' : '.');
  let lg = nl ? 'nl' : 'en', step = -1;
  st.innerHTML = '<div class="pairs"><div class="dev"><div class="scr zd c1"></div></div><div class="dev"><div class="scr zd shop c2"></div></div></div>';
  const a = $('.c1', st), b = $('.c2', st), sum = () => Object.entries(bag).reduce((t, [i, n]) => t + pr[i] * n, 0), cnt = () => Object.values(bag).reduce((x, y) => x + y, 0);
  const draw = () => { const w = W[lg], y = $('.gd', a)?.scrollTop || 0; [a, b].forEach(x => { x.lang = lg; x.style.direction = lg == 'ar' ? 'rtl' : 'ltr'; });
    a.innerHTML = sb + `<div class="hd"><img src="${A}zadco-mark.svg" alt=""><b>Zadco</b><div class="ln" dir="ltr">${['en', 'nl', 'ar', 'tr'].map(k => `<button type="button" data-l="${k}" aria-pressed="${k == lg}">${k.toUpperCase()}</button>`).join('')}</div></div>` + (step < 0
      ? `<h4>${w.h}</h4><div class="gd">${im.map((m, i) => `<button type="button" class="it${bag[i] ? ' has' : ''}" data-i="${i}"><img src="${A}zd-${m}.webp" alt=""><b>${w.g[i]}</b><small dir="ltr">${eur(pr[i])}</small><em>${bag[i] || '+'}</em></button>`).join('')}</div><button type="button" class="bag" data-a="order"${cnt() ? '' : ' disabled'}><span dir="ltr">${eur(sum())}</span><em>${w.b}</em></button>`
      : `<div class="track"><div class="mapz"><svg viewBox="0 0 264 226"><path d="M-10 60H280M-10 150H280M60-10V240M176-10V240" stroke="#fff" stroke-width="15" fill="none"/><path d="M60 40V150H176V196" stroke="#0F5132" stroke-width="5" fill="none" stroke-dasharray="2 9" stroke-linecap="round"/><circle cx="60" cy="38" r="15" fill="#0F5132"/><circle cx="60" cy="38" r="6" fill="#A7D96B"/><path d="m176 178 20 17v21h-40v-21Z" fill="#1C1B18"/><g class="cr"><circle r="15" fill="#FF8A3D" stroke="#fff" stroke-width="4"/></g></svg></div><ul class="zst">${w.s.map((s, i) => `<li class="${i <= step ? 'd' : ''}${i == step ? ' n' : ''}">${s}</li>`).join('')}</ul>${step == 4 ? `<button type="button" class="zbtn" data-a="again">${w.again}</button>` : ''}</div>`);
    if ($('.gd', a)) $('.gd', a).scrollTop = y; const c = $('.cr', a); if (c) { const q = [[60, 40], [60, 40], [60, 40], [118, 150], [176, 180]][step]; c.style.cssText = `transform:translate(${q[0]}px,${q[1]}px);opacity:${step < 2 ? 0 : 1}`; }
    b.innerHTML = sb + `<div class="hd"><b>Al Noor Market</b><span class="op">${w.open}</span></div><div class="bd">` + (step < 0 ? `<div class="idle"><img src="${A}zadco-mark.svg" alt="">${w.wait}</div>`
      : `<div class="ord"><div class="tp">#1048<span class="tag${step ? ' g' : ''}">${step == 0 ? w.nw : step == 4 ? w.dn : w.busy}</span></div><ul>${Object.entries(bag).filter(x => x[1]).slice(0, 4).map(([i, n]) => `<li><img src="${A}zd-${im[i]}.webp" alt="">${w.g[i]}<span dir="ltr">× ${n}</span></li>`).join('')}</ul><hr><div class="tp">${w.tot}<span dir="ltr">${eur(sum())}</span></div></div>${step < 4 ? `<button type="button" class="zbtn${step ? '' : ' alt'}" data-a="next">${[w.acc, w.pack, w.go, w.dn][step]}</button>` : ''}`) + '</div>'; };
  st.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; const d = t.dataset; if (d.l) lg = d.l; if (d.i) bag[d.i] = (bag[d.i] || 0) + 1;
    if (d.a == 'order') { step = 0; const o = $('.pairs', st); setTimeout(() => o.scrollTo({left: 9999, behavior: 'smooth'}), 700); } if (d.a == 'next') step++; if (d.a == 'again') { step = -1; for (const k in bag) delete bag[k]; } draw();
    if (d.a == 'next' && innerWidth < 900 && step > 2) $('.pairs', st).scrollTo({left: 0, behavior: 'smooth'}); }); draw();
},

/* ---------------------------------------------------------------- restaurant */
dash(st) {
  const D = ['Lamb mandi', 'Chicken mandi', 'Fahsa', 'Salta', 'Lamb madfoon', 'Dorado'], T = [];
  const seat = [[70, 70, 4], [190, 70, 4], [310, 70, 4], [440, 74, 6], [70, 190, 2], [170, 190, 2], [270, 190, 2], [440, 196, 6], [80, 310, 8], [250, 310, 4], [370, 310, 4], [490, 310, 2]];
  const state = [L('Free', 'Vrij'), L('Ordering', 'Bestelt'), L('Eating', 'Eet'), L('Waiting too long', 'Wacht te lang')], ini = [2, 1, 0, 2, 0, 2, 1, 3, 2, 0, 2, 0], rnd = n => Math.random() * n | 0;
  seat.forEach(([x, y, n], i) => T.push({x, y, n, s: ini[i], o: ini[i] ? [...Array(Math.min(3, 1 + (i % 3)))].map((_, k) => [D[(i + k * 2) % 6], 1 + (i + k) % 3]) : [], m: 6 + i * 3 % 23}));
  const bars = [18, 26, 44, 61, 38, 30, 52, 78, 92, 84, 57, 30], now = 7; let sel = 7, inn = 1840, mins = 19 * 60 + 12;
  const w = el(`<div class="db"><div class="hd"><div><b class="v1"></b><span>${L('tables taken', 'tafels bezet')}</span></div><div><b class="v2"></b><span>${L('dishes in the kitchen', 'gerechten in de keuken')}</span></div><div><b class="v3"></b><span>${L('today', 'vandaag')}</span></div><time></time></div>
  <div class="fp"><svg viewBox="0 0 560 380">${T.map((t, i) => { const r = t.n > 4 ? [54, 27] : t.n == 2 ? [25, 25] : [31, 31], c = t.n == 2; let ch = ''; const k = t.n > 4 ? [-30, 0, 30] : t.n == 2 ? [0] : [-14, 14]; k.forEach(d => ch += `<rect class="ch" x="${t.x + d - 9}" y="${t.y - r[1] - 13}" width="18" height="10" rx="4"/><rect class="ch" x="${t.x + d - 9}" y="${t.y + r[1] + 3}" width="18" height="10" rx="4"/>`); return `<g class="tb" data-i="${i}" tabindex="0" role="button">${ch}${c ? `<circle class="bd" cx="${t.x}" cy="${t.y}" r="25"/>` : `<rect class="bd" x="${t.x - r[0]}" y="${t.y - r[1]}" width="${r[0] * 2}" height="${r[1] * 2}" rx="10"/>`}<text x="${t.x}" y="${t.y + 6}">${i + 1}</text></g>`; }).join('')}</svg><div class="key">${state.map((s, i) => `<span><i style="background:${['#33291a', '#8A6A33', '#E3B765', '#C5532F'][i]}"></i>${s}</span>`).join('')}</div></div>
  <div class="rt2"><div class="box tk" aria-live="polite"></div><div class="box"><h4>${L('Guests per hour', 'Gasten per uur')}</h4><div class="bars">${bars.map((v, i) => `<i class="${i == now ? 'now' : i > now ? 'nx' : ''}" style="--v:${v}%"></i>`).join('')}</div><div class="hrs">${bars.map((_, i) => `<span>${i % 2 ? '' : 12 + i}</span>`).join('')}</div></div></div></div>`); st.append(w);
  const draw = () => { $$('.tb', w).forEach((g, i) => { g.setAttribute('class', `tb s${T[i].s}${i == sel ? ' on' : ''}`); g.setAttribute('aria-label', `${L('Table', 'Tafel')} ${i + 1}, ${state[T[i].s]}`); });
    $('.v1', w).textContent = `${T.filter(t => t.s).length}/${T.length}`; $('.v2', w).textContent = T.filter(t => t.s % 2).reduce((a, t) => a + t.o.reduce((x, o) => x + o[1], 0), 0); $('.v3', w).textContent = '€ ' + inn.toLocaleString(nl ? 'nl' : 'en'); $('time', w).textContent = `${mins / 60 | 0}:${String(mins % 60).padStart(2, 0)}`;
    const t = T[sel]; $('.tk', w).innerHTML = `<h4>${L('Table', 'Tafel')} ${sel + 1}, ${state[t.s].toLowerCase()}</h4><ul>${t.o.map(o => `<li>${o[0]}<span>× ${o[1]}</span></li>`).join('') || `<li><span>${L(`${t.n} seats, ready for guests`, `${t.n} plaatsen, klaar voor gasten`)}</span></li>`}</ul>`; };
  const hit = e => { const g = e.target.closest('.tb'); if (g) { sel = +g.dataset.i; draw(); } }; w.addEventListener('click', hit); w.addEventListener('keydown', e => { if (/^( |Enter)$/.test(e.key) && e.target.closest('.tb')) { e.preventDefault(); hit(e); } });
  setInterval(() => { if (document.hidden || !w.offsetParent) return; mins++; const t = T[rnd(12)]; if (t.s == 0) { t.s = 1; t.o = [[D[rnd(6)], 1 + rnd(3)], [D[rnd(6)], 1 + rnd(2)]].filter((o, i, a) => !i || o[0] != a[0][0]); } else if (t.s == 2) { t.s = 0; t.o = []; inn += 28 + rnd(60); } else t.s = 2; draw(); }, 3200); draw();
},
site(st) { st.innerHTML = `<div class="win"><img src="${A}palace-site.webp" width="1555" height="698" alt="${L('Home page of yemenpalace.nl', 'Homepage van yemenpalace.nl')}"><img src="${A}palace-dishes.webp" width="1555" height="698" alt="${L('Dishes on yemenpalace.nl', 'Gerechten op yemenpalace.nl')}"></div>`; },
maker(st) { st.innerHTML = `<video class="mk" src="${A}maker.mp4" poster="${A}maker.webp" width="720" height="1280" muted loop playsinline${calm ? ' controls' : ' autoplay'} aria-label="${L('Hands wiring an RFID reader under a desk lamp', 'Handen die een RFID-lezer bedraden onder een bureaulamp')}"></video>`; const v = $('video', st); return () => calm || v.play().catch(() => {}); },
editor(st) { st.innerHTML = `<div class="win one"><img src="${A}editor.webp" width="1555" height="698" alt="${L('The 3D editor with an Arabic name', 'De 3D-editor met een Arabische naam')}"></div>`; },

/* ---------------------------------------------------------------- matching */
match(st) {
  const La = {ar: L('Arabic', 'Arabisch'), en: L('English', 'Engels'), fr: L('French', 'Frans'), tr: L('Turkish', 'Turks'), uk: L('Ukrainian', 'Oekraïens'), es: L('Spanish', 'Spaans')}, H = {sw: L('swimming', 'zwemmen'), co: L('cooking', 'koken'), fo: L('football', 'voetbal'), mu: L('music', 'muziek'), wa: L('walking', 'wandelen'), ch: L('chess', 'schaken')};
  const N = [['Lina', 'ar', 'co', 1], ['Dmytro', 'uk', 'ch', 6], ['Yusuf', 'tr', 'fo', 3], ['Amara', 'fr', 'mu', 8], ['Sofía', 'es', 'sw', 4]], B = [['Joost', 'fr', 'mu', 7], ['Fatma', 'tr', 'co', 3], ['Emma', 'es', 'wa', 5], ['Hassan', 'ar', 'co', 2], ['Pieter', 'en', 'ch', 6]];
  const score = (a, b) => { const l = a[1] == b[1] ? 45 : 8, h = a[2] == b[2] ? 35 : 5, d = Math.max(0, 20 - Math.abs(a[3] - b[3]) * 4); return {l, h, d, t: l + h + d}; };
  let M = [1, null, null, null, null], sel = null, why = null; const fail = L('Tap a yellow card, then a pink one.', 'Tik op een gele kaart en dan op een roze.');
  const w = el(`<div class="mt"><svg aria-hidden="true"></svg><div class="cols2">${N.map((a, i) => [[a, 'n'], [B[i], 'b']].map(([p, k]) => `<button type="button" class="pp" data-${k}="${i}"><span><b>${p[0]}</b><small>${La[p[1]]}, ${H[p[2]]}</small></span></button>`).join('')).join('')}</div><div class="ft"><p aria-live="polite"></p><button type="button" class="all">${L('Match everyone', 'Koppel iedereen')}</button></div></div>`); st.append(w); const v = $('svg', w);
  const draw = () => { const o = w.getBoundingClientRect(), bw = w.clientLeft, z = o.width / w.offsetWidth || 1; let h = ''; $$('.sc', w).forEach(x => x.remove());
    M.forEach((b, a) => { if (b == null) return; const r = $(`[data-n="${a}"]`, w).getBoundingClientRect(), q = $(`[data-b="${b}"]`, w).getBoundingClientRect(), x1 = (r.right - o.left) / z - bw, y1 = (r.top + r.height / 2 - o.top) / z - bw, x2 = (q.left - o.left) / z - bw, y2 = (q.top + q.height / 2 - o.top) / z - bw, s = score(N[a], B[b]); h += `<path d="M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + 26} ${x2} ${y2}"/>`;
      const bt = el(`<button type="button" class="sc" data-w="${a}" aria-pressed="${why == a}" aria-label="${N[a][0]}, ${B[b][0]}: ${s.t}%">${s.t}%</button>`); bt.style.left = x1 + Math.min(42, (x2 - x1) / 2) + 'px'; bt.style.top = y1 + (y2 - y1) * .1 + 4 + 'px'; w.append(bt); }); v.innerHTML = h;
    $$('.pp', w).forEach(p => p.classList.toggle('sel', sel && p.dataset[sel[0]] == sel[1])); const n = M.filter(x => x != null);
    let t = fail; if (why != null && M[why] != null) { const a = N[why], b = B[M[why]], s = score(a, b), y = []; y.push(s.l > 8 ? `${L('both speak', 'spreken allebei')} ${La[a[1]]} (${s.l})` : `${L('different languages', 'verschillende talen')} (${s.l})`, s.h > 5 ? `${L('both love', 'houden van')} ${H[a[2]]} (${s.h})` : `${L('different hobbies', 'andere hobby’s')} (${s.h})`, `${Math.abs(a[3] - b[3])} km ${L('apart', 'uit elkaar')} (${s.d})`); t = `${a[0]} ${L('and', 'en')} ${b[0]}: ${y.join(', ')}.`; } else if (n.length == 5) t = L('Average match ', 'Gemiddelde match ') + Math.round(M.reduce((x, b, a) => x + score(N[a], B[b]).t, 0) / 5) + '%. ' + L('Tap a score to see why.', 'Tik op een score voor de reden.'); $('.ft p', w).textContent = t; };
  const best = () => { let top = -1, o; const go = (i, u, t, m) => { if (i == 5) { if (t > top) top = t, o = m; return; } for (let b = 0; b < 5; b++) if (!u.includes(b)) go(i + 1, [...u, b], t + score(N[i], B[b]).t, [...m, b]); }; go(0, [], 0, []); return o; };
  w.addEventListener('click', e => { const p = e.target.closest('.pp'), s = e.target.closest('.sc'); if (s) why = why == s.dataset.w ? null : +s.dataset.w; if (e.target.closest('.all')) { why = sel = null; const o = best(); M = M.map(() => null); draw(); o.forEach((b, a) => setTimeout(() => { M[a] = b; draw(); }, calm ? 0 : 160 + a * 230)); return; }
    if (p) { const k = p.dataset.n ? 'n' : 'b', i = +p.dataset[k]; why = null; if (sel && sel[0] != k) { const a = k == 'n' ? i : sel[1], b = k == 'b' ? i : sel[1]; M = M.map(x => x == b ? null : x); M[a] = b; why = a; sel = null; } else sel = sel && sel[1] == i ? null : [k, i]; } draw(); });
  addEventListener('resize', draw); return () => requestAnimationFrame(draw);
},

/* ---------------------------------------------------------------- name in 3D */
name(st) {
  const C = ['#9C1C34', '#E07A3F', '#E9B93C', '#3D7A63', '#4A5F9E', '#F2EEE4'], w = el(`<div class="nmw"><div class="turn"><div class="ob"></div></div><div class="type"><input maxlength="10" value="Lina" aria-label="${L('Your name', 'Jouw naam')}" autocomplete="off" spellcheck="false">${C.map((c, i) => `<button type="button" style="--c:${c}" aria-pressed="${!i}" aria-label="${L('Colour', 'Kleur')} ${i + 1}"></button>`).join('')}</div></div>`); st.append(w);
  const o = $('.ob', w), n = $('input', w), t = $('.turn', w); let x = -28, y = -8, col = C[0], d;
  const draw = () => { const s = esc(n.value.trim() || '?'), ar = /[\u0600-\u06ff]/.test(s); o.className = 'ob' + (ar ? ' ar' : ''); o.style.setProperty('--c', col); o.innerHTML = [...Array(20)].map((_, i) => `<span style="--i:${i - 10}"${i < 19 ? ' aria-hidden="true"' : ''}>${s}</span>`).join(''); o.style.setProperty('--fs', '100px'); const k = Math.min(230, t.clientHeight * .52, 100 * t.clientWidth * .8 / o.offsetWidth); o.style.setProperty('--fs', k + 'px'); }, spin = () => { o.style.setProperty('--ry', x + 'deg'); o.style.setProperty('--rx', y + 'deg'); };
  n.addEventListener('input', draw); w.addEventListener('click', e => { if (e.target.style?.getPropertyValue('--c') && e.target.matches('button')) { col = e.target.style.getPropertyValue('--c'); $$('.type button', w).forEach(b => b.setAttribute('aria-pressed', b == e.target)); draw(); } });
  t.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY, x, y]; t.setPointerCapture(e.pointerId); }); t.addEventListener('pointermove', e => { if (d) { x = Math.max(-72, Math.min(72, d[2] + (e.clientX - d[0]) * .4)); y = Math.max(-35, Math.min(35, d[3] - (e.clientY - d[1]) * .3)); spin(); } }); for (const k of ['pointerup', 'pointercancel']) t.addEventListener(k, () => d = 0);
  spin(); document.fonts?.ready.then(draw); addEventListener('resize', draw); return draw;
},

/* ---------------------------------------------------------------- NOVA */
nova(st) {
  const M = [['', L('Curious', 'Nieuwsgierig')], ['happy', L('Happy', 'Blij')], ['think', L('Thinking', 'Denkt na')], ['sad', L('Sad', 'Verdrietig')], ['alert', L('Alert', 'Alarm')], ['sleepy', L('Asleep', 'Slaapt')]];
  st.innerHTML = `<div class="nv"><button type="button" class="nvh" aria-label="NOVA"><span class="ear a"></span><span class="ear b"></span><span class="nvf"><span class="ey"><i></i><i></i></span></span></button><div class="moods">${M.map((m, i) => `<button type="button" aria-pressed="${!i}">${m[1]}</button>`).join('')}</div></div>`;
  const h = $('.nvh', st), ey = $('.ey', st), bs = $$('.moods button', st); let m = 0; const set = i => { m = i; h.className = 'nvh ' + M[i][0]; bs.forEach((b, k) => b.setAttribute('aria-pressed', k == i)); };
  bs.forEach((b, i) => b.addEventListener('click', () => set(i))); h.addEventListener('click', () => { set(1); setTimeout(() => m == 1 && set(0), 2200); });
  addEventListener('pointermove', e => { if (!h.offsetParent && !h.isConnected) return; const r = h.getBoundingClientRect(); if (!r.width) return; const a = (e.clientX - r.left - r.width / 2) / innerWidth, b = (e.clientY - r.top - r.height / 2) / innerHeight; ey.style.transform = m == 5 ? '' : `translate(${Math.max(-1, Math.min(1, a * 2)) * 15}%,${Math.max(-1, Math.min(1, b * 2)) * 15}%)`; });
  setInterval(() => { if (m == 0 && !document.hidden) { h.classList.add('blink'); setTimeout(() => h.classList.remove('blink'), 130); } }, 3400);
}};

/* ---------------------------------------------------------------- the building */
const cells = $$('.cell'), rooms = $$('.rm'), dock = $('.dock'), out = $('.out'), tabs = $('.tabs'), title = document.title; let on = -1, cur = 0, last;
document.documentElement.classList.add('js');
cells.forEach((c, i) => setTimeout(() => c.classList.add('lit'), calm || location.hash ? 0 : 350 + [2, 0, 4, 1, 5, 3].indexOf(i) * 230));
rooms.forEach(r => { r.prepend(el('<div class="bg soft"></div>')); r.setAttribute('role', 'dialog'); r.setAttribute('aria-modal', 'true'); });
const fit = () => { const m = innerWidth <= 900, avail = innerHeight - 196; $$('.rm.on .dev,.rm.on .wt').forEach(d => { const w = d.matches('.wt'), H = w ? 590 : 640; d.style.setProperty('--z', m ? Math.min(1, (innerWidth - 60) / 330, w ? .78 : Math.max(.74, (innerHeight - 322) / 640)) : Math.max(.55, Math.min(1.28, avail / H))); }); };
const view = (i, quiet) => { const r = rooms[on], vs = $$('.vw', r), v = vs[cur = Math.max(0, Math.min(vs.length - 1, i))], bg = $('.bg', r), ph = v.dataset.photo; vs.forEach(x => { x.classList.toggle('on', x == v); if (x != v) $('video', x)?.pause(); });
  bg.className = 'bg ' + (ph ? 'sharp' : 'soft'); bg.style.backgroundImage = `url(${ph || A + `room-${r.id}.webp`})`; bg.dataset.p = ph || '';
  if (v.dataset.app) { if (!v.up) v.up = APPS[v.dataset.app]($('.st', v)) || (() => {}); fit(); v.up(); } $$('button', tabs).forEach((b, k) => { b.setAttribute('aria-pressed', k == cur); if (k == cur) tabs.scrollTo({left: b.offsetLeft - 70, behavior: 'smooth'}); }); v.scrollTop = 0; if (!quiet) history.replaceState(history.state, '', `#${r.id}${cur ? '/' + (cur + 1) : ''}`); };
const enter = (i, n = 0, from) => { const was = on; if (was >= 0) rooms[was].classList.remove('on'); else last = document.activeElement; on = i; const r = rooms[i], go = () => { r.classList.add('on'); dock.hidden = out.hidden = false; tabs.innerHTML = $$('.vw', r).map(v => `<button type="button">${v.dataset.tab}</button>`).join(''); tabs.hidden = $$('.vw', r).length < 2; $$('.plan i').forEach((d, k) => d.classList.toggle('on', k == i)); view(n, true); out.focus({preventScroll: true}); };
  document.documentElement.classList.add('inside'); document.title = `${r.getAttribute('aria-label')} | Alsamet Studio`; $$('body>*:not(main),.dg,.dg-note').forEach(x => x.inert = true);
  if (!from || calm) return go(); const b = from.getBoundingClientRect(), z = new Image; z.src = $('img', from).currentSrc; z.className = 'zoom'; z.alt = ''; document.body.append(z); const k = z.animate([{left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px'}, {left: 0, top: 0, width: innerWidth + 'px', height: innerHeight + 'px', filter: 'blur(7px) brightness(.46)'}], {duration: 620, easing: 'cubic-bezier(.6,0,.15,1)', fill: 'both'}); let done; const end = () => { if (done) return; done = 1; if (on == i) go(); setTimeout(() => z.remove(), 60); }; k.onfinish = end; setTimeout(end, 900); };
const leave = () => { if (on < 0) return; const i = on; rooms[i].classList.remove('on'); $('video', rooms[i])?.pause(); on = -1; dock.hidden = out.hidden = true; document.documentElement.classList.remove('inside'); document.title = title; $$('[inert]').forEach(x => x.inert = false); (last && last.isConnected && last != document.body ? last : cells[i]).focus({preventScroll: true}); };
const read = (from) => { const [id, n] = location.hash.slice(1).split('/'), i = rooms.findIndex(r => r.id == id); if (i < 0) return leave(); if (i != on) enter(i, (n || 1) - 1, from); else if ((n || 1) - 1 != cur) view((n || 1) - 1, true); };
cells.forEach((c, i) => c.addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); history.pushState({in: 1}, '', '#' + rooms[i].id); enter(i, 0, c); }));
const close = () => { if (history.state?.in) history.back(); else { history.replaceState(null, '', location.pathname); leave(); } };
out.addEventListener('click', close); $('.plan').addEventListener('click', close); tabs.addEventListener('click', e => { const i = $$('button', tabs).indexOf(e.target); if (i >= 0) view(i); });
const step = d => { const i = (on + d + rooms.length) % rooms.length; history.replaceState(history.state, '', '#' + rooms[i].id); enter(i); }; $$('.go').forEach(b => b.addEventListener('click', () => step(+b.dataset.go)));
addEventListener('popstate', () => read()); addEventListener('hashchange', () => read()); addEventListener('resize', fit);
addEventListener('keydown', e => { if (on < 0) return; if (e.key == 'Escape') close(); if (e.target.matches('input')) return; const n = $$('.vw', rooms[on]).length; if (e.key == 'ArrowRight') cur < n - 1 ? view(cur + 1) : step(1); if (e.key == 'ArrowLeft') cur ? view(cur - 1) : step(-1); });
/* swipe from room edge to edge is left to the browser; hidden rooms warm up their picture on hover */
cells.forEach((c, i) => c.addEventListener('pointerenter', () => { new Image().src = A + `room-${rooms[i].id}.webp`; }, {once: true}));
if (location.hash) read();
})();
