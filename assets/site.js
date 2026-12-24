// Reads the public photo settings (only Ahmed's account can change them).
window.photoSetup = async () => {
  const r = await fetch('https://firestore.googleapis.com/v1/projects/alsamet-website/databases/(default)/documents/site/photos?key=AIzaSyDavzFPvrelUTJjECUuDicQv9W2heaxKD0', { cache: 'no-store' });
  const st = r.status === 404 ? {} : r.ok ? JSON.parse((await r.json()).fields.data.stringValue) : null; if (!st) throw new Error('setup');
  try { localStorage.setItem('photo-setup', JSON.stringify(st)); } catch { /* private mode */ } return st;
};
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const top = $('.top');
  const mark = () => top.classList.toggle('on', scrollY > 8);
  addEventListener('scroll', mark, { passive: true }); mark();

  const menu = $('.menu');
  $('.top .menu-btn').onclick = () => menu.showModal();
  $('.menu .menu-btn').onclick = () => menu.close();
  $$('.menu a').forEach(a => a.addEventListener('click', () => menu.close()));

  // Ahmed's link to his colleagues ends in #party-…; keep that key so the private page can open from anywhere on the site.
  const party = location.hash.match(/^#party-([a-z0-9]{10})$/);
  if (party) try { localStorage.setItem('zara-link', party[1]); } catch { /* private mode: the links below still carry it */ }
  let pk = party && party[1]; if (!pk) try { pk = localStorage.getItem('zara-link'); } catch { /* none */ }
  if (pk) $$('.zlink').forEach(a => { a.hash = 'party-' + pk; });

  // Workshop chooser
  const ch = $('.chooser');
  if (ch) {
    const img = $('figure img', ch), cap = $('figcaption', ch), btns = $$('button', ch);
    const pick = b => {
      btns.forEach(x => x.setAttribute('aria-pressed', x === b));
      img.src = b.dataset.src; img.alt = b.dataset.alt; cap.textContent = b.dataset.line;
    };
    btns.forEach(b => {
      b.addEventListener('click', () => pick(b));
      b.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') pick(b); });
    });
  }

  // Project filter
  const filters = $$('.filters .chip');
  filters.forEach(b => b.onclick = () => {
    filters.forEach(x => x.setAttribute('aria-pressed', x === b));
    $('.list .pair').classList.toggle('even', b.dataset.f !== 'all');
    $$('[data-kind]').forEach(p => p.hidden = b.dataset.f !== 'all' && !p.dataset.kind.split(' ').includes(b.dataset.f));
  });

  // What Ahmed changed in the dashboard: deleted photos, covers and photos to show first.
  const setup = st => {
    const off = id => (st.hide && st.hide[id]) || (st.gone && st.gone[id]);
    $$('[data-id]').forEach(e => { e.hidden = !!off(e.dataset.id); });
    $$('.jg').forEach(g => (st.first || []).slice().reverse().forEach(id => { const e = $(`:scope > [data-id="${id}"]`, g); if (e) g.prepend(e); }));
    const out = Object.keys({ ...st.hide, ...st.gone });
    $$('[data-count]').forEach(e => { const k = e.dataset.count.split(' '), del = e.dataset.out.split(' '); e.textContent = e.dataset.n - out.filter(id => k.includes(id.split('/')[0]) && !del.includes(id)).length; });
    $$('[data-cover]').forEach(im => {
      const id = [(st.cover || {})[im.dataset.cover], ...im.dataset.try.split(' ')].find(x => x && !off(x)); if (!id || im.dataset.now === id) return;
      if (im.dataset.now || id !== im.dataset.try.split(' ')[0]) { im.removeAttribute('srcset'); im.src = `/assets/photo/${id}${im.dataset.cover === 'home' ? '' : '-s'}.webp`; } im.dataset.now = id;
    });
  };
  if ($('[data-id],[data-cover]')) {
    const ready = () => document.body.classList.remove('sync');
    try { const c = localStorage.getItem('photo-setup'); if (c) { setup(JSON.parse(c)); ready(); } } catch { /* first visit */ }
    setTimeout(ready, 3000);
    window.photoSetup().then(setup).catch(() => {}).finally(ready);
  }

  // Photo viewer (assets/viewer.js)
  if ($('.shot[data-full]') && window.photoViewer) {
    const live = () => $$('.shot[data-full]').filter(s => !s.hidden); let L = live();
    const v = photoViewer({ count: () => L.length, small: i => $('img', L[i]).currentSrc || L[i].dataset.full, full: i => L[i].dataset.full, caption: i => `${L[i].dataset.cap}, ${i + 1} of ${L.length}` });
    $$('.shot[data-full]').forEach(s => s.addEventListener('click', () => { L = live(); v.open(L.indexOf(s)); }));
  }

  // 360 viewer: one full-screen quad, the panorama is looked up per pixel. No libraries.
  const VS = '#version 300 es\nin vec2 p;out vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';
  const FS = '#version 300 es\nprecision highp float;in vec2 v;out vec4 o;uniform sampler2D t;uniform float yaw,pit,fov,asp;const float PI=3.14159265;' +
    'void main(){float f=tan(fov*.5);vec3 d=normalize(vec3(v.x*f*asp,v.y*f,-1.));float c=cos(pit),s=sin(pit);d=vec3(d.x,d.y*c-d.z*s,d.y*s+d.z*c);' +
    'float lon=atan(d.x,-d.z)+yaw,lat=asin(clamp(d.y,-1.,1.));o=textureLod(t,vec2(lon/(2.*PI)+.5,.5-lat/PI),0.);}';
  class Pano {
    constructor(el) {
      this.el = el; this.yaw = +el.dataset.yaw || 0; this.pit = 0; this.vy = 0; this.used = false; this.need = true;
      const cv = this.cv = document.createElement('canvas');
      const gl = this.gl = cv.getContext('webgl2', { antialias: false, powerPreference: 'low-power' });
      if (!gl) { $('.hint', el).textContent = 'Your browser shows this view as a flat picture'; return; }
      el.insertBefore(cv, el.children[1]);
      const pr = gl.createProgram();
      for (const [k, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s); }
      gl.linkProgram(pr); gl.useProgram(pr);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const a = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      this.u = Object.fromEntries(['yaw', 'pit', 'fov', 'asp'].map(n => [n, gl.getUniformLocation(pr, n)]));
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [k, w] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, w);
      this.load(el.dataset.src);
      let lx = 0, ly = 0, down = false;
      el.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; down = true; this.touch(); lx = e.clientX; ly = e.clientY; this.vy = 0; if (e.pointerType === 'mouse') el.setPointerCapture(e.pointerId); });
      el.addEventListener('pointermove', e => {
        if (!down) return; const k = this.fov() / el.clientHeight;
        const dx = (e.clientX - lx) * k; lx = e.clientX; this.yaw -= dx; this.vy = -dx;
        this.pit = Math.max(-1.1, Math.min(1.1, this.pit + (e.clientY - ly) * k)); ly = e.clientY; this.need = true;
      });
      const up = () => { down = false; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('lostpointercapture', up);
      el.addEventListener('keydown', e => { const m = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, .1], ArrowDown: [0, -.1] }[e.key]; if (!m) return; e.preventDefault(); this.touch(); this.yaw += m[0]; this.pit = Math.max(-1.1, Math.min(1.1, this.pit + m[1])); this.need = true; });
      this.down = () => down;
      new ResizeObserver(() => { this.need = true; }).observe(el);
      new IntersectionObserver(es => { this.vis = es[0].isIntersecting; if (this.vis && !this.run) { this.run = true; requestAnimationFrame(() => this.tick()); } }).observe(el);
    }
    touch() { this.used = true; this.el.classList.add('used'); }
    fov() { return this.el.clientHeight > this.el.clientWidth ? 1.45 : 1.15; }
    load(src) {
      if (!this.gl) return;
      const max = this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE), small = innerWidth < 800 || max < 4096;
      const im = new Image(); this.want = src;
      im.onload = () => { if (this.want !== src) return; const gl = this.gl; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); this.ready = this.need = true; this.el.classList.add('live'); };
      im.src = small ? src.replace('.jpg', '-s.jpg') : src;
    }
    tick() {
      if (!this.vis) { this.run = false; return; }
      if (!this.used && !calm && this.ready) { this.yaw += .0011; this.need = true; }
      else if (!this.down() && Math.abs(this.vy) > .0004) { this.yaw += this.vy; this.vy *= .94; this.need = true; }
      if (this.need && this.ready) {
        this.need = false; const gl = this.gl, d = Math.min(devicePixelRatio || 1, 1.75), w = Math.round(this.el.clientWidth * d), h = Math.round(this.el.clientHeight * d);
        if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } gl.viewport(0, 0, w, h);
        gl.uniform1f(this.u.yaw, this.yaw); gl.uniform1f(this.u.pit, this.pit); gl.uniform1f(this.u.fov, this.fov()); gl.uniform1f(this.u.asp, w / h);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      requestAnimationFrame(() => this.tick());
    }
  }
  $$('.pano').forEach(el => {
    let p; const start = () => { p = p || new Pano(el); };
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); start(); } }, { rootMargin: '400px' }).observe(el);
    const full = $('.full', el);
    if (!document.fullscreenEnabled) full.hidden = true;
    full.onclick = () => document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen();
    const chips = $$('.chip', document.getElementById(el.dataset.chips) || document.createElement('i'));
    chips.forEach(c => c.onclick = () => {
      chips.forEach(x => x.setAttribute('aria-pressed', x === c)); start();
      el.setAttribute('aria-label', '360 degree view: ' + c.textContent); $('img', el).src = c.dataset.src.replace('.jpg', '-s.jpg');
      p.yaw = +c.dataset.yaw || 0; p.pit = 0; p.vy = 0; p.load(c.dataset.src);
    });
  });
})();
