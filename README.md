# Kartvizit Sepeti Referans Haritası

[kartvizitsepeti.com.tr](https://www.kartvizitsepeti.com.tr) için Türkiye il haritası üzerinde referans gösterimi. Bağımlılığı yoktur; harita SVG olarak çizilir (karo/tile sunucusu gerekmez).

- İle dokununca yakınlaşır, işletmeler pin ve ad olarak görünür
- Pine gelince / dokununca yapılan işin görseli açılır
- Arama, il, ürün ve sektör süzgeci; ile özel bağlantı (`#izmir`)
- İli bilinmeyen kayıtlar (arsiv.json içinde plaka `0`) pinsiz olarak "Diğer" grubunda listelenir
- Plaka yerine ülke adı yazılan kayıtlar "Yurt dışı" altında ülke ülke listelenir
- Sektör sayfalarına gömülebilir: `<p class="stil-ks-hs-SEKTORSLUG">`

## Kullanım

```html
<p class="stil-ks-harita-yer"></p>
<script>window.KHR_AYAR={api:'https://ornek.com/api/public/referanslar',whatsapp:'905XXXXXXXXX'}</script>
<script src="https://cdn.jsdelivr.net/gh/msarikayapro/kartvizitsepeti-referans-haritasi@1.7.0/dist/khr.min.js"></script>
```

Veri ucu şu biçimde JSON döndürmelidir:
`{sektorler:[{id,ad,slug}], urunler:[{id,ad}], kayitlar:[{id,ad,il(plaka),il_adi,ilce,sektor,urunler[],ay,son,is_sayisi,gorseller[]}]}`;
görseller `{api}/gorsel/{kod}?b=k|b` adresinden alınır.

## Derleme

`node build.js` (terser ve csso gerekir) → `dist/khr.min.js`

## Kaynaklar

- İl sınırları: [cihadturhan/tr-geojson](https://github.com/cihadturhan/tr-geojson)
- İlçe koordinatları: [nihatyldz42/turkiye_il_ilce_koordinat_verileri_json](https://github.com/nihatyldz42/turkiye_il_ilce_koordinat_verileri_json)

MIT lisanslıdır.
