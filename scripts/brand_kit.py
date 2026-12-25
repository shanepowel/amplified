"""Builds the downloadable brand kit from the site's own sources.

    pip install fonttools brotli cairosvg pillow
    python scripts/brand_kit.py

Reads src/data/marks.json, the product names, the logos in public/brand and the font package.
Writes public/brand/products/* and public/brand/amplified-brand-kit.zip.
"""
import glob, io, json, os, re, zipfile
import cairosvg
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
OUT = 'public/brand/products/'; os.makedirs(OUT, exist_ok=True)
MARKS = json.load(open('src/data/marks.json'))
PURPLE, CORAL, INK, WHITE = '#60266A', '#F85C71', '#2A1030', '#FFFFFF'
COL = {'colour': (PURPLE, CORAL, INK), 'on-dark': (WHITE, CORAL, WHITE), 'ink': (INK, INK, INK), 'white': (WHITE, WHITE, WHITE)}

src = [f for f in glob.glob('node_modules/@fontsource-variable/kumbh-sans/files/*latin-wght-normal.woff2') if 'ext' not in f][0]
def font(weight):
    f = TTFont(src); f.flavor = None
    return instantiateVariableFont(f, {'wght': weight})
FONTS = {'light': font(340), 'bold': font(560)}

def text(s, which, x, y, size, track=-.028):
    f = FONTS[which]; gs, cmap, k = f.getGlyphSet(), f.getBestCmap(), size / f['head'].unitsPerEm; out = []
    for ch in s:
        g = gs[cmap[ord(ch)]]; pen = SVGPathPen(gs, lambda v: f'{v:.2f}'.rstrip('0').rstrip('.')); g.draw(TransformPen(pen, (k, 0, 0, -k, x, y))); out.append(pen.getCommands()); x += g.width * k + track * size
    return ''.join(out), x

def lines(id, a, b): return ''.join(f'<path d="{d}" stroke="{a if k == "a" else b}"/>' for k, d in MARKS[id])
def mark(id, a, b): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="480" height="480" fill="none" stroke-width="22">{lines(id, a, b)}</svg>'
def lockup(id, name, a, b, c):
    p1, x = text('Amplified', 'light', 146, 84, 72); p2, x = text(name, 'bold', x + 17, 84, 72); w = round(x + 4)
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} 120" width="{w * 2}" height="240" role="img" aria-label="Amplified {name}"><g fill="none" stroke-width="22">{lines(id, a, b)}</g><path fill="{c}" d="{p1}{p2}"/></svg>'
def png(svg, path, h): open(path, 'wb').write(cairosvg.svg2png(bytestring=svg.encode(), output_height=h))

names = {}
for f in glob.glob('src/content/products/*.md'):
    names[os.path.basename(f)[:-3]] = re.search(r'^name: "?(.*?)"?$', open(f).read(), re.M)[1]
kit = {}
for id, name in names.items():
    for tone, (a, b, c) in COL.items():
        m, l = mark(id, a, b), lockup(id, name, a, b, c)
        kit[f'Products/{name}/mark-{tone}.svg'] = m; kit[f'Products/{name}/lockup-{tone}.svg'] = l
        kit[f'Products/{name}/lockup-{tone}.png'] = cairosvg.svg2png(bytestring=l.encode(), output_height=240)
        if tone in ('colour', 'on-dark'):
            open(f'{OUT}{id}-lockup-{tone}.svg', 'w').write(l)
    open(f'{OUT}{id}-mark.svg', 'w').write(mark(id, PURPLE, CORAL))
    tile = Image.open(f'public/media/g-{id}.webp').convert('RGB'); buf = io.BytesIO(); tile.resize((1024, 1024), Image.LANCZOS).save(buf, 'PNG'); kit[f'Products/{name}/app-icon-1024.png'] = buf.getvalue()

for f in glob.glob('public/brand/*.svg'):
    b = os.path.basename(f); s = open(f).read(); kit[('Logo/' if b.startswith('logo') else 'Symbol/') + b] = s
    p = cairosvg.svg2png(bytestring=s.encode(), output_height=320 if b.startswith('logo') else 1024); kit[('Logo/' if b.startswith('logo') else 'Symbol/') + b[:-3] + 'png'] = p; open('public/brand/' + b[:-3] + 'png', 'wb').write(p)

for f in glob.glob('public/brand/theme/*'): kit['Theme/' + os.path.basename(f)] = open(f).read()
css = open('src/styles/global.css').read(); tok = {k: v for k, v in re.findall(r'--([a-z-]+):(#[0-9A-Fa-f]{3,6})', css)}
kit['Colour/amplified-colours.css'] = ':root{\n' + ''.join(f'  --amplified-{k}: {v};\n' for k, v in tok.items()) + '}\n'
kit['Colour/amplified-colours.json'] = json.dumps(tok, indent=2)
kit['READ ME FIRST.txt'] = open('src/content/site/brand-kit.txt').read()
with zipfile.ZipFile('public/brand/amplified-brand-kit.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for k, v in sorted(kit.items()): z.writestr('Amplified brand kit/' + k, v)
print(len(names), 'products,', len(kit), 'files,', os.path.getsize('public/brand/amplified-brand-kit.zip') // 1024, 'KB')
