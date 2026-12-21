# Araştırma arşivi kapsamı

Oyunda Araştırma veya Literatür → Dönem ve tarih → Araştırma dizini üzerinden ad, yayın ve kimlik arayın. Kayıt türü menüsünden Kaynakça seçildiğinde 4.701 kaynak kaydı ayrı aranır. Rapordaki dönem ile olayın kesin tarihi farklı olabilir. Dizin gelecekteki sonuçları da içerebilir. Tarihsel iddialar bağımsız doğrulamadan geçmedi.

## Kayıt kararları

| Küme | Sayı | Kullanım ve sınır |
|---|---:|---|
| Tarihsel araştırma | 1.620 | Kariyer konusuna dosya kimliğiyle bağlı. Kişi ve yayın künyeleri dizinde. |
| 1900 öncesi | 144 | Kariyer başlamadan önceki bilimsel birikim olarak dizinde. |
| Bağlam | 1.137 | Tarihsel kayıt, bilim insanı, cihaz veya şirket verisinde doğrudan kimlik. Bu sayı her kaydın her kariyerde tetiklendiğini göstermez. |
| Model girdisi | 51 | 18 fon, 18 iletişim, 15 yanlış kuram kaydı dönemsel hesaplamaların girdisi. |
| Ek bağlam | 98 | 21 bilim insanı, 20 kurum, 18 dergi, 16 ekonomi ve 20 cihaz kaydı genel raporlardan gelir. Dönem kayıtlarıyla örtüşebilir. 3 yanlış kuramın alan eşlemesi yok. Hepsi dizinde. |
| Senaryo | 132 | 2027–2100 kurgu senaryoları. Kariyer sınırı değişmedi. |
| Fizik ekleri | 24 | 3 kart konuya bağlı, 21 bağımsız kart. Ana raporlardan ayrı sayılır. |

[Makine tarafından okunabilen denetim dosyası](archive-audit.json) her dosyanın rolünü ve özetini, rapor başına satır sayılarını, alan dağılımlarını ve proje eşleştirmelerini içerir. 391 dosya içinde dış boşluk ve satır sonları eşitlenince 336 farklı içerik vardır. 256 ana rapor ve 6 derlenmiş dosya dışında kalanlar için [önceki karşılaştırmaya](ARCHIVE-LEGACY.md) bakın. Görev tarifleri ve kılavuzlar veri kaydı sayılmaz. Teslim kopyaları ve taslaklar ikinci kez içeri alınmaz. Fizik eklerindeki 148 JSON satırı yerel inceleme dosyasında saklanır. Düz metin bölümleri kendi belgesinde kalır.

## Yenileme

Ham arşiv yerel kalır. Derlenmiş paketler güncellendikten sonra depo kökünde `npm run archive:build` ile dizini ve denetim dosyasını üretin. `npm run archive:check` aynı karşılaştırmayı yapar, sürümlenen çıktı farklıysa hata verir. Yeni veya değişen girdilerde farkı inceleyin. Ham arşiv olmadan çalışan `npm test` paket içindeki bağlantıları da kontrol eder.

- `scratch/coverage/index.html` çevrimdışı arama ve aday incelemesidir. `ledger.jsonl` tüm tablo satırlarını taşır. İkisi de yalnızca yerel kullanım içindir.
- 16.185 satır içinde 1.764 bilgi ağı, 1.249 ortam, 211 dönem dinamiği, 1.896 puan, 1.896 kurgu haber ve 1.286 bağlam parametresi vardır. Metinler, oyun kararları ve haberler yerel olarak araştırılabilir. Bu denetim hepsini etkin oyun olayına dönüştürmez.
- 11 kaynak ana kayıtlar, senaryo, dönem ortamı ve dinamikler üzerinden bağlanmıyor. Bilgi ağı ve diğer tablolar da incelendiğinde yalnız CHE-1946-1960.md::S07 ve CHE-1961-1975.md::S04 bağlantısız. İkisi de kaynakçada korunur.
- [Yeni projeler, cihazlar ve denge deneyi](RESEARCH-PROJECTS.md) 710 ek kaydın seçimlerini ve sınırlarını açıklar.
- Kaynak künyeleri rapora özgü anahtarlarla tutulur. Aynı eser birkaç raporda geçebilir. Kapsam yüzdesi dosya ve yapılandırılmış kayıtların envanterini ölçer. Benzersiz kişi, eser veya oynanabilir içerik oranını ölçmez.
