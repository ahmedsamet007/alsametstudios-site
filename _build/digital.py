"""The /digital/ page: a building with six rooms, one project per room. Words are here, the live interfaces are in assets/digital.js."""
ROOMS = [
 ('azaria', 'Azaria', 'Stock that knows its place', 'Stockroom', [
   ('Find it', 'map', 'Ask for a ring, and the shelf answers', 'Every box carries an RFID tag, readers above the shelves hear it. Tap a product or a shelf and follow the route from the door.'),
   ('On the wrist', 'watch', 'The stockroom on your wrist', 'I built a wearable RFID reader so both hands stay free: come near a box and the watch says what it is and how many are left. Press Scan.'),
   ('The app', 'app', 'A stock app you can read at a glance', 'The water line in every photo is the stock level. Open a product, change the count, and the map and the watch change with it.'),
   ('Reader plan', 'plan', 'Draw the shop, then place the readers', 'My layout planner shows which shelves a reader can hear. Drag the green circles, and add readers until every shelf is covered.'),
   ('In use', 'photo:azaria-wrist', 'Take the box, the count follows', 'No scanner to hold and no list to print. The box, the tag and the watch do the work.'),
   ('My bench', 'maker', 'The first reader, made by hand', 'My own footage from 2025: wiring the RFID reader and the small computer that reads it, before it became a watch.'),
   ('The stockroom', 'photo:azaria-shelf', 'Storage and software, drawn together', 'Shelf sizes, box sizes, tags and readers belong in one drawing. That is the part an interior designer can add to a stock system.')]),
 ('zadco', 'Zadco', 'The corner shop, delivered', 'Grocery shop', [
   ('Order', 'zadco', 'Two phones, one order', 'Zadco brings Arab and Turkish groceries online in the Netherlands. Fill the bag on the left, then accept the order on the right. Four languages, Arabic from right to left.'),
   ('In the shop', 'photo:zadco-hand', 'Made for the shop around the corner', 'A customer app and a shop app, designed together. In development now.')]),
 ('palace', 'Yemen Palace', 'A restaurant, front and back', 'Restaurant', [
   ('Dashboard', 'dash', 'The whole evening on one screen', 'Tables, kitchen and the hour ahead. Tap a table to see its order. This is a management dashboard I designed for restaurants, with sample numbers.'),
   ('Website', 'site', 'Live at yemenpalace.nl', 'Website and digital menu for Yemen Palace in The Hague, in English, Dutch and Arabic. The dishes are real 3D scans you can turn.'),
   ('On the counter', 'photo:palace-tablet', 'Calm in a busy service', 'Dark, warm and large enough to read from a step away.')]),
 ('match', 'MatchingApp', 'Who should meet whom', 'Community room', [
   ('Match', 'match', 'Find everyone a buddy', 'An Android app that pairs newcomers with volunteers. It compares languages, hobbies and distance. Press Match everyone, or tap two people to connect them yourself.'),
   ('The meeting', 'photo:match-meet', 'The app ends where the coffee starts', 'A good match on the screen is only useful when two people sit down at one table.')]),
 ('editor', '3D Editor', 'A name becomes an object', 'Workshop', [
   ('Try it', 'name', 'Type a name, turn it around', 'A small taste of my 3D editor. Arabic works too. Drag to turn it.'),
   ('The editor', 'editor', 'From a name to a file for the printer', 'I built this editor for standing names in Arabic and Latin. It stretches the joins between letters, checks the size and saves a file that is ready to print.')]),
 ('nova', 'NOVA', 'A robot with feelings', 'Study', [
   ('Say hello', 'nova', 'He only has eyes, and that is enough', 'NOVA is my desk companion: electronics, 3D-printed body and his own software. Move around and he looks at you. Pick a mood.'),
   ('The body', 'photo:nova', 'Two boxes, two ears, one character', 'The body is drawn for my own 3D printer. This is the design render, the prototype is on my desk.')]),
]
ICON = {
 'x': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
 'l': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>',
 'r': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>'}
def body(V):
    A = '/assets/digital/'
    house = ''.join(f'''<a class="cell" href="#{i}" data-room="{i}"><img src="{A}room-{i}-s.webp" srcset="{A}room-{i}-s.webp 760w, {A}room-{i}.webp 1660w" sizes="(max-width:900px) 50vw, 24vw" width="760" height="755" alt="{place} in the model of the building"{' fetchpriority="high"' if n < 3 else ''}><span><b>{name}</b><i>{line}</i></span></a>''' for n, (i, name, line, place, _) in enumerate(ROOMS))
    rooms = ''
    for i, name, line, place, views in ROOMS:
        vs = ''
        for n, (tab, app, h, p) in enumerate(views):
            ph = app.startswith('photo:')
            extra = f' data-photo="{A}{app[6:]}.webp"' if ph else f' data-app="{app}"'
            stage = f'<img class="ns" src="{A}{app[6:]}.webp" alt="{h}" loading="lazy">' if ph else ''
            link = '<p><a class="link" href="https://yemenpalace.nl/">Open the website</a></p>' if app == 'site' else ''
            vs += f'<div class="vw{" full" if ph else ""}" data-tab="{tab}"{extra}><div class="vt"><h3>{h}</h3><p>{p}</p>{link}</div><div class="st">{stage}</div></div>'
        rooms += f'<article class="rm" id="{i}" data-place="{place}" aria-label="{name}"><h2 class="rn">{name}</h2>{vs}</article>'
    return f'''<div class="dg"><div class="dg-say"><h1>I design the room, and build the software that runs it.</h1>
<p class="lead">Six rooms, six projects: stock, shops, restaurants and one robot. Step into a room and use what is inside.</p></div>
<div class="house">{house}</div></div>
<div class="rooms">{rooms}
<div class="dock" hidden><button type="button" class="plan" aria-label="All rooms">{'<i></i>'*6}</button><div class="tabs" role="group" aria-label="Views in this room"></div><button type="button" class="go" data-go="-1" aria-label="Previous room">{ICON['l']}</button><button type="button" class="go" data-go="1" aria-label="Next room">{ICON['r']}</button></div>
<button type="button" class="out" aria-label="Leave the room" hidden>{ICON['x']}</button></div>
<p class="dg-note">The building and the photos in the rooms are generated images, except the video at my bench and the screens of the website and the editor. The interfaces work: names, stock and numbers in them are samples.</p>'''
