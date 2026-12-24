"""Retakes the pictures made from the drawn product screens: the header menu, the opening's wall and the share cards.
Run after changing Screen.astro, a product headline or a mark:

    npm run build && npx astro preview --port 4400 &
    python scripts/pictures.py            (needs playwright and pillow)
"""
import glob, io, os, re
from PIL import Image
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); U = 'http://localhost:4400'
P = {os.path.basename(f)[:-3]: open(f).read() for f in glob.glob('src/content/products/*.md')}; get = lambda s, k: re.search(rf'^{k}: "?(.*?)"?$', s, re.M)[1]
BG = {'build': '#5E2369', 'run': '#E94A60', 'answer': '#EFE6F2'}; os.makedirs('public/share', exist_ok=True)
with sync_playwright() as pw:
    b = pw.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 900}, reduced_motion='reduce'); shot = lambda x: Image.open(io.BytesIO(x.screenshot())).convert('RGB')
    for i in P:
        pg.set_viewport_size({'width': 1280, 'height': 900}); pg.goto(f'{U}/store/{i}/'); pg.wait_for_timeout(250); e = pg.locator('.sc .scr'); e.evaluate("x => { x.style.width = '1024px' }"); im = shot(e); w, h = im.size; im = im.crop((2, 2, w - 2, h - 2)).resize((1024, 661), Image.LANCZOS)
        im.resize((760, 490), Image.LANCZOS).save(f'public/media/scr-{i}.webp', quality=86); big = io.BytesIO(); im.save(big, 'PNG')
        if i in ('jobs', 'control', 'answers', 'safety'): im.save(f'public/media/wall-{i}.webp', quality=90)
        shelf = get(P[i], 'shelf'); dark = shelf == 'build'; svg = open(f'public/brand/products/{i}-lockup-{"on-dark" if dark else "colour"}.svg').read()
        if shelf == 'run': svg = svg.replace('#60266A', '#2A1030').replace('#F85C71', '#FFFFFF')
        import base64; pg.set_viewport_size({'width': 1200, 'height': 630})
        pg.evaluate("""([svg, bg, line, dark, src]) => { document.body.innerHTML = `<div style="width:1200px;height:630px;background:${bg};position:relative;overflow:hidden;color:${dark ? '#fff' : '#2A1030'}"><div style="position:absolute;left:56px;top:50px">${svg.replace(/width="\\d+" height="\\d+"/, 'height="46"')}</div><p style="position:absolute;left:54px;bottom:54px;width:480px;font-size:58px;line-height:1.02;letter-spacing:-.05em">${line}</p><img src="${src}" style="position:absolute;left:590px;top:150px;width:800px;max-width:none"></div>` }""", [svg, BG[shelf], get(P[i], 'headline'), dark, 'data:image/png;base64,' + base64.b64encode(big.getvalue()).decode()]); pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(200)
        shot(pg).save(f'public/share/{i}.jpg', quality=84)
    b.close()
