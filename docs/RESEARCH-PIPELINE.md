# Yeni Araştırma Raporları İçin Üretim Hattı ve Boşluk Listesi

Bu belge, yeni bir Deep Research raporunun oyuna güvenli ve tekrarlanabilir biçimde eklenmesi
için gereken adımları ve `v1.36.0` (A3) sonrası kuruluş alanlarında kalan 2 yılı aşan açılış
boşluklarını özetler.

> Not: `tools/science.py` tarih raporlarında dönem başına 12'den fazla kaydı kabul edecek şekilde
> güncellendi (`total = max(12, len(groups['history']))`). Eski 90 kayıtlık `tools/eras.py`
> yapısına dokunulmamıştır.

## 1. Üretim hattı adımları

1. **Raporu yerleştir:**
   - Dönem raporu: `docs/deep-research/Scientific-Legacy-Deep-Research/research/history/<ALAN>/<ALAN>-<BAS>-<BIT>.md`
   - Bağlam raporu: `docs/deep-research/Scientific-Legacy-Deep-Research/research/context/<TÜR>/`
2. **Araştırma veritabanını eşitle:**
   ```powershell
   npm run science:sync
   ```
   `packages/content` altında beklenmeyen bir fark varsa durup inceleyin. Kaynağı çözülmeyen
   (`unresolved`) kayıtları eklemeyin.
3. **Konu ve soru satırlarını ekle:**
   - `tools/founding.txt`: `<RAPOR_ID> <KIP> <TR başlık|EN title>`
     - `<KIP>`: `0` optik, `1` elektrik, `2` cihazsız analiz.
     - Başlık en çok 40 karakter; kişi, kurum, firma, eser, uydu/görev adı ve sonuç adı içermez.
   - `tools/founding_questions.txt`: `<ALAN><BİTİŞ>-<NO> <TR soru?>|<EN question?>`
     - Açılış yılında sonucu bilmeden sorulabilir sınama sorusu; `?` ile biter.
4. **İçerik dosyalarını üret:**
   ```powershell
   python -B tools/fields.py
   python -B tools/dossiers.py
   npm run archive:build
   npm run archive:check
   ```
   v1.48 ile eklenen son 710 eşleştirme [araştırma projeleri](RESEARCH-PROJECTS.md) belgesinde açıklanır. Önceki listeye aradan satır eklemek proje numaralarını değiştirir. Yeni içerik eklerken yayımlanan sıralamayı koruyun.

   `tools/dossiers.py`, çoklu URL içeren kaynakça satırlarında ilk geçerli `http(s)` adresini
   otomatik ayıklar.

   Kuruluş alanı konuları yalnız raporun `knowledge.prerequisite` alanında adı geçen konuya bağlanır.
   Adı geçen yoksa konunun önkoşulu yoktur ve yılı gelince tam hızla açılır. 1900–1914 konularının
   çabası özgün 1900 konularıyla aynı ölçektedir (`0.5 + zorluk/120`), sonraki dönemler dönem
   ölçeğini kullanır.

   `fields.json` değişince eski özetini `packages/content/index.ts` içindeki
   `previousExpansionDigests` listesine ekle ve `tests/saveCompat.test.ts` sabitini güncelle.
5. **Doğrulama ve denge kontrolleri:**
   ```powershell
   npx tsc --noEmit
   npm test
   npm run balance
   npm run simulate
   ```
   Kipi `0`/`1` olan her yeni konunun açılış yılında `fits()` geçen bir cihazı bulunduğundan ve
   `equipment.ts` odak listelerinde gerekiyorsa anahtarın eklendiğinden emin olun.
6. **Yayın:** `README.md` akışını izleyin (`apps/web/src/releases.json`, `npm run changelog`,
   commit + etiket `vX.Y.Z`, `git push`, temiz worktree'den `./deploy/publish.ps1`).

---

## 2. 1900–2026 sonrası 2 yılı aşan açılış boşlukları

Aşağıdaki aralıklar `unlockYear(q, true)` çıktısından hesaplanmıştır. Alt konu başlıkları yeni
Deep Research görevleri için başlangıç **önerisi** niteliğindedir; tarih veya kaynak içermez.

### Fizik (`PHY` · 120 konu · 1900–2022)

| Boşluk aralığı | Süre | Alt konu başlıkları (öneri) |
|---|---:|---|
| 1909–1915 | 6 yıl | Gaz boşalma ve katot ışını ölçümleri (öneri), X-ışını kırınım yöntemleri (öneri), Süperiletken geçiş tekrarları (öneri) |
| 1917–1920 | 3 yıl | İzotop kütle ayrımı (öneri), Güneş tutulması ışık sapması gözlemi (öneri) |
| 1926–1930 | 4 yıl | Kuantum saçılma deneyleri (öneri), Katılarda bant modeli ön çalışmaları (öneri) |
| 1939–1946 | 7 yıl | Nükleer zincirleme tepkime düzeneği (öneri), Mikrodalga boşluk ve radar fiziği (öneri), Kozmik ışın parçacık izleri (öneri) |
| 1947–1950 | 3 yıl | Pi-mezon iz gözlemleri (öneri), Yarıiletken nokta temas ölçümleri (öneri) |
| 1955–1958 | 3 yıl | Çekirdek kabuk modeli testleri (öneri), Optik pompalama deneyleri (öneri) |
| 1958–1961 | 3 yıl | Geri tepmesiz gama rezonansı (öneri), İlk uyarılmış optik ışık kaynağı (öneri) |
| 1962–1965 | 3 yıl | Kozmik arka plan mikrodalga gürültüsü (öneri), Nötrino demeti deneyleri (öneri) |
| 1965–1969 | 4 yıl | Derin esnek olmayan saçılma (öneri), Elektrozayıf birleşim önerileri (öneri) |
| 1971–1978 | 7 yıl | Ağır kuark rezonansları (öneri), Üçüncü nesil lepton gözlemi (öneri), Optik tuzaklama ön deneyleri (öneri) |
| 1987–1991 | 4 yıl | Standart model hassas çarpışma ölçümleri (öneri), GMR çok katmanlı direnç değişimi (öneri) |
| 1998–2001 | 3 yıl | Yüksek enerjili nötrino dedektörleri (öneri), İlk optik kafes soğutma deneyleri (öneri) |
| 2006–2011 | 5 yıl | Hızlandırıcı başlangıç kalibrasyonları (öneri), Weyl yarımetal kuramsal modelleri (öneri) |
| 2018–2021 | 3 yıl | Olay ufku radyo interferometrisi (öneri), Kütleçekim dalgası katalog analizleri (öneri) |

### Biyoloji (`BIO` · 121 konu · 1900–2022)

| Boşluk aralığı | Süre | Alt konu başlıkları (öneri) |
|---|---:|---|
| 1904–1911 | 7 yıl | Hücre bölünmesinde kromozom davranışları (öneri), Bitki hormonlarına ilk tepki deneyleri (öneri), Bağışıklık serum tepkileri (öneri) |
| 1911–1915 | 4 yıl | Bakteriyofaj gözlemleri (öneri), Popülasyon büyüme eğrileri (öneri) |
| 1926–1930 | 4 yıl | Sinir iletim hızı ölçümleri (öneri), Hücresel solunum enzimleri (öneri) |
| 1930–1933 | 3 yıl | Bitki virüsü kristalleştirme hazırlıkları (öneri), Sitogenetik melez analizleri (öneri) |
| 1936–1939 | 3 yıl | Ekolojik besin ağı ölçümleri (öneri), Deniz organizması aksiyon potansiyeli (öneri) |
| 1943–1946 | 3 yıl | Bakterilerde konjugasyon aktarımı (öneri), Genetik rekombinasyon sıklıkları (öneri) |
| 1950–1955 | 5 yıl | Hareketli genetik elemanlar (öneri), Protein yapısal farklılıkları (öneri) |
| 1955–1961 | 6 yıl | DNA polimeraz etkinliği (öneri), Merkezi dogma akış modeli (öneri), Hücresel enerji sentezi kemiozmoz (öneri) |
| 1961–1964 | 3 yıl | Nöronal görme korteksi haritalama (öneri), Antikor polipeptit yapısı (öneri) |
| 1966–1971 | 5 yıl | Kısıtlama enzimleri (öneri), Ters transkriptaz etkinliği (öneri), Hücre döngüsü kontrol mutantları (öneri) |
| 1971–1976 | 5 yıl | Rekombinant DNA ekleme yöntemleri (öneri), Monoklonal antikor füzyonu (öneri) |
| 1981–1984 | 3 yıl | Katalitik RNA gözlemleri (öneri), Telomer tekrar dizileri (öneri) |
| 1984–1991 | 7 yıl | Tropikal kanopi tür zenginliği (`BIO-1976-1990-08` kaynağı tamamlanabilir, öneri), Hücre ölüm genetiği (öneri) |
| 1998–2001 | 3 yıl | Karşılaştırmalı omurgalı genom taslakları (öneri), Mikrodizilim ifade profili (öneri) |
| 2001–2004 | 3 yıl | Metagenomik çevre örneklemesi (öneri), Optogenetik kanal proteinleri (öneri) |
| 2006–2011 | 5 yıl | Yüksek verimli kısa okuma dizileme (öneri), Epigenomik metilasyon haritaları (öneri) |
| 2016–2021 | 5 yıl | Uzamsal transkriptomik yöntemler (öneri), Baz ve kök düzenleme araçları (öneri) |

### Kimya (`CHE` · 120 konu · 1900–2022)

| Boşluk aralığı | Süre | Alt konu başlıkları (öneri) |
|---|---:|---|
| 1901–1904 | 3 yıl | Kolloit dağılım ve ışık saçılması (öneri), Organik magnezyum tepkimeleri (öneri) |
| 1904–1907 | 3 yıl | Kristal simetri sınıflamaları (öneri), Gaz soğurma dengeleri (öneri) |
| 1907–1911 | 4 yıl | Sentetik termoset polimer sentezi (öneri), Elektrokimyasal standart potansiyeller (öneri) |
| 1911–1915 | 4 yıl | İzotop ayırma girişimleri (öneri), Koordinasyon bileşikleri geometrisi (öneri) |
| 1921–1925 | 4 yıl | Makromolekül viskozite ölçümleri (öneri), Polarografi ön deneyleri (öneri) |
| 1927–1930 | 3 yıl | Serbest radikal tepkime hızları (öneri), Raman saçılması kimyasal tayfları (öneri) |
| 1935–1939 | 4 yıl | Sentetik naylon yoğunlaşması (öneri), Yüksek vakum damıtma (öneri) |
| 1939–1942 | 3 yıl | Florlu polimer gözlemleri (öneri), Spektrofotometrik kalibrasyon (öneri) |
| 1942–1948 | 6 yıl | İyon değişim ayırma kolonları (öneri), Ferrosen öncesi organometalikler (öneri) |
| 1954–1961 | 7 yıl | Katı faz peptit sentezi hazırlığı (öneri), Boron hidrojen bağ yapıları (öneri) |
| 1964–1967 | 3 yıl | Çok boyutlu NMR ön adımları (öneri), Homojen hidrojenleme katalizörleri (öneri) |
| 1968–1971 | 3 yıl | Çapraz eşleşme tepkimeleri (öneri), Zeolit katalitik kırma (öneri) |
| 1972–1976 | 4 yıl | Stratosferik ozon yıkım mekanizması (öneri), İletken polimer katkılama (öneri) |
| 1979–1983 | 4 yıl | Gaz fazı karbon küme tayfları (öneri), Elektrosprey iyonlaşma prototipi (öneri) |
| 1983–1988 | 5 yıl | Kütle spektrometrisinde yumuşak lazer (öneri), Su üstü kendiliğinden düzen (öneri) |
| 1988–1991 | 3 yıl | Boya duyarlı güneş hücreleri (öneri), Akışlı mikroreaktör sentezi (öneri) |
| 1994–1998 | 4 yıl | İyonik sıvı çözücüler (öneri), Dinamik kovalent kitaplıklar (öneri) |
| 1998–2001 | 3 yıl | Otomatik yüksek verimli tarama (öneri), Grafen öncesi ince karbon filmler (öneri) |
| 2004–2007 | 3 yıl | Akış kimyasında sürekli üretim (öneri), Tek atomlu katalizör yüzeyleri (öneri) |
| 2007–2011 | 4 yıl | Sıvı elektrolitli halojenür güneş pili (öneri), Fotoredoks organik sentez (öneri) |
| 2018–2021 | 3 yıl | Otonom deney planlama kıyaslamaları (öneri), Karbondioksit elektro-indirgeme ölçekleme (öneri) |

### Tıp (`MED` · 120 konu · 1900–2022)

| Boşluk aralığı | Süre | Alt konu başlıkları (öneri) |
|---|---:|---|
| 1900–1903 | 3 yıl | Elektrokardiyografi ilk kayıtları (öneri), Asepsi ve el yıkama protokolleri (öneri) |
| 1904–1911 | 7 yıl | Kemoterapötik boya taramaları (öneri), Vitamin eksikliği beslenme deneyleri (öneri) |
| 1911–1915 | 4 yıl | Kan pıhtılaşma önleyici saklama (öneri), Akut solunum salgını kayıtları (öneri) |
| 1921–1930 | 9 yıl | Demir akciğer solunum desteği (öneri), Elektroensefalografi kayıtları (öneri), İlk küf süzüntüsü gözlemi (öneri) |
| 1930–1935 | 5 yıl | Kalp kateterizasyonu ön denemeleri (öneri), Antibakteriyel tarama modelleri (öneri) |
| 1935–1938 | 3 yıl | Kan grupları alt tipleme (öneri), Klinik deneme körleme taslakları (öneri) |
| 1942–1946 | 4 yıl | Rh uyumsuzluğu ve yenidoğan izlemi (öneri), Antibiyotik seri üretim fermantasyonu (öneri) |
| 1956–1961 | 5 yıl | Kalp kateter anjiyografisi (öneri), Doğum kontrol klinik çalışmaları (öneri) |
| 1965–1969 | 4 yıl | Beta-bloker kardiyoloji denemeleri (öneri), Kalp nakli erken vakaları (öneri) |
| 1969–1976 | 7 yıl | Bilgisayarlı tomografi ilk taramaları (öneri), Oral rehidrasyon saha protokolü (öneri) |
| 1981–1985 | 4 yıl | Kolesterol düşürücü enzim inhibitörü (öneri), Anjiyoplasti balon teknikleri (öneri) |
| 1986–1991 | 5 yıl | Kanıt sentezi meta-analiz araçları (öneri), İlaç direnci sürveyans ağları (öneri) |
| 1998–2001 | 3 yıl | Antiretroviral üçlü tedavi izlemi (öneri), Genomik tanı etik rehberleri (öneri) |
| 2003–2006 | 3 yıl | Hedefe yönelik onkoloji kombinasyonları (öneri), Salgın erken uyarı modellemesi (öneri) |
| 2007–2011 | 4 yıl | İmmün kontrol noktası faz 3 verileri (öneri), Kişiselleştirilmiş doz algoritmaları (öneri) |
| 2015–2018 | 3 yıl | Likid biyopsi dolaşan DNA testi (öneri), Küresel aşı erişim modelleri (öneri) |
| 2018–2021 | 3 yıl | Büyük ölçekli aşı güvenlik izlemi (öneri), Yapay zekâ radyoloji doğrulamaları (öneri) |

### Matematik (`MAT` · 120 konu · 1900–2023)

| Boşluk aralığı | Süre | Alt konu başlıkları (öneri) |
|---|---:|---|
| 1906–1909 | 3 yıl | Integral denklem özdeğer teorisi (öneri), Topolojik sabit nokta teoremleri (öneri) |
| 1909–1912 | 3 yıl | Fonksiyonel uzay kompaktlık ölçütü (öneri), Cebirsel yüzey sınıflaması (öneri) |
| 1912–1915 | 3 yıl | Analitik sayı kuramında çember yöntemi (öneri), Ölçü kuramı genişlemeleri (öneri) |
| 1918–1921 | 3 yıl | Kompleks iterasyon ve kararlı kümeler (öneri), Varyasyon hesabı doğrudan yöntemleri (öneri) |
| 1926–1930 | 4 yıl | Spektral teorem genellemesi (öneri), Cebirsel topoloji homoloji aksiyomları (öneri) |
| 1934–1941 | 7 yıl | Ergodik teoremler (öneri), Operatör cebirleri sınıflandırması (öneri), Oyun kuramı denge taslakları (öneri) |
| 1943–1946 | 3 yıl | Kategori ve işlev dili (öneri), Kodlama kuramı temelleri (öneri) |
| 1954–1957 | 3 yıl | Modüler eğri ve aritmetik geometri (öneri), Doğrusal olmayan optimizasyon algoritmaları (öneri) |
| 1957–1961 | 4 yıl | Şema kuramı temelleri (öneri), Hızlı Fourier dönüşümü ön çalışmaları (öneri) |
| 1962–1965 | 3 yıl | Zorlama yöntemi ve süreklilik hipotezi (öneri), Hızlı Fourier algoritması (öneri) |
| 1966–1969 | 3 yıl | Langlands programı yazışmaları (öneri), Sonlu basit grup sınıflama adımları (öneri) |
| 1970–1976 | 6 yıl | Polinom zamanlı indirgeme karmaşıklığı (öneri), Açık anahtarlı kriptografi temelleri (öneri) |
| 1982–1986 | 4 yıl | Eliptik eğri kriptografisi (öneri), Düğüm polinomları genellemeleri (öneri) |
| 1986–1991 | 5 yıl | Kuantum grupları temsilleri (öneri), Çok ölçekli dalgacık dönüşümleri (öneri) |
| 1992–1995 | 3 yıl | Rastgele matris evrensellik adımları (öneri), Kuantum çarpanlara ayırma algoritması (öneri) |
| 1997–2001 | 4 yıl | Toplamsal kombinatorik kestirimleri (öneri), Sıkıştırılmış algılama ön adımları (öneri) |
| 2005–2011 | 6 yıl | Matris tamamlama ve dışbükey gevşetme (öneri), Düşük boyutlu topoloji uygulamaları (öneri) |
| 2015–2021 | 6 yıl | Yoğunlaştırılmış matematik temelleri (öneri), Yüksek boyutlu olasılık eşitsizlikleri (öneri) |
