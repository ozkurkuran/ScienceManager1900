# Kariyer dengesi

Ölçüm v0.42.0 kurallarıyla yapıldı.

Her senaryoda beş başlangıç dalı, dal başına üç oyun tohumu ve dengeli strateji kullanıldı. Aynı tohum aynı dalda karşılaştırıldı. Her oyun 1900’de başladı ve iflasa veya 2026 sonuna kadar sürdü. Motor testinde tek komut tüm kariyeri kapsar. Oyuncu ekranında tek devir en fazla 520 haftadır ve her devirde harcama yetkisi ayrı seçilir.

| Cihaz izni | 2026 sonuna ulaşan | Ortalama yayın | Ortalama alım | Ortalama karşı teklif gideri |
|---|---:|---:|---:|---:|
| yok | 14/15 | 77,5 | 0,0 | 18085 |
| tek | 15/15 | 84,5 | 0,9 | 15776 |
| tekrarlı | 14/15 | 81,7 | 4,6 | 19355 |

## Dal bazında 2026 sonuna ulaşan kariyerler

| Dal | yok | tek | tekrarlı |
|---|---:|---:|---:|
| Fizik | 3/3 | 3/3 | 3/3 |
| Biyoloji | 3/3 | 3/3 | 2/3 |
| Kimya | 3/3 | 3/3 | 3/3 |
| Tıp | 3/3 | 3/3 | 3/3 |
| Matematik | 2/3 | 3/3 | 3/3 |

Alım izni olmadan matematikte `study-14` 1932’de, tekrarlı izinle biyolojide `study-1` 1931’de iflas etti. Bu örneklemde tekrarlı alım daha fazla cihaz sağladı, ancak tek alım seçeneğiyle ortalama yayın sayısı daha yüksekti. Ortalama giderler kariyer boyunca ödenen toplamların ortalamasıdır. Erken iflaslar da hesaba katıldı. Dal başına üç örnekten genel iflas olasılığı çıkarılamaz.

## Tekrar çalıştırma

İlk sayı dal başına örnek sayısını, ikinci sayı cihaz iznini seçer (0 kapalı, 1 tek, 2 tekrarlı). Araç her kariyer için bir JSON satırı üretir. İzin dışı alım veya 52 haftadan kısa tekrar aralığı saptarsa hata verir.

```sh
npx tsx tools/career-balance.ts 3 0
npx tsx tools/career-balance.ts 3 1
npx tsx tools/career-balance.ts 3 2
```

## 1900–2026 kurumsal yönetim kıyaslaması (v1.57.0 · K0–K6)

30 eşleştirilmiş kariyer senaryosu (`tools/institution-scenarios.json`: 5 serbest başlangıç, Fizik → Nanoteknoloji/Enerji/Malzeme, Biyoloji → Tıp/Biyomedikal, Matematik → Bilgisayar/Yapay zekâ rotaları; tohumlar 1900, 1901, 1902; Dengeli strateji, yinelenen alım izni) v1.56.3 referansıyla karşılaştırıldı.

| Ölçüt | v1.56.3 (K0 referans) | v1.57.0 (K1–K6) |
|---|---:|---:|
| Tamamlanan kariyer | 29 / 30 | **30 / 30** |
| İflas | 1 (`bio-bme-1926-1902`) | **0** |
| Cihaz alımı | 85 | **149** |
| Cihaz modernizasyonu (retrofit) | 0 | **232** |
| Cihaz satışı | 33 | **59** |
| Otomatik işe alım | 40 (son: `1914-12-14`) | **512** (son: `2026-09-21`) |
| Manuel uzman alımı | 27 | **25** |
| Seviye 3 Enstitü | 0 / 30 | **30 / 30** |
| Özel araştırma kanadı | 0 | **56** |
| Kariyer sonu ort. araştırmacı | 1,00 | **1,53** (en yüksek ort. **2,30**) |
| Kariyer sonu ort. laboratuvar | 1,00 | **4,00** |
| En fazla etkin araştırma grubu | 0 | **2** |
| Ortalama yayın | 112,9 | **144,5** |
| Ortalama kapanış kasası | 596.103 | **654.700** |
| Defter uzlaştırması | 30 / 30 | **30 / 30** |

### Strateji matrisi (5 başlangıç dalı × 3 tohum = 15 serbest kariyer)

| Strateji | Tamamlanan | İflas | Enstitü | Kanat | Ort. lab | Ort. yayın | Ort. kasa |
|---|---:|---:|---:|---:|---:|---:|---:|
| Temkinli | 15 / 15 | 0 | 0 | 0 | 1,0 | 107,3 | 667.253 |
| Dengeli | 14 / 15 | 1 | 15 | 23 | 4,0 | 131,6 | 535.923 |
| Büyüme | 11 / 15 | 4 | 15 | 37 | 4,0 | 129,3 | 335.323 |

Tekrar çalıştırmak için:

```sh
npx tsx tools/institution-bench.ts --verify-parity --strategies
```

## 22 dal ana kariyer ve 12 rota kıyaslaması (v1.58.0 · B0–B8)

22 bilim dalının tamamı (`npx tsx tools/career-map.ts main`) ve 12 disiplinler arası rota (`npx tsx tools/career-map.ts routes`, tohum 1900, Dengeli strateji) K0–K6 + B0–B8 birleşik motoruyla 2026 yılına kadar çalıştırıldı:

- **22 ana kariyer:** 21 / 22 dal 2026'ya ulaştı; 22 dalın tamamında 0 erişilemeyen konu, gerçek ölçüm ve hedef dal yayını doğrulandı (`17/22` dal en az bir on yıllık pencerede hem emek hem yayında birinci).
- **12 disiplinler arası rota (tohum 1900, Dengeli):** 12 / 12 rota iflassız 2026'ya ulaştı (`bio-bme-1900-s1` 1926 geçişinde 1990 sonrası sessizlik giderildi: 17/18 Biyomedikal yayını, son yayın 2019, toplam 246 yayın).
- **Arıza yükü (5 kurucu dal):** Fizik 174 → 122, Biyoloji 164 → 70, Matematik 191 → 74, Kimya 132 → 101, Tıp 141 → 78.
- **B4 veri hazırlığı (`python -B tools/integrate_research_1020.py --report --check`):** `docs/research-1020/` altında 987 / 1.020 kayıt (`8/10` dal 102/102 tamam, `NEU` 88/102, `PHA` 83/102, 0 şema/DAG hatası).
