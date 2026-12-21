# Growth report

- Report date: 2026-12-21
- Model: claude-opus-5-5
- Requests: 1 sent, 0 from the local cache, 0 failed, 0 not run
- Tokens this run: 32646 input (0 read from the prompt cache), 45655 output
- Cost of this task in this run: $1.06 (run total so far $5.98 of the $15.00 budget; computed from the price table in audit.mjs, not from the invoice)
- Written by the model from CLAUDE.md, robots.txt, sitemap.xml, vercel.json and the page inventory. It had no traffic data.
- Nothing on the site was changed. Every finding is a suggestion for a person to check.

---

# Dopazon büyüme raporu

> **Not:** Proje notlarına göre rapor Türkçe yazıldı. Site metinleri, dosya adları, kod ve GA4 event adları İngilizce bırakıldı.

## Özet (5 satır)

1. **Trafik verim yok.** Bu sıralama veriye değil, katalog, sayfa envanteri ve proje notları üzerinden yaptığım akıl yürütmeye dayanıyor. Tahmin olan yerleri ayrıca belirttim.
2. **Önce geliri koruyun.** Kalan Amazon kalıbı ifadeler, gerçek yorum gibi okunan şaka puanlar ve katalogdaki gerçek marka adları Associates hesabını riske atıyor. Bu adlar arasında GripMax, NatureBox, SpaRitual, SlimBook, EdgeCraft, Ultrabook/Intel, Dolby ve RTX var. Hesap kapanırsa affiliate geliri sıfırlanır.
3. **Affiliate tıklamaları şu an yalnızca `product.html`'den geliyor.** Yeni yerleşimler her zaman isteğe bağlı olmalı ("gerçeğini hâlâ istiyorum"). Adaylar: sipariş sonrası, istek listesi (7 gün kuralıyla) ve bazı servis sayfaları.
4. **Ziyaret için en somut kaldıraçlar:** UTM'li paylaşılabilir "$0 fişi", ürün sayfası title ve canonical, ana sayfa h1, "alışveriş isteği" niyetine yönelik bir sayfa ve servis sayfaları arası bağlantılar.
5. **Ölçüm ön koşulu:** GA4 admin'de `placement`, `item_list_name`, `flow` ve `savings` henüz kayıtlı değilse aşağıdaki ölçümlerin çoğu raporlarda görünmez. İşe bunu kontrol ederek başlayın.

Staging olmadığı için her değişikliği önce `npx serve -p 5500 .` ile yerelde deneyin. Yeni affiliate yerleşimlerinin hepsinde `rel="sponsored"`, `data-placement` ve şu açıklama bulunmalı: *"As an Amazon Associate, Dopazon earns from qualifying purchases."*

---

## Öncelikli iyileştirmeler

### 1. Amazon kalıbını hatırlatan kalan ifadeleri kaldırın
**Önem: yüksek · Efor: S**

**Dosyalar:** `index.html`, `product.html`, `dopamarket.html`, `shop.html`

**Değişecek metinler:**

| Dosya | Şu an | Yerine |
|---|---|---|
| `index.html` `<title>` | `Dopazon.com: Satisfy the Urge. Keep the Money.` | `Dopazon: Satisfy the Urge. Keep the Money.` |
| `product.html` | `📍 Delivering to your imagination` | (silin) |
| `product.html` | `✓ FREE fake delivery by Tomorrow` … `FREE Fake Delivery — Arrives between tomorrow and the day after` … `No real shipping involved.` | Tek satır: `Delivery: none. Nothing ships, nothing is charged.` |
| `product.html` | `From Dopazon Store · Shipped from nowhere, on purpose` | `A pretend product from Dopazon Store` |
| `product.html` | `You save: $0 (100%)` | `Not spent: $189` (liste fiyatı JS ile, sitenin geri kalanındaki "not spent" diliyle uyumlu) |
| `dopamarket.html` | `📍 Delivering to: Your location` | `📍 Delivery area: wherever you're sitting` |
| `shop.html` | `Place Your Free Order` | `Check out for $0` (`preview-a.html` ile aynı dil) |

**Neden:**
- `Dopazon.com:` ön eki, Amazon'un sayfa başlığı formatının (`Amazon.com: …`) aynısı.
- "Delivering to", yasaklı "Deliver to" ifadesinin varyantı.
- "Shipped from", yasaklı "Ships from" ifadesinin varyantı.
- "You save:" ve "Place your order", Amazon'un imza metinleri.

Notlardaki "variant of an Amazon mark" riski zaten açık. Bu metinler o riski büyütüyor ve affiliate gelirinin tamamını tehlikeye atıyor.

**Ölçüm:** Doğrudan bir GA metriği yok; bu bir risk kapatma işi. Buton metni değiştiği için `purchase` (`flow=cart`) sayısını değişiklikten önceki ve sonraki 2 haftayla karşılaştırın. `CLAUDE.md`'deki analytics tablosunda "Place Your Free Order" geçen satırı da güncelleyin.

### 2. Şaka puan ve yorumları gerçek gibi sunmayı bırakın
**Önem: yüksek · Efor: S**

**Dosya:** `product.html`

**Sorunlar:**
- `★★★★★ 4.8 | 0 ratings` satırı kendi içinde çelişiyor (sıfır puanla 4.8 olmaz) ve gerçek bir ortalama gibi okunuyor.
- `Customer Reviews` başlığı Amazon'un birebir başlığı ve yorumları gerçek müşteri yorumu gibi sunuyor. Site kuralı bunu açıkça yasaklıyor.

**Yeni metin:**
- Puan satırı: `★★★★★ 4.8 (a made-up number, like everything here)`
- h2: `Reviews (all invented by Dopazon)`
- h2'nin altına: `Nobody bought this, so nobody reviewed it. These are jokes we wrote.`

Sayfada `Review` veya `AggregateRating` JSON-LD olmadığını da kontrol edin.

**Ölçüm:** Güven işi. `affiliate_click` (`placement=buy_box`) değişmemeli.

### 3. Katalogdaki gerçek marka ve ürün serisi adlarını değiştirin
**Önem: yüksek · Efor: S**

**Dosya:** `catalog.js` (aynı adlar `DZ_DETAILS` uzun metinlerinde de geçiyorsa oralarda da)

| id | Şu an | Sorun | Öneri |
|---|---|---|---|
| na1 | `GripMax All-Season Tire` | GRIPMAX gerçek bir lastik markası, üstelik aynı ürün | `All-Season Touring Tire — 60k Mile Tread Warranty` |
| p021 | `SpaRitual Facial Steamer` | SpaRitual gerçek bir güzellik markası | `Facial Steamer — Ionic Mist, 30min Run` |
| p042 | `SlimBook 14` | SLIMBOOK gerçek bir dizüstü markası | `14" Thin-and-Light Laptop — 16GB RAM, 1TB NVMe` |
| nq1 | `EdgeCraft Santoku Knife Set` | EdgeCraft gerçek bir bıçak bileme üreticisi | `Damascus Santoku Knife Set — 5 Piece` |
| se12 | `UltraBook Pro — … Intel i9 …` | "Ultrabook" ve "Intel" Intel'in markaları | `14" OLED Laptop — Top-Tier CPU, 32GB RAM` |
| se14 | `QLED TV 65" — … Dolby Vision …` | Dolby kesin bir marka; QLED tartışmalı | `65" 4K TV — Quantum Dot, 120Hz, HDR, Gaming Mode` |
| p071 | `RTX Class GPU` | RTX NVIDIA'nın markası | `RaidBook Gaming Laptop — 240Hz, High-End GPU` |
| nm2 | `KeyStage 88` | Gerçek "Keystation 88" serisine bir-iki harf uzaklıkta | `88-Key Digital Piano — Weighted Hammer Action` |
| p043 | `GoldTone Over-Ear Monitors — Hi-Res Certified` | Gold Tone gerçek bir enstrüman markası; "Hi-Res" bir logo programı | `Closed-Back Studio Monitors — 40mm Drivers` |
| p123 | `BackBeat Drum Kit` | BackBeat gerçek bir kulaklık serisi (orta güven) | `5-Piece Drum Kit — Hardware Included` |

**Mağaza adları (`store` alanı):**

| Mağaza | Ürünler | Güven | Öneri |
|---|---|---|---|
| `NatureBox` | fd1–fd8, p061–p070 (18 ürün) | Kesin: ABD'de gerçek bir atıştırmalık şirketi, üstelik aynı kategori | `Pretend Pantry` |
| `GlowLab` | 21 ürün | Oldukça emin (Yeni Zelanda'da cilt bakım markası) | `Pretend Vanity` |
| `PetParadise` | 19 ürün | Oldukça emin (ABD'de evcil hayvan oteli zinciri) | `Pretend Pet Shop` |

"Pretend ___" kalıbı parodiyi güçlendiriyor. Yine de yayından önce USPTO/EUIPO'da hızlı bir arama yapın.

Seed DB'deki `stores` tablosunda aynı adlar varsa yalnızca `user_id IS NULL` satırlarını değiştirin.

**Ölçüm:** GA metriği yok; Associates hesabını koruyor.

### 4. `TRADEMARKS` listesine yeni adları ekleyin
**Önem: orta · Efor: S**

**Dosya:** `shop.html`

**Eklenecekler:** `gripmax`, `naturebox`, `sparitual`, `slimbook`, `edgecraft`, `ultrabook`, `intel`, `dolby`, `rtx`, `nvidia`, `keystation`, `gold tone`, `goldtone`, `glow lab`, `pet paradise`.

Eşleşme substring ile yapılıyorsa `intel`, "intelligent" kelimesini de yakalar. Kelime sınırı (`\b`) kullanın.

**Neden:** Kullanıcıların ürettiği ürün adları da aynı riski taşıyor.

**Ölçüm:** Yok (koruma).

### 5. Sipariş sonrasında isteğe bağlı "gerçeğini hâlâ istiyorum" seçeneği ekleyin
**Önem: orta · Efor: M**

**Dosyalar:** `shop.html` (sipariş onay ekranı), `index.html` (one-tap onayı)

**Ne:** Onay ekranının altına kapalı gelen bir soru ekleyin. Link yalnızca "No" seçilirse görünsün.

- Soru: `Did that scratch the itch?`
- Butonlar: `[Yes, I'm good]` `[Not really — show me the real one]`
- "Not really" seçilirse: `See similar real ones on Amazon` linki ve açıklama metni.

Çok ürünlü siparişte link en pahalı ürün için gösterilsin. Etiket: `data-placement="post_checkout"`.

Sipariş sonrası tek soruluk feedback istemi zaten var (yapıldı, 2026‑10‑12). Onun sorusunu göremiyorum; ikisi üst üste binmesin.

**Neden:** `purchase`, sitedeki en net "ürüne karar verdim" anı. Modelin kendisi de "gerçeğini alırdım diyene link göster" üzerine kurulu. "Yes" cevabı link göstermiyor; bu yüzden urge'ü tatmin olan kişiyi tekrar tetiklemiyor.

**Ölçüm:** `affiliate_click` (`placement=post_checkout`) ÷ `purchase`, `flow` kırılımıyla. Tıklama oranı tahmin; veri yok.

### 6. İstek listesinde "7 gün kuralı" ile affiliate link gösterin
**Önem: orta · Efor: M**

**Dosyalar:** `wishlist.html`, gerekirse `dzstore.js` (eklenme tarihi saklanmıyorsa)

**Ne:**
- Sayfa başına parodi satırı (yerel bulgudaki eksik): `Things you want, saved for $0. Nothing here ships.`
- 7 günden yeni ürünlerde: `Waiting 4 more days before we show you the real one. Most urges don't last that long.`
- 7 gün ve daha eski ürünlerde: `Still want it after a week? Then it's probably not an impulse.` + `See real ones on Amazon` (`data-placement="wishlist"`) + açıklama metni.

**Neden:** İstek listesi, urge'ü henüz tatmin edilmemiş ürünlerin durduğu yer. Bekleme kuralı markanın vaadiyle uyumlu ve alışveriş sorunu olan kullanıcıya karşı nazik. Tahminim: daha az ama daha niyetli tıklama gelir.

**Ölçüm:** `affiliate_click` (`placement=wishlist`), `add_to_cart` (`item_list_name=wishlist` / `wishlist_all`).

### 7. Paylaşılabilir "$0 fişi" ekleyin (yol haritası 3, önce metin sürümü)
**Önem: orta · Efor: M**

**Dosyalar:** `orders.html`, `account.html` (tasarruf kutusu), `shop.html` ve `index.html` onay ekranları, ortak fonksiyon için `shared.js`

**Ne:** `Share my $0 receipt` butonu ekleyin. `navigator.share` kullanılsın; desteklenmiyorsa panoya kopyalasın.

Paylaşılan metin:
> I just "bought" 3 things for $0 on Dopazon and kept $612. Satisfy the urge, keep the money: https://www.dopazon.com/?utm_source=receipt&utm_medium=share&utm_campaign=receipt

Yeni harici host gerekmediği için CSP değişmez. Görselli fiş (canvas → PNG) sonraki adım (L).

**Neden:** Notlar açıkça "ürün çalışıyor, kimse gelmiyor" diyor. Şu an dışarıya hiçbir paylaşım yolu yok.

**Ölçüm:** Oturum kaynağı `receipt` → `purchase`, `add_to_cart`. İstenirse ileride GA4'ün önerdiği `share` event'i `dzTrack` ile eklenebilir.

### 8. Ürün sayfasına dinamik title, description ve canonical ekleyin; sitemap'e bir alt küme koyun
**Önem: orta · Efor: M**

**Dosyalar:** `product.html`, `sitemap.xml`, sitemap'i `catalog.js`'ten üretecek yeni `gen_sitemap.mjs`

**Ne:** `dzFindProduct(id)` sonrasında şunları ayarlayın:
- `document.title = "UltraRun Pro Sneakers — Get It for $0 | Dopazon"`
- Description: `Add UltraRun Pro Sneakers to your cart and check out for $0. Nothing ships, nothing is charged, and you keep the $189.`
- `<link rel="canonical" href="https://www.dopazon.com/product?id=s1">` ve `og:url`

Sitemap'e 297 ürünün tamamını değil, yalnızca fotoğraflı ve uzun `DZ_DETAILS` metni olanları ekleyin (138 fotoğraflı ürün var). Kalanlar ince sayfa sayılabilir.

**Neden:** Şu an her ürün sayfasının title'ı `Dopazon — Product Detail`. Canonical yok, sitemap'te yer almıyor. Google JS'i işlediği için bu düzeltme arama tarafında işe yarar. Sosyal önizlemeler JS çalıştırmadığı için onlar değişmez. Arama hacmi tahmin; kurgusal ürün adları aranmaz, ama genel ifadeler ("weighted blanket for $0") belki aranır.

**Ölçüm:** `/product` açılış sayfalı organik oturumlar, `add_to_cart` (`item_list_name=product`), `affiliate_click` ürün (`item_id`) bazında.

### 9. Ana sayfanın h1'ini ve meta açıklamasını düzeltin
**Önem: orta · Efor: S**

**Dosya:** `index.html`

**Ne:**
- Şu anki h1 bir ürün adı: `LuxCraft Structured Tote Bag`. Bunu h2 yapın.
- Ürün kartının üstüne görünür, küçük bir h1 ekleyin: `Dopazon: the pretend store where everything costs $0`
- Meta açıklama 172 karakter. 136 karakterlik sürüm: `Dopazon is a pretend store where everything costs $0. Fill a cart, check out free and keep the money. Nothing ships, nothing is charged.`

**Neden:** Arama motoru, ana sayfanın konusunu şu an bir çanta olarak okuyor.

**Ölçüm:** Ana sayfaya organik giriş oturumları, `purchase` (`flow=one_tap`).

### 10. "Alışveriş isteği" niyetine yönelik bir sayfa açın
**Önem: orta · Efor: M**

**Dosyalar:**
- Yeni `why.html`
- `vercel.json` rewrite: `{ "source": "/why", "destination": "/why.html" }`
- `sitemap.xml`
- `index.html` footer'ında "The fine print" altına bir link

**Metin:**
- title: `Got the Urge to Shop? Do It Here for $0 | Dopazon`
- description: `Fill a cart, check out and get the "order placed" moment, all for $0. Dopazon is a pretend store: nothing ships, nothing is charged.`
- h1: `Got the urge to shop? Do it here. It costs $0.`
- Gövde:
  > **How it works.** Pick something. Add it to your cart. Check out. You pay $0, nothing ships, and we keep count of the money you did not spend.
  >
  > **Why bother?** A lot of the fun of shopping is the picking and the "order placed" moment. Dopazon gives you that part and skips the bill.
  >
  > **What Dopazon isn't.** It isn't therapy and it won't fix a real spending problem. If shopping feels out of your control, a doctor or counselor will help more than any website.
  >
  > [Fill a cart for $0 →]

**Neden:** Sitedeki hiçbir sayfa, insanların gerçekte aradığı şeyi ("fake shopping site", "add to cart without buying", "shopping urge") düz metinle karşılamıyor. Hangi ifadenin trafik getireceği tahmin.

**Ölçüm:** `/why` açılışlı oturumlar → `add_to_cart`, `purchase`.

### 11. Uygun servis sayfalarına isteğe bağlı affiliate blokları ekleyin
**Önem: orta · Efor: M**

**Dosyalar:** `dopabook.html`, `dopagym.html`, `dopapet.html`, `dopaair.html`, `dopamarket.html`, `dopafood.html`

Önce bu sayfalarda `shared.js` yükleniyor mu kontrol edin; delegated `affiliate_click` dinleyicisi oradan geliyor. Etiket: `data-placement="service_page"`. Her blokta açıklama metni bulunsun.

| Sayfa | Metin | Link |
|---|---|---|
| DopaBook | `Fake books are free. Real ones are better in the bath.` | `Browse real bestsellers on Amazon` |
| DopaGym | `Fake gains are free. Real ones need dumbbells.` | `Real adjustable dumbbells on Amazon` |
| DopaPet | `Your pet can't tell this is fake. It can tell a real chew toy.` | `Real dog toys on Amazon` |
| DopaAir | `The flight is fake. The neck ache on real flights isn't.` | `Real travel pillows on Amazon` |
| DopaMarket | `The groceries are imaginary. The bags you'd carry them in don't have to be.` | `Reusable grocery bags on Amazon` |
| DopaFood | `The delivery is fake. Cooking at home is real and cheaper.` | `Meal prep containers on Amazon` |

**Neden:** Bu 11 sayfanın hiçbirinde affiliate link yok. Hepsi sitemap'te, yani aramadan gelen kullanıcı için çıkış yolu yok.

**Ölçüm:** `affiliate_click` (`placement=service_page`), `page_location` kırılımıyla.

### 12. Servis sayfaları arasındaki navigasyonu birleştirin
**Önem: orta · Efor: S**

**Dosyalar:** 11 `dopa*.html` dosyasının tamamı

**Sorun:** Her sayfanın nav'ı farklı.
- DopaBook, DopaHealth ve DopaPet yalnızca kendi nav'larında görünüyor; diğer servis sayfalarından bunlara ulaşılamıyor.
- DopaGym'e yalnızca DopaGame bağlantı veriyor.

**Ne:** 11 servisin tamamını içeren aynı statik nav'ı hepsine koyun. Statik HTML olsun ki tarayıcılar linkleri JS olmadan görsün.

**Neden:** Sayfa başına gezinti artar ve yetim kalan üç sayfa taranır hale gelir.

**Ölçüm:** Otomatik `page_view` (dopabook, dopahealth, dopapet) önce ve sonra; oturum başına sayfa sayısı.

### 13. Her servis için ayrı OG görseli hazırlayın
**Önem: orta · Efor: M**

**Dosyalar:** 11 `dopa*.html` dosyası, yeni `og/dopayacht.png` vb. (1200×630)

**Ne:** Her sayfaya kendi `og:image` değerini ve `twitter:card=summary_large_image` ekleyin. `og:title` ve `og:description` eksikse onları da ekleyin; envanterde görünmüyorlar, kontrol edin. Görsellerde marka ve logo olmasın; fotoğraf denetimi kuralı geçerli.

**Neden:** Şu an 11 sayfanın hepsi aynı `og-image.png`'yi kullanıyor. "DopaYacht: Charter a yacht for $0" paylaşılmaya ana sayfadan daha uygun bir şaka. Hangisinin tutacağı tahmin.

**Ölçüm:** Sosyal kaynaklı oturumlar, `page_location` bazında.

### 14. Boş Confessions sayfasındaki yanlış metni düzeltin, linki şimdilik gizleyin
**Önem: orta · Efor: S**

**Dosyalar:**
- `confessions.html`
- Header'daki "Read the Confessions" linkinin geçtiği tüm sayfalar: `index.html`, `shop.html`, `product.html`, `account.html`, `orders.html`, `wishlist.html`, `mystore.html`
- `sitemap.xml`

**Ne:**
- Alt başlık şu an `The community saves millions together`. Akış boşken bu yanlış bir iddia. Yerine: `Tell us what you almost bought and what you kept instead. No judging: most of us nearly bought it too.`
- Boş durum metni: `No confessions yet. Be the first. You can leave your name off.`
- İstatistik kutusunu (`$0 Saved by Community 0 Confessions…`) 5 itiraf birikene kadar gizleyin.
- Header linkini ve sitemap girdisini o zamana kadar kaldırın.
- Örnekle doldurulacaksa (yol haritası 6) her kartta `Example written by Dopazon` etiketi bulunsun.

**Ölçüm:** `confession_submit`.

### 15. Drops "Notify Me" alanını çalışan bir şeye bağlayın
**Önem: orta · Efor: S**

**Dosyalar:** `drops.html`, yeni `drops-reminder.ics`, `vercel.json` (`.ics` için `Content-Type: text/calendar` header'ı)

**Ne:** `notifyEmail` girişinin nereye gittiğini göremiyorum. Hiçbir yere gitmiyorsa kullanıcıya boş bir söz veriyor. Kalacaksa label eksiği de var.

Yerine şu butonu koyun: `Add a daily reminder to my calendar`

```
BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Dopazon//Drops//EN
BEGIN:VEVENT
UID:daily-drops@dopazon.com
DTSTAMP:20260101T000000Z
DTSTART:20260101T090000
RRULE:FREQ=DAILY
SUMMARY:Dopazon: 5 new $0 drops
DESCRIPTION:Grab today's drops and keep your streak. https://www.dopazon.com/drops?utm_source=calendar&utm_medium=reminder&utm_campaign=drops
URL:https://www.dopazon.com/drops?utm_source=calendar&utm_medium=reminder&utm_campaign=drops
END:VEVENT
END:VCALENDAR
```

**Neden:** Son streak check-in tarihi 2026‑10‑17; geri dönüş mekanizması çalışmıyor. Takvim hatırlatması e-posta onayı gerektirmez.

**Ölçüm:** `calendar` kaynaklı oturumlar → `add_to_cart` (`item_list_name=daily_drops`).

### 16. Tamamı düz okunan sağlık ve "klinik" iddialarını kaldırın
**Önem: orta · Efor: S**

**Dosya:** `catalog.js`

| id | Şu an | Öneri |
|---|---|---|
| s11 | `— Clinically Tested` | `— Fragrance-Free, 50ml` |
| sb11 | `— Peptide Complex, Reduces Dark Circles` | `— Peptide Complex, Cooling Steel Tip` |
| sb12 | `— 7 Color Therapy, Clinically Proven` | `— 7 Light Modes, Cordless` |
| p094 | `ImmuneStack Vitamin C Complex` (ad bağışıklık iddiası taşıyor) | `C-Stack Vitamin C Complex — 180 Capsules` |
| p096 | `FocusFuel Nootropic Blend` | `FocusFuel Herbal Blend — Caffeine Free` |

**Neden:** Bu başlıklar şaka gibi değil, ciddi okunuyor ve gerçek Amazon ürünlerine yönlendiriyor. Doğrulanamayan sağlık iddiaları güven riski taşıyor.

**Ölçüm:** Yok (güven).

### 17. "10.000+ oyun" ve gömülü klasik oyun vaatlerini kaldırın
**Önem: orta · Efor: S**

**Dosya:** `catalog.js`

| id | Öneri |
|---|---|
| s10 | `VortexPlay Handheld Console — 5" IPS Screen, 8hr Battery` |
| ng2 | `RetroCab Mini Arcade Cabinet — Real Joystick, Light-Up Buttons` |

**Neden:** "10,000+ games" ifadesiyle Amazon'da çıkan el konsolları çoğunlukla lisanssız ROM paketleri. Gömülü klasik oyunların adları da gerçek markalar. Affiliate link bu ürünlere gidebilir.

**Ölçüm:** Yok (risk).

### 18. Affiliate linkinin Amazon'da ne aradığını kontrol edin
**Önem: orta · Efor: M · Tahmin**

**Dosyalar:** `product.html`, `catalog.js`

**Ne:** `product.html`'in Amazon URL'sini nasıl kurduğunu göremiyorum. Arama sorgusu kurgusal adı içeriyorsa ("UltraRun Pro Sneakers…"), sonuçlar zayıf çıkar. Katalog kayıtlarına isteğe bağlı bir `q` alanı ekleyin, link de `amazon.com/s?k=<q>&tag=dopazon-20` olsun.

Örnekler:
- s1: `wide toe box running shoes`
- nm2: `88 key weighted digital piano`
- sh6: `15 lb cooling weighted blanket`

İşe en çok `affiliate_click` alan 20 ürünle başlayın.

**Neden:** Tıklama satışa dönüşmüyorsa gelir yok.

**Ölçüm:** GA'da `affiliate_click` (`item_id`). Dönüşüm yalnızca Associates panelinde görünür (sipariş/tıklama oranı).

### 19. Sahte konum tespitine dair yanlış metni değiştirin
**Önem: orta · Efor: S**

**Dosya:** `dopacar.html`

**Ne:** Şu anki metin `📍 Your location detected — drivers available in your area. Average wait: 3 minutes.` Kullanıcıya konumunun alındığını söylüyor; oysa Permissions-Policy geolocation'ı zaten kapatıyor.

Yerine:
> `📍 We don't know where you are, and we'd like to keep it that way. Drivers available: none. Average wait: forever. Price: still $0.`

**Ölçüm:** Yok (güven).

### 20. `shop.html`'e statik bir h1 ekleyin
**Önem: düşük · Efor: S**

**Dosya:** `shop.html`

**Ne:** Sayfada statik h1 yok. Ekleyin: `<h1>Everything here costs $0</h1>`. Departman seçilince JS metni güncellesin, örneğin `Kitchen & Dining — all $0`.

**Ölçüm:** `/shop` organik açılış oturumları.

### 21. Yanlış departmandaki ürünleri taşıyın, "Kitchen" çakışmasını giderin
**Önem: düşük · Efor: S**

**Dosyalar:** `catalog.js`, departman etiketleri için `index.html` ve `shop.html`

**Taşınacaklar:**
- Kitchen'a: s4, sh7, sh8, sh15. Kitchen departmanı 7 üründen 11'e çıkar.
- Gaming'e: s10, se15.
- Beauty'ye: sh11 (makyaj aynası).

**Ne:** "Home & Kitchen" ve "Kitchen & Dining" yan yana duruyor ve kafa karıştırıyor. Home'u `Home & Living` olarak yeniden adlandırın. Taşımadan sonra `index.html` bölümlerinin hâlâ dolu olduğunu kontrol edin.

**Ölçüm:** `add_to_cart` (`item_list_name=shop`), departman bazında. `dzTrackItems` `item_category` gönderiyorsa bu işe yarar; gönderip göndermediğini bilmiyorum.

### 22. Mağaza uyumsuzluğunu ve neredeyse kopya ürünleri düzeltin
**Önem: düşük · Efor: S**

**Dosya:** `catalog.js`

- **sf13:** Gömlek, saat mağazası `TimeKeeper`'da duruyor. `LuxBoutique`'e taşıyın.
- **sf11 ve nv1:** İkisi de "40L backpack". sf11'i farklılaştırın: `Commuter Backpack — 20L, Laptop Sleeve, Anti-Theft`.
- **nh1, p087, p093:** Üçü de haftalık hap kutusu. Sorun değil, ama sırayla görünürlerse tekrar hissi verir.

**Ölçüm:** Yok (kalite).

### 23. Kırık ve yanlış başlıkları düzeltin
**Önem: düşük · Efor: S**

**Dosya:** `catalog.js`

| id | Sorun | Öneri |
|---|---|---|
| sp8 | `No Artificial` yarım kalmış | `No Artificial Colors` |
| sh16 | Keten için "thread count" kullanılmaz | `Linen Duvet Cover Set — King, Stonewashed` |
| p125 | `Rental to Own`, $0'lık bir mağazada ve affiliate'te anlamsız | `ChamberSet Orchestral Strings — Violin, Viola and Cello Outfits` |

**Ölçüm:** Yok.

### 24. ABD yazımı ve birimleriyle tutarlı olun
**Önem: düşük · Efor: S**

**Dosya:** `catalog.js`

**Yazım:**
- `Colours` → `Colors` (p009, p019, p048)
- `Watercolour` → `Watercolor` (p006)
- `Colour Spine` → `Color Spine` (p033)
- `Flavours` → `Flavors` (p069)
- `Organiser` → `Organizer` (p093, p138, p174)
- `Programme` → `Program` (p092)
- `Arbour` → `Arbor` (p077)
- `Parlour` → `Parlor` (p126)

**Birimler:**
- `260C` → `500°F` (p109)
- `20kg` → `20kg (44lb)` (p156)
- `6m` → `20ft` (p154)
- `2m` → `6.5ft` (p131)

**Neden:** Fiyatlar $ ve affiliate etiketi amazon.com için. ABD'li kullanıcı "organizer" diye arar. Arama etkisi tahmin.

**Ölçüm:** Yok (organik etki ölçülemeyecek kadar küçük olabilir).

### 25. Servis sayfalarındaki "© 2025" ibaresini güncelleyin
**Önem: düşük · Efor: S**

**Dosyalar:** 11 `dopa*.html` dosyası

**Ne:** `© 2025 DopaAir by Dopazon.` → `© Dopazon. No real flights. No real boarding passes. No real charges.` Yılı kaldırınca bir daha eskimez.

**Ölçüm:** Yok.

### 26. Form etiketleri ve `href="#"` linkleri
**Önem: düşük · Efor: S**

**Dosyalar:**
- `shop.html`: 21 kontrol (`cat` checkbox'ları), 12 `#` link
- `confessions.html`: 5 kontrol
- `dopaair.html`: 5 kontrol, ikisinin adı bile yok
- `drops.html`: 1 kontrol
- `index.html`: 3 `#` link
- `product.html`: 3 `#` link

**Ne:** Kontrolleri `<label>` ile sarın ya da `aria-label` ekleyin. `#` linkleri `<button>` yapın.

**Neden:** Ekran okuyucu kullananlar şu an departman filtreleyemiyor. Sayılara etkisi küçük; dürüst olmak gerekirse büyüme işinden çok kalite işi.

**Ölçüm:** Yok.

---

## Yapmayacaklarım

- **`Review` veya `AggregateRating` şeması eklemem.** Yorumlar şaka; rich result için sahte yorum yayınlamak hem Google'ın hem sitenin kuralını çiğner.
- **Amazon fiyatı ya da görseli göstermem.** Creators API 30 günde 10 satış istiyor. API olmadan fiyat göstermek Associates politikasına aykırı, scraping ise zaten yasak.
- **`confessions.html`, `drops.html` ve `dopahealth.html`'e affiliate link koymam.** İtiraf eden kişi bir urge'le uğraşıyor; drop'lar şaka ürünler; sağlık sayfası "doktora danışın" diyor.
- **Affiliate tarafında sahte aciliyet kullanmam.** "Price ends in…" ya da "You saved $500 — treat yourself" gibi metinler, alışveriş sorunu olan kullanıcıya karşı kuralı ve markanın vaadini bozar.
- **1000 seed DB ürünü için indekslenebilir sayfa açmam.** İnce içerik olur ve site kalitesini düşürür. 186'sı zaten emoji görselle duruyor.
- **`preview-a.html` A/B testini şimdi çalıştırmam.** Bu trafikle sonucu okumak mümkün değil; önce ziyaret gelmeli.
- **Ölçümü doğrulamadan reklam almam ya da e-posta listesi kurmam.** Önce GA'da `placement`, `flow` ve `savings` kayıtlı mı bakılmalı. Affiliate link içeren e-posta ancak açık onay akışı kurulduktan sonra gönderilebilir.
