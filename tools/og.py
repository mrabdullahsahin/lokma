# Paylaşım görselleri, ikonlar ve vitrin resmi. Önce: npm run build. Sonra: npm run og && npm run build
import http.server, json, pathlib, threading, functools, io
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
site, pub, og, img = root / 'site', root / 'site/public', root / 'site/og', root / 'site/img'
for d in (pub, og): d.mkdir(exist_ok=True)

ICON = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">%s<g%s><clipPath id="lk"><path d="M15 1A15 15 0 1 0 31 17H23V13H19V9H15z"/></clipPath><g clip-path="url(#lk)"><path fill="#c4630f" d="M0 0h32v32H0z"/><circle cx="14.500" cy="13.500" r="14.500" fill="#f0a323"/><path fill="none" stroke="#ffe3a3" stroke-width="4" d="M15 1v8h4v4h4v4h8"/><path fill="none" stroke="#ffe7a8" stroke-width="2.400" stroke-linecap="round" d="M5.500 11.500C6.300 9 8 7 10.300 5.800"/></g></g></svg>'''
(pub / 'icon.svg').write_text(ICON % ('', ''))

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=str(root)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f'http://127.0.0.1:{srv.server_port}'

def jpg(buf, path, q=84):
    Image.open(io.BytesIO(buf)).convert('RGB').save(path, quality=q, optimize=True, progressive=True)
    print(path.name, path.stat().st_size)

KINDS = ['cikolata', 'fistik', 'susam', 'visne', 'serbet', 'fistik', 'serbet', 'cikolata', 'susam', 'visne', 'serbet', 'cikolata', 'fistik']
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 512, 'height': 512})
    # ikonlar
    for name, size, svg in [('icon-512', 512, ICON % ('', '')), ('icon-192', 192, ICON % ('', '')),
                            ('apple-touch-icon', 180, ICON % ('<rect width="32" height="32" fill="#bcd46a"/>', ' transform="translate(4 4) scale(.75)"')),
                            ('icon-maskable', 512, ICON % ('<rect width="32" height="32" fill="#bcd46a"/>', ' transform="translate(5.600 5.600) scale(.65)"'))]:
        pg.set_viewport_size({'width': size, 'height': size})
        pg.set_content(f'<body style="margin:0;background:none">{svg.replace("<svg ", f"<svg width={size} height={size} style=display:block ")}')
        pg.screenshot(path=pub / f'{name}.png', omit_background=True)
    im = Image.open(pub / 'icon-512.png'); im.save(pub / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])

    # ısırılmış lokma (404)
    a, c = Image.open(img / 'fistik.webp').convert('RGBA'), Image.open(img / 'ic.webp').convert('RGBA').resize((422, 422))
    inner = Image.new('RGBA', a.size); inner.paste(c, (9, 9))
    px = a.width / 14
    def cut(im, r):
        d = ImageDraw.Draw(im)
        for y in range(14):
            for x in range(14):
                if ((x + .5 - 11.2) ** 2 + (y + .5 - 3) ** 2) ** .5 < r: d.rectangle([int(x * px), int(y * px), int((x + 1) * px), int((y + 1) * px)], fill=(0, 0, 0, 0))
    cut(inner, 4.300); cut(a, 5.700); inner.alpha_composite(a); inner.save(img / 'isirik.webp', quality=84)

    # vitrin resmi: oyunun dünya haritası
    pg.set_viewport_size({'width': 1600, 'height': 800})
    pg.add_init_script("{let s=20261231;Math.random=()=>(s=s*16807%2147483647)/2147483647}")
    pg.goto(f'{B}/dist/hat-13/?lang=en#demo'); pg.wait_for_timeout(900)
    shot = pg.screenshot(); Image.open(io.BytesIO(shot)).convert('RGB').save(img / 'hat-13.webp', quality=80, method=6)
    print('hat-13.webp', (img / 'hat-13.webp').stat().st_size)

    fonts = '''@font-face{font-family:Bagel;src:url(%s/site/fonts/bagel-fat-one-tr.woff2);unicode-range:U+011E-011F,U+0130,U+015E-015F}
    @font-face{font-family:Bagel;src:url(%s/site/fonts/bagel-fat-one-latin-400-normal.woff2);unicode-range:U+0000-00FF,U+0131,U+2000-206F}
    @font-face{font-family:Bhaijaan;src:url(%s/site/fonts/baloo-bhaijaan-2-arabic-wght-normal.woff2);font-weight:400 800;unicode-range:U+0600-06FF}
    @font-face{font-family:Gabarito;src:url(%s/site/fonts/gabarito-latin-ext-wght-normal.woff2);font-weight:400 900;unicode-range:U+0100-0130,U+0132-02BA}
    @font-face{font-family:Gabarito;src:url(%s/site/fonts/gabarito-latin-wght-normal.woff2);font-weight:400 900;unicode-range:U+0000-00FF,U+0131,U+2000-206F}''' % ((B,) * 5)
    import math
    spots = [(50 + math.cos(math.radians(i / 9 * 360 + 8)) * (33 + i % 2 * 1.2), 50 + math.sin(math.radians(i / 9 * 360 + 8)) * (33 + i % 2 * 1.2)) for i in range(9)] + \
            [(50 + math.cos(math.radians(i * 90 + 40)) * 14.600, 50 + math.sin(math.radians(i * 90 + 40)) * 14.600) for i in range(4)]
    balls = lambda: ''.join(f'<img src="{B}/site/img/{"isirik" if i == 1 else KINDS[i]}.webp" style="left:{x}%;top:{y}%">' for i, (x, y) in enumerate(spots))
    pg.set_viewport_size({'width': 1200, 'height': 630})
    for f in sorted((site / 'i18n').glob('*.json')):
        t, l = json.loads(f.read_text()), f.stem
        rtl = t['dir'] == 'rtl'; S, E = ('right', 'left') if rtl else ('left', 'right')
        kb = {'fr': 'Ko', 'ar': 'كيلوبايت'}.get(l, 'KB')
        size = {'de': 108, 'ar': 120, 'fr': 128, 'en': 124, 'tr': 132}.get(l, 134)
        pg.goto(f'{B}/site/i18n/{l}.json')
        pg.set_content(f'''<html lang={l}><style>{fonts}*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;background:#bcd46a;color:#3a0f2b;overflow:hidden;position:relative;font-family:Gabarito,Bhaijaan}}
        h1{{position:absolute;{S}:56px;top:{-14 if rtl else 0}px;height:630px;display:grid;align-content:center;font:{800 if rtl else 400} {size}px/{1.170 if rtl else .9} {'Bhaijaan' if rtl else 'Bagel'},Bagel;letter-spacing:{0 if rtl else '-.03em'};white-space:nowrap}}h1 span{{display:block}}
        .l{{position:absolute;{S}:58px;top:44px;font:400 44px/1 Bagel;display:flex;align-items:center;direction:ltr}}.l svg{{width:.74em;height:.74em;margin-top:.1em}}
        .k{{position:absolute;{S}:58px;bottom:44px;font-weight:800;font-size:34px}}
        .p{{position:absolute;{E}:-70px;top:-40px;width:710px;height:710px;border-radius:50%;background:radial-gradient(circle,#fff 0 56%,#e9e6dc 58%,#fbfaf6 61%,#fff 66%,#fff0 66.500%),repeating-conic-gradient(#fff 0 2.200deg,#dcd9ce 3.600deg,#fff 5deg);box-shadow:0 34px 50px -18px #3a5208a6}}
        .p img{{position:absolute;width:29.500%;transform:translate(-50%,-50%);filter:drop-shadow(0 10px 8px #5a240866)}}</style>
        <div class=p dir=ltr>{balls()}</div><h1 dir={t['dir']}>{''.join(f'<span>{x}</span>' for x in t['h1'])}</h1><div class=l>L{ICON % ('', '')}kma</div><div class=k dir={t['dir']}>13 {kb}</div></html>''')
        pg.evaluate('document.fonts.ready'); pg.wait_for_timeout(500)
        jpg(pg.screenshot(), og / f'{l}.jpg')
    # oyunun kendi paylaşım görseli
    pg.set_content(f'''<style>{fonts}*{{margin:0}}body{{width:1200px;height:630px;background:#7cc6e0;font-size:0;overflow:hidden;position:relative}}img{{position:absolute;bottom:-10px;left:80px;width:1040px}}
    div{{position:absolute;left:0;top:0;right:0;background:#d3202c;color:#fff;font:400 74px/1 Bagel;padding:20px 40px;display:flex;justify-content:space-between;align-items:center}}span{{font:800 34px Gabarito}}</style>
    <img src="{B}/site/img/hat-13.webp"><div>Hat 13 / Line 13<span>Lokma, 13 KB</span></div>''')
    pg.wait_for_timeout(600); jpg(pg.screenshot(), og / 'hat-13.jpg')
    b.close()
