(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const $$ = sel => [...document.querySelectorAll(sel)];
  const el = (tag, cls, parent) => {
    const node = document.createElement(tag);
    node.className = cls;
    parent.append(node);
    return node;
  };
  const dialog = $('.directory');
  const viewer = $('.viewer');
  const chapters = studio.chapters;
  let lang = 0;
  const say = pair => Array.isArray(pair) ? pair[lang] : pair;
  const wa = message => 'https://wa.me/' + studio.whatsapp.replace(/\D/g,'') + '?text=' + encodeURIComponent(say(message));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const light = navigator.connection?.saveData || navigator.deviceMemory <= 2 || navigator.hardwareConcurrency <= 2;
  const motion = () => !reduced.matches && !light;
  const num = n=>String(n).padStart(2,'0');
  if(light) document.documentElement.classList.add('light');

  function photo(key,figure) {
    const path='assets/images/'+key;
    const picture=el('picture','',figure);
    picture.innerHTML='<source media="(max-width:760px)" type="image/webp" srcset="'+path+'-sm.webp"><source media="(max-width:760px)" srcset="'+path+'-sm.jpg"><source type="image/webp" srcset="'+path+'.webp">';
    const img=el('img','',picture);
    img.alt='';img.width=1402;img.height=1122;
    img.loading='lazy';img.decoding='async';img.src=path+'.jpg';
    return img;
  }
  function thumbnail(chapter,container,inMenu){
    const link=el('a','thumb',container);
    link.href='#'+chapter.image;
    const img=el('img','',link);
    img.alt='';
    img.onerror=()=>{img.onerror=null;img.src='assets/images/'+chapter.image+'-sm.jpg'};
    img.src='assets/images/'+chapter.image+'-thumb.webp';
    const name=el('span','',link);
    name.textContent=say(inMenu?chapter.title:chapter.short);
    link.setAttribute('aria-label',name.textContent);
    return name;
  }

  function zoom(enabled) {
    const canvas=$('.canvas');
    canvas.classList.toggle('zoomed',enabled);
    $('.zoom').textContent=say(enabled?studio.fit:studio.zoom);
    $('.zoom').setAttribute('aria-pressed',String(enabled));
    canvas.scrollTop=(canvas.scrollHeight-canvas.clientHeight)/2;
    canvas.scrollLeft=(canvas.scrollWidth-canvas.clientWidth)/2;
  }
  function showPhoto(chapter) {
    const img=$('.canvas img');
    const src='assets/images/'+chapter.image;
    img.alt=say(chapter.alt);
    img.onerror=()=>{img.onerror=null;img.src=src+'.jpg'};
    img.src=src+'.webp';
    $('#photo-title').textContent=say(chapter.title);
    viewer.showModal();
    zoom(false);
  }
  $('.close-photo').onclick=()=>viewer.close();
  $('.zoom').onclick=()=>zoom(!$('.canvas').classList.contains('zoomed'));
  viewer.addEventListener('click',e=>{
    const r=viewer.getBoundingClientRect();
    if(e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)viewer.close();
  });

  // Each image has its own real position on the page, including with JS motion disabled.
  const sections=chapters.map((c,i)=>{
    const section=el('section','chapter',$('#tour'));
    section.id=c.image;
    const figure=el('figure','',section);
    const opener=el('button','opener',figure);
    opener.setAttribute('aria-haspopup','dialog');
    opener.onclick=()=>showPhoto(c);
    const img=photo(c.image,opener);
    const panel=el('div','copy',section);
    const label=el('div','eyebrow',panel);
    const heading=el('h2','',panel);
    const line=el('p','',panel);
    if(c.image==='interior')el('p','service',panel).dataset.copy='interiors';
    const items=el('ul','uses',panel);
    if(c.image==='gaming'){
      const details=el('button','details',panel);
      details.dataset.copy='details';
      details.onclick=opener.onclick;
    }
    const shortcut=i<5 ? thumbnail(c,$('.film'),false):null;
    return {section,figure,img,label,heading,line,items,shortcut};
  });
  const pack=photo('desk',$('#business figure'));
  const instagram=studio.instagram.replace(/^@/,'');
  if(/^[\w.]+$/.test(instagram)){
    const a=$('#instagram');
    a.textContent='Instagram @'+instagram;
    a.href='https://www.instagram.com/'+instagram+'/';
    a.hidden=false;
  }
  function translate(selected) {
    lang = selected;
    const code = lang ? 'en':'nl';
    document.documentElement.lang = code;
    $$('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.lang===code)));
    $$('[data-copy]').forEach(n=>{
      const value = n.dataset.copy.split('.').reduce((obj,k)=>obj[k],studio);
      n.textContent = say(value).replace('{n}',studio.offer.people);
    });
    $$('[data-contact]').forEach(n=>n.href=wa(studio.message));
    $('[data-refill]').href=wa(studio.refillMessage);
    $('.close').setAttribute('aria-label',say(studio.close));
    $('.close-photo').setAttribute('aria-label',say(studio.close));
    $$('.index').forEach(button=>{
      button.setAttribute('aria-label',say(studio.directory));
      button.setAttribute('aria-haspopup','dialog');
    });
    $('.bar').setAttribute('aria-label',say(studio.nav));
    $('.hero-photo img').alt=say(studio.heroAlt);
    pack.alt=say(studio.deskAlt);
    sections.forEach(({img,label,heading,line,items,shortcut},i)=>{
      const c=chapters[i];
      img.alt=say(c.alt);
      label.textContent=say(studio.tour)+'  ·  '+num(i+1)+' / '+chapters.length;
      heading.textContent=say(c.title);
      line.textContent=say(c.line);
      items.replaceChildren();
      for(const use of say(c.uses))el('li','',items).textContent=use;
      if(shortcut){
        shortcut.textContent=say(c.short);
        shortcut.parentElement.setAttribute('aria-label',say(c.title));
      }
    });
    $('.examples').replaceChildren();
    for(const [title,desc] of studio.examples){
      const article=el('article','',$('.examples'));
      el('h3','',article).textContent=say(title);
      el('p','',article).textContent=say(desc);
    }
    $('.legend').replaceChildren();
    studio.legend.forEach((name,i)=>{
      const li=el('li','',$('.legend'));
      li.textContent=say(name);
      li.style.setProperty('--color',['#e04649','#e5b225','#219b67','#ec65a5','#3586df','#8e59ca'][i]);
    });
  }
  function languageFromUrl(){
    return new URLSearchParams(location.search).get('lang')==='en'?1:0;
  }
  $$('[data-lang]').forEach(btn=>btn.addEventListener('click',()=>{
    const code=btn.dataset.lang;
    // Text wraps differently in each language. Keep the current section in view.
    const anchor=stops.findLast(section=>section.getBoundingClientRect().top<=innerHeight*.42) || stops[0];
    const before=anchor.getBoundingClientRect().top;
    translate(code==='en'?1:0);
    const delta=anchor.getBoundingClientRect().top-before;
    if(delta)window.scrollBy({top:delta,behavior:'instant'});
    request();
    if(location.protocol==='file:')return;
    const url=new URL(location.href);
    url.searchParams.set('lang',code);
    history.replaceState(history.state,'',url);
  }));
  window.addEventListener('popstate',()=>translate(languageFromUrl()));
  $$('.index').forEach(btn=>btn.onclick=()=>{
    const box=$('.options');
    box.replaceChildren();
    chapters.forEach(c=>thumbnail(c,box,true));
    dialog.showModal();
    dialog.scrollTop=0;
  });
  $('.close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    const r=dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom))dialog.close();
  });
  function go(target){
    const top=target===document.body?0:target.getBoundingClientRect().top+scrollY-$('header').offsetHeight;
    const near=Math.abs(top-scrollY)<innerHeight*1.65;
    window.scrollTo({top,behavior:motion()&&near?'smooth':'instant'});
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[href^="#"]');
    if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey) return;
    const target=document.getElementById(link.hash.slice(1));
    if(!target) return;
    e.preventDefault();
    if(dialog.open) dialog.close();
    go(target);
  });
  const stops=[$('#intro'),...sections.map(s=>s.section),$('#business'),$('#perks'),$('#contact')];
  document.addEventListener('keydown',e=>{
    if(dialog.open||viewer.open||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    if(document.activeElement.closest('.film'))return;
    const position=stops.findLastIndex(section=>section.getBoundingClientRect().top<=innerHeight*.44);
    const target=stops[position+(e.key==='ArrowRight'?1:-1)];
    if(target){e.preventDefault();go(target)}
  });

  // Drift the whole frame slightly down against the upward page movement.
  // Never zoom, crop or trap the wheel. Only visible chapters are animated.
  const visible=new Set();
  const header=$('header');
  const heroPhoto=$('.hero-photo');
  let scheduled=false;
  function frame(){
    scheduled=false;
    const enabled=motion();
    const vh=innerHeight;
    const mobile=innerWidth<=760;
    const changes=[];
    for(const section of visible){
      const rect=section.getBoundingClientRect();
      const direction=Math.max(-1,Math.min(1,(vh-2*rect.top-rect.height)/(vh+rect.height)));
      changes.push([section,direction]);
    }
    header.classList.toggle('scrolled',scrollY>12);
    header.classList.toggle('in-tour',scrollY>vh*.63);
    heroPhoto.style.transform=enabled?'translate3d(0,'+Math.min(scrollY*.085,mobile?10:28)+'px,0)':'none';
    for (const [section,direction] of changes) {
      const photo=section.querySelector('figure');
      photo.style.transform=enabled?'translate3d(0,'+direction*(mobile?16:48)+'px,0)':'none';
    }
  }
  function request(){
    if(!scheduled){scheduled=true;requestAnimationFrame(frame)}
  }
  if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting)visible.add(entry.target);
        else visible.delete(entry.target);
      });
      request();
    },{rootMargin:'100px'});
    sections.forEach(({section})=>observer.observe(section));
  }
  window.addEventListener('scroll',request,{passive:true});
  window.addEventListener('resize',request);
  reduced.addEventListener('change',request);
  translate(languageFromUrl());request();
})();
