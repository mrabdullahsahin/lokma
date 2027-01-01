#!/usr/bin/env python3
"""Kaf Dağı'nın Ardı'nın vitrin ve paylaşım görselleri: npm run kaf && python3 tools/kaf-shots.py
Oyunun kendi sahnesi kurulur, kamera yaklaştırılır; çizim ya da rötuş yok."""
import io, json, pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
bot = (root / 'tests/kaf.bot.js').read_text(); bot = bot[bot.index('(opts)'):]
STAGE = '''([x,z,d,p,y,h])=>{const K=KAF,P=K.G.P,b=K.G.boss,c=K.gfx.cam;document.body.classList.add('foto');
P.x=-2.9;P.z=2.3;P.ang=-.55;b.x=1.3;b.z=-.7;b.ang=2.45;P.rig.F.w=0;b.rig.F.w=0;
K.gfx.scene.background.set('#3a0f2b');Object.assign(c,{x,tx:x,z,tz:z,dist:d,td:d,pitch:p,tp:p,yaw:y,ty:y,h,th:h,tr:0,kick:0,fit:1});K.gfx.camUpdate(0);K.gfx.render()}'''
OG = '''<style>#og{position:fixed;inset:0;z-index:99;color:#f7ecd2;font-family:'Kaf Baslik';padding:44px 56px;background:linear-gradient(90deg,#3a0f2bd9 0,#3a0f2b00 62%)}
#og b{display:block;font:400 92px/1 'Kaf Baslik';max-width:620px;text-shadow:0 5px 0 #0006}#og p{font:700 34px/1.2 Alegreya;margin:22px 0;color:#ffd98a}#og i{position:absolute;right:40px;bottom:34px;background:#bcd46a;color:#3a0f2b;font:400 34px/1 'Kaf Baslik';padding:14px 24px 16px;border-radius:99px}</style>
<div id=og><b>Kaf Dağı’nın Ardı</b><p>Beyond Mount Kaf</p><i>Lokma</i></div>'''
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'])
    q = b.new_page(viewport={'width': 1920, 'height': 900})
    q.add_init_script('localStorage.setItem("kaf.settings",JSON.stringify({numbers:false}))')
    q.goto((root / 'games/kaf/build/index.html').as_uri() + '?test&lang=tr&q=2'); q.wait_for_timeout(1500)
    q.add_style_tag(content='.foto #ui,.foto #hurt,.foto #flash,.foto #veil{display:none!important}')
    q.evaluate(f'({bot})({json.dumps(dict(init=1, god=1, skill=.8, weapon="asa", start=[0, 7, "boss"], boons=["anka_atk", "ay_dolunay"]))})')
    q.evaluate('__run(4.6)'); wide = [-.1, -.6, 19, .33, .12, 1.5]
    for _ in range(600):  # dev kazandakileri savurana kadar dövüşü ilerlet
        q.evaluate('__run(.08)'); q.evaluate(STAGE, wide)
        if q.evaluate('(l=>l.length>=4&&l.every(s=>s.t>.22))(KAF.G.shots.filter(s=>s.lob))'): break
    for name, w, h, cam in (('wide', 1920, 900, wide), ('tall', 900, 1000, [-.7, -.3, 21, .36, .12, 1.3]), ('og', 1200, 630, [-3, -.3, 18, .34, .12, 1.1])):
        q.set_viewport_size({'width': w, 'height': h}); q.wait_for_timeout(500); q.evaluate(STAGE, cam)
        if name == 'og': q.evaluate("h=>document.body.insertAdjacentHTML('beforeend',h)", OG)
        q.wait_for_timeout(300); im = Image.open(io.BytesIO(q.screenshot())).convert('RGB')
        f = root / ('site/og/kaf.jpg' if name == 'og' else f'site/img/kaf{"" if name == "wide" else "-m"}.webp')
        im.save(f, quality=82, **({'optimize': True, 'progressive': True} if name == 'og' else {'method': 6})); print(f.name, f.stat().st_size)
    b.close()
