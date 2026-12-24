"""The /digital/ page: one horizontal line per project. Words are here, the live interfaces are in assets/digital.js."""
# (id, name, one line, [(kind, what, caption)])   kind: app = live interface, photo = picture, clip = video
LINES = [
 ('azaria', 'Azaria', 'Shop storage with RFID: a watch, an app and a floor plan that share one stock.', [
   ('photo', 'azaria-wrist', 'Take the box, the watch keeps count'),
   ('app', 'watch', 'Press Scan and read the tag'),
   ('app', 'app', 'The white line is the stock level. Tap a product'),
   ('app', 'map', 'Tap a product, the route shows the shelf'),
   ('app', 'plan', 'Drag the readers until every shelf is covered'),
   ('clip', 'maker', 'My own footage: wiring the first reader, 2025'),
   ('photo', 'azaria-shelf', 'Shelves, boxes, tags and readers in one design')]),
 ('zadco', 'Zadco', 'Arab and Turkish groceries, delivered. An app for the customer and one for the shop, in development.', [
   ('app', 'zadco', 'Order on the first phone, accept on the second. Four languages'),
   ('photo', 'zadco-hand', 'In the shop')]),
 ('palace', 'Yemen Palace', 'A website, a digital menu and a management dashboard for a restaurant.', [
   ('app', 'dash', 'Dashboard design with sample numbers. Tap a table'),
   ('app', 'site', 'Live at yemenpalace.nl, with dishes in 3D'),
   ('photo', 'palace-tablet', 'On the counter during service')]),
 ('match', 'MatchingApp', 'An Android app that finds every newcomer a buddy.', [
   ('app', 'match', 'Press Match everyone, or tap two people'),
   ('photo', 'match-meet', 'Where a good match ends up')]),
 ('editor', '3D Editor', 'Type a name, get a file for the 3D printer. Arabic and Latin.', [
   ('app', 'name', 'Type your name and drag to turn it'),
   ('app', 'editor', 'The real editor, with an Arabic name')]),
 ('nova', 'NOVA', 'A desk robot with moods: my electronics, my 3D print, my software.', [
   ('app', 'nova', 'He looks at you. Pick a mood'),
   ('photo', 'nova', 'Design render of the body')]),
]
L = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>'
R = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>'
def body(V):
    A = '/assets/digital/'
    out = ''
    for i, name, line, items in LINES:
        t = ''
        for kind, what, cap in items:
            if kind == 'photo': inner = f'<img src="{A}{what}.webp" alt="{cap}" loading="lazy" decoding="async">'
            elif kind == 'clip': inner = f'<video src="{A}{what}.mp4" poster="{A}{what}.webp" muted loop playsinline preload="none" aria-label="{cap}"></video>'
            else: inner = ''
            t += f'<figure class="it-{what} k-{kind}"><div class="pn"{f" data-app={what}" if kind == "app" else ""}>{inner}</div><figcaption>{cap}</figcaption></figure>'
        out += f'''<article class="row1" id="{i}"><header><h2>{name}</h2><p>{line}</p><div class="ar2"><button type="button" data-go="-1" aria-label="Back" disabled>{L}</button><button type="button" data-go="1" aria-label="Further">{R}</button></div></header><div class="trk" tabindex="0" role="group" aria-label="{name}">{t}</div></article>'''
    return f'''<div class="dg"><h1>Digital</h1><p class="lead">I also build the software: stock systems, shop apps, dashboards and one robot. Swipe a line. Everything on it works.</p></div>
{out}
<p class="dg-note">Names, stock and numbers in the interfaces are samples. Product photos are generated images. The video, the website and the editor are real.</p>'''
def teaser():
    A = '/assets/digital/'
    return ''.join(f'<a href="/digital/#{i}"><img src="{A}{p}.webp" width="2200" height="1238" loading="lazy" alt=""><b>{n}</b></a>' for i, p, n in (('azaria', 'azaria-wrist', 'Stock with RFID'), ('zadco', 'zadco-hand', 'Shop apps'), ('palace', 'palace-tablet', 'Dashboards')))
