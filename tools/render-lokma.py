# Lokma sprite'larını üretir: pip install playwright pillow
import base64, io, pathlib, sys
from PIL import Image
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parent.parent
out = root / 'site/img'
size = int(sys.argv[1]) if len(sys.argv) > 1 else 440
#        ad,          tohum, tür (0 şerbet, 1 fıstık, 2 susam, 3 vişne, 4 çikolata), iç
SET = [('serbet', 1.3, 0, 0), ('fistik', 2.1, 1, 0), ('susam', 3.7, 2, 0), ('visne', 4.4, 3, 0), ('cikolata', 5.2, 4, 0), ('ic', 1.3, 0, 1)]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page()
    pg.goto((root / 'tools/lokma.html').as_uri())
    for name, seed, kind, inner in SET:
        d = pg.evaluate('a=>render(...a)', [size, seed, kind, inner])
        im = Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGBA')
        im.save(out / f'{name}.webp', quality=84, method=6)
        print(name, im.size, (out / f'{name}.webp').stat().st_size)
    b.close()
