#!/usr/bin/env python3
"""Oyunların menü küçük resmi (480×300) ve paylaşım görseli (1200×630): python3 tools/thumbs.py [slug ...]
Sahneyi tests/<slug>.shot.js, yoksa tests/<slug>.js hazırlar."""
import io, json, os, pathlib, subprocess, sys, time, base64
from PIL import Image
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
games = json.loads((root / 'games/games.json').read_text())
slugs = sys.argv[1:] or [g['slug'] for g in games]
srv = subprocess.Popen(['node', 'tools/serve.mjs'], cwd=root, stdout=subprocess.DEVNULL, env={**os.environ, 'PORT': '4189'}); time.sleep(.8)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--mute-audio'])
        for g in games:
            s = g['slug']
            if s not in slugs: continue
            for w, h in ((1200, 750), (1200, 630)):
                if s == 'hat-13':
                    if h == 630: continue
                    q = b.new_page(viewport={'width': w, 'height': h}); q.goto(f'http://localhost:4189/lokma/{s}/?lang=en#demo'); q.wait_for_timeout(900)
                else:
                    q = b.new_page(viewport={'width': w, 'height': h}); q.goto(f'http://localhost:4189/lokma/{s}/?lang=en'); q.wait_for_timeout(300)
                    f = root / f'tests/{s}.shot.js'; f = f if f.exists() else root / f'tests/{s}.js'
                    q.evaluate(f.read_text())
                    q.evaluate("()=>{live=0;for(const i of['hud','msg','pn','pad'])$(i).style.display='none';self.idle=null;$('hud').hidden=true;fit()}"); q.wait_for_timeout(200)
                if h == 630:
                    n = f"{g['names']['tr']} / {g['names']['default']}" if g['names']['tr'] != g['names']['default'] else g['names']['tr']
                    q.add_style_tag(content='''@font-face{font-family:Bagel;src:url(../fonts/bagel-fat-one-latin-400-normal.woff2);unicode-range:U+0-FF,U+131}@font-face{font-family:Bagel;src:url(../fonts/bagel-fat-one-tr.woff2);unicode-range:U+11E-11F,U+130,U+15E-15F}
                    #ogt{position:fixed;left:36px;bottom:32px;right:36px;display:flex;justify-content:space-between;align-items:end;font:400 64px/1 Bagel;color:#3a0f2b}#ogt span{background:#bcd46a;padding:18px 30px 20px;border-radius:26px}#ogt i{font-style:normal;font-size:34px;background:#fff;padding:14px 24px;border-radius:99px}''')
                    q.evaluate("n=>document.body.insertAdjacentHTML('beforeend',`<div id=ogt><span>${n}</span><i>Lokma</i></div>`)", n); q.evaluate('document.fonts.ready'); q.wait_for_timeout(400)
                im = Image.open(io.BytesIO(q.screenshot())).convert('RGB')
                if h == 750: im.resize((480, 300), Image.LANCZOS).save(root / f'site/img/games/{s}.webp', quality=82, method=6)
                else: im.save(root / f'site/og/{s}.jpg', quality=82, optimize=True, progressive=True)
                q.close()
            print(s, (root / f'site/img/games/{s}.webp').stat().st_size)
        b.close()
finally: srv.kill()
