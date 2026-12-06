# Yaş Köprüsü

![Benim çalışan Yaş Köprüsü ekranım: ailem, iki kişinin tarihleri, zaman çizgisi ve yaş toplamı](ekran.png)

![Benim Yaş Köprüsü ekranım telefonda](ekran-telefon.png)

Aklıma bu geldi: Bugün "babası 83 yaşında, kızı 2023'te doğdu; kızı babasının yaşına geldiğinde yıl 2103 olacak" diye bir yazı okudum. Hesapladım: 2023 + 83 = **2106** eder. 2103'te kızı 80 yaşında olur. Böyle tarih hesaplarında kolay hata yapılıyor. Ben bu aracı bunun için yaptım. Ailemin doğum tarihlerini yazıyorum. Araç bana "ben dedemin bugünkü yaşına hangi gün geleceğim", "annemin yaşı ne zaman benimkinin tam iki katı olacak", "dedemle kaç gündür birlikteyiz" gibi tarihleri doğru hesaplıyor. Bu iki resim, benim çalıştırdığım uygulamanın gerçek ekranları.

## Ben nasıl kullanıyorum?

1. Ben `index.html` dosyasına çift tıklıyorum; sayfa tarayıcıda açılıyor, sunucu gerekmiyor.
2. Ben "Ailem" kısmına ad ve doğum tarihi yazıp **+ Ekle** diyorum. Her kişinin altında yaşını, hangi gün doğduğunu, kaç gündür dünyada olduğunu ve sıradaki yuvarlak yaş gününe (20, 50, 80…) kaç gün kaldığını görüyorum.
3. Ben sağda iki kişi seçiyorum. Araç bana şunları yazıyor:
   - Aradaki yaş farkı (yıl ve gün)
   - Küçüğün, büyüğün bugünkü yaşına hangi gün geleceği
   - Büyük, küçüğün bugünkü yaşındayken hangi yıl olduğu
   - Büyüğün yaşının küçüğünkinin tam iki katı olduğu (ya da olacağı) gün
   - İkisinin kaç gündür aynı dünyada birlikte olduğu
4. Ben zaman çizgisinde herkesin doğduğu yılı ve bugünü bir arada görüyorum.
5. Ben "Ailemizin yaşları toplamı" kısmında toplam yaşımızı ve toplamın 150, 200 gibi yuvarlak sayılara hangi gün ulaşacağını görüyorum.
6. Ben "Bugün sayılan gün" kutusuna başka bir tarih yazınca bütün hesaplar o güne göre yapılıyor.
7. Ben "Yedeğimi indir" ile listemi JSON dosyasında saklıyorum. "Yedeğimi yükle" ile geri getiriyorum.

Ben "Örnek koy" ile hemen deneyebiliyorum. **Örnekteki aile ve doğum tarihleri uydurma.** Örnekte "Ben" dedemin bugünkü yaşına (74) **20 Kasım 2085** günü geliyorum. Dedemin yaşı benimkinin tam iki katı **28 Temmuz 2071**'de oluyor.

## Ben içeride ne yaptım?

- **Tek dosya:** `index.html` her şeyin içine gömülü olduğu tek bir dosya, çift tıklayınca açılsın diye (tarayıcılar dosyadan açılan sayfada ayrı JavaScript modül dosyasını yüklemiyor). Sayfanın iskeleti `sayfa.html`'de, stiller `style.css`'te, kod `core.mjs` ve `app.mjs`'te; `node yap.mjs` bunları birleştirip `index.html`'i üretiyor. Kaynaklardan birini değiştirirsem `node yap.mjs`'i yeniden çalıştırıyorum.
Ben her tarihi 1 Ocak 1970'ten beri geçen gün sayısına çevirdim. Böylece iki tarih arasındaki farkı basit bir çıkarmayla buldum. Saat dilimi sonucu değiştirmesin diye her şeyi UTC ile hesapladım.

Yaşı hesaplarken doğum yılından bugünkü yılı çıkardım; bu yılki doğum günü henüz gelmediyse bir eksilttim. 29 Şubat'ta doğanların doğum gününü artık yıl olmayan yıllarda **28 Şubat** saydım.

"Tam iki katı" için şöyle düşündüm: Büyük kişi küçükten *f* gün önce doğduysa, küçük *f* günlük olduğu anda büyük *2f* günlüktür. Yani iki katı günü, küçüğün doğumuna aradaki farkı eklemek.

Türkçe cümleler için isimlere doğru eki koyan küçük bir fonksiyon yazdım. Son ünlüye bakıp "Dedem'in", "De Niro'nun", "Kızı'nın", "Umut'tan", "Zeynep'ten" gibi ekler seçiyor.

Ben `core.mjs` içinde tarih hesaplarını, `app.mjs` içinde ekranı tuttum. Doğum tarihleri kişisel bilgidir; bu yüzden hiçbir şey sunucuya gitmiyor. Ben hesap ya da API anahtarı kullanmıyorum. Listem sadece bu tarayıcıda duruyor. Yedek dosyamda ailemin doğum tarihleri olduğu için onu herkese açık yere koymam.

## Ben neyi sınadım?

Ben `node test.mjs` komutunu çalıştırdım. **37 kontrol** geçti. 29 Şubat 2024 kabul edildi, 29 Şubat 2023 reddedildi. Doğum günü bugün olan biri bir yaş büyük, yarın olan biri bir yaş küçük çıktı. 29 Şubat 2016 doğumlu biri 2017'de 28 Şubat'ta, 2020'de 29 Şubat'ta yaş aldı. 2024 yılı 366 gün çıktı.

1943 doğumlu, şu an 83 yaşındaki bir babanın 2023 doğumlu kızı 83 yaşına **2106**'da giriyor; 2103'te **80** yaşında oluyor. "Tam iki katı" gününde gün sayılarının gerçekten iki kat olduğunu kontrol ettim. Kişilerin sırasını değiştirince aynı cümleler çıktı. Yaş toplamının 200 olacağı gün hesaplanıp geri sorulduğunda toplam 200 çıktı. Bozuk tarihler temizlendi, yedek indirip yükleyince aynı liste geldi.

Ben uygulamayı tarayıcıda da açtım. "Babaannem" adında 10 Eylül 1955 doğumlu birini ekledim; liste 5 kişi oldu, yaş toplamı 146,5'ten **217,7**'ye çıktı. Babaannem ile 29 Şubat doğumlu Kardeşim'i seçince "Kardeşim, Babaannem'in bugünkü yaşına (71) **28 Şubat 2087** günü gelecek" yazdı; 2087 artık yıl olmadığı için doğru. Telefon boyutunda (375 piksel) sayfa yana taşmadı. Zaman çizgisinde sağdaki kısa çubukların adları kesiliyordu; adı çubuğun soluna aldım.

Benim sınırlarım var. Araç takvimi sadece bugünkü (Gregoryen) takvime göre hesaplıyor. Doğum saatini bilmiyor, sadece günü biliyor. Vefat etmiş birinin yaşını ayrı göstermiyor. İleride bir kişinin vefat tarihini de yazabilmek isterim.

## Ben bugünün kaynaklarına nasıl baktım?

Ben 26 Ekim 2026 saat 10.42 Türkiye vaktinde [GitHub Trending günlük listesine](https://github.com/trending?since=daily) baktım. Gördüğüm 11 repo arasında ilk sırada [makecindy/cindy](https://github.com/makecindy/cindy) vardı ve "bugün 675 yıldız" yazıyordu. Listede eski Çin astrolojisi için bir hesaplama motoru olan [Renhuai123/ziwei-doushu](https://github.com/Renhuai123/ziwei-doushu) da vardı; o da doğum tarihleriyle hesap yapıyor. Bu, bütün GitHub'ın kesin birincisi olduğu anlamına gelmez. Ben onların kodunu kopyalamadım.

Ben aynı anda [Trends24 dünya listesinde](https://trends24.in/) `Lula` adını ilk sırada gördüm. Bu liste üçüncü taraf bir anlık görünümdür; bütün günün kesin en çok konuşulan konusu demem.

Ben [Reddit r/popular Top/Today listesinde](https://www.reddit.com/r/popular/top/?t=day) ilk sırada r/mildlyinfuriating'deki [fotoğrafa benzemediği için kimliği kabul edilmeyen kişi](https://www.reddit.com/r/mildlyinfuriating/comments/1xfal2z/id_refused_because_i_dont_look_close_enough_to/) gönderisini gördüm. Onuncu sırada r/interesting'de [De Niro ve 2023 doğumlu kızı](https://www.reddit.com/r/interesting/comments/1xf9i96/robert_de_niro_born_1943_had_a_child_born_in_2023/) gönderisi vardı. Benim fikrim buradan çıktı. Başlıktaki "83 yaşına geldiğinde 2103" hesabı benim hesabıma göre 3 yıl eksik. Bu tek görünüm, bütün Reddit'in en çok konuşulan konusunu kanıtlamaz.

Ben bu projeyi MIT lisansı ile paylaşıyorum.
