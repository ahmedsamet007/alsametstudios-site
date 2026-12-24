"""Turns a finished English page into the Dutch one. Every sentence is in _build/nl.txt as: English => Dutch."""
import html, re, urllib.parse
from pathlib import Path
D = dict(l.split(' => ', 1) for l in (Path(__file__).parent/'nl.txt').read_text().splitlines() if ' => ' in l)
SAME = set('''WhatsApp|Yamanat|Tiala|Dot|Zara|Qleven|Yemen Palace|yemenpalace.nl|Aldar Lounge|Kheir Hadramawt|Elysian Eleganza|Alsamet Studio|Ahmed Alsamet|Jamrah|NUR Food|Grasse|Taiba|Zaitoun Food|Berakat Madinah|Mr. Shawarma|Diwan Al-Yemen|Amsterdam|Utrecht|Kuala Lumpur|Download|Album|KVK 91637740|info@alsametstudios.com|website|summary_large_image|noindex|noindex, nofollow|English|Nederlands'''.split('|'))
missing = set()
def t(s):
    """One sentence or label. Falls back on known patterns, then on its parts."""
    if s in D: return D[s]
    if s in SAME or not re.search(r'[A-Za-z]{2}', s) or re.match(r'https?:|/|#|width=', s) or re.fullmatch(r', \d+ × \d+ cm', s): return s
    for pat, out in ((r'(.+), photo (\d+)', lambda m: f'{p(m[1])}, foto {m[2]}'), (r'Open photo (\d+)', lambda m: f'Open foto {m[1]}'), (r'Open photo: (.+)', lambda m: f'Open foto: {p(m[1])}'),
                     (r'360 degree view: (.+)', lambda m: f'360 graden rondkijken: {p(m[1])}'), (r'(.+) \| Alsamet Studio', lambda m: f'{p(m[1])} | Alsamet Studio'), (r'Alsamet Studio \| (.+)', lambda m: f'Alsamet Studio | {p(m[1])}'), (r'(.+\.) (\d{4})\.', lambda m: f'{p(m[1])} {m[2]}.')):
        m = re.fullmatch(pat, s)
        if m:
            r = out(m)
            if r and 'None' not in r: return r
    for sep in ('. ', ', '):
        for i in [m.start() for m in re.finditer(re.escape(sep), s)]:
            a, b = p(s[:i]), p(s[i+len(sep):])
            if a and b: return a + sep + b
def p(s): return t(s)
def tr(s):
    k = re.sub(r'\s+', ' ', html.unescape(s)).strip()
    if not k: return s
    r = t(k)
    if r is None: missing.add(k); return s
    if r == k: return s
    return re.match(r'\s*', s)[0] + html.escape(r.replace(' - ', '\u00a0- ') if '&nbsp;- ' in s else r, quote=True).replace('&#x27;', '’') + re.search(r'\s*$', s)[0]
def msg(m):
    s = urllib.parse.unquote(m[1])
    for a, b in ((a, b) for a, b in D.items() if a.startswith(('Hi ', 'Hi!', 'a '))): s = s.replace(a, b)
    s = re.sub(r'(?<=zoals ).+(?=\.$)', lambda x: t(x[0]) or x[0], s)
    return 'https://wa.me/31681977222?text=' + urllib.parse.quote(s)
def local(m): return m[0] if '.' in m[1] or m[1].startswith(('/h20', '/admin', '/nl/', '//')) else f'href="/nl{m[1]}'
def dutch(doc):
    keep = []
    doc = re.sub(r'<(script|style)\b.*?</\1>', lambda m: keep.append(m[0]) or f'\0{len(keep)-1}\0', doc, flags=re.S)
    doc = re.sub(r'https://wa\.me/31681977222\?text=([^"]*)', msg, doc)
    doc = re.sub(r'(?<=>)([^<>]+)(?=<)', lambda m: tr(m[1]), doc)
    doc = re.sub(r'(\b(?:alt|aria-label|content|data-cap|data-tab)=")([^"]*)(?=")', lambda m: m[1] + tr(m[2]), doc)
    doc = re.sub(r'href="(/[^"]*)', local, doc)
    return re.sub('\0(\\d+)\0', lambda m: keep[int(m[1])], doc).replace('<html lang="en">', '<html lang="nl">')
