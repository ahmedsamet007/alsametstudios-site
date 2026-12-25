#!/usr/bin/env python3
"""Builds alsametstudios.com. Run from the repo root:  python3 _build/build.py
All words and picture choices live in this file. /h20/ and /h2o/ are separate and never touched."""
import json, html, os, pathlib, sys, urllib.parse
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); sys.dont_write_bytecode = True
import i18n, digital
ROOT = pathlib.Path(__file__).resolve().parent.parent
META = json.loads((ROOT/'_build/images.json').read_text())
SITE = 'https://www.alsametstudios.com'
V='26'
e = lambda s: html.escape(s, quote=True)
def wa(msg): return 'https://wa.me/31681977222?text=' + urllib.parse.quote(msg)
HELLO = "Hi Alsamet Studio! I'd like to talk about "

WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.55 17.1a9.9 9.9 0 1 1 3.55 3.48L2 22z"/><path stroke="none" fill="currentColor" d="M8.2 6.7c.28-.03.72-.04.91.42l1.07 2.45c.13.34.06.55-.19.85l-.73.9c-.17.21-.11.43.03.66a9.2 9.2 0 0 0 3.83 3.18c.29.13.46.07.65-.15l1.11-1.36c.18-.21.39-.25.69-.12l2.53 1.21c.29.15.39.31.36.64-.19 1.83-1.69 2.93-3.54 2.65-2.27-.37-4.34-1.74-5.73-3.06C7.6 13.41 6.18 11.32 6.2 9.7c.02-1.48.86-2.87 2-3z"/></svg>'

def img(n, alt, sizes='100vw', eager=False, cls=''):
    w, h = META[n]
    small = min(900, w)
    if n.startswith('tiala-') or n.startswith('q-'): small = min(800, w)
    ss = f'/assets/img/{n}-s.webp {small}w, /assets/img/{n}.webp {w}w' if (ROOT/f'assets/img/{n}-s.webp').exists() and w > small else f'/assets/img/{n}.webp {w}w'
    load = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    c = f' class="{cls}"' if cls else ''
    return f'<img{c} src="/assets/img/{n}.webp" srcset="{ss}" sizes="{sizes}" width="{w}" height="{h}" alt="{e(alt)}" {load}>'

NAV = [('/projects/', 'Projects'), ('/photography/', 'Photography'), ('/identity/', 'Identity'), ('/360/', '360°'), ('/digital/', 'Digital'), ('/studio/', 'About')]
# Language bar, on top of every page. The English address is the page itself, the Dutch one sits under /nl/.
GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.700 2.600 4 5.600 4 9s-1.300 6.400-4 9c-2.700-2.600-4-5.600-4-9s1.300-6.400 4-9Z"/></svg>'
def lang(path, cur, cls='lang'):
    a = lambda l, h, n: f'<a href="{h}" hreflang="{l}" lang="{l}"{" aria-current=true" if l == cur else ""}>{n}</a>'
    return f'<div class="{cls}" role="navigation" aria-label="Language, taal">{GLOBE}<span>{a("en", path, "English")}{a("nl", "/nl" + path, "Nederlands")}</span></div>'
def both(path, doc):
    """Fills in the language bar and returns the English and the Dutch page."""
    alt = f'<link rel="alternate" hreflang="en" href="{SITE}{path}"><link rel="alternate" hreflang="nl" href="{SITE}/nl{path}"><link rel="alternate" hreflang="x-default" href="{SITE}{path}">'
    fill = lambda d, l: d.replace('<!--lang-->', lang(path, l)).replace('<!--lang2-->', lang(path, l, 'lang in')).replace('<!--alt-->', alt)
    nl = i18n.dutch(doc.replace(f'{SITE}{path}"', f'{SITE}/nl{path}"'))
    return fill(doc, 'en'), fill(nl, 'nl')

def header(path):
    cur = lambda p: ' aria-current="page"' if path.startswith(p) else ''
    links = ''.join(f'<a href="{p}"{cur(p)}>{t}</a>' for p, t in NAV)
    return f'''<a class="skip" href="#main">Skip to content</a>
<!--lang-->
<header class="top">
  <a class="home" href="/"><img src="/assets/logo/alsamet.svg" width="206" height="51" alt="Alsamet Studio, home"></a>
  <nav aria-label="Main">{links}
  </nav>
  <a class="btn" href="{wa(HELLO + 'a project.')}">{WA}WhatsApp</a>
  <button class="menu-btn" type="button" aria-label="Open menu"><svg viewBox="0 0 24 24"><path d="M4 8h16M4 16h16"/></svg></button>
</header>
<dialog class="menu" aria-label="Site menu">
  <div class="row"><img src="/assets/logo/alsamet-light.svg" width="150" height="37" alt=""><button class="menu-btn" type="button" aria-label="Close menu"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div>
  <div class="big">{links}</div>
  <!--lang2-->
  <p class="later"><a href="/yamanat/">Yamanat</a><span>Tiala, soon</span><span>Dot, soon</span></p>
  <a class="btn" href="{wa(HELLO + 'a project.')}">{WA}Message me on WhatsApp</a>
</dialog>'''

def footer(msg='a project.', line='What are you planning?', btn='Message me on WhatsApp'):
    return f'''<section class="contact" id="contact"><div class="g">
  <div><h2>{line}</h2><a class="btn" href="{wa(HELLO + msg)}">{WA}{btn}</a></div>
  <dl><div><dt>Email</dt><dd><a href="mailto:info@alsametstudios.com">info@alsametstudios.com</a></dd></div>
  <div><dt>Phone</dt><dd><a href="tel:+31681977222">+31 6 8197 7222</a></dd></div></dl>
</div></section>
<footer>
  <div class="cols"><a href="/"><img src="/assets/logo/alsamet-light.svg" width="200" height="50" alt="Alsamet Studio, home"></a>
  <ul>{''.join(f'<li><a href="{p}">{t}</a></li>' for p, t in NAV)}</ul>
  <ul><li><a href="/yamanat/">Yamanat</a></li><li><a href="/tiala/">Tiala, soon</a></li><li><a href="/dot/">Dot, soon</a></li></ul></div>
  <div class="fine"><span>Ahmed Alsamet, interior design and photography</span><span>KVK 91637740</span><span>Interior images are design renders unless marked as built.</span></div>
</footer>'''

LB = '''<dialog class="lb" aria-label="Photo viewer"><div class="bar"><p role="status"></p><div><button type="button" class="zoom" aria-label="Zoom in"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M7.5 10.5h6"/><path class="plus" d="M10.5 7.5v6"/></svg></button><button type="button" class="full" aria-label="Full screen"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button><button type="button" class="shut" aria-label="Close"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div></div><div class="stage"><img alt=""></div><div class="tools"><button type="button" class="prev" aria-label="Previous photo"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><button type="button" class="dl" hidden><svg viewBox="0 0 24 24"><path d="M12 4v11m-5-4.5 5 5 5-5M5 20h14"/></svg><span>Download</span></button><button type="button" class="next" aria-label="Next photo"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div></dialog>'''

PAGES = []
def page(path, title, desc, body, foot=None, lb=False, style='', cls='', og='og.jpg', ld='', hide=False):
    if not hide: PAGES.append(path)
    og_url = f'{SITE}{og}' if og.startswith('/') else f'{SITE}/assets/img/{og}'
    if hide: ld += '\n<meta name="robots" content="noindex, nofollow">'
    doc = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{SITE}{path}"><!--alt-->
<meta name="theme-color" content="#ffffff">
<meta property="og:type" content="website"><meta property="og:site_name" content="Alsamet Studio">
<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE}{path}"><meta property="og:image" content="{og_url}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/dm-sans.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v={V}">
{f'<script defer src="/assets/viewer.js?v={V}"></script>' if lb else ''}<script defer src="/assets/site.js?v={V}"></script>{ld}
</head>
<body{f' class="{(cls + (" sync" if "data-id=" in body or "data-cover=" in body else "")).strip()}"' if cls or "data-cover=" in body else ''}{f' style="{style}"' if style else ''}>
{header(path)}
<main id="main">
{body}
</main>
{foot or footer()}
{LB if lb else ''}
</body>
</html>
'''
    for d, text in zip((ROOT/path.strip('/'), ROOT/'nl'/path.strip('/')), both(path, doc)):
        d.mkdir(parents=True, exist_ok=True); (d/'index.html').write_text(text)

# ------------------------------------------------------------------ photography
# Photos live in /assets/photo/<album>/. Sizes are in _build/photos.json. The private galleries are sealed
# separately (see /photography/zara/) and nothing about them is readable in this repo.
RAW = json.loads((ROOT/'_build/photos.json').read_text())
PH = {k: {int(x[0]): x for x in v if (ROOT/f'assets/photo/{k}/{x[0]}.webp').exists()} for k, v in RAW.items()}
pid = lambda k, i: f'{k}/{i:03d}'
CATS = [
 dict(id='people', name='People', line='Portraits on the street, in the park and in front of a wall somewhere, from Amsterdam to Kuala Lumpur.', bg='#F2D3C0', fg='#2B120A',
  series=[('Portraits','people-portraits'),('Dream coming true','dream'),('New Amsterdam','new-amsterdam'),('Outdoors','outdoors'),('Fashion','people-fashion')],
  lead=[('dream',0),('people-portraits',0),('people-portraits',3),('new-amsterdam',14),('dream',4)]),
 dict(id='studio', name='Studio', line='One lamp, one face, and everything else switched off.', bg='#3B0E45', fg='#FBE9FF',
  series=[('', 'studio')], lead=[('studio',0),('studio',1),('studio',2),('studio',3),('studio',4)]),
 dict(id='events', name='Events', line='King’s Day in the middle of the crowd, motorbikes on the track, graduations, stages and receptions.', bg='#E9590C', fg='#1D0A00',
  series=[('King’s Day, Amsterdam','kings-day'),('Track days','events-track'),('Graduation','events-graduation'),('Stage and reception','events-stage')],
  lead=[('kings-day',23),('events-track',0),('kings-day',15),('events-graduation',0),('events-track',4),('kings-day',20)]),
 dict(id='streets', name='Streets and landmarks', line='Cairo, Kuala Lumpur and the Vondelpark on the day it turned red.', bg='#0E5A66', fg='#EAFBFD',
  series=[('Streets and landmarks','streets-world'),('Red park, Amsterdam','red-park')],
  lead=[('streets-world',0),('streets-world',1),('red-park',8),('streets-world',3),('streets-world',11)]),
 dict(id='food', name='Food', line='Dishes and drinks for restaurant menus in the Netherlands and Malaysia.', bg='#E0A63A', fg='#241503',
  series=[('Restaurants','food-restaurants'),('Yemen Palace, The Hague','food-yemen-palace')],
  lead=[('food-restaurants',0),('food-restaurants',2),('food-yemen-palace',3),('food-restaurants',3),('food-restaurants',5)]),
 dict(id='products', name='Products', line='Still life for things you can hold: glass, candles, bottles and bread.', bg='#0A4A2B', fg='#E9FFF2',
  series=[('', 'products')], lead=[('products',0),('products',5),('products',3),('products',4),('products',9)]),
 dict(id='aerial', name='From above', line='Drone photography, mostly at the hour the lights come on.', bg='#BCD6EA', fg='#0B1F30',
  series=[('Cities and lakes','aerial'),('Little planets','aerial-planets')], lead=[('aerial',0),('aerial',2),('aerial-planets',1),('aerial',4)]),
]
for c in CATS: c['n'] = sum(len(PH[k]) for _, k in c['series'])
HOME_OF = {k: c['id'] for c in CATS for _, k in c['series']}
CN = {c['id']: c['name'] for c in CATS}
for c in CATS: c['lead'] = [x for x in c['lead'] if x[1] in PH[x[0]]] or [(k, i) for _, k in c['series'] for i in PH[k]][:5]
def count(c, word=''): return f'<span data-count="{" ".join(k for _, k in c["series"])}" data-n="{c["n"]}" data-out="{" ".join(pid(k, int(x[0])) for _, k in c["series"] for x in RAW[k] if int(x[0]) not in PH[k])}">{c["n"]}</span>{word}'
def ph(album, i, alt='', sizes='50vw', eager=False, extra=''):
    f, w, h, sw = PH[album][i]
    b = f'/assets/photo/{album}/{f}'
    load = 'fetchpriority="high"' if eager else 'loading="lazy" decoding="async"'
    return f'<img{extra} src="{b}-s.webp" srcset="{b}-s.webp {sw}w, {b}.webp {w}w" sizes="{sizes}" width="{w}" height="{h}" alt="{e(alt)}" {load}>'
def far(album, i): return PH[album][i][1] / PH[album][i][2]
def strip(items):
    tot = sum(far(*x) for x in items)
    return '<div class="strip">' + ''.join(f'<a href="/photography/{HOME_OF[a]}/" data-id="{pid(a,i)}" style="--ar:{far(a,i):.3f}" aria-label="{e(CN[HOME_OF[a]])}">{ph(a, i, "", f"(max-width:760px) 60vw, {round(100*far(a,i)/tot)}vw")}</a>' for a, i in items) + '</div>'
HOME_PHOTO = next(x for x in [('kings-day', 28), ('people-portraits', 0)] + CATS[0]['lead'] if x[1] in PH[x[0]])
HOME_STRIP = [x for x in [('people-portraits', 0), ('streets-world', 0), ('studio', 3), ('food-restaurants', 2), ('products', 5)] if x[1] in PH[x[0]]]
SHOOT = ('a photo shoot.', 'Want to be in the next one?')

LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>'
DOOR = f'''<div class="door"><a class="zlink" href="/photography/zara/">{LOCK}<span><b>Zara, Christmas and Halloween</b>Private photos. You need the store code.</span><i>Open</i></a></div>'''
THUMB = {'people':('people-portraits',0),'studio':('studio',1),'events':('kings-day',23),'streets':('streets-world',0),'food':('food-restaurants',2),'products':('products',1),'aerial':('aerial',1)}
for c in CATS:
    if THUMB[c['id']][1] not in PH[THUMB[c['id']][0]]: THUMB[c['id']] = c['lead'][0]
def cover(cid, first, sizes, eager=True): return ph(*first, '', sizes, eager, f' data-cover="{cid}" data-try="{" ".join(pid(*x) for x in [first] + (CATS[0]["lead"] if cid == "home" else next(c for c in CATS if c["id"] == cid)["lead"]))}"')
CATGRID = f'''<nav class="cats" aria-label="Photo sections">''' + ''.join(f'''<a class="cat" href="/photography/{c['id']}/"><span class="th">{cover(c['id'], THUMB[c['id']], '(max-width:760px) 50vw, 25vw')}</span><strong>{c['name']}</strong><small>{count(c, ' photos')}</small></a>''' for c in CATS) + '<a class="cat zlink" href="/photography/zara/"><span class="th zt"><b>Zara</b><i>'+LOCK+'</i></span><strong>Zara</strong><small>Private, store code</small></a></nav>'
bands = ''.join(f'''<section class="band" id="{x['id']}" style="--bg:{x['bg']};--fg:{x['fg']}"><div class="bt"><h2><a href="/photography/{x['id']}/">{x['name']}</a></h2><p>{x['line']}</p><a class="link" href="/photography/{x['id']}/">See all {count(x)}</a></div>
{strip(x['lead'])}</section>''' for x in CATS)
body = f'''<div class="page sheet"><h1>Photography</h1><p class="lead" style="margin:0">People, streets, food and products, photographed by Ahmed Alsamet in the Netherlands, Egypt and Malaysia.</p></div>
{CATGRID}
<div class="bands">{bands}</div>'''
page('/photography/', 'Photography by Ahmed Alsamet | Alsamet Studio', 'Portrait, studio, event, street, food, product and aerial photography by Ahmed Alsamet.', body, footer(*SHOOT), cls='photo', og='/assets/photo/share-photography.jpg')

for i, c in enumerate(CATS):
    nx, k0, out = CATS[(i+1) % len(CATS)], 0, ''
    for t, key in c['series']:
        g = ''
        for j in PH[key]:
            k0 += 1
            g += f'<button type="button" class="shot" data-id="{pid(key,j)}" style="--ar:{far(key,j):.3f}" data-full="/assets/photo/{key}/{PH[key][j][0]}.webp" data-cap="{e(t or c["name"])}" aria-label="Open photo {k0}">{ph(key, j, f"{t or c['name']}, photo {j+1}", "(max-width:760px) 50vw, 30vw", k0 < 4)}</button>'
        out += (f'<h2 class="sh">{t}</h2>' if len(c['series']) > 1 else '') + f'<div class="jg">{g}</div>'
    body = f'''<div class="ahead" style="--bg:{c['bg']};--fg:{c['fg']}"><h1>{c['name']}</h1><p class="lead">{c['line']}</p></div>
{DOOR if c['id'] == 'events' else ''}{out}
<div class="nextp"><a class="n" href="/photography/{nx['id']}/"><span class="lab">Next</span>{nx['name']}</a><a class="link" href="/photography/">All photography</a></div>'''
    a0, i0 = c['lead'][0]
    page(f'/photography/{c["id"]}/', f'{c["name"]}, photography | Alsamet Studio', c['line'], body, footer(*SHOOT), lb=True, cls='photo', og=f'/assets/photo/{a0}/{f'{i0:03d}'}-s.webp')

body = f'''<div class="gatewrap" id="lock"><img class="gpic" src="/assets/photo/glasses.webp" width="1600" height="1067" alt=""><div class="gbox">
<h1>Zara</h1><p class="yrs">Christmas 2024, 2025, 2026 and Halloween 2026</p>
<div class="note">{LOCK}<p>This album is locked for the privacy of Zara staff. Enter the code to open it. If I would like to use a photo on my account, I will ask you first.</p></div>
<form id="gate" novalidate><label for="code">Password</label><input id="code" name="code" type="text" inputmode="numeric" autocomplete="off" maxlength="8" aria-describedby="hint gate-msg" required><p id="hint">(store code)</p>
<button class="btn" type="submit">Open the photos</button><p id="gate-msg" role="status"></p></form>

</div></div>
<div id="room" hidden><div class="page"><h1 id="album">Zara</h1><div class="zbar"><div id="years" class="yearset" role="group" aria-label="Choose an album"></div><p id="count" role="status"></p><button type="button" class="link" id="leave">Lock again</button></div></div>
<div class="note wide">{LOCK}<p>This album is locked for the privacy of Zara staff. If I would like to use a photo on my account, I will ask you first.</p></div>
<div id="albums"></div>
<div class="jg" id="grid" hidden></div>
<div class="nextp"><a class="n" href="/photography/"><span class="lab">More of my work</span>All photography</a></div></div>
<noscript><p class="page">This page needs JavaScript to unlock the photos.</p></noscript>
<script defer src="/assets/zara.js?v={V}"></script>'''
page('/photography/zara/', 'Zara, private | Alsamet Studio', 'Private photos. You need the store code.', body, footer(*SHOOT), lb=True, cls='photo zara', og='/assets/photo/share-photography.jpg', hide=True)

# ------------------------------------------------------------------ projects
P = [
 dict(id='qleven', name='Qleven', what='Café and brunch', place='Utrecht', year='2026', status='In design', kind='food',
  scope=['Interior design', 'Brand identity', '3D renders', '360° tour'],
  text=['A refurbishment that keeps what was already good: the timber beams, the steel columns and the floor.',
        'Green, brass and walnut carry a contemporary Art Deco. Banquettes run along the windows, the kitchen stays open, and one wall sells what the café makes.'],
  list=['Dining hall and window banquettes', 'Corner lounge', 'Coffee bar and pastry counter', 'Open kitchen', 'Product wall', 'Restrooms'],
  cover='qleven-3', shots=[('qleven-3','Dining hall'),('qleven-1','Corner lounge'),('qleven-10','Coffee bar and pastry counter'),('qleven-9','The emblem set into the bar front'),('qleven-4','Window banquette'),('qleven-11','Product wall with mirror and leaf relief'),('qleven-7','Counter and open kitchen'),('qleven-2','Salon'),('qleven-6','Table detail'),('qleven-12','Restrooms with shared vanity')]),
 dict(id='diwan-al-yemen', name='Diwan Al-Yemen', what='Yemeni restaurant', place='Amsterdam', year='2026', status='Proposal', kind='food',
  scope=['Survey', 'Interior design', '3D renders', 'Drawing set'],
  text=['A former bar becomes a Yemeni restaurant. Five majlis rooms line one wall, each under its own qamariya window and a relief of a Yemeni landmark.',
        'Across the aisle, tables join for two, four or six. The juice bar and the cashier share one arched counter.'],
  list=['Five floor-seating majlis rooms', 'Dining hall', 'Juice bar and cashier', 'Relief panels and qamariya windows', 'Kitchen and service windows', 'Restrooms'],
  cover='diwan-3', shots=[('diwan-3','The qamariya wall'),('diwan-2','Dining hall and majlis rooms'),('diwan-7','Juice bar and cashier'),('diwan-5','Arched seating wall'),('diwan-4','Inside a majlis'),('diwan-1','View from the entrance'),('diwan-6','Table setting')]),
 dict(id='jamrah', name='Jamrah', what='Arabic restaurant', place='Kuala Lumpur', year='2026', status='In design', kind='food',
  scope=['Space planning', 'Interior design', '3D walkthrough', 'Drawing set'],
  text=['A long, narrow unit, one part wide to three parts deep. The plan keeps the middle open and puts all seating against the walls, so the room never reads as a tunnel.',
        'Mud-plaster tones, carved white gypsum, studded pine and woven Sadu fabric come from Najdi houses.'],
  list=['Five floor-seating rooms', 'Banquette and table seating', 'Juice bar and outer kitchen', 'Main kitchen', 'Lighting, power, water, gas and air plans'],
  cover='jamrah-1', video='jamrah-walk.mp4', shots=[('jamrah-1','Dining hall'),('jamrah-2','Floor-seating rooms along the aisle')]),
 dict(id='nur-food-office', name='NUR Food', what='Office on two floors', place='Kuala Lumpur', year='2026', status='In design', kind='office',
  scope=['Space planning', 'Interior design', '3D renders', 'Drawing set', 'Interactive 3D layout'],
  text=['Offices for a food company that sells through live streams. Upstairs is one open floor: finance, data and media around a lounge, with solo seats along the wall and broadcast rooms behind.',
        'Downstairs, a slatted timber reception leads to the meeting room and the desks. An interactive 3D layout lets the client move the furniture around himself.'],
  list=['Open work floor', 'Lounge and solo seats', 'Live-broadcast rooms', 'Reception', 'Meeting room', 'Two ceiling options'],
  cover='nurfood-2', pos='100% 100%', shots=[('nurfood-2','Lounge, second floor'),('nurfood-1','Arrival, second floor'),('nurfood-6','Solo seats'),('nurfood-5','Media desks and broadcast rooms'),('nurfood-3','View across the floor'),('nurfood-4','Finance desks'),('nurfood-7','Reception, ground floor'),('nurfood-9','Meeting room, ground floor'),('nurfood-10','Ground floor from above'),('nurfood-8','Staff area, ground floor')]),
 dict(id='nur-mart-market', name='NUR Mart market', what='Market and grocery', place='Kuala Lumpur', year='2026', status='In progress', kind='shop',
  scope=['Space planning', 'Shop design', 'Factory drawings', 'Full drawing set'],
  text=['Two neighbouring units opened into one market. Nuts, spices, honey and coffee lead into bread, cheese, fresh food and grocery, with one route that passes all of it.',
        'My set covers the floor, ceiling, lighting, power, data, air and signs, plus factory drawings for the bread and pastry displays.'],
  list=['Nuts, spices, honey and coffee', 'Bread and pastry displays', 'Cheese and meat counters', 'Grocery aisles and cashiers', 'Ceiling and lighting', 'Signs'],
  cover='nurmart-1', pos='100% 100%', shots=[('nurmart-1','First concept for the spice hall'),('nurmart-2','First concept, entrance and roaster'),('nurmart-4','Perfume and beauty aisle, 3D model'),('nurmart-3','The whole market from above')]),
 dict(id='nur-mart-store', name='Nur Market - Malaysia', sub='Nuts, chocolate and dates', what='Nuts, chocolate and dates', place='Malaysia', status='Built and open', kind='shop', built=True,
  scope=['Shop design', 'Display units', 'Shopfront and signs'],
  text=['A shop drawn from the front to the shelf: timber display walls, a curved counter and a shopfront you can read from across the mall.'],
  list=['Shopfront', 'Display walls', 'Service counter', 'Illuminated signs'],
  cover='nurstore-1', shots=[('nurstore-1','The store as built'),('nurstore-4','Shopfront, design render'),('nurstore-5','Display wall, design render'),('nurstore-2','Service counter, design render'),('nurstore-3','Counter and shelving, design render')]),
 dict(id='aldar-lounge', name='Aldar Lounge - Malaysia', sub='Restaurant and lounge', what='Restaurant and lounge', place='Malaysia', status='Built and open', kind='food', built=True,
  scope=['Interior design', 'Logo', 'Menu'],
  text=['Arabian arches with carved borders, stained-glass ceiling lights and timber majlis seating.', 'The logo and the menu were designed together with the room.'],
  list=['Dining hall', 'Majlis seating', 'Ceiling lights', 'Logo and printed menu'],
  cover='aldar-1', shots=[('aldar-1','Dining hall, as built'),('aldar-3','Majlis seating'),('aldar-5','View from the coffee counter'),('aldar-2','The arches at night'),('aldar-7','Window corner'),('aldar-8','Majlis corner with the arches'),('id-aldar','Logo')]),
 dict(id='rustano', name='Rustano', sub='Fashion store', what='Fashion store', year='2019', status='Design', kind='shop',
  scope=['Shop design', 'Display units', '3D renders'],
  text=['A clothes shop where every display was drawn for the room. Pressed-wood board covers the walls, the counter and the light frames, and the ceiling above them stays black.'],
  list=['Counter and logo wall', 'Clothes and shoe displays', 'Ceiling frames with lights', 'Yellow light cones on the wall'],
  cover='rustano-1', shots=[('rustano-1','Display wall, design render'),('g-retail-1','Counter and logo wall, design render'),('g-retail-2','Clothes and shoes, design render')]),
 dict(id='small-apartment', name='Small apartment', sub='Private home', what='Private home', year='2019', status='Design', kind='home',
  scope=['Interior design', '3D renders'],
  text=['One open space for the living room and the kitchen, and a bedroom beside it.', 'The photographs show the rooms before. The designs are drawn from the same spot.'],
  list=['Living room', 'Open kitchen', 'Bedroom with a work corner'],
  before=[('flat-real-1','flat-1','Living room'),('flat-real-2','flat-2','Bedroom')],
  cover='g-flat', shots=[('g-flat','Living room and kitchen, design render'),('flat-3','Kitchen and TV wall, design render')]),
 dict(id='kheir-hadramawt', name='Kheir Hadramawt - Restaurant - Malaysia', sub='Hadrami restaurant', what='Hadrami restaurant', place='Malaysia', status='Designed, sign installed', kind='food',
  scope=['Interior design', 'Counter and furniture', 'Signs', 'Menu', '360° view'],
  text=['Sage green seats, brass details and open screens that divide the floor and keep it bright.', 'I carried the same green through the sign on the street and the menu on the table.'],
  list=['Dining room', 'Service counter', 'Street sign', 'Printed menu'],
  cover='kheir-1', pano='kheir', credit='Rawaa', shots=[('kheir-1','Dining room, design render'),('kheir-3','Counter and long table, design render'),('id-kheir-menu','Menu cover'),('id-kheir-menu2','Menu, appetizers')]),
 dict(id='villa', name='Villa Design - Saudi Arabia', sub='Family home', what='Family home', place='Saudi Arabia', status='Design', kind='home',
  scope=['Interior design', '3D renders', '360° view'],
  text=['A majlis in navy velvet for guests, and a quiet bedroom behind a ribbed oak wall for the family.'],
  list=['Majlis', 'Master bedroom'],
  cover='villa-1', credit='Rawaa', pano='majlis-villa', shots=[('villa-1','Majlis'),('villa-2','Master bedroom'),('villa-3','Master bedroom, view from the lounge'),('villa-4','Lounge in the master bedroom')]),
 dict(id='blue-living-room', name='Blue living and dining room', sub='Private home', what='Private home', status='Design', kind='home', credit='Rawaa',
  scope=['Interior design', '3D renders'],
  text=['The living room and the dining room share one open space. Deep blue velvet stands against grey marble and light wood, and the same blue comes back in the lamps above the table.'],
  list=['Living room', 'Dining room', 'Marble TV wall', 'Shelves and lighting'],
  cover='blue-1', shots=[('blue-1','Living room, design render'),('blue-2','Dining table, design render')]),
 dict(id='house-exterior', name='House exterior', sub='Private home', what='Private home', status='Design', kind='home',
  scope=['Exterior design', '3D render'],
  text=['A white house with dark stone panels, glass balconies and covered parking. The render shows it after sunset, when the wall lights draw its shape.'],
  list=['Facade', 'Balconies and roof terrace', 'Covered parking', 'Outdoor lighting'],
  cover='house-1', shots=[('house-1','The house after sunset, design render')]),
 dict(id='bungalow', name='Bungalow Design - Malaysia', sub='Private home', what='Private home', place='Malaysia', status='Design', kind='home',
  scope=['Interior design', '3D renders', '360° view'],
  text=['A master suite in deep green with copper curtains and a lounge of its own, and guest rooms in charcoal and oak.'],
  list=['Master suite and lounge', 'Guest bedrooms', 'Bathroom'],
  cover='bungalow-1', pano='suite-bungalow', shots=[('bungalow-1','Master bedroom'),('bungalow-2','Master suite lounge'),('bungalow-3','Guest bedroom with dressing area'),('bungalow-4','Guest bedroom')]),
 dict(id='nur-office-first-design', name='NUR office, first design', sub='Office on one floor', what='Office on one floor', place='Malaysia', status='Design', kind='office',
  scope=['Space planning', 'Interior design', '3D renders', '360° view'],
  text=['An earlier design for the NUR office, on one floor. The desks sit behind a brick planter, the meeting room has a glass wall, and a row of seats looks out of the window.'],
  list=['Open work floor', 'Meeting room', 'Private office', 'Window seats', 'Pantry'],
  cover='nuroffice-1', pano='nur-office', shots=[('nuroffice-1','Work floor, design render'),('nuroffice-2','Meeting room, design render'),('nuroffice-3','The office from above, 3D model')]),
 dict(id='grasse', name='Cosmetics shop - Saudi Arabia', sub='Grasse', what='Cosmetics shop', place='Saudi Arabia', status='Built', kind='shop',
  scope=['Interior design', 'Furniture design', '360° view'],
  text=['A cosmetics shop abroad on a tight deadline, with every piece of furniture designed in detail.', 'The client walked through the shop in a 360° view before construction began. It was then built exactly as planned.'],
  list=['Shopfront and logo wall', 'Display walls', 'Counter and testers', 'Furniture drawings'],
  cover='grasse-2', pano='grasse', shots=[('grasse-2','Shopfront, design render'),('grasse-1','Shop floor, design render'),('grasse-3','Display wall, design render')]),
 dict(id='shisha-shop', name='Shisha Shop - Iraq', sub='Cigarettes and shisha flavours', what='Tobacco and shisha flavours', place='Iraq', status='Design', kind='shop',
  scope=['Interior design', '3D renders'],
  text=['A client in Iraq wanted one shop for cigarettes, shisha flavours and hookahs, on a limited budget.', 'I worked with designer Rawaa from his mood board. The hookahs hang in lit frames along the wall, so the products become the decoration.'],
  list=['Flavour wall', 'Framed hookah wall', 'Glass counters'],
  cover='shisha-1', shots=[('shisha-1','Shop floor, design render'),('shisha-4','Counter and brick wall, design render'),('shisha-2','Flavour wall, design render'),('shisha-3','Framed hookah wall, design render')]),
 dict(id='family-apartment', name='Family apartment', what='Private home', place='Classic style', status='Design', kind='home',
  scope=['Interior design', '3D renders', '360° view'],
  text=['White panelled walls and carved seating for guests, a raspberry sofa for the family, and a slatted screen that gives the study its own corner without closing it off.'],
  list=['Guest living room', 'Family living room', 'Study corner'],
  cover='apartment-2', pano='apartment-living', shots=[('apartment-2','Guest living room'),('apartment-1','Guest living room and study screen'),('apartment-3','Family living room')]),
 dict(id='gym', name='Gym - Saudi Arabia', sub="Women's gym", what='Gym', place='Saudi Arabia', year='2019', status='Design', kind='other',
  scope=['Interior design', '3D renders'],
  text=['A gym on a budget, designed together with Malek Studios.', 'The client brought a mood board full of ideas, and we turned them into one design: dark walls, open ceilings and yellow lines that lead from the reception to the training floor.'],
  list=['Reception', 'Class studio', 'Cardio floor', 'Stretching corner'],
  cover='gym-1', shots=[('gym-1','Reception, design render'),('gym-2','Class studio, design render'),('gym-3','Cardio floor, design render'),('gym-4','Stretching corner, design render')]),
 dict(id='kampung-furniture', name='Restaurant Furniture Design - Malaysia', sub='Serving tables and cashier stations', what='Restaurant furniture', place='Malaysia', status='Design', kind='food',
  scope=['Furniture design', 'Drawings'],
  text=['Food serving tables and cashier stations for restaurants in Malaysia.', 'The theme was "Kampung", which means village in Malay, so the counters use corrugated metal, rough wood and old photographs.'],
  list=['Cashier station', 'Serving tables', 'Shelving', 'Photo wall'],
  cover='kampung-1', shots=[('kampung-1','Cashier station, design render'),('kampung-2','Photo wall'),('kampung-3','Serving table, design render'),('kampung-4','Shelving, design render')]),
]
BY = {p['id']: p for p in P}
def where(p): return p['sub'] if p.get('sub') else f"{p['what']}, {p['place']}" if p['id'] != 'family-apartment' else 'Private home in classic style'

PANOS = {
 'apartment-living': ('Guest living room', 0.0), 'majlis-villa': ('Villa majlis', 0.4), 'suite-bungalow': ('Master suite', -.3),
 'apartment-family': ('Family living room', 0.3), 'bedroom': ('Bedroom', 0.0), 'grasse': ('Cosmetics shop', 0.0), 'kuala-lumpur': ('Above Kuala Lumpur', 0.0),
 'arches': ('Restaurant with arches', 0.0), 'kheir': ('Kheir Hadramawt', 0.0), 'nur-office': ('NUR office', 0.0), 'lake': ('Above the lake', 0.0), 'dusk': ('City at dusk', 0.0)}
def pano(first, others=(), cid='rooms'):
    t, y = PANOS[first]
    chips = ''
    if others:
        chips = f'<div class="rooms" id="{cid}" role="group" aria-label="Choose a room">' + ''.join(f'<button type="button" class="chip" aria-pressed="{str(k==first).lower()}" data-src="/assets/img/pano-{k}.jpg" data-yaw="{PANOS[k][1]}">{PANOS[k][0]}</button>' for k in others) + '</div>'
    return f'''<div class="pano" tabindex="0" role="img" aria-label="360 degree view: {t}" data-src="/assets/img/pano-{first}.jpg" data-yaw="{y}" data-chips="{cid if others else ''}"><img src="/assets/img/pano-{first}-s.jpg" alt="" loading="lazy"><span class="hint">Drag to look around</span><button class="full" type="button" aria-label="Full screen"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div>{chips}'''

def shot(n, cap, eager=False, sizes='100vw', style=''):
    return f'<button type="button" class="shot{" logo" if n == "id-yemen-palace" else ""}"{style} data-full="/assets/img/{n}.webp" data-cap="{e(cap)}" aria-label="Open photo: {e(cap)}">{img(n, cap, sizes, eager)}</button>'

def rows(shots):
    out, i = [], 0
    ar = lambda s: META[s[0]][0]/META[s[0]][1]
    rest = shots[:]
    single = True
    while rest:
        if len(rest) == 1 or (single and ar(rest[0]) > 1.6 and len(rest) % 2 == 1): take = 1
        else: take = 2
        if take == 2 and len(rest) == 3 and all(ar(r) < 1.3 for r in rest): take = 3
        g, rest = rest[:take], rest[take:]; single = False
        duo = ' duo' if take > 1 and all(ar(s) < 1 for s in g) else ''
        out.append(f'<div class="rw{duo}">' + ''.join(shot(s[0], s[1], False, f'(max-width:760px) 100vw, {round(100*ar(s)/sum(map(ar,g)))}vw', f' style="--ar:{ar(s):.3f}"') for s in g) + '</div>')
    return '<div class="rows">' + ''.join(out) + '</div>'

for i, p in enumerate(P):
    nx = P[(i+1) % len(P)]
    f = [('Type', p['what'])] + ([('Style', 'Classic')] if p['id'] == 'family-apartment' else [('Place', p['place'])] if p.get('place') else [])
    if p.get('year'): f.append(('Year', p['year']))
    f += [('Status', p['status']), ('My work', ', '.join(p['scope']))] + ([('Together with', p['credit'])] if p.get('credit') else [])
    facts = '<dl class="facts">' + ''.join(f'<dt>{a}</dt><dd>{b}</dd>' for a, b in f) + '</dl>'
    vid = ''
    if p.get('video'): vid = f'<div class="rows" style="padding-top:var(--gap)"><div class="shot" style="cursor:default"><video src="/assets/img/{p["video"]}" muted loop playsinline controls preload="metadata" width="1280" height="720" aria-label="Walkthrough of the 3D model"></video></div></div>'
    pn = f'<section><div class="head"><h2>Look around</h2></div>{pano(p["pano"])}</section>' if p.get('pano') else ''
    ba = ''.join(f'<figure>{shot(k, f"{room}, {t.lower()}", False, "(max-width:760px) 100vw, 50vw", f" style=\"--ar:{META[k][0]/META[k][1]:.3f}\"")}<figcaption>{t}</figcaption></figure>' for old, new, room in p.get('before', []) for k, t in ((old, 'Before'), (new, 'Design')))
    if ba: ba = f'<section class="basec"><div class="head"><h2>Before and after</h2></div><div class="ba">{ba}</div></section>'
    body = f'''<div class="page sheet"><h1>{p['name'].replace(' - ', '&nbsp;- ')}</h1>{facts}</div>
<div class="cover">{shot(p['shots'][0][0], p['shots'][0][1], True)}</div>
<div class="about"><div class="txt">{''.join(f'<p>{t}</p>' for t in p['text'])}</div><ul>{''.join(f'<li>{t}</li>' for t in p['list'])}</ul></div>
{rows(p['shots'][1:]) if p['shots'][1:] else ''}{vid}{ba}{pn}
<div class="nextp"><a class="n" href="/projects/{nx['id']}/"><span class="lab">Next project</span>{nx['name']}</a><a class="link" href="/projects/">All projects</a></div>'''
    page(f'/projects/{p["id"]}/', f'{p["name"]}, {where(p).lower() if p["id"]=="family-apartment" else where(p)} | Alsamet Studio', p['text'][0], body, footer(f'a project like {p["name"]}.', 'Planning something like this?'), lb=True, og=f'{p["cover"]}.webp')

def pj(p, w, sizes='50vw'):
    return f'<a class="pj {w}" data-kind="{p["kind"]}{" built" if p.get("built") else ""}" href="/projects/{p["id"]}/"><div class="ph"{' style="--pos:' + p["pos"] + '"' if p.get("pos") else ""}>{img(p["cover"], p["name"] + ", " + where(p), f"(max-width:760px) 100vw, {sizes}")}</div><h3>{p["name"]}</h3><p>{where(p)}</p></a>'

# ---- collections: smaller work without a page of its own, each picture with the description from the old website
GEN = [('Shops and restaurants', [
  ('Flower shop', 'Interior design and renders for a flower shop.', '2019', ['g-flower-1']),
  ('Rose Bar sign', 'Shopfront sign in acrylic with LED light behind the letters.', '', ['g-rosebar','g-rosebar-2']),
  ('Small café', 'Proposals for a small café with outdoor seating, Saudi Arabia.', '2019', ['g-cafe-1','g-cafe-2']),
  ('Fast food restaurant', 'Two floors, designed to the client\'s requirements, Saudi Arabia.', '2018', ['g-fast-2','g-fast-3','g-fast-1']),
  ('Dates, perfume, baklava and honey shop', 'Designed to the client\'s needs and preferences, Malaysia.', '2018', ['g-dates']),
  ('Syrian arches', 'Islamic Syrian arches and light boxes for a restaurant, Malaysia.', '2018', ['g-arch-1','g-arch-2']),
  ('Organic shop and café', 'Shelves on one side, tables on the other.', '', ['g-organic']),
  ('Taiba', 'Counter and logo wall for a restaurant.', '', ['g-taiba']),
  ('Cosmetics and medical supplies', 'Shop with display columns, wall shelving and low gondolas.', '', ['g-supply-2','g-supply-1'])]),
 ('Homes and rooms', [
  ('Dark bedroom', 'Dark theme, masculine with a classic touch.', '2018', ['g-dark']),
  ('Hotel room', 'High-class hotel room design.', '2018', ['g-hotel']),
  ('Kitchen and living room', 'Designed by K Interior Design, rendered by me.', '2018', ['g-k-1','g-k-2']),
  ('French country bedroom', 'French country style. My own design.', '2018', ['g-french-1','g-french-2']),
  ('Room for a newborn', 'The parents\' bedroom divided into two sections for the new baby.', '2018', ['g-divide']),
  ('Bed for a newborn', 'Bed designed at the client\'s request, together with the wallpaper.', '2018', ['g-bed']),
  ('Urban industrial bedroom', 'Masculine, urban and industrial.', '2018', ['g-urban']),
  ('Blue living room', 'Masculine living room in leather and deep blue.', '2018', ['g-blue']),
  ('Dining room', 'Realistic rendering of a dining table.', '2018', ['g-dining-1','g-dining-2']),
  ('Kitchen on a tight budget', 'Relocating a kitchen with a very small budget, Malaysia.', '2018', ['g-budget-2','g-budget-1']),
  ('Kitchen and balcony', 'Proposals to relocate the kitchen and cover the balcony, Malaysia.', '2018', ['g-balcony-1','g-balcony-2']),
  ('Brown and beige bedroom', 'Soft browns, a crystal lamp and one long rug.', '', ['g-bedroom'])]),
 ('Outdoors', [
  ('Covering a pool', 'Three ideas to cover a pool. The client chose the middle one.', '2018', ['g-pool-1']),
  ('Palace fountain', 'The palace pool was not used for swimming, so I proposed a fountain to make the best of it.', '2018', ['g-fountain-1','g-fountain-2']),
  ('Brick facade', 'Render of an apartment building.', '', ['g-brick'])]),
 ('My own studies', [
  ('Cosy corner', 'A cosy atmosphere that shows the beauty of imperfection.', '2019', ['g-cosy']),
  ('Colours and materials', 'The joy of colours and materials. A study of natural light.', '2019', ['g-colour']),
  ('Modern meets classic', 'Mixing colours, and modern with classic, in one living room.', '2018', ['g-classic']),
  ('Modern kitchen', 'Exploring a new kind of lighting with the mood of a photograph.', '2018', ['g-kitchen']),
  ('Forest house', 'Exploring outdoor rendering.', '2018', ['g-forest']),
  ('Destroyed city', 'City scene, designed and rendered in 3D.', '2018', ['g-city']),
  ('Yellow sofa', 'Evening light on a dark slatted wall.', '', ['g-lounge']),
  ('Reading corner', 'One chair, one lamp and a concrete wall.', '', ['g-green']),
  ('Light and mood', 'The same kind of room by day, by night and by lamplight.', '', ['g-mood-1','g-mood-3','g-mood-2'])])]
KIO = [('Kiosks', [
  ('Zaitoun Food', 'Food kiosk in blue and gold with patterned tiles. The first picture shows it built.', '', ['k-zaitoun-1','k-zaitoun-2','k-zaitoun-3']),
  ('Berakat Madinah', 'Two kiosks for honey, dates and olive oil.', '', ['k-honey-1','k-honey-2']),
  ('Mr. Shawarma', 'Food kiosk with a kitchen, a counter and bar seats.', '', ['k-shawarma-1','k-shawarma-2']),
  ('Jewellery and perfume kiosk', 'Glass showcases on all sides.', '', ['k-jewel'])]),
 ('Display units and furniture', [
  ('NUR displays', 'A family of shelves and a counter for one brand.', '', ['k-nur-1','k-nur-3','k-nur-2','k-nur-4','k-nur-5']),
  ('Drone stand', 'Display stand for a drone, with light strips along the base.', '', ['k-drone']),
  ('Workstation', 'Desk for four people with shelves and screens.', '', ['k-desk'])])]
COLS = [('general', 'General projects', 'Shops, homes and studies', 'g-flower-1', 'food shop home', 'Smaller projects and studies from earlier years. Some were made for clients and design companies, others I made for myself to experiment with 3ds Max.', GEN),
 ('kiosks', 'Kiosks and Display Units', 'Shopping malls, Malaysia', 'k-honey-2', 'shop food', 'Kiosks are everywhere in Malaysian shopping malls. These are some I designed for different clients, along with displays that present a brand or its products.', KIO)]
COLCARD = []
for (cid, name, sub, cov, kind, lead, groups), w in zip(COLS, ('w7', 'w5')):
    n = sum(len(g) for _, g in groups)
    COLCARD.append(f'<a class="pj {w}" data-kind="{kind}" href="/projects/{cid}/"><div class="ph">{img(cov, name, f"(max-width:760px) 100vw, 50vw")}</div><h3>{name}</h3><p>{sub}</p></a>')
    item = lambda t, d, y, ims: item0(t, d, y, ims) if len(ims) != 2 or META[ims[1]][0] >= META[ims[1]][1] else item0(t, d, y, ims).replace('class="gi"', 'class="gi side"')
    item0 = lambda t, d, y, ims: f'<figure class="gi">{"".join(shot(k, f"{t}. {d}", False, "(max-width:760px) 100vw, 46vw", f" style=\"--ar:{META[k][0]/META[k][1]:.3f}\"") if j == 0 else "" for j, k in enumerate(ims))}' + (f'<div class="more">{"".join(shot(k, f"{t}. {d}", False, "(max-width:760px) 50vw, 23vw", f" style=\"--ar:{META[k][0]/META[k][1]:.3f}\"") for k in ims[1:])}</div>' if len(ims) > 1 else '') + f'<figcaption><h3>{t}</h3><p>{d}{f" {y}." if y else ""}</p></figcaption></figure>'
    other = COLS[1] if cid == 'general' else COLS[0]
    body = f'''<div class="page"><h1>{name}</h1><p class="lead">{lead}</p></div>
{''.join(f'<section class="gsec"><h2>{t}</h2><div class="gg">{"".join(item(*g) for g in gs)}</div></section>' for t, gs in groups)}
<div class="nextp"><a class="n" href="/projects/{other[0]}/"><span class="lab">Next</span>{other[1]}</a><a class="link" href="/projects/">All projects</a></div>'''
    page(f'/projects/{cid}/', f'{name} | Alsamet Studio', lead, body, footer('a project.', 'Planning something like this?'), lb=True, og=f'{cov}.webp')

KINDS = [('all','All'),('food','Restaurants and cafés'),('shop','Shops'),('office','Offices'),('home','Homes'),('built','Built')]
W = ['w7','w5','w5','w7','w7','w5','w5','w7','w4','w4','w4','w7','w5','w5','w7','w7','w5','w4','w4','w4']
page('/projects/', 'Projects | Alsamet Studio', 'Restaurants, cafés, shops, offices and homes designed by Ahmed Alsamet in the Netherlands, Malaysia and Saudi Arabia.',
 f'''<div class="page"><h1>Projects</h1><p class="lead">Restaurants, shops, offices and homes in the Netherlands, Malaysia and Saudi Arabia. The newest work comes first.</p>
<div class="filters" role="group" aria-label="Filter projects">{''.join(f'<button type="button" class="chip" aria-pressed="{str(k=="all").lower()}" data-f="{k}">{t}</button>' for k,t in KINDS)}</div></div>
<section class="list"><div class="pair">{''.join(pj(p, W[i], '58vw' if W[i] in ('w7','w8') else '42vw') for i,p in enumerate(P))}{''.join(COLCARD)}</div></section>''')

# ------------------------------------------------------------------ home
ld = '<script type="application/ld+json">' + json.dumps({"@context":"https://schema.org","@type":"Person","name":"Ahmed Alsamet","url":SITE,"image":SITE+"/assets/img/og.jpg","email":"info@alsametstudios.com","jobTitle":"Interior designer and photographer"}) + '</script>'

SIX = [('/projects/', 'qleven-10', 'Interior', 'Layout, 3D and construction drawings. Shown: Qleven, Utrecht.', ''),
 ('/identity/', 'id-yemen-palace', 'Name and logo', 'An identity the room can grow from. Shown: Yemen Palace.', 'fit'),
 ('/identity/', 'id-aldar-menu', 'Menu', 'Designed and laid out, ready for print. Shown: Aldar Lounge.', ''),
 ('/projects/qleven/', 'dot-emblem', 'Signs and wall pieces', 'Drawn and made for one spot. Shown: the bar front of Qleven.', ''),
 ('https://yemenpalace.nl/', 'food-2', 'Website and QR menu', 'Your dishes on every phone at the table. See yemenpalace.nl.', ''),
 ('/projects/kiosks/', 'k-zaitoun-1', 'Kiosks and displays', 'From the drawing to opening day. Shown: Zaitoun Food, Malaysia.', '')]

home = f'''<div class="hero">
  <div class="say"><h1>I design the room, and photograph the life in it.</h1>
  <div><p class="lead">I am Ahmed Alsamet. I design the inside of restaurants, shops, offices and homes, and I photograph people, places and food.</p></div></div>
  <div class="two">
    <a href="/projects/"><div class="ph"><img src="/assets/img/room.webp" width="1672" height="941" alt="Restaurant wall with timber ceiling, relief panels of Yemeni landmarks and coloured qamariya windows, design render" fetchpriority="high"></div><h2>Interior design</h2><p>Layout, 3D and construction drawings. Shown: Diwan Al-Yemen, a proposal for Amsterdam.</p></a>
    <a href="/photography/"><div class="ph">{cover('home', HOME_PHOTO, '(max-width:760px) 100vw, 38vw')}</div><h2>Photography</h2><p>People, studio, events, streets, food, products and views from above.</p></a>
  </div>
</div>

<section><div class="head"><h2>On the drawing board now</h2><p class="lead">Work in progress in the Netherlands and Malaysia. <a class="link" href="/projects/">See all projects</a></p></div>
<div class="pair">{pj(BY['qleven'],'w7','58vw')}{pj(BY['jamrah'],'w5','42vw')}{pj(BY['nur-mart-market'],'w5','42vw')}{pj(BY['nur-food-office'],'w7','58vw')}</div></section>

<section><div class="head"><h2>Built and open</h2><p class="lead">Photographs of finished projects in Malaysia.</p></div>
<div class="pair">{pj(BY['aldar-lounge'],'w7','58vw')}{pj(BY['nur-mart-store'],'w5','42vw')}</div></section>

<section class="night"><div class="head"><h2>Opening a restaurant?</h2><p class="lead">Take one part or all six. When one designer does them together, the sign, the menu and the room look like one place.</p></div>
<div class="six">{''.join(f'<a href="{h}">{img(n, t, "(max-width:760px) 50vw, 33vw", cls=c)}<h3>{t}</h3><p>{d}</p></a>' for h,n,t,d,c in SIX)}</div></section>

<section><div class="head"><h2>Stand in the room before it exists</h2><p class="lead">A 360° view lets you look around the design in your browser, before anything is built.</p></div>
{pano('apartment-living', ['apartment-living','majlis-villa','suite-bungalow','apartment-family'])}</section>
<section><div class="head"><h2>I also build the software</h2><p class="lead">Stock systems with RFID, apps for shops and dashboards for restaurants. <a class="link" href="/digital/">See all digital work</a></p></div>
</section>
<div class="onhome">{digital.bands(digital.SOL[:3], "h3")}</div>
<section class="tint photos"><div class="head"><h2>Through the lens</h2><p class="lead">Portraits, events, streets, food and products. <a class="link" href="/photography/">See all photography</a></p></div>
{strip(HOME_STRIP)}</section>

<section class="soon"><p>Side projects</p><a href="/yamanat/"><img src="/assets/logo/yamanat-latin.svg" width="108" height="16" alt="Yamanat"></a><span><img src="/assets/logo/tiala.svg" width="80" height="23" alt="Tiala">soon</span><span><img src="/assets/logo/dot.svg" width="49" height="25" alt="Dot">soon</span></section>'''
page('/', 'Alsamet Studio | Interior design and photography', 'Interior design for restaurants, shops, offices and homes, and photography of people, places and food. By Ahmed Alsamet.', home, ld=ld + f'<script defer src="/assets/lines.js?v={V}"></script>')

# ------------------------------------------------------------------ identity
ID = [('Qleven','Café and brunch, Utrecht','Logo and emblem',[('id-qleven','Qleven logo'),('qleven-9','The emblem in brass on the bar front')]),
 ('Yemen Palace','Restaurant, The Hague','Logo, website and digital menu. Live at <a class="link" href="https://yemenpalace.nl/">yemenpalace.nl</a>',[('id-yemen-palace','Yemen Palace logo')]),
 ('Aldar Lounge','Restaurant and lounge, Malaysia','Logo and printed menu, designed with the interior',[('id-aldar','Aldar Lounge logo'),('id-aldar-menu','Aldar Lounge printed menu')]),
 ('Kheir Hadramawt','Hadrami restaurant, Malaysia','Menu and street sign, designed with the interior',[('id-kheir-menu','Menu cover'),('id-kheir-menu2','Menu, appetizers')]),
 ('Emar Reconstruction','Reconstruction company','Logo',[('id-emaar-1','Logo on a glass front, mockup'),('id-emaar-2','Logo on paper, mockup')]),
 ('Zain','Arabic restaurant','Printed menu',[('id-zain-1','Zain menu, dishes'),('id-zain-2','Zain menu, drinks and back')]),
 ('Elysian Eleganza','Fashion label','Logo, shopping bag, hang tag and woven label',[('id-elysian-bag','Shopping bag'),('id-elysian-tag','Hang tag'),('id-elysian-label','Woven label')]),
 ('Mocha and Mr. Shawarma','Food and coffee brands','Packaging',[('id-mocha','Coffee pouch and cup'),('id-shawarma','Takeaway box')])]
def idblock(n,w,s,sh):
    return f'<section><div class="head"><h2>{n}</h2><p class="lead">{w}. {s}.</p></div>{rows2(sh)}</section>'
def rows2(sh):
    ar = lambda s: META[s[0]][0]/META[s[0]][1]
    return '<div class="rw{}">'.format(' duo' if all(ar(s)<1.15 for s in sh) else '') + ''.join(shot(s[0], s[1], False, '(max-width:760px) 100vw, 50vw', f' style="--ar:{ar(s):.3f}{";background:#FBF6EE;padding:0" if s[0]!="id-yemen-palace" else ";--ar:2.9"}"') for s in sh) + '</div>'
FOOD = [('food-1','Mixed grill, for Babel'),('food-3','Burger and fries, for Babel'),('food-4','Turkish coffee'),('food-5','Mocktail'),('food-6','Kunafa'),('food-7','Fresh juice')]
body = f'''<div class="page"><h1>Brand identity and menus</h1><p class="lead">Logos, menus, packaging and websites, often for the same restaurants whose rooms I design. When the brand comes first, it tells the room what to be.</p></div>
{''.join(idblock(*x) for x in ID)}'''
page('/identity/', 'Brand identity and menus | Alsamet Studio', 'Logos, menus, packaging, websites and food photography for restaurants, cafés and shops.', body, footer('a logo or menu.', 'Need a name, a logo or a menu?'), lb=True, og='id-aldar.webp')

# ------------------------------------------------------------------ 360
body = f'''<div class="page"><h1>Look around</h1><p class="lead">Drag the picture to turn. These are rooms I designed, seen from the middle, and a few views from the air.</p></div>
<section style="padding-top:clamp(28px,3vw,52px)">{pano('arches', ['arches','kheir','majlis-villa','suite-bungalow','nur-office','apartment-living','apartment-family','bedroom','lake','dusk','kuala-lumpur'])}</section>
<section><div class="head"><h2>Get your own room like this</h2><p class="lead">A design I draw in 3D can become a 360° view like these. It opens in the browser, on a phone or a computer.</p></div></section>'''
page('/360/', '360° room views | Alsamet Studio', 'Stand in the middle of rooms designed by Ahmed Alsamet and look around in 360 degrees.', body, footer('a 360 view of my space.', 'Want to stand in yours?'))

# ------------------------------------------------------------------ studio
STEPS = [('I measure','A visit, a survey and an honest talk about budget and dates.'),('I plan','Where people walk, sit, order and work, before any style.'),
 ('You step inside','Renders, a 360° view and a 3D layout where you can move the furniture yourself.'),('I draw','Floors, ceilings, light, power, water and air, clear enough for any contractor.'),
 ('I finish','The signs, wall pieces and small details that belong to the room.')]
# history: (picture or video, size of the video, date, what it shows)
PAST = [[('h-desk',0,'May 2020','At my desk'),('h-materials',0,'July 2020','Choosing fabrics and colours with a client'),('h-bottles',(960, 540),'February 2021','Behind a product shoot, in time-lapse')],
 [('h-degree',0,'May 2021','My bachelor’s degree in interior architecture, Limkokwing University'),('h-greenscreen',(720, 618),'June 2021','A shoot in front of a green screen'),('h-foodset',(720, 720),'November 2021','Behind a food shoot')]]
MORE = [[('h-meeting',0,'','In a meeting with clients'),('h-racing',0,'','With the racing team at the track')],[('h-drone',0,'','A 360° camera on a drone'),('h-editing',0,'','My editing desk')]]
def past(n, size, date, what):
    w, h = size or META[n]
    med = f'<div class="shot" style="cursor:default"><video src="/assets/img/{n}.mp4" poster="/assets/img/{n}.jpg" muted loop playsinline controls preload="none" width="{w}" height="{h}" aria-label="{e(what)}"></video></div>' if size else shot(n, what, False, f'(max-width:760px) 100vw, {round(33*w/h)}vw')
    return f'<figure class="{"half" if w < h else ""}" style="--ar:{w/h:.3f}">{med}<figcaption>{f"<h3>{date}</h3>" if date else ""}<p>{what}</p></figcaption></figure>'
album = lambda rs: ''.join(f'<div class="past">{"".join(past(*x) for x in r)}</div>' for r in rs)
HIST = f'''<section id="history"><div class="head"><h2>Along the way</h2><p class="lead">Clients, shoots and my degree, 2020 and 2021.</p></div>{album(PAST)}</section>
<section class="more-past"><h2>With clients and crews</h2>{album(MORE)}</section>'''
body = f'''<div class="page sheet"><h1>From the plan to the last detail</h1><p class="lead" style="margin:0">I design rooms, and I photograph people, places and food.</p></div>
<section><div class="head"><h2>How a project runs</h2></div>
<ol class="steps">{''.join(f'<li><h3>{a}</h3><p>{b}</p></li>' for a,b in STEPS)}</ol></section>
<section class="tint"><div class="split"><img src="/assets/img/desk.webp" width="1402" height="1122" loading="lazy" alt="Floor plan, material samples and a render on a table"><div><h2 style="margin-bottom:24px">Ahmed Alsamet</h2><div class="lead" style="color:var(--ink)"><p>Interior designer and photographer. A graduate of Limkokwing University of Creative Technology, with more than ten years of work on restaurants, shops, offices and homes in Malaysia, Saudi Arabia and the Netherlands.</p><p>The carved plaster and coloured windows of Yemen, his home country, keep showing up in the work. Sometimes as a whole wall, sometimes as one line on a door.</p></div></div></div></section>
{HIST}'''
page('/studio/', 'About Ahmed Alsamet', 'Ahmed Alsamet is an interior designer and photographer with more than ten years of work on restaurants, shops, offices and homes.', body, lb=True)

# ------------------------------------------------------------------ brands
fig = lambda c,n,t,d,s='33vw': f'<figure class="{c}">{img(n,t,f"(max-width:760px) 100vw, {s}")}<h3>{t}</h3>{f"<p>{d}</p>" if d else ""}</figure>'

def soon(path, name, logo, w, h, line, style):
    body = f'''<div class="bhero alone"><div><div class="lg"><img src="/assets/logo/{logo}" width="{w}" height="{h}" alt="{name}"></div><h1>Coming soon</h1><p class="lead">{line}</p>
<div class="acts"><a class="btn" href="{wa(f"Hi! I have a question about {name}: ")}">{WA}Ask me on WhatsApp</a><a class="link" href="/">Back to the website</a></div></div></div>'''
    page(path, f'{name}, coming soon | Alsamet Studio', line, body, cls='brandpage', style=style)
soon('/tiala/', 'Tiala', 'tiala-light.svg', 230, 66, 'Personal gifts and small decor, made for one person at a time.', '--bg:#6B1D2F;--fg:#F6F0E6;--b1:#E07A3F;--b2:#2A0A12')
soon('/dot/', 'Dot', 'dot-full.svg', 210, 134, 'Wall art, relief and signs, made to fit one place.', '--bg:#F2EFE9;--fg:#141414;--b1:#E8502E;--b2:#1a0803')


Q = [('w3 tall half','q-mihrab','Mihrab of Light','محراب النور','32 × 53 cm'),('w5 tall','q-moonflower','Moonflower','زهرة القمر','62 × 34 cm'),('w4 tall','q-orbit','Orbit of Light','مدار الضياء','72 × 40 cm')]
body = f'''<div class="bhero"><div><div class="lg"><img src="/assets/logo/yamanat-emblem.webp" width="150" height="150" alt=""><img src="/assets/logo/yamanat-word-light.svg" width="250" height="46" alt="Yamanat, cultural design house"></div><h1>Past details, modern spirit</h1><p class="ar" lang="ar">تفاصيل الماضي، روح الحاضر</p>
<p class="lead">A qamariya is the coloured window above a Yemeni window. By day it paints the floor, by night it glows on the street. It is cast at a size that hangs on your wall.</p>
<div class="acts"><a class="btn" href="{wa('Hi Yamanat! I would like to know more about the qamariya ')}">{WA}Ask about a piece</a></div></div>
<figure>{img('yamanat-4','Qamariya windows glowing above a seating corner','(max-width:760px) 100vw, 52vw',True)}</figure></div>
<section><div class="head"><h2>The qamariya collection</h2><p class="lead">Four original Yemeni patterns, unchanged. Choose coloured glass, or leave the openings clear for a quieter wall.</p></div>
<div class="qs">{''.join(f'<figure style="--ar:{META[n][0]/META[n][1]:.3f}">{img(n,t,"(max-width:760px) 100vw, 40vw")}<h3>{t}</h3><p><span lang="ar">{a}</span>, {s}</p></figure>' for c,n,t,a,s in Q)}</div>
<div class="tl" style="margin-top:clamp(30px,3.2vw,54px)"><figure style="grid-column:1/-1">{img('q-band','Garden Band','100vw')}<h3>Garden Band</h3><p><span lang="ar">حزام البستان</span>, a solid border without glass, painted or plain</p></figure></div></section>
<section class="tint"><div class="head"><h2>How it is made</h2></div><div class="spec"><div><h3>Cast</h3><p>Fine gypsum with fibre inside, poured the way it is done in Yemen.</p></div><div><h3>Coloured</h3><p>Each opening gets its own piece of coloured glass.</p></div><div><h3>Seven days</h3><p>Two to cast, two to dry, two for the glass and one to finish. A pattern of your own takes one more week, from five pieces.</p></div></div></section>
<section><div class="head"><h2>Next from Yamanat</h2><p class="lead">Designs in development. Send a message if you want to be first.</p></div>
<div class="tl">{fig('w7','yamanat-relief','Yemen in relief','Bab al-Yemen, Shibam, Marib and Aden on one wall.','58vw')}{fig('w5','yamanat-magnet','Relief magnets','The same landmarks, small enough for a fridge or a gift.','42vw')}</div></section>'''
page('/yamanat/', 'Yamanat, cultural design house | Alsamet Studio', 'Qamariya windows and Yemeni design pieces by Yamanat, cast in gypsum and set with coloured glass.', body, footer('a Yamanat piece.', 'Where would you hang it?', 'Message Yamanat'), cls='brandpage', style='--bg:#4A2015;--fg:#F9EDD6;--b1:#D09C3B;--b2:#2a1008', og='yamanat-4.webp')

# ------------------------------------------------------------------ digital solutions
DLD = f'\n<link rel="stylesheet" href="/assets/digital.css?v={V}"><script defer src="/assets/lines.js?v={V}"></script>'
DASK = ('an app or a system.', 'What should your system do?')
page('/digital/', 'Digital solutions | Alsamet Studio', 'Stockroom management with RFID, ordering and delivery apps, restaurant dashboards and more. Systems designed and built by Ahmed Alsamet.', digital.index(), footer(*DASK), og='/assets/digital/cover-digital.jpg', ld=DLD)
for k, x in enumerate(digital.SOL):
    page(f'/digital/{x[1]}/', f'{x[2]} | Alsamet Studio', x[4], digital.solution(k), footer(*DASK), og='/assets/digital/cover-digital.jpg', ld=DLD + f'<script defer src="/assets/digital.js?v={V}"></script>')

# ------------------------------------------------------------------ admin (Arabic, only for Ahmed's Google account)
(ROOT/'admin').mkdir(exist_ok=True)
(ROOT/'admin/photos.json').write_text(json.dumps([{'id': c['id'], 'cover': pid(*THUMB[c['id']]), 'sets': [[t, [pid(k, i) for i in PH[k]]] for t, k in c['series']]} for c in CATS] + [{'id': 'home', 'cover': pid(*HOME_PHOTO)}]))
(ROOT/'admin/index.html').write_text((ROOT/'_build/admin.html').read_text().replace('{V}', V).replace('{LB}', LB))

# ------------------------------------------------------------------ 404, sitemap, robots
nf = f'''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Page not found | Alsamet Studio</title><meta name="robots" content="noindex">
<script>if(/^\\/h2[o0](\\/|$)/i.test(location.pathname))location.replace('/h20/');else if(/^\\/nl\\/(?!404)/.test(location.pathname))location.replace('/nl/404/')</script>
<link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="/assets/site.css?v={V}"><script defer src="/assets/site.js?v={V}"></script></head>
<body>{header('/404')}<main id="main"><div class="page"><h1>This page has moved out</h1><p class="lead">The address may be from our old website. The projects are all still here.</p><p style="margin-top:28px"><a class="btn" href="/projects/">See the projects</a></p></div></main>{footer()}</body></html>'''
en, nl = both('/', nf); (ROOT/'404.html').write_text(en); (ROOT/'nl/404').mkdir(parents=True, exist_ok=True); (ROOT/'nl/404/index.html').write_text(nl)
(ROOT/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(f'<url><loc>{SITE}{l}{p}</loc></url>\n' for p in sorted(PAGES) for l in ('', '/nl')) + '</urlset>\n')
(ROOT/'robots.txt').write_text(f'User-agent: *\nAllow: /\nDisallow: /_build/\nDisallow: /admin/\nSitemap: {SITE}/sitemap.xml\n')
(ROOT/'workshop').mkdir(exist_ok=True)
(ROOT/'workshop/index.html').write_text('<!doctype html><meta charset="utf-8"><title>Alsamet Studio</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=/">')
print(len(PAGES), 'pages in 2 languages')
if i18n.missing: print('NOT TRANSLATED:', *sorted(i18n.missing), sep='\n  ')
