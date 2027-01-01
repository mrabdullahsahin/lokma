# Lokma

Tek lokmalık oyunlar. Her lokma zip hâliyle en çok 13 KB (13.312 bayt), bedava, reklamsız, üyeliksiz ve çerezsiz.

**Site:** https://abdullahsahin.org/lokma/

| Oyun | Paket | Adres |
|---|---|---|
| Hat 13 / Line 13 | `games/hat-13/hat13.zip` | `/hat-13/` |
| Avuç Bahçe / Pocket Garden | `games/avuc-bahce/avuc-bahce.zip` | `/avuc-bahce/` |
| Yağmurlu Kafe / Rainy Day Café | `games/yagmurlu-kafe/yagmurlu-kafe.zip` | `/yagmurlu-kafe/` |
| Küçük Oda / Little Room | `games/kucuk-oda/kucuk-oda.zip` | `/kucuk-oda/` |
| Minik Fırın / Tiny Bakery | `games/minik-firin/minik-firin.zip` | `/minik-firin/` |
| Buğu / Fogged Up | `games/bugu/bugu.zip` | `/bugu/` |
| Kırıntı / Crumbs | `games/kirinti/kirinti.zip` | `/kirinti/` |
| Kâğıt Uçak / Paper Planes | `games/kagit-ucak/kagit-ucak.zip` | `/kagit-ucak/` |
| İstif / Stow | `games/istif/istif.zip` | `/istif/` |
| Leblebi / Chickpea | `games/leblebi/leblebi.zip` | `/leblebi/` |
| Teneke Tabur / Tin Squad | `games/teneke-tabur/teneke-tabur.zip` | `/teneke-tabur/` |
| Patlak Mısır / Popcorn | `games/patlak-misir/patlak-misir.zip` | `/patlak-misir/` |
| Cambaz / Big Top | `games/cambaz/cambaz.zip` | `/cambaz/` |
| Çamurluk / Mudguard | `games/camurluk/camurluk.zip` | `/camurluk/` |
| Kandil / Lantern | `games/kandil/kandil.zip` | `/kandil/` |

### Ana yemek

13 KB sınırına bağlı olmayan büyük oyun:

| Oyun | Kaynak | Adres |
|---|---|---|
| Kaf Dağı'nın Ardı / Beyond Mount Kaf | `games/kaf/src` | `/kaf/` |

Açılır kapanır bir masal kitabında geçen üç boyutlu aksiyon oyunu: 4 bölüm, 4 büyük düşman, 17 düşman türü, 3 silah, 54 güç. Bir masal 20-25 dakika sürer. Modeller, sesler ve müzik kodla üretilir; indirilen dosya sıkıştırılmış hâliyle yaklaşık 330 KB.

## Çalıştırma

```bash
npm run dev      # derler ve http://localhost:4173/lokma/ adresinde açar
npm run build    # yalnızca dist/ üretir
```

Derleyicinin bağımlılığı yok, Node 20+ yeter. `npm install` yalnızca oyun paketlemek ve ana yemeği derlemek için gerekir.

## Yapı

```
games/games.json        oyun listesi; menü, sitemap, llms.txt ve JSON-LD buradan üretilir
games/<oyun>/           okunabilir kaynak (index.html) ve 13 KB'lık paket
site/i18n/<dil>.json    metinler: tr, en, de, es, fr, ar
site/styles.css main.js sayfanın görünümü ve davranışı
site/og, site/public    paylaşım görselleri ve ikonlar (tools/og.py üretir)
games/mains.json        ana yemekler (13 KB sınırı dışındaki oyunlar)
games/kaf/src           Kaf Dağı'nın Ardı'nın modülleri; build/ klasörü yayına giden derlenmiş hâlidir
tools/build.mjs         statik derleyici
tools/kaf.mjs           games/kaf/src → games/kaf/build
tools/pack.mjs          oyunu 13 KB paketine çevirir, sınır aşılırsa hata verir
```

## Yeni oyun eklemek

1. `games/<oyun>/index.html` dosyasını tek parça olarak yaz (bir `<style>`, bir `<script>`).
2. `games/games.json` listesine ekle.
3. `site/i18n/*.json` içinde `menu` altına kısa açıklamasını yaz. Anahtar, tiresiz oyun adıdır (`hat-13` → `hat13`).
4. `npm install && npm run pack <oyun>` ile paketle.
5. `site/og/<oyun>.jpg` (1200×630) ekle, `npm run build` ile kontrol et.

Yeni dil için `site/i18n/<dil>.json` ekle, `tools/build.mjs` içindeki `LANGS` listesine yaz ve `npm run og` çalıştır.

## Kaf Dağı'nın Ardı'nı değiştirmek

```bash
npm install
npm run kaf                       # kaynağı derler (--dev: okunabilir çıktı)
npm run build && python3 tests/kaf.py   # girdi, paneller, kayıt, WebGL kaybı ve baştan sona bot
python3 tools/kaf-shots.py        # vitrin ve paylaşım görselleri
```

Yayın sırasında kurulum adımı olmadığı için `games/kaf/build` depoda durur; kaynağı değiştirince onu da gönder.
Bölüm, düşman, güç ve fiyat ayarları `games/kaf/src/data.js` içinde. Adrese `?test` eklenirse oyun `window.KAF` ile dışarıdan yönetilebilir.

## Yayın

`main` dalına gelen her push GitHub Actions ile GitHub Pages'e çıkar. `dev` dalında yalnızca derleme denenir.
İlk seferde depoda **Settings → Pages → Source: GitHub Actions** seçilmeli.

Özel alan adı kullanılacaksa **Settings → Secrets and variables → Actions → Variables** altına `SITE_URL` eklenir
(ör. `https://lokma.games`). Canonical, hreflang, sitemap ve paylaşım adresleri buna göre değişir.

## Lisanslar ve veriler

Yazı tipleri SIL OFL 1.1 (`site/fonts/OFL.txt`; Kaf Dağı'nın Ardı'nda Yeseva One'ın "Kaf Baslik" adlı alt kümesi ve Alegreya). three.js MIT. Hat 13'ün harita verileri: © OpenStreetMap katkıcıları (ODbL), GeoNames (CC BY 4.0), Natural Earth, 4TU.ResearchData (CC0).
