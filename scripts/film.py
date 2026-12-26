"""Draws the site's moving scenes ahead of time, so visitors' browsers only have to show finished frames.

Run it after changing a service's name, length or weekly plan, or anything in src/film:
    PUBLIC_FILM=1 npx astro build --outDir /tmp/film-dist
    python scripts/film.py            # about an hour and a half on a small machine without a graphics card
    python scripts/film.py all wide   # one screen shape: wide, mid, pad or tall. 'clips' draws the short scenes on the other pages
Needs Python with playwright, plus ffmpeg. Each scene is one file per screen shape. The browser fetches the shape it needs.
"""
import base64, functools, http.server, json, os, struct, subprocess, sys, tempfile, threading
from playwright.sync_api import sync_playwright
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public', 'film'); DIST = '/tmp/film-dist'; RAW = '/tmp/film-raw'
# name: page size, pixels per point. The page picks by shape: see shapes in src/scripts/frames.js
SHAPES = {'wide': (1440, 900, 4 / 3), 'mid': (1040, 1000, 1.1), 'pad': (770, 1030, 1.4), 'tall': (390, 844, 2)}
RISE, FLY, WALK, GOP = 40, 170, 300, 10  # the purple half rising, the flight through the mark, the walk along the work

WEEKS = 100  # frames for each service page's own walk
CLIPS = {'gather': (0.2, 1), 'row': (0, 0.5), 'queue': (0, 1), 'meet': (0, 1)}; CUTS = {'strip': (1600, 620), 'square': (800, 800)}; LONG = 132  # short scenes, played once: under five seconds each
PLACE = "([n,u])=>{const r=document.querySelector('[data-world]');r.world.place(n,u);return r.querySelector('canvas').toDataURL('image/jpeg',.98)}"

KEEP = '--keep' in sys.argv  # carry on after a stop, without redrawing what is finished
def whole(name, n): return subprocess.run(['ffprobe', '-v', 'error', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f'{RAW}/{name}.mkv'], capture_output=True, text=True).stdout.strip() == str(n)
def raw(name): return subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '4', f'{RAW}/{name}.mkv'], stdin=subprocess.PIPE)

def serve():
    H = type('H', (http.server.SimpleHTTPRequestHandler,), {'log_message': lambda *a: None}); h = functools.partial(H, directory=DIST)
    s = http.server.ThreadingHTTPServer(('127.0.0.1', 0), h); threading.Thread(target=s.serve_forever, daemon=True).start(); return s.server_port

def draw(shape):
    w, h, k = SHAPES[shape]; os.makedirs(RAW, exist_ok=True); port = serve()
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); g = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=k)
        g.goto(f'http://127.0.0.1:{port}/'); g.wait_for_function("document.querySelector('[data-world]').world && document.querySelector('[data-hero]').hero", timeout=180000)
        g.evaluate("document.querySelector('[data-hero]').hero.set(0,0)"); g.evaluate("document.querySelector('[data-world]').world.set(0)")
        work = g.evaluate("document.querySelector('[data-work]').textContent").replace('\\u003c', '<'); os.makedirs(OUT, exist_ok=True); open(f'{OUT}/made-from.json', 'w').write(work + '\n')
        for scene, n in (('hero', RISE + FLY), ('world', WALK)):
            ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-vf', 'crop=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '4', f'{RAW}/{scene}-{shape}.mkv'], stdin=subprocess.PIPE)
            for i in range(n):
                if scene == 'hero': a = [0, (lambda t: t * t * (3 - 2 * t))(i / (RISE - 1))] if i < RISE else [(i - RISE) / (FLY - 1), 1]
                else: a = [i / (n - 1), 9000 + 15000 * i / (n - 1)]
                d = g.evaluate("([s,a])=>{const r=document.querySelector(`[data-${s}]`);r[s].set(...a);return r.querySelector('canvas').toDataURL('image/jpeg',.98)}", [scene, a]); ff.stdin.write(base64.b64decode(d.split(',')[1]))
            ff.stdin.close(); ff.wait(); print(shape, scene, n, flush=True)
        walks(g, shape); b.close()

def walks(g, shape):
    for i in range(3):
        if KEEP and whole(f'walk{i}-{shape}', WEEKS): continue
        ff = raw(f'walk{i}-{shape}')
        for n in range(WEEKS): ff.stdin.write(base64.b64decode(g.evaluate(PLACE, [f'walk{i}', n / (WEEKS - 1)]).split(',')[1]))
        ff.stdin.close(); ff.wait(); print(shape, f'walk{i}', flush=True)

def page(p, port, w, h, k):
    b = p.chromium.launch(channel='chromium', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']); g = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=k); g.goto(f'http://127.0.0.1:{port}/'); g.add_style_tag(content='.world .stage{min-height:0!important}'); g.wait_for_function("document.querySelector('[data-world]').world", timeout=180000); g.evaluate('document.fonts.ready'); return b, g

def clips(only=None):
    os.makedirs(RAW, exist_ok=True); port = serve(); col = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv']
    with sync_playwright() as p:
        for cut, (w, h) in CUTS.items():
            b, g = page(p, port, w, h, 1.2)
            for name, (a, z) in CLIPS.items():
                if only and name not in only: continue
                if KEEP and os.path.exists(f'{OUT}/{name}-{cut}.mp4'): continue
                ff = raw(f'{name}-{cut}')
                for n in range(LONG): ff.stdin.write(base64.b64decode(g.evaluate(PLACE, [name, a + (z - a) * n / (LONG - 1)]).split(',')[1]))
                ff.stdin.close(); ff.wait(); src = f'{RAW}/{name}-{cut}.mkv'; out = f'{OUT}/{name}-{cut}'
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryslow', '-tune', 'animation', '-crf', '30', *col, '-movflags', '+faststart', '-an', f'{out}.mp4'], check=True)
                for tag, n in (('first', 0), ('last', LONG - 1)): subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-vf', f'select=eq(n\\,{n})', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80', '-compression_level', '6', f'{out}-{tag}.webp'], check=True)
                print(name, cut, round(os.path.getsize(f'{out}.mp4') / 1024), 'KB', flush=True)
            b.close()

def units_h264(b):  # split into frames: each starts at an access unit delimiter
    at = []; i = b.find(b'\x00\x00\x00\x01\x09')
    while i >= 0: at.append(i); i = b.find(b'\x00\x00\x00\x01\x09', i + 5)
    return [b[x:y] for x, y in zip(at, at[1:] + [len(b)])]
def units_ivf(b):
    o, r = 32, []
    while o < len(b): n = struct.unpack('<I', b[o:o + 4])[0]; r.append(b[o + 12:o + 12 + n]); o += 12 + n
    return r

ONLY = None
QUALITY = {'wide': (29, 41), 'mid': (27, 39), 'pad': (27, 39), 'tall': (26, 38)}  # higher is smaller
def pack(shape):
    """One file: the sizes of every frame, then the frames. H.264 plays almost everywhere; VP9 covers browsers built without it."""
    q264, qvp9 = QUALITY[shape]; os.makedirs(OUT, exist_ok=True)
    for name, i in (('first', 0), ('risen', RISE - 1)):  # stills, for before the film arrives and for people who prefer less movement
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', f'{RAW}/hero-{shape}.mkv', '-vf', f'select=eq(n\\,{i})', '-frames:v', '1', '-c:v', 'libwebp', '-quality', '82', '-compression_level', '6', f'{OUT}/{name}-{shape}.webp'], check=True)
    for scene in ONLY or ('hero', 'world', 'walk0', 'walk1', 'walk2'):
        src = f'{RAW}/{scene}-{shape}.mkv'; even = 'scale=trunc(iw/2)*2:trunc(ih/2)*2:out_color_matrix=bt709:out_range=tv,format=yuv420p'; col = ['-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv']
        for ext, args in (('h264', ['-c:v', 'libx264', '-profile:v', 'high', '-level', '5.0', '-preset', 'veryslow', '-tune', 'animation', '-crf', str(q264), '-bf', '0', '-refs', '2', '-g', str(GOP), '-keyint_min', str(GOP), '-sc_threshold', '0', '-x264-params', 'aud=1:repeat-headers=1', '-f', 'h264']), ('vp9', ['-c:v', 'libvpx-vp9', '-crf', str(qvp9), '-b:v', '0', '-g', str(GOP), '-keyint_min', str(GOP), '-auto-alt-ref', '0', '-lag-in-frames', '0', '-row-mt', '1', '-cpu-used', '2', '-f', 'ivf'])):
            t = tempfile.mktemp(); subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', src, '-vf', even, *args, *col, t], check=True); b = open(t, 'rb').read(); u = units_h264(b) if ext == 'h264' else units_ivf(b)
            with open(f'{OUT}/{scene}-{shape}.{ext}', 'wb') as f: f.write(struct.pack('<I', len(u))); f.write(struct.pack(f'<{len(u)}I', *map(len, u))); f.write(b''.join(u))
            print(scene, shape, ext, len(u), 'frames', round(os.path.getsize(f'{OUT}/{scene}-{shape}.{ext}') / 1024), 'KB', flush=True)

if __name__ == '__main__':
    sys.argv = [a for a in sys.argv if a != '--keep']
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'; shapes = sys.argv[2:] or list(SHAPES)
    if what in ('all', 'clips') and (what == 'clips' or not sys.argv[2:]): clips(sys.argv[2:] if what == 'clips' else None)
    if what == 'clips': shapes = []
    if what == 'walks':  # only the service pages' walks
        ONLY = ('walk0', 'walk1', 'walk2'); port = serve(); os.makedirs(RAW, exist_ok=True)
        for s in shapes:
            with sync_playwright() as p: b, g = page(p, port, *SHAPES[s]); walks(g, s); b.close()
            pack(s)
        shapes = []
    for s in shapes:
        if what in ('all', 'draw'): draw(s)
        if what in ('all', 'pack'): pack(s)
