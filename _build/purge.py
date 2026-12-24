"""Removes the files of photos Ahmed deleted for good in /admin/, then rebuilds the pages. Run by .github/workflows/photos.yml."""
import json, re, subprocess, sys, urllib.error, urllib.request
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
URL = 'https://firestore.googleapis.com/v1/projects/alsamet-website/databases/(default)/documents/site/photos?key=AIzaSyDavzFPvrelUTJjECUuDicQv9W2heaxKD0'
try: st = json.loads(json.load(urllib.request.urlopen(URL, timeout=30))['fields']['data']['stringValue'])
except urllib.error.HTTPError as err:
    if err.code == 404: sys.exit(print('Nothing saved yet'))
    raise
n = 0
for k, v in (st.get('gone') or {}).items():
    if re.fullmatch(r'[a-z-]+/\d{3}', k): files = [f'assets/photo/{k}.webp', f'assets/photo/{k}-s.webp']
    elif re.fullmatch(r'z/[0-9a-f]{18}', k): files = [f'photography/zara/f/{x}.bin' for x in (k[2:], str(v)) if re.fullmatch(r'[0-9a-f]{18}', x)]
    else: continue
    for f in files:
        if (ROOT/f).is_file(): (ROOT/f).unlink(); n += 1
print(n, 'files removed')
if n: subprocess.run([sys.executable, str(ROOT/'_build/build.py')], check=True)
