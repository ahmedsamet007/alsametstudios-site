"""Digital solutions. /digital/ lists the systems as gradient lines with an explanation; every line opens its own page with everything in it.
Words are here, the live interfaces are in assets/digital.js."""
# id, path, solution, project, explanation, parts, [(kind, what, title, text)]   kind: app = live interface, photo, clip = video
SOL = [
 ('azaria', 'stockroom', 'Stockroom management', 'Azaria',
  'Every box carries an RFID tag. Readers above the shelves and a watch on the wrist know what is in stock, on which shelf it is and what is running out.',
  [('tag', 'RFID tags'), ('reader', 'Shelf readers'), ('watch', 'Smartwatch'), ('phone', 'Stock app'), ('plan', 'Floor planner')], [
   ('app', 'app', 'The stock app', 'The white line in every photo is the stock level. Open a product and change the count: the map changes with it.'),
   ('app', 'map', 'Find any product', 'Tap a product or a shelf. The reader hears the tag and the route runs from the door to the box.'),
   ('app', 'watch', 'The watch', 'Come near a box and the watch says what it is and how many are left. Press Scan.'),
   ('photo', 'azaria-wrist', 'Both hands free', 'No scanner to hold and no list to print.'),
   ('app', 'plan', 'The floor planner', 'Draw the shop and place the readers. Drag the circles, and add readers until every shelf is covered.'),
   ('clip', 'maker', 'The first reader', 'My own footage from 2025: wiring the RFID reader by hand.'),
   ('photo', 'azaria-shelf', 'The storage itself', 'Shelves, boxes, tags and readers are planned together, so the system fits the room.')]),
 ('zadco', 'ordering', 'Ordering and delivery', 'Zadco',
  'Customers order from the shop around the corner. The shop accepts and packs, the courier brings it, and every step shows live on both phones, in four languages.',
  [('phone', 'Customer app'), ('shop', 'Shop app'), ('pin', 'Live status'), ('globe', 'Four languages')], [
   ('app', 'zadco', 'One order, two phones', 'Fill the bag and place the order, then accept it on the shop phone. Switch to Arabic and everything turns to right to left.'),
   ('photo', 'zadco-hand', 'Made for small shops', 'Zadco brings Arab and Turkish groceries online in the Netherlands. In development now.')]),
 ('palace', 'restaurant', 'Restaurant management', 'Yemen Palace',
  'The whole evening on one screen: which tables are taken, what the kitchen is cooking and which hour gets busy. Guests get a website and a digital menu.',
  [('dash', 'Dashboard'), ('table', 'Table plan'), ('qr', 'Digital menu'), ('web', 'Website')], [
   ('app', 'dash', 'The dashboard', 'Tap a table to see its order. This is my dashboard design for restaurants, with sample numbers.'),
   ('photo', 'palace-tablet', 'On the counter', 'Dark, calm and readable from a step away.'),
   ('app', 'site', 'The website', 'Live at yemenpalace.nl in English, Dutch and Arabic, with real 3D scans of the dishes.')]),
 ('match', 'matching', 'People matching', 'MatchingApp',
  'Brings newcomers and volunteers together. The app compares languages, hobbies and distance, suggests the best pairs and tells you why they fit.',
  [('phone', 'Android app'), ('heart', 'Match score'), ('swap', 'Swap pairs')], [
   ('app', 'match', 'Find everyone a buddy', 'Press Match everyone, or tap two people to connect them yourself. Tap a score to see the reason.'),
   ('photo', 'match-meet', 'Where it ends', 'A good match counts when two people sit down at one table.')]),
 ('editor', '3d-editor', 'Design for 3D printing', '3D Editor',
  'Type a name in Arabic or Latin and it becomes a standing 3D object. The editor stretches the letters, checks the size and saves a file for the printer.',
  [('web', 'Browser editor'), ('type', 'Arabic lettering'), ('ruler', 'Size check'), ('file', 'Print file')], [
   ('app', 'name', 'Try it', 'Type your name, pick a colour and drag to turn it.'),
   ('app', 'editor', 'The real editor', 'This is the tool I built and use, with an Arabic name on the plate.')]),
 ('nova', 'nova', 'Smart devices', 'NOVA',
  'Hardware with a character. NOVA is a desk robot that sees you, reacts and shows how he feels, with electronics, body and software made by me.',
  [('chip', 'Electronics'), ('cube', '3D-printed body'), ('code', 'Own software'), ('phone', 'Phone control')], [
   ('app', 'nova', 'Say hello', 'He looks at you. Pick a mood.'),
   ('photo', 'nova', 'The body', 'Two boxes, two ears, one character. This is the design render, the prototype is on my desk.')]),
]
from drawings import drawing, icon
def chips(parts): return '<span class="parts">' + ''.join(f'<span>{icon(k)}<b>{n}</b></span>' for k, n in parts) + '</span>'
GO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>'
BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5m6-6-6 6 6 6"/></svg>'
def bands(items, tag='h2'):
    return '<div class="bands">' + ''.join(f'<a class="band2 g-{i}" data-lines="{i}" href="/digital/{p}/" style="view-transition-name:b-{i}"><{tag}>{t}</{tag}>{drawing(i)}<div><p>{x}</p>{chips(parts)}</div><span class="go2">{GO}</span></a>' for i, p, t, n, x, parts, _ in items) + '</div>'
def index():
    return f'''<div class="dg"><h1>Digital solutions</h1><p class="lead">Systems I design and build, from the first drawing to the working app. Open one and use it.</p></div>
{bands(SOL)}'''
def solution(k):
    i, p, t, n, x, parts, items = SOL[k]
    A, out = '/assets/digital/', ''
    for kind, what, h, d in items:
        if kind == 'photo': inner = f'<img src="{A}{what}.webp" alt="{h}" loading="lazy" decoding="async">'
        elif kind == 'clip': inner = f'<video src="{A}{what}.mp4" poster="{A}{what}.webp" muted loop playsinline preload="none" aria-label="{h}"></video>'
        else: inner = ''
        out += f'<figure class="it-{what} k-{kind}"><div class="pn"{f" data-app={what}" if kind == "app" else ""}>{inner}</div><figcaption><h2>{h}</h2><p>{d}</p></figcaption></figure>'
    return f'''<div class="sol g-{i}" data-lines="{i}" style="view-transition-name:b-{i}"><a class="bk2" href="/digital/">{BACK}Digital solutions</a><h1>{t}</h1><div class="ex"><p>{x}</p><dl><div><dt>Project</dt><dd>{n}</dd></div><div><dt>Inside</dt><dd>{chips(parts)}</dd></div></dl></div></div>
<div class="all2">{out}</div>
<p class="dg-note">Names, stock and numbers in the interfaces are samples. The photos of products in use are generated images.</p>
<div class="nx"><h2>More systems</h2>{bands([SOL[(k + 1) % 6], SOL[(k + 2) % 6]], 'h3')}</div>'''
