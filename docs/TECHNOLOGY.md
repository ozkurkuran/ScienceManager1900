# Cihaz nesilleri ve kariyer dengesi

Bu kurallar yeni bilim kariyerlerinde geçerlidir. Başlığında `technology` işareti olmayan eski kayıtlar ilk algoritmayla oynatılır ve aynı kurallarla devam eder. Kısa oyunlar değişmez. Toplam proje sayısı 1.622 olarak kaldı. Son eklenen 710 projenin cihaz gereksinimleri değişti. [Önceki sürümün deneyleri](RESEARCH-PROJECTS.md) farklı kurallarla yapılmıştır.

## Araştırma ekranında

| Erişim | Adet | Başlatma koşulu |
|---|---:|---|
| Kuramsal | 106 | Cihaz isteğe bağlı |
| Ortak | 213 | Aynı tesiste laboratuvar başına bir etkin ortak proje veya kendi cihazın |
| Tek cihaz | 284 | Uygun nesil ve nitelikte çalışır bir cihaz |
| İki cihaz | 107 | Ana cihaz ve hazırlık anında boş bir hesap masası veya sinyal tezgâhı |

Ortak kullanımda sahada 2, radyoda 3, hesaplamada 4 hafta sıra beklenir. Erişim ve doğrulama payı her projenin kurulum bedeline dahildir. Kendi cihazıyla başlayan ekip sıra beklemez. Çalışan birim ve uzmanlık kanadı bu payı düşürür. İkinci cihaz yalnızca hazırlıkta kullanılır, aşınır ve başka deneylere serbest kalır. Proje dosyasına hazırlık modelinin adı kaydedilir.

Yeni 100 model 15 aileye bağlıdır. Yıl, oyunda satın alınabilen ilk yılı gösterir. Ticari modelin icat tarihi anlamına gelmez. Aile içindeki cihazlar aynı işlevi temsil eden oyun seçenekleridir. Fiyat, kapasite, aşınma, hız ve ölçüm hatası oyun için hesaplanır. Tam liste [katalogda](../packages/content/technology.ts), erişim koşulları [motorda](../packages/engine/technology.ts) bulunur.

Teknoloji ailelerini belirlerken [Computer History Museum bilgisayar kronolojisi](https://www.computerhistory.org/timeline/computers/) ve [yarı iletken terimleri](https://www.computerhistory.org/siliconengine/glossary/), [NASA teleskop rehberi](https://science.nasa.gov/universe/telescopes-101/), [USGS sismograf rehberi](https://www.usgs.gov/programs/earthquake-hazards/seismographs-keeping-track-earthquakes) ve [ASME rüzgâr tüneli tarihi](https://www.asme.org/about-asme/engineering-history/landmarks/237-eiffel-drop-test-machine-and-wind-tunnel) örnek alındı. Bu kaynaklar tek tek 100 model için tarih doğrulaması sunmaz.

## Modernizasyon

Nesil sınırı projenin yılına göre belirlenir. Hesaplamada 12, diğer ailelerde 30 yıl geriye gidilir. Henüz satışa çıkmamış bir nesil şart koşulmaz. Eski bir deney sonraki yıllarda da kendi döneminin araçlarıyla yapılabilir. 1960 sonrası optik ve elektriksel çalışmalarda ölçüm saçılımına, hesaplama projelerinde kapasiteye de bakılır.

Cihazın etkin nesli 30 yılı aşınca arıza riski kademeli olarak iki kata kadar çıkar. Yeni katalogdaki 100 modelde bu katsayı parça ve servis maliyetine de uygulanır. Garanti ve ücretsiz servis hakları korunur. Arızasız, boş ve en az 10 yıllık bir cihaz güncel satın alma fiyatının yaklaşık %35’ine modernize edilebilir. Tek işlemde en çok 25 yıl, toplamda 50 yıl ilerlenir. Yükseltme mevcut yılı geçmez. Yeni ölçüm grubu açılır. Hız ve hassasiyet artar. Nesil sınırını aşan bir cihaz yine de projenin hassasiyet koşulunu karşılayamayabilir.

## Otomatik yönetim

Her konu çekilişe bir kez girer. Aynı konunun uygulanabilir seçenekleri arasında saçılım ve hız oranına göre seçim yapılır. Yeni dallara açılmış ve yeterli rezervi bulunan yönetici gelecek on yılın konularını tarar. Değerlendirme görünür rakip yayınlarını, konu ilgisini, erişim giderini, beklemeyi, yeni cihazın yaşını, alım fiyatını ve bir yıllık işletme maliyetini kullanır. Beklenen katkı bir oyun puanıdır. Nakit getirisi garantisi yoktur. Oyuncunun harcama yetkisi ve tekrarlı satın almada 52 hafta sınırı korunur.

## Deneyin tekrarı

Depo kökünde PowerShell ile çalıştırın. İlk sayı zorluk başına örnek sayısı, ikincisi paralel işçi sayısıdır. Her kaydın kimliği tohum ve zorluk çiftidir. İşçi sırası sonuçları etkilemez.

```powershell
New-Item -ItemType Directory -Force scratch
node_modules/.bin/esbuild.cmd tools/technology-balance.ts --bundle --platform=node --outfile=scratch/tech-final.cjs
node scratch/tech-final.cjs 100 10 | Set-Content -Encoding ascii scratch/tech-final.jsonl
```

Önceki sürümde her başlangıç dalı için oluşturulan birer 1920 sonu kaydı yeni motorda aynı dünya durumuna döndü. Yeni araştırma konuları için [araştırma görevi](RESEARCH-BRIEF-1020.md) ayrı bir çalışmadır.

Her düzeyde study-0 ile study-99 arası aynı başlangıçlar, her dalda 20 kariyer, dengeli strateji ve yılda bir yenilenen alım izni kullanılır. Her koşu 1900'de başlar ve laboratuvar kapanınca veya 2026 sonunda biter. Sonuçlar otomatik yönetime aittir. İnsan oyuncular farklı tercihler yapabilir.

## Sonuçlar

Her satır 100 kariyeri kapsar. Yayın ve alım ortalamalarına kapanan kurumlar dahildir. Son nakit sadece 2026 sonuna ulaşan kurumların ortalamasıdır. Yeni konu sayısı 710 proje arasından başlatılan çalışmaların toplamıdır.

| Zorluk | 2026 sonu | Ortalama yayın | Ortalama alım | Yeni konu | İki cihazlı çalışma | Ortalama son nakit |
|---|---:|---:|---:|---:|---:|---:|
| Kolay | 100 | 120,01 | 2,79 | 1080 | 4 | 703852 |
| Normal | 97 | 118,56 | 3,00 | 1122 | 6 | 624755 |
| Zor | 66 | 103,67 | 3,09 | 921 | 0 | 507004 |

### Başlangıç dalları

İlk üç sütundaki her hücre 20 kariyerden kaçının 2026 sonuna ulaştığını gösterir. Son üç sütun normal zorluk içindir.

| Dal | Kolay | Normal | Zor | Yeni konuya giren kariyer | Yeni konu toplamı | Ortalama alım |
|---|---:|---:|---:|---:|---:|---:|
| Fizik | 20 | 19 | 15 | 20 | 621 | 3,25 |
| Biyoloji | 20 | 20 | 18 | 9 | 12 | 2,45 |
| Kimya | 20 | 20 | 16 | 6 | 31 | 2,20 |
| Tıp | 20 | 18 | 5 | 16 | 136 | 3,10 |
| Matematik | 20 | 20 | 12 | 20 | 322 | 4,00 |

### Yatırım kararının etkisi

İlk denemede normal düzeyde 100 kurumun hiçbiri iki cihazlı çalışma başlatmadı. İkinci denemede sinyal tezgâhı da hazırlık için kullanılabilir hale geldi ve yönetici iki cihaz gerektiren yatırımlara daha fazla ağırlık verdi. Normalde 13 iki cihazlı çalışma başladı. Ancak kapanan 10 kurumun 7’si tıp alanındaydı.

Son denemede yönetici dördüncü ek cihazdan itibaren tüm ek cihazların boşta kalma maliyetini karşılayacak bir bütçe ayırdı. Hesap en fazla on yılı ve en geç 2026 sonunu kapsar. Bu kural oyuncunun kendi alımlarına sınır getirmez. Normalde tıp kariyerlerinin 18 tanesi dönemi tamamladı. Normalde iki cihazlı çalışma başlatan kurum sayısı 2 oldu.

Başlangıç dalları aynı sayıda yeni konuya girmiyor. Özellikle kimya ve biyolojide mevcut uzmanlıkta kalma eğilimi sürüyor. Sonuçlar tüm stratejilere veya insan oyunculara genellenemez. [Son 300 koşunun kayıtları](technology-balance.jsonl) zorluk ve tohuma göre sıralanmıştır.
