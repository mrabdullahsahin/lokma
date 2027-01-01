#!/usr/bin/env python3
"""Oyun testleri: python3 tests/run.py [slug ...]
Her oyun TR/EN × masaüstü/telefon/yatay telefonda açılır, oynanır, duraklatılır, dili değiştirilir;
sonra tests/<slug>.js içindeki bot oyunu baştan sona dener. Ekran görüntüleri tests/shots altına yazılır."""
import json, pathlib, subprocess, sys, time, random
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
shots = root / 'tests/shots'; shots.mkdir(exist_ok=True)
games = json.loads((root / 'games/games.json').read_text())
slugs = sys.argv[1:] or [g['slug'] for g in games if g['slug'] != 'hat-13']
KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyX']
VIEWS = [('d', 1280, 760, False), ('m', 390, 780, True), ('y', 780, 360, True)]
srv = subprocess.Popen(['node', 'tools/serve.mjs'], cwd=root, stdout=subprocess.DEVNULL, env={**__import__('os').environ, 'PORT': '4188'}); time.sleep(.8)
bad = 0
def fail(*a):
    global bad; bad += 1; print('  HATA', *a)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--mute-audio'])
        for s in slugs:
            print(s)
            for v, w, h, touch in VIEWS:
                for lang in ('tr', 'en'):
                    c = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch)
                    q = c.new_page(); err = []
                    q.on('pageerror', lambda e: err.append(str(e))); q.on('console', lambda m: m.type == 'error' and err.append(m.text))
                    q.goto(f'http://localhost:4188/lokma/{s}/?lang={lang}'); q.wait_for_timeout(500)
                    if q.evaluate('document.documentElement.lang') != lang: fail(v, lang, 'dil')
                    if q.evaluate("$('pn').scrollWidth>$('pn').clientWidth+1||document.documentElement.scrollWidth>innerWidth"): fail(v, lang, 'panel taşması')
                    if lang == 'tr' or v == 'd': q.screenshot(path=shots / f'{s}-{v}-{lang}-0.png')
                    q.click('#bl'); q.click('#bl'); q.click('#b0'); q.wait_for_timeout(250)
                    if not q.evaluate('live'): fail(v, lang, 'başlamadı')
                    rnd = random.Random(1)
                    for i in range(26):
                        if touch and i % 2: q.touchscreen.tap(rnd.randrange(20, w - 20), rnd.randrange(60, h - 10))
                        else:
                            k = rnd.choice(KEYS); q.keyboard.down(k); q.mouse.move(rnd.randrange(20, w - 20), rnd.randrange(60, h - 20)); q.mouse.down(); q.wait_for_timeout(60); q.mouse.move(rnd.randrange(20, w - 20), rnd.randrange(60, h - 20), steps=3); q.mouse.up(); q.keyboard.up(k)
                        if not q.evaluate('live&&!paused'): q.evaluate("live?pause(0):start(modeWas)")
                    q.screenshot(path=shots / f'{s}-{v}-{lang}-1.png')
                    q.evaluate("live||start(modeWas)"); q.keyboard.press('Escape')
                    if not q.evaluate("paused&&!$('pn').hidden"): fail(v, lang, 'duraklamadı')
                    q.click('#b0')
                    if q.evaluate("paused||!$('pn').hidden"): fail(v, lang, 'sürmedi')
                    hud = q.evaluate("[...document.querySelectorAll('#hud *')].some(e=>e.getBoundingClientRect().right>innerWidth+1)")
                    if hud: fail(v, lang, 'HUD taşması')
                    f0 = q.evaluate('last'); q.wait_for_timeout(120)
                    if q.evaluate('last') == f0: fail(v, lang, 'döngü durdu')
                    if err: fail(v, lang, err[:3])
                    c.close()
            bot = root / f'tests/{s}.js'
            if bot.exists():
                q = b.new_page(viewport={'width': 1280, 'height': 760}); err = []; q.on('pageerror', lambda e: err.append(str(e)))
                q.goto(f'http://localhost:4188/lokma/{s}/?lang=tr'); q.wait_for_timeout(300)
                t = time.time(); r = q.evaluate(bot.read_text()); print('  bot', json.dumps(r, ensure_ascii=False), f'{time.time() - t:.1f}s')
                f0 = q.evaluate('last'); q.wait_for_timeout(300); q.screenshot(path=shots / f'{s}-bot.png')
                if q.evaluate('last') == f0: fail('bot', 'döngü durdu')
                if err or not r.get('ok'): fail('bot', err[:3])
                q.close()
        b.close()
finally: srv.kill()
print('TAMAM' if not bad else f'{bad} HATA'); sys.exit(bool(bad))
