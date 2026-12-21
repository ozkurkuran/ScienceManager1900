# ENV (Çevre bilimleri) · devam durumu

Görev: [../RESEARCH-BRIEF-1020.md](../RESEARCH-BRIEF-1020.md), kurallar: [CONVENTIONS.md](CONVENTIONS.md).
Dosyalar: `ENV.jsonl`, `sources-ENV.jsonl` (S-ENV-0001…), `unverified-ENV.jsonl`.

## Durum

- Tamamlanan aralık: ENV-X001–X102 (102/102, eksik 0; audit HATALAR 0)
- Sıradaki kimlik: yok (dal tamam)
- Sıradaki kaynak kimliği: S-ENV-0169 (S-ENV-0001…0168 kullanıldı)
- Dağılım: 1900–29: 18 · 1930–60: 22 · 1961–90: 24 · 1991–2010: 20 · 2011–26: 18. Erişim: theory 56, single 37, shared 8, multi 1. Güven: high 68, medium 34.
- `unverified-ENV.jsonl`: 16 satır (5 doğrulanamayan, 10 yineleme/sınır nedeniyle elenen, 1 doğrulama notu).
- Kimlik planı: X055–X064 1961–1990 kalanı (Holling, Schindler, Estes, Hays, Hasselmann, Twomey, Alvarez, TTAPS, CLAW, Heinrich); X065–X084 1991–2010; X085–X102 2011–2026 (aday listesindeki sırayla).
- Not: Dobson–Harrison 1926 makalesi INS dalında da kaynak (S-INS-0025); ENV-X017 bu kimliği kullanır, aynı DOI iki kez girilmez. Yazıcı betik başka dalda bulunan DOI'yi otomatik yeniden kullanır.
- Üretim yolu: kayıtlar oturumun geçici klasöründeki `env_lib.py` + `env_bN.py` betikleriyle eklenir; betik yalnız eksik kimlikleri ve eksik kaynakları dosya sonuna ekler. Betik kaybolursa aynı kurallarla elle devam edilebilir.

## Zaman çizelgesi ve dağılım hedefi

| Dönem | Hedef | Ana eksenler |
| --- | ---: | --- |
| 1900–1929 | 18 | CO2 soğurması, hava tahmininin fizik programı, su kirliliğinin canlı göstergeleri, ozon tabakası ölçümü, bitki topluluk kuramları, nüfus dalgalanmaları, av-avcı kuramı, ağaç halkası iklimi, nehirde oksijen dengesi |
| 1930–1960 | 22 | Rekabet deneyleri, besin zinciri enerjisi, tür bolluğu dağılımları, okyanus akıntı kuramı, bulut tohumlama, buharlaşma, sayısal hava tahmini, fotokimyasal sis, deniz üretimi, izotop paleoiklimi, serpinti, okyanus CO2 tamponu, niş |
| 1961–1990 | 24 | Stratosfer aerosolü, kaotik atmosfer, ada biyocoğrafyası, kurşun ve cıva kirliliği, anahtar türler, ENSO, enerji dengesi modelleri, havza deneyleri, ötrofikasyon, yörüngesel iklim döngüleri, aerosol-bulut etkisi, kitlesel yok oluş, nükleer kış, Heinrich olayları |
| 1991–2010 | 20 | PETM, okyanus taşıma bandı, volkanik soğuma, hava kirliliği ölümleri, O2 ile karbon yutakları, biyoçeşitlilik deneyleri, Holosen döngüleri, balıkçılık besin ağı, son 600 yıl sıcaklığı, tür göçü, mercan ağarması, okyanus ısısı, PFOS, yok olma riski, deniz buzu, östrojen, ölü bölgeler, çevresel DNA, erken uyarı, yeraltı suyu |
| 2011–2026 | 18 | Aerosol çekirdeklenmesi, göl ölçeğinde erken uyarı, buz tabakası kütlesi, orman kaybı, ağaç sayısı, permafrost karbonu, altıncı yok oluş, yüzey suyu, böcek ve kuş azalması, AMOC zayıflaması, deniz seviyesi ivmesi, pandemi emisyonları, Amazon karbonu ve dayanıklılığı, Hunga Tonga su buharı, küresel yeraltı suyu, gezegen albedosu |

## Aday listesi (102, kimlik sırasıyla)

1900–1929: Ångström CO2 tüpü 1900 · Bjerknes hava tahmini programı 1904 · Kolkwitz–Marsson saprobi sistemi 1908 · Jaccard benzerlik 1912 · Fabry–Buisson ozon 1913 · Grinnell niş 1917 · Douglass ağaç halkası 1919 · Pearl–Reed lojistik 1920 · Arrhenius tür-alan 1921 · Richardson sayısal tahmin 1922 · Atkins fosfat 1923 · Schmidt yılan balığı 1923 · Elton dalgalanmalar 1924 · Streeter–Phelps oksijen 1925 · Gleason bireysel kavram 1926 · Volterra av-avcı 1926 · Dobson–Harrison ozon-hava 1926 · Owens higroskopik çekirdek 1926

1930–1960: Gause rekabet 1932 · Firket Meuse sisi 1936 · Langmuir sirkülasyonu 1938 · Lindeman trofik dinamik 1942 · Fisher–Corbet–Williams 1943 · Schaefer buz kristali 1946 · Stommel batı yoğunlaşması 1948 · Penman buharlaşma 1948 · Preston lognormal 1948 · Charney–Fjørtoft–von Neumann 1950 · Hurst depolama 1951 · Haagen-Smit Los Angeles sisi 1952 · Steemann Nielsen 14C üretim 1952 · Sverdrup kritik derinlik 1953 · Emiliani Pleistosen sıcaklıkları 1955 · Odum–Odum Eniwetok 1955 · Kettlewell endüstriyel melanizm 1955 · Suess modern odun 14C 1955 · Libby Sr-90 serpinti 1956 · Revelle–Suess 1957 · Hutchinson n-boyutlu niş 1957 · Hairston–Smith–Slobodkin 1960

1961–1990: Junge stratosfer aerosolü 1961 · Reiss süt dişi Sr-90 1961 · Stommel iki kararlı akış 1961 · Lorenz 1963 · MacArthur–Wilson 1963 · Dansgaard yağış izotopları 1964 · Patterson kurşun 1965 · Paine anahtar tür 1966 · Bjerknes Pasifik bağlantıları 1969 · Budyko 1969 · Jensen–Jernelöv cıva metilleşmesi 1969 · Likens Hubbard Brook 1970 · Ehrlich–Holdren 1971 · May kararlılık 1972 · Holling dayanıklılık 1973 · Schindler Göl 226 1974 · Estes–Palmisano su samuru 1974 · Hays–Imbrie–Shackleton 1976 · Hasselmann stokastik iklim 1976 · Twomey bulut albedosu 1977 · Alvarez iridyum 1980 · TTAPS nükleer kış 1983 · Charlson–Lovelock–Andreae–Warren 1987 · Heinrich buzdağı katmanları 1988

1991–2010: Kennett–Stott 1991 · Broecker taşıma bandı 1991 · Hansen Pinatubo 1992 · Dockery altı kent 1993 · Keeling O2 1996 · Tilman çayır çeşitliliği 1996 · Bond Holosen döngüsü 1997 · Pauly besin ağı 1998 · Mann–Bradley–Hughes 1998 · Parmesan kelebek 1999 · Hoegh-Guldberg mercan 1999 · Levitus okyanus ısısı 2000 · Giesy–Kannan PFOS 2001 · Thomas yok olma riski 2004 · Stroeve deniz buzu 2007 · Kidd östrojen gölü 2007 · Diaz–Rosenberg ölü bölgeler 2008 · Ficetola çevresel DNA 2008 · Scheffer erken uyarı 2009 · Rodell Hindistan yeraltı suyu 2009

2011–2026: Kirkby CLOUD 2011 · Carpenter Peter Gölü 2011 · Shepherd buz kütlesi 2012 · Hansen orman haritası 2013 · Crowther ağaç yoğunluğu 2015 · Schuur permafrost 2015 · Ceballos yok oluş hızı 2015 · Pekel yüzey suyu 2016 · Hallmann böcek biyokütlesi 2017 · Caesar AMOC 2018 · Nerem deniz seviyesi 2018 · Rosenberg kuşlar 2019 · Le Quéré pandemi emisyonu 2020 · Gatti Amazon 2021 · Boulton Amazon dayanıklılığı 2022 · Millán Hunga Tonga 2022 · Jasechko yeraltı suyu 2024 · Goessling albedo 2024

## Elenen/yedek adaylar

Ayrıntı `unverified-ENV.jsonl` içinde. Yedekler (doğrulanmış DOI'li): Sverdrup 1947, Theis 1935, Nicholson–Bailey 1935, Leslie 1945, Horton 1945, Holdridge 1947, Watt 1947, Thornthwaite 1948, MacArthur 1955/1958, Whittaker 1956, Odum Silver Springs 1957, Hutchinson 1959, Went 1960, Connell 1961/1978, Simberloff–Wilson 1969, Janzen 1970, Edmondson 1970, Levy 1971, Hansen 1981, Carpenter 1985, Tans 1990, Charlson 1992, Vitousek 1997, Costanza 1997, Jackson 2001, Kolpin 2002, Myers–Worm 2003, Lenton 2008, Bond 2013, Hughes 2017, Ditlevsen 2023.
