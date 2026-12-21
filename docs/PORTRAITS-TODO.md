# Eksik portre eskizleri

Eskizi olmayan tarihi profiller: **45** / 306 kişi. Liste `npx tsx tools/portraits/todo.ts` ile üretilir.

## Nasıl yapılır

1. **Kaynak görsel.** Yalnız Wikimedia Commons'ta kamu malı (Public domain, PD-old, PD-US, CC0) görsel kullan. CC BY / CC BY-SA kullanma: eskiz türev eser olur ve lisans yükümlülüğü doğar. Yaşayan kişiler için çoğunlukla uygun görsel yoktur; o zaman kişiyi atla ve nedenini listeye yaz. Wikipedia'nın ana görselinin lisansı uygunsuzsa kişinin Commons kategorisine bak (ör. ölüm yılı 1955'ten eski fotoğraflar, devlet/NASA/Nobel arşivi kareleri, eski gravür ve tablolar).
2. **Yüz ve kırpma.** Yüz görünür ve öne dönük (veya yan profil) olmalı. Grup fotoğrafında yalnız hedef kişi kırpılmalı. Kırpma 240×300 (4:5) kutuya yüzün genişliğinin yaklaşık 2,1 katıyla yapılır; baş kutunun üst-orta bölümünde olur.
3. **Eskiz.** `tools/portraits/sketch.py` içindeki `sketch_svg` ile üretilir: gri ton → kontrast → "color dodge" kalem etkisi → vinyet → üç mürekkep katmanı (açık, orta, koyu) → vektör yol. Çıktı yalnız `<svg viewBox="0 0 240 300">` ve `<path>` içerir; `<image>`, base64, `<script>`, harici bağ yoktur (testle denetlenir). Fotoğraf çerçevesi, paspartu, yazı, ekipman ve arka plan çizgileri kalmamalı; kalırsa kırpmayı sıkılaştır veya elle temizle.
4. **El çizimi de olur.** Uygun görsel yoksa ama kişi tarihî olarak iyi belgelenmişse, aynı biçimde (240×300 viewBox, krem zemin üzerinde #1f1a16, #4a3f35, #7d6f5f mürekkep tonları, sadece `<path>`) elle SVG çizilebilir. Benzerlik gerçek portrelere dayanmalı; hayal ürünü yüz çizme.
5. **Dosya adı.** `apps/web/src/portraits/<slug>.svg`. Slug: adın NFKD ayrıştırılıp ASCII dışı karakterlerin atılması, küçük harf, harf-rakam dışının "-" yapılması (ör. "Marie Skłodowska-Curie" → `marie-skodowska-curie`). Aynı kişi birden fazla adla geçiyorsa (Marie Curie / Marie Skłodowska-Curie, Hideki Yukawa vb.) her ad için dosya gerekir.
6. **Kayıt.** `tools/portraits/build.py` kullanıyorsan `docs/PORTRAITS.md` otomatik güncellenir. Elle eklediysen o dosyaya kişi, kaynak dosya bağlantısı, lisans ve sanatçıyı ekle.
7. **Doğrula.** `npx vitest run tests/sketch-portraits.test.ts` (vektör mü, adı bir profile ait mi), `npx tsc --noEmit`, `npx playwright test tests/sketch-portrait.spec.ts`. Sonra `npx tsx tools/portraits/todo.ts` ile bu listeyi yenile. Sürüm ve yayın akışı için kökteki README.md dosyasına uy.

## Eksik kişiler

| Kişi | Dosya | Etkin yıllar | Dal | Neden eksik |
|---|---|---|---|---|
| Alan Arnold Griffith | alan-arnold-griffith.svg | 1915–1929 | CHE/PHY/MSE | açık kaynak görsel bulunamadı / erişilemedi |
| Jean Piaget | jean-piaget.svg | 1915–1935 | PSY | Serbest lisanslı yeni kaynak gerekli |
| Ernst Ruska | ernst-ruska.svg | 1923–1943 | INS | Serbest lisanslı yeni kaynak gerekli |
| J. Ridley Stroop | j-ridley-stroop.svg | 1927–1947 | PSY | açık kaynak görsel bulunamadı / erişilemedi |
| Guy Stewart Callendar | guy-stewart-callendar.svg | 1930–1950 | ENV | Serbest lisanslı yeni kaynak gerekli |
| Harold Black | harold-black.svg | 1930–1945 | PHY/MAT/EEE | Serbest lisanslı yeni kaynak gerekli |
| Warren McCulloch | warren-mcculloch.svg | 1930–1945 | MAT/BIO/AIM | açık kaynak görsel bulunamadı / erişilemedi |
| Willem J. Kolff | willem-j-kolff.svg | 1935–1955 | BME | açık kaynak görsel bulunamadı / erişilemedi |
| Donald O. Hebb | donald-o-hebb.svg | 1941–1961 | NEU | Serbest lisanslı yeni kaynak gerekli |
| John Charnley | john-charnley.svg | 1942–1962 | BME | açık kaynak görsel bulunamadı / erişilemedi |
| Daryl M. Chapin | daryl-m-chapin.svg | 1946–1966 | ENE | Serbest lisanslı yeni kaynak gerekli |
| G. N. Ramachandran | g-n-ramachandran.svg | 1946–1960 | BIO/PHY/CHE | Serbest lisanslı yeni kaynak gerekli |
| William Pfann | william-pfann.svg | 1946–1960 | CHE/PHY/MSE | açık kaynak görsel bulunamadı / erişilemedi |
| George A. Miller | george-a-miller.svg | 1948–1968 | PSY | Serbest lisanslı yeni kaynak gerekli |
| Mary Ainsworth | mary-ainsworth.svg | 1950–1970 | PSY | Serbest lisanslı yeni kaynak gerekli |
| Simcha Blass | simcha-blass.svg | 1951–1971 | AGR | Serbest lisanslı yeni kaynak gerekli |
| Henry Beachell | henry-beachell.svg | 1954–1974 | AGR | Serbest lisanslı yeni kaynak gerekli |
| James W. Black | james-w-black.svg | 1956–1976 | PHA | Serbest lisanslı yeni kaynak gerekli |
| Timothy V. P. Bliss | timothy-v-p-bliss.svg | 1958–1978 | NEU | Serbest lisanslı yeni kaynak gerekli |
| Edward Lorenz | edward-lorenz.svg | 1961–1975 | PHY/MAT/GEO | Serbest lisanslı yeni kaynak gerekli |
| Larry L. Hench | larry-l-hench.svg | 1961–1981 | BME | açık kaynak görsel bulunamadı / erişilemedi |
| Vera Rubin | vera-rubin.svg | 1961–1975 | PHY/AST | Serbest lisanslı yeni kaynak gerekli |
| Alan D. Baddeley | alan-d-baddeley.svg | 1966–1986 | PSY | Serbest lisanslı yeni kaynak gerekli |
| Norio Taniguchi | norio-taniguchi.svg | 1966–1986 | NAN | açık kaynak görsel bulunamadı / erişilemedi |
| Takuo Aoyagi | takuo-aoyagi.svg | 1966–1986 | BME | açık kaynak görsel bulunamadı / erişilemedi |
| Graeme M. Clark | graeme-m-clark.svg | 1969–1989 | BME | Serbest lisanslı yeni kaynak gerekli |
| Louis E. Brus | louis-e-brus.svg | 1973–1993 | NAN | Serbest lisanslı yeni kaynak gerekli |
| Chuck Hull | chuck-hull.svg | 1976–1990 | PHY/CHE/MEC | açık kaynak görsel bulunamadı / erişilemedi |
| Françoise Barré-Sinoussi | francoise-barre-sinoussi.svg | 1976–1990 | MED/BIO | Serbest lisanslı yeni kaynak gerekli |
| Joseph Farman | joseph-farman.svg | 1976–1990 | PHY/GEO/ENV | açık kaynak görsel bulunamadı / erişilemedi |
| William Thurston | william-thurston.svg | 1976–1990 | MAT | Serbest lisanslı yeni kaynak gerekli |
| Claude Berrou | claude-berrou.svg | 1991–2000 | PHY/MAT/EEE | açık kaynak görsel bulunamadı / erişilemedi |
| Vladimir Vapnik | vladimir-vapnik.svg | 1991–2000 | MAT/AIM | açık kaynak görsel bulunamadı / erişilemedi |
| Alexander Makarov | alexander-makarov.svg | 1992–2012 | INS | açık kaynak görsel bulunamadı / erişilemedi |
| Ken Caldeira | ken-caldeira.svg | 1995–2015 | ENV | açık kaynak görsel bulunamadı / erişilemedi |
| Myles R. Allen | myles-r-allen.svg | 1996–2016 | ENV | Serbest lisanslı yeni kaynak gerekli |
| Richard C. Thompson | richard-c-thompson.svg | 1996–2016 | ENV | açık kaynak görsel bulunamadı / erişilemedi |
| Paul W. K. Rothemund | paul-w-k-rothemund.svg | 1998–2018 | NAN | Serbest lisanslı yeni kaynak gerekli |
| Shinichi Komaba | shinichi-komaba.svg | 2003–2023 | ENE | açık kaynak görsel bulunamadı / erişilemedi |
| Caixia Gao | caixia-gao.svg | 2005–2025 | AGR | Serbest lisanslı yeni kaynak gerekli |
| Ashish Vaswani | ashish-vaswani.svg | 2011–2020 | MAT/AIM | açık kaynak görsel bulunamadı / erişilemedi |
| Sheperd Doeleman | sheperd-doeleman.svg | 2011–2020 | PHY/AST | açık kaynak görsel bulunamadı / erişilemedi |
| Gerbrand Ceder | gerbrand-ceder.svg | 2021–2026 | CHE/MAT/MSE | Serbest lisanslı yeni kaynak gerekli |
| Libor Šmejkal | libor-smejkal.svg | 2021–2026 | CHE/PHY/MSE | Serbest lisanslı yeni kaynak gerekli |
| Rémi Lam | remi-lam.svg | 2021–2026 | PHY/MAT/GEO | açık kaynak görsel bulunamadı / erişilemedi |
