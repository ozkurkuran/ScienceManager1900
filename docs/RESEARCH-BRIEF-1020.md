# Science Manager 1900 için araştırma görevi

Bilim tarihçisi ve deney tasarımcısı olarak çalış. 1900–2026 arasında oyuncunun yürütebileceği 1.020 yeni araştırma projesini tarihsel kaynakları inceleyerek hazırla. Aşağıdaki on dalın her birinde mevcut 18 projeye ek olarak tam 102 özgün proje üret. Her dalda toplam 120 proje olacak. Kod veya oyun dengesi katsayıları yazma.

## Araştırma yöntemi

- Önce aşağıdaki mevcut konuları oku. Aynı keşfi farklı sözcüklerle, başka bir dalda ya da farklı bir tarihle tekrar etme. Disiplinler arası bir konuda tek ana dal ve ilgili yan dalları belirt.
- Her dal için önce bir zaman çizelgesi oluştur. 1900–1929, 1930–1960, 1961–1990, 1991–2010 ve 2011–2026 dönemlerini incele. Konu sayısını tarihsel kanıta göre dağıt. Modern bir disiplini geçmişe taşımak yerine öncül çalışmayı o dönemin terimleriyle anlat. Gelecekteki keşifleri gerçekleşmiş gibi yazma.
- Her proje için asıl makale, patent, üniversite, bilim müzesi veya bilim akademisi arşivi gibi en az bir güvenilir kaynağı açıp doğrula. Öncelik iddialarını ikinci bağımsız kaynakla kontrol et. Yazar, başlık, yıl, DOI veya kalıcı bağlantı ve kaynağın desteklediği iddiayı ver. Ulaşamadığın kaynağı, DOI’yi veya cihaz tarihini uydurma. Doğrulanamayan adayları ayrı listele ve kotaya sayma.
- Tarihsel olay ile oyuncu için tasarladığın araştırma sorusunu ayır. Her soruda ölçülebilen bir sonuç, karşılaştırma ve belirsizlik olsun. Bir buluşun adını soru biçiminde tekrarlama. Teorik araştırmalarda kanıt veya hesaplama ölçütü ver.
- O yıl erişilebilir cihazları, ölçüm hassasiyetini veya hesaplama ihtiyacını belirt. Zorunlu, yardımcı ve alternatif cihazları ayır. İki cihaz gerekiyorsa görevlerini açıkla. Ortak tesis kullanımının gerçekçi olup olmadığını gerekçelendir. Cihazsız projeye yapay gereksinim ekleme. Tarihsel cihazın kullanılabilirlik yılına da kaynak ver.
- Bilimsel ön koşulları ve yararlı önceki çalışmaları ayır. Bağlantılar daha erken veya aynı yıldaki projelere gitsin, döngü oluşturmasın. İnsan ve hayvan çalışmalarında etik bağlamı belirt. Deneyleri oyun düzeyinde tarif et.

## Teslim

Her dal için ayrı UTF-8 JSONL dosyası ver. Bir satır bir proje olsun. Yeni kimlikler NAN-X001 … NAN-X102 biçiminde olsun. Her kayıtta şu alanları kullan.

`id, field, year, historical_event_tr, contributors, title_tr, title_en, question_tr, question_en, method_tr, observable_tr, uncertainty_tr, access, required_devices, optional_devices, alternatives, prerequisites, supporting, related_fields, sources, confidence, notes_tr`

access için theory, shared, single veya multi kullan. Cihazları ad, işlev, ilk kullanılabilir yıl ve kaynak kimliği içeren nesneler olarak yaz. Kaynakları ayrı sources.jsonl dosyasında kimlikle eşleştir. Tarihler tahminse açıkça işaretle.

İlk teslimde bir daldan 10 doğrulanmış örnek ver. Ardından örnekleri tekrar saymadan 10–20 kayıtlık partilerle devam et. Her partide tamamlanan kimlik aralığı, eksik sayı ve sıradaki kimliği belirt. Bağlam sınırına ulaşırsan devam edilebilir bir durum dosyası bırak. Sonunda dal, dönem, erişim biçimi ve cihaz başına sayıları, yinelenen konuları, kırık bağlantıları ve tarih tutarsızlıklarını denetle. 10 × 102 benzersiz ve kaynaklı kayıt olmadan işi tamamlanmış sayma.

## Mevcut 180 konu ve dal kodları


### NAN Nanoteknoloji

- NAN1900_01 1900 Kolloid parçacıkları görmek
- NAN1900_02 1957 Aşağıda çok yer var
- NAN1900_03 1972 Nano ölçekte işleme
- NAN1900_04 1979 Kuantum noktaları
- NAN1900_05 1979 Tünelleme mikroskobu
- NAN1900_06 1983 Futbol topu biçimli karbon
- NAN1900_07 1984 Atomik kuvvetle tarama
- NAN1900_08 1987 Tek tek atom dizmek
- NAN1900_09 1989 Sarmal karbon tüpler
- NAN1900_10 1993 Kaplı lipozom ilaç
- NAN1900_11 1998 Ulusal nano program
- NAN1900_12 2002 Atom kalınlığında film
- NAN1900_13 2004 DNA ile katlanan biçimler
- NAN1900_14 2009 İki boyutlu karbürler
- NAN1900_15 2015 Nanometre ölçekli baskı
- NAN1900_16 2018 Lipit nanoparçacık taşıyıcı
- NAN1900_17 2021 Nano tabakalı transistör
- NAN1900_18 2021 Otonom nanomalzeme laboratuvarı

### ENE Enerji

- ENE1900_01 1900 Buhar türbini ve şebeke
- ENE1900_02 1911 Büyük ölçekli hidroelektrik
- ENE1900_03 1940 Kontrollü zincir tepkimesi
- ENE1900_04 1952 Şebekeye bağlı reaktör
- ENE1900_05 1952 Silikon fotopil
- ENE1900_06 1959 Güneş hücresinin verim sınırı
- ENE1900_07 1963 Uzay için yakıt hücresi
- ENE1900_08 1959 Kombine çevrim
- ENE1900_09 1974 Ara katmanlı pil kimyası
- ENE1900_10 1989 Açık deniz rüzgârı
- ENE1900_11 1987 Arka yüzü pasifleşmiş hücre
- ENE1900_12 1995 Fosfat katotlu pil
- ENE1900_13 2007 Perovskit ve tandem hücre
- ENE1900_14 2007 Şebeke bataryası ve doğru akım hattı
- ENE1900_15 2020 Füzyon ateşlemesi
- ENE1900_16 2009 Katı elektrolit ve sodyum pili
- ENE1900_18 2022 Veri merkezlerinin enerjisi
- ENE1900_17 2021 Modüler santral ölçeği

### BME Biyomedikal

- BME1900_01 1900 Kalbin elektrik kaydı
- BME1900_02 1926 Negatif basınçlı solunum
- BME1900_03 1941 Dönen tamburlu yapay böbrek
- BME1900_05 1954 Oksijen ve glikoz elektrodu
- BME1900_06 1956 Vücut içi kalp pili
- BME1900_07 1948 Düşük sürtünmeli kalça eklemi
- BME1900_08 1967 Biyoaktif seramik
- BME1900_09 1969 Kesitsel tarama
- BME1900_10 1971 Manyetik rezonansla görüntü
- BME1900_11 1972 Nabızdan oksijen ölçümü
- BME1900_12 1975 Çok kanallı işitme implantı
- BME1900_13 1980 Tam yapay kalp
- BME1900_14 1991 Doku mühendisliği
- BME1900_17 2002 Beyin-bilgisayar arayüzü
- BME1900_18 2016 Giyilebilir klinik algılayıcılar
- BME1900_04 1951 Dolaşım benzetimi
- BME1900_15 1997 Sürekli ölçüm sapması
- BME1900_16 1998 Hassas robot hareketi

### AGR Tarım bilimleri

- AGR1900_01 1906 Melez gücü
- AGR1900_02 1907 Havadan amonyak
- AGR1900_03 1915 Traktör ve askı sistemi
- AGR1900_04 1917 Tarla deneylerinin tasarımı
- AGR1900_05 1937 Seçici yabancı ot ilacı
- AGR1900_06 1951 Yarı cüce buğday
- AGR1900_07 1960 Bitki doku kültürü
- AGR1900_08 1957 Damla sulama
- AGR1900_09 1960 Yüksek verimli pirinç
- AGR1900_10 1981 Gen aktarılmış bitkiler
- AGR1900_11 1992 Ticari gen değiştirilmiş ürünler
- AGR1900_12 1998 Vitaminle zenginleşmiş pirinç
- AGR1900_13 1990 Hassas tarım
- AGR1900_14 1971 Uzaktan bitki fenotipleme
- AGR1900_15 2008 Dikey tarım
- AGR1900_16 2011 Genom düzenlenmiş ürünler
- AGR1900_17 2017 Azot bağlayan mikroplar
- AGR1900_18 2021 İklim ve verim tahmini

### ENV Çevre bilimleri

- ENV1900_01 1933 Ekosistem kavramı
- ENV1900_02 1936 Karbon dioksit ve ısınma
- ENV1900_03 1950 Büyük kent sisi
- ENV1900_04 1956 Sürekli atmosfer izleme
- ENV1900_05 1960 Böcek ilacının ekolojik izi
- ENV1900_06 1965 Işınım ve taşınım modeli
- ENV1900_07 1966 Asit yağmuru
- ENV1900_08 1972 Ozonu yıkan gazlar
- ENV1900_09 1983 Ozon deliği
- ENV1900_10 1985 Ozonu koruma anlaşması
- ENV1900_11 1986 Küresel iklim değerlendirmesi
- ENV1900_12 1997 Buz çekirdeği arşivleri
- ENV1900_13 2001 Okyanus asitlenmesi
- ENV1900_14 2002 Mikroplastikler
- ENV1900_15 2007 Gezegen sınırları
- ENV1900_16 2002 Aşırı hava olaylarının atfı
- ENV1900_17 2013 Net sıfır ve karbon giderimi
- ENV1900_18 2019 Uydudan metan izleme

### NEU Sinir bilimleri

- NEU1900_01 1900 Nöron öğretisi
- NEU1900_02 1902 Sinaps ve refleks
- NEU1900_03 1900 Kabuğun hücre haritası
- NEU1900_04 1919 Kimyasal sinaptik iletim
- NEU1900_05 1922 Beyin dalgaları
- NEU1900_06 1928 Bedenin kabuktaki haritası
- NEU1900_07 1947 Birlikte ateşlenen hücreler
- NEU1900_08 1950 Aksiyon potansiyeli modeli
- NEU1900_09 1951 Bellek sistemleri
- NEU1900_10 1957 Görsel alıcı alanlar
- NEU1900_11 1969 Yer ve ızgara hücreleri
- NEU1900_12 1964 Uzun süreli güçlenme
- NEU1900_13 1974 Tek kanal kaydı
- NEU1900_14 1988 Kan oksijeniyle beyin görüntüleme
- NEU1900_15 1998 Işıkla sinir denetimi
- NEU1900_16 2011 Bağlantı haritası ve organoidler
- NEU1900_17 2015 Yoğun kayıt ve konuşma protezi
- NEU1900_18 2021 Tam beyin bağlantı haritası

### PHA Farmakoloji

- PHA1900_01 1907 Hedefe yönelik kemoterapi
- PHA1900_02 1919 Pankreas hormonu tedavisi
- PHA1900_03 1926 Küften antibiyotik
- PHA1900_04 1930 Sülfa ilaçları
- PHA1900_05 1945 Randomize klinik deney
- PHA1900_06 1949 Psikiyatrik ilaçlar
- PHA1900_07 1954 Hormonal doğum kontrolü
- PHA1900_08 1958 İlaç güvenliği reformu
- PHA1900_09 1962 Beta reseptör engelleyiciler
- PHA1900_10 1973 Tek kaynaklı antikorlar
- PHA1900_11 1974 Kolesterol sentezi engelleyiciler
- PHA1900_12 1985 Kombine antiviral tedavi
- PHA1900_13 1999 Kinaz hedefli kanser ilacı
- PHA1900_14 2008 Bağışıklık kontrol noktası
- PHA1900_15 2015 Yeniden programlanan bağışıklık hücreleri
- PHA1900_16 2018 Mesajcı RNA aşıları
- PHA1900_17 2015 Bağırsak hormonu benzerleri
- PHA1900_18 2022 Yapay zekâ ile ilaç keşfi

### PSY Psikoloji

- PSY1900_01 1901 Koşullu refleks
- PSY1900_02 1903 Zekâ ölçeği
- PSY1900_03 1910 Algıda bütünlük
- PSY1900_04 1911 Davranışçı program
- PSY1900_05 1921 Bilişsel gelişim evreleri
- PSY1900_06 1922 Gözlenmenin etkisi
- PSY1900_07 1933 Renk-kelime girişimi
- PSY1900_08 1936 Edimsel koşullanma
- PSY1900_09 1954 Kısa süreli belleğin sınırı
- PSY1900_10 1956 Bağlanma
- PSY1900_11 1959 Gözlemle öğrenme
- PSY1900_12 1959 Otoriteye itaat ve araştırma etiği
- PSY1900_13 1965 Bilişsel terapi
- PSY1900_14 1972 Sezgisel yargılar ve önyargılar
- PSY1900_15 1978 Tanı ölçütlerinin standardı
- PSY1900_16 1972 Çalışma belleği
- PSY1900_17 2009 Tekrarlanabilirlik krizi
- PSY1900_18 2021 Dijital davranış verisi

### AER Havacılık ve uzay

- AER1900_01 1901 Kontrollü motorlu uçuş
- AER1900_02 1901 Roket denklemi
- AER1900_03 1902 Kanat yüzeyinde sınır tabaka
- AER1900_04 1924 Sıvı yakıtlı roket
- AER1900_05 1933 Basınçlı kabinli yolcu uçağı
- AER1900_06 1928 Jet itkisi ve ses hızı
- AER1900_07 1955 Yörüngeye ilk uydu
- AER1900_08 1959 İnsanlı yörünge uçuşu
- AER1900_09 1967 Aya insanlı iniş
- AER1900_10 1975 Dış gezegenlere sonda
- AER1900_11 1979 Yeniden kullanılan uzay aracı
- AER1900_12 1988 Yörüngede teleskop
- AER1900_13 1996 Kalıcı uzay istasyonu
- AER1900_14 1995 Gezegen yüzeyinde gezgin
- AER1900_15 2013 Roketin dikey inişi
- AER1900_16 2019 Kızılötesi uzay gözlemevi
- AER1900_17 2020 Gezegen savunması
- AER1900_18 2020 Ağır taşıyıcılar ve ticari yörünge

### INS Enstrümantasyon

- INS1900_01 1900 Sicim galvanometresi
- INS1900_02 1909 Sis odası
- INS1900_03 1917 Kütle spektrografı
- INS1900_04 1926 Parçacık sayacı
- INS1900_05 1929 Elektron mikroskobu
- INS1900_06 1932 Elektronik pH ölçer
- INS1900_09 1953 Atom saati
- INS1900_10 1950 Kromatografi
- INS1900_11 1967 Yük bağlaşımlı görüntü algılayıcı
- INS1900_12 1979 Uçla yüzey tarama
- INS1900_15 1998 Yörünge tuzaklı kütle ölçer
- INS1900_16 2010 Doğrudan elektron dedektörü
- INS1900_17 2013 Kilometre ölçekli lazer girişimölçer
- INS1900_18 2016 Optik kafes saatleri
- INS1900_07 1939 Tayf ölçüm doğruluğu
- INS1900_08 1945 Tetikleme kararlılığı
- INS1900_13 1958 Uzunluk referansları
- INS1900_14 1978 Mikro algılayıcılar
