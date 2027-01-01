#!/usr/bin/env python3
"""Kaf Dağı'nın Ardı testleri: npm run build && python3 tests/kaf.py [hızlı]
Gerçek klavye, fare ve dokunuşla açılış; panel taşmaları; kayıt ve devam; WebGL kaybı; sızıntı; botla baştan sona bir masal."""
import json, os, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
bot = (root / 'tests/kaf.bot.js').read_text(); bot = bot[bot.index('(opts)'):]
ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio']
U = 'http://localhost:4191/lokma/kaf/'; bad = 0
srv = subprocess.Popen(['node', 'tools/serve.mjs'], cwd=root, stdout=subprocess.DEVNULL, env={**os.environ, 'PORT': '4191'}); time.sleep(.8)
def ok(name, v, info=''):
    global bad; bad += not v; print('  tamam' if v else '  HATA ', name, '' if v else info)
OVER = """()=>{const o=[];for(const e of document.querySelectorAll('#ui .pn,#ui .pn *,#ui .ttl *')){const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(r.width&&s.visibility!='hidden'&&(r.left<-1||r.right>innerWidth+1))o.push(e.className||e.tagName)}
for(const e of document.querySelectorAll('#ui .b,#ui .card'))if(e.scrollWidth>e.clientWidth+1)o.push('kırpık:'+e.textContent.slice(0,30));const p=document.querySelector('#ui .pn');if(p&&p.scrollWidth>p.clientWidth+1)o.push('panel');return o}"""
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=ARGS)
        def page(q='test', w=1280, h=720, touch=False, **k):
            c = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, is_mobile=touch, **k); g = c.new_page(); g.errs = []
            g.on('pageerror', lambda e: g.errs.append(str(e))); g.on('console', lambda m: m.type == 'error' and g.errs.append(m.text))
            g.goto(U + '?' + q); g.wait_for_function("!document.getElementById('load')||getComputedStyle(document.getElementById('load')).opacity=='0'"); g.wait_for_timeout(400); return g
        print('paneller')
        for w, h, touch in ((1280, 720, 0), (390, 844, 1), (844, 390, 1), (320, 568, 1), (1024, 768, 0)):
            for lang in ('tr', 'en'):
                g = page(f'test&q=0&lang={lang}', w, h, bool(touch)); o = [['başlık', g.evaluate(OVER)]]
                g.evaluate(f"({bot})({{init:1,god:1,start:[0,6,'cesme'],boons:['anka_atk','poy_dash','ay_dolunay','gul_call','sah_spc','dev_deri','duo_kar']}})"); g.evaluate('KAF.G.P.akce=300;__run(3)')
                for n, js in (('dükkân', "KAF.G.uses.find(u=>!u.auto).fn(KAF.G.uses.find(u=>!u.auto))"), ('ayarlar', 'KAF.UI.settingsPanel(()=>{},()=>{})'), ('nasıl', 'KAF.UI.how(()=>{})'), ('güç', "KAF.UI.hide();KAF.takeBoon&&KAF.offers&&KAF.G.R&&(KAF.I.pauseP=.2,KAF.manual=false)")):
                    g.evaluate(js + ';0'); g.wait_for_timeout(350); o.append([n, g.evaluate(OVER)])
                g.evaluate("KAF.manual=true;KAF.UI.hide();KAF.addKoz(90);KAF.stats.wins=1;KAF.stats.maxSat=3;KAF.hub().then(()=>0)"); g.wait_for_timeout(700); g.evaluate('__run(2)')
                for i in range(1, 3): g.evaluate(f'KAF.UI.hide();KAF.G.uses[{i}].fn();0'); g.wait_for_timeout(350); o.append([f'ocak {i}', g.evaluate(OVER)])
                o = [x for x in o if x[1]]; ok(f'{w}×{h} {lang}', not o and not g.errs, [o, g.errs[:3]]); g.context.close()
        print('gerçek girdi')
        g = page('test&q=0&lang=tr', 640, 360); g.keyboard.press('Tab'); g.keyboard.press('Enter'); g.wait_for_timeout(900)
        for _ in range(12):
            if g.evaluate("KAF.G.mode=='hub'&&!KAF.UI.isOpen()"): break
            g.keyboard.press('Enter'); g.wait_for_timeout(700)
        ok('klavyeyle ocak başına varış', g.evaluate("KAF.G.mode=='hub'&&!KAF.UI.isOpen()"), g.evaluate("[KAF.G.mode,KAF.UI.isOpen(),document.querySelector('#ui').innerText.slice(0,200)]"))
        g.wait_for_timeout(1500); x0 = g.evaluate('KAF.G.P.z'); g.keyboard.down('KeyS'); g.wait_for_timeout(700); g.keyboard.up('KeyS'); ok('S ile yürüyor', g.evaluate('KAF.G.P.z') > x0 + .5, [x0, g.evaluate('KAF.G.P.z')])
        g.evaluate("KAF.newRun()"); g.wait_for_function("KAF.G.mode=='fight'", timeout=60000); g.mouse.move(500, 150); g.mouse.down(); g.wait_for_timeout(250); ok('sol tık vuruyor', g.evaluate("KAF.G.P.st=='atk'||KAF.G.P.combo>0")); g.mouse.up()
        g.wait_for_timeout(700); g.keyboard.press('Space'); g.wait_for_timeout(60); ok('boşluk atılıyor', g.evaluate('KAF.G.P.dashT>0||KAF.G.P.dashCd>0||KAF.G.P.dashN>0'))
        g.keyboard.press('Escape'); g.wait_for_timeout(400); ok('Esc duraklatıyor', g.evaluate('KAF.UI.isOpen()&&KAF.G.paused')); g.keyboard.press('Escape'); g.wait_for_timeout(400); ok('Esc sürdürüyor', g.evaluate('!KAF.UI.isOpen()&&!KAF.G.paused')); ok('hatasız', not g.errs, g.errs[:3])
        print('kayıt ve dayanıklılık')
        g.evaluate("KAF.takeBoon({id:'anka_atk',r:2,l:1});KAF.sweepTo(0,3,'fight')"); g.wait_for_timeout(2500); g.evaluate("location.reload()"); g.wait_for_timeout(2500)
        c = g.query_selector('[data-a=cont]'); ok('devam düğmesi', bool(c))
        if c: c.click(); g.wait_for_function("KAF.G.R&&KAF.G.mode=='fight'", timeout=60000); ok('oda ve güç geri geldi', g.evaluate("KAF.G.R.n==3&&KAF.G.P.boons.anka_atk?.r==2"), g.evaluate('[KAF.G.R.n,KAF.G.P.boons]'))
        g.evaluate("(()=>{const x=document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context');x.loseContext();setTimeout(()=>x.restoreContext(),300)})()"); g.wait_for_timeout(2500)
        g.errs = [e for e in g.errs if 'Context Lost' not in e]; n = g.evaluate("(()=>{const f=KAF.gfx.info();return f.calls})()"); ok('WebGL kaybından dönüyor', n > 5 and not g.errs, [n, g.errs[:3]])
        g.set_viewport_size({'width': 360, 'height': 640}); g.wait_for_timeout(500); ok('boyut değişimi', g.evaluate("Math.abs(document.querySelector('canvas').getBoundingClientRect().width-innerWidth)<1")); g.context.close()
        c = b.new_context(); g = c.new_page(); g.add_init_script("HTMLCanvasElement.prototype.getContext=()=>null"); g.goto(U + '?lang=tr'); g.wait_for_timeout(1200); ok('WebGL yoksa açıklama', 'WebGL' in g.evaluate('document.body.innerText'), g.evaluate('document.body.innerText')[:200]); c.close()
        print('eski hatalar')
        g = page('test&q=0&lang=tr', 640, 360); g.evaluate("KAF.UI.hide();KAF.setWeapon('asa');KAF.hub().then(()=>0)"); g.wait_for_function("KAF.G.mode=='hub'&&!KAF.G.busy", timeout=60000)
        g.evaluate("KAF.newRun()"); g.wait_for_function("KAF.G.R&&!KAF.G.busy", timeout=60000); g.evaluate("KAF.sweepTo(0,7,'boss')"); g.wait_for_function("KAF.G.mode=='bossintro'", timeout=60000)
        g.keyboard.press('Escape'); g.wait_for_selector('[data-a=quit]'); g.wait_for_timeout(300); g.click('[data-a=quit]'); g.wait_for_timeout(500)
        if g.query_selector('[data-a=quit]') and g.evaluate('KAF.UI.isOpen()'): g.click('[data-a=quit]')
        g.wait_for_function("KAF.G.mode=='hub'&&!KAF.G.busy", timeout=60000); ok('büyük düşman girişinde çıkınca takılmıyor', g.evaluate('!KAF.G.pend'))
        g.evaluate("KAF.newRun()"); g.wait_for_function("KAF.G.foes.length>0", timeout=60000); ok('sonraki masalda düşman geliyor', True)
        g.evaluate("KAF.G.P.hp=5;KAF.G.mode='bossdead';KAF.G.P.fall()"); ok('büyük düşmanla birlikte düşmüyor', g.evaluate('!KAF.G.P.dead'))
        g.evaluate("KAF.UI.hide();KAF.hub().then(()=>0)"); g.wait_for_timeout(600); g.wait_for_function("KAF.G.mode=='hub'&&!KAF.G.busy", timeout=60000); g.evaluate("KAF.G.P.x=-3.4;KAF.G.P.z=-.4"); g.wait_for_timeout(500); g.keyboard.press('e'); g.wait_for_timeout(500); a = g.evaluate('KAF.UI.isOpen()'); g.keyboard.press('e'); g.wait_for_timeout(700); ok('E paneli açıp kapatıyor', a and not g.evaluate('KAF.UI.isOpen()'), a)
        g.evaluate("localStorage.setItem('kaf.run','{\"v\":1,\"R\":{}}');location.reload()"); g.wait_for_timeout(2500); g.evaluate("document.querySelector('[data-a=cont]')?.click()"); g.wait_for_function("KAF.G.mode=='hub'", timeout=60000); ok('bozuk kayıt ocak başına düşüyor', not g.errs, g.errs[:3]); g.context.close()
        print('dokunma')
        g = page('test&q=0&lang=tr', 844, 390, True); g.evaluate("KAF.UI.hide();KAF.setWeapon('asa');KAF.hub().then(()=>0)"); g.wait_for_timeout(3000); z0 = g.evaluate('KAF.G.P.x'); d = g.context.new_cdp_session(g)
        d.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': 150, 'y': 250, 'id': 1}]}); d.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': 205, 'y': 250, 'id': 1}]}); g.wait_for_timeout(800); ok('çubukla yürüyor', g.evaluate('KAF.G.P.x') > z0 + .5, [z0, g.evaluate('KAF.G.P.x')])
        d.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); g.wait_for_timeout(200); ok('bırakınca duruyor', g.evaluate('KAF.I.mx') == 0); ok('hatasız', not g.errs, g.errs[:3]); g.context.close()
        if len(sys.argv) < 2:
            print('baştan sona')
            for w, m in (('asa', {}), ('yay', {}), ('gurz', {})):
                g = page('test&q=0&lang=tr', 320, 180); g.set_default_timeout(0); t = time.time(); r = g.evaluate(bot, dict(weapon=w, skill=.9, god=1, meta=m)); k = g.evaluate('KAF.gfx.mem()')
                ok(f"{w}: {r['win']}, {r['t']} sn oyun, {time.time() - t:.0f} sn sürdü, {r['kills']} düşman, {k}", r['win'] is True and not g.errs, [r['room'], g.errs[:3]]); g.context.close()
        b.close()
finally: srv.kill()
print('HATA SAYISI', bad) if bad else print('hepsi tamam'); sys.exit(bool(bad))
