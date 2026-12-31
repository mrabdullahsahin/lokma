"""Daha önce bulunmuş hatalar geri gelmesin diye: python3 tests/regress.py (önce npm run build)."""
import os, sys
from playwright.sync_api import sync_playwright
D = 'file://' + os.path.abspath('dist') + '/'
bad = 0
def ok(name, v, info=''):
    global bad
    bad += not v
    print('  tamam' if v else '  HATA ', name, info if not v else '')
with sync_playwright() as p:
    b = p.chromium.launch()
    def page(slug, w=1280, h=800, touch=False, lang='tr'):
        c = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch, locale=lang)
        q = c.new_page(); q.errs = []
        q.on('pageerror', lambda e: q.errs.append(str(e)))
        q.goto(D + slug + '/index.html?lang=' + lang); q.wait_for_timeout(200)
        return q
    # basılı tutulan tuş bitiş ekranını atlatmasın
    q = page('teneke-tabur'); q.evaluate('start(0)'); q.keyboard.down('Space'); q.wait_for_timeout(50)
    q.evaluate('lives=0;P.hp=1;P.inv=0;hurt()')
    for _ in range(12): q.keyboard.down('Space'); q.wait_for_timeout(60)
    q.keyboard.up('Space'); q.wait_for_timeout(80); ok('bitiş ekranı kalıyor', q.evaluate('!live'))
    q.keyboard.press('Space'); q.wait_for_timeout(80); ok('yeni basış yeniden başlatıyor', q.evaluate('!!live'))
    # duraklatınca sürükleme bırakılsın
    for slug, var in [('kagit-ucak', 'pull'), ('istif', 'drag'), ('kucuk-oda', 'drag'), ('bugu', 'held')]:
        q = page(slug); q.evaluate('start(0)'); q.wait_for_timeout(900); q.mouse.move(640, 420); q.mouse.down(); q.mouse.move(660, 440)
        q.keyboard.press('Escape'); q.mouse.up(); q.evaluate('pause(0)'); q.mouse.move(700, 460); q.wait_for_timeout(80)
        ok(slug + ' sürükleme bırakıldı', q.evaluate('!' + var), q.evaluate('JSON.stringify(%s)' % var)); ok(slug + ' hatasız', not q.errs, q.errs)
    # döndürünce düşmanlar ızgarada kalsın
    q = page('patlak-misir', 390, 844, True); q.evaluate('start(0);lv=5;load();P.inv=1e9')
    r = 1
    for i in range(8):
        q.wait_for_timeout(700); q.set_viewport_size({'width': 844, 'height': 390} if i % 2 == 0 else {'width': 390, 'height': 844}); q.wait_for_timeout(120)
        r = r and q.evaluate('en.every(e=>inn(round(e.x),round(e.y))&&inn(e.tx,e.ty)&&(e.k==2||free(e.tx,e.ty)))')
    ok('patlak-misir döndürme', r)
    # iki başparmak
    q = page('cambaz', 844, 390, True); q.evaluate('start(0);intro=0;bt=1')
    q.evaluate("self.down(W*.8,99,{pointerId:1});self.down(9,99,{pointerId:2});self.up(9,9,{pointerId:1})"); ok('cambaz iki parmak', q.evaluate('keys.D&&!keys.A'))
    q.evaluate("up(1,1,{pointerId:2})"); ok('cambaz bırakınca kalkıyor', q.evaluate('!keys.D'))
    ok('cambaz boş trapez alkış kaybettirir', q.evaluate('(()=>{start(0);st=2;setup();ap=60;for(let i=0;i<60*40&&live;i++)tick(1/60);return !live||ap<40})()'))
    # kırıntılar ulaşılabilir yere düşsün
    q = page('kirinti'); ok('kirinti saçılma', q.evaluate('(()=>{start(0);let k=0;for(let i=0;i<300;i++){lives=3;inv=0;ant.x=80;ant.y=24.3;ant.c=[0,1,2,3];crumbs=[];hurt("");k+=crumbs.some(c=>blocked(c.x,c.y,4))}return !k})()'))
    # arıya çarpan taş tek ceza öder
    q = page('kagit-ucak'); ok('kagit-ucak tek ceza', q.evaluate('(()=>{start(0);score=1000;birds=[{k:4,x:200,y:90,z:1,v:0,d:1,t:0,r:0}];shots=[{x:200,y:95,vx:0,vy:-9,r:0}];for(let i=0;i<30;i++){birds.length=1;tick(1/60)}return score==980})()'), q.evaluate('score'))
    # yarım kalan kayıt silinmesin
    q = page('bugu'); q.evaluate("store(ID,'3,3,3,3,3,3,3,3,0,0,0,0')"); q.reload(); q.wait_for_timeout(200); q.evaluate('start(0)'); ok('bugu ilerleme duruyor', q.evaluate('stars[5]==3'))
    # kandil: vuruş donmasında atılma kaybolmasın
    q = page('kandil'); ok('kandil atılma', q.evaluate("(()=>{start(0);P.dc=0;stop_=.05;press('B',1);for(let i=0;i<8;i++)tick(1/60);return P.dc>0})()"))
    # hat 13 duraklatma ekranı
    q = page('hat-13'); q.click('#bd'); q.wait_for_timeout(300); q.keyboard.press('Escape'); q.wait_for_timeout(100)
    ok('hat-13 duraklatma paneli', q.evaluate("!$('pn').hidden&&!!$('br')&&!!$('bm')")); q.click('#br'); q.wait_for_timeout(100); ok('hat-13 sürdür', q.evaluate("!paused&&$('pn').hidden&&!$('hud').hidden"))
    q.keyboard.press('Escape'); q.click('#bm'); q.wait_for_timeout(200); ok('hat-13 menüye dönüş', q.evaluate("phase=='menu'&&!paused")); q.click('#bd'); q.wait_for_timeout(200); ok('hat-13 yeniden başlar', q.evaluate("phase=='play'&&!paused") and not q.errs, q.errs)
    # geri bağlantısı geldiği dile dönsün
    for l in ['tr', 'en', 'de', 'es', 'fr', 'ar']:
        q = page('kandil', lang=l); h = q.get_attribute('#pn .ft a', 'href'); ok('geri ' + l, h == ('../' if l == 'tr' else f'../{l}/') and q.evaluate('lang') == ('tr' if l == 'tr' else 'en'), h)
    b.close()
print('TAMAM' if not bad else f'{bad} HATA'); sys.exit(bad > 0)
