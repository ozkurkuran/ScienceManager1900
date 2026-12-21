# Kayıt kuralları (tüm dallar)

Görev: [../RESEARCH-BRIEF-1020.md](../RESEARCH-BRIEF-1020.md). Örnek biçim: `NAN.jsonl` içindeki NAN-X001…X010 kayıtları ve `sources.jsonl`.

## Dosyalar ve kimlikler

- Dal kayıtları: `<DAL>.jsonl` (ör. `ENE.jsonl`). UTF-8, BOM yok, LF satır sonu, satır başına bir JSON nesnesi. Kimlikler `<DAL>-X001` … `<DAL>-X102`.
- Kaynaklar: her dal kendi dosyasına yazar: `sources-<DAL>.jsonl`, kimlikler `S-<DAL>-0001`'den başlar. Paralel çalışmada çakışmayı önlemek için başka dalın kaynak dosyasına yazılmaz. `sources.jsonl` içindeki `S0001`–`S0022` (NAN örnekleri) yeniden kullanılabilir. Aynı DOI iki kez kaynak olarak girilmez; dal içinde önce var mı diye bakın.
- Kaynak nesnesi: `id, authors[], title, year, venue, doi (yoksa null), url, supports (kaynağın desteklediği iddia), verified_via (ör. "Crossref API meta verisi", "nobelprize.org sayfası"), accessed ("2026-12-21")`. Başlık veya yıl tam doğrulanamadıysa bunu başlık içinde ya da `year_estimated: true` ile belirtin.
- Doğrulanamayan/elenen adaylar: `unverified-<DAL>.jsonl` (`candidate, status, reason, checked`). Kotaya sayılmaz.

## Kayıt alanları

`id, field, year, historical_event_tr, contributors, title_tr, title_en, question_tr, question_en, method_tr, observable_tr, uncertainty_tr, access, required_devices, optional_devices, alternatives, prerequisites, supporting, related_fields, sources, confidence, notes_tr`

- `year`: tarihsel olayın (genellikle asıl yayının) yılı, 1900–2026. Tahminse `notes_tr` içinde açıkça yazın.
- `historical_event_tr`: ne oldu, kim yaptı (geçmiş zaman, olgu). `question_tr/en`: oyuncu için tasarlanan soru; ölçülebilir sonuç + karşılaştırma + belirsizlik içerir, buluşun adını soru biçiminde tekrarlamaz, sonucu baştan söylemez.
- `access`: `theory` (cihazsız; `required_devices` boş; `notes_tr` içinde kanıt veya hesaplama ölçütü), `shared` (ortak tesiste yapılması gerçekçi; gerekçesi `notes_tr`'de), `single` (tek cihaz), `multi` (en az iki zorunlu cihaz; her birinin görevi `function` alanında).
- Cihaz nesnesi: `{name, function, first_available_year, year_estimated, source_id}`. Yıl kaynakla desteklenmeli; cihaz yılı proje yılından sonra olamaz. Cihazsız projeye yapay cihaz eklemeyin. `alternatives` aynı biçimde cihaz nesneleridir (zorunlu cihaz yerine geçebilecek olan).
- `prerequisites`: bilimsel ön koşul. `supporting`: yararlı önceki çalışma. Yalnız şunlara bağlanın: aynı dalın yeni kayıtları (`ENE-X0xx`) veya mevcut 180 konu (`ENE1900_07` biçimi, herhangi bir dal). Başka dalın yeni X kayıtlarına bağlanmayın. Bağlanılan proje aynı ya da daha erken yılda olmalı; döngü olmamalı.
- `related_fields`: on dal kodu (`NAN ENE BME AGR ENV NEU PHA PSY AER INS`) veya genel disiplin adı (`physics`, `chemistry`, `biology`, `medicine`, `mathematics`, `computer_science`, `electronics`, `materials`, `earth_science`, `astronomy`, `ai`).
- `confidence`: `high` (asıl kaynak açıldı + öncelik ikinci kaynakla doğrulandı), `medium` (asıl kaynak açıldı, öncelik tartışmalı ya da ikinci kaynak zayıf). Daha düşük güvenli aday kotaya girmez, `unverified-<DAL>.jsonl`'a gider.
- `notes_tr`: tarih tahminleri, öncelik tartışmaları, mevcut konulardan farkı, insan/hayvan çalışmalarında etik bağlam (dönemin onam/etik durumu ve bugünkü değerlendirme), oyun düzeyinde güvenlik notları.
- Dil: sade, kısa Türkçe cümleler. Modern bir terimi geçmişe taşımayın; öncül çalışmayı dönemin terimleriyle anlatın. 2026'dan sonrasını yazmayın, henüz gerçekleşmemiş sonucu gerçekleşmiş gibi yazmayın. Kod veya oyun dengesi katsayısı yazmayın.

## Doğrulama

- Her kayıt için en az bir asıl kaynak (makale, patent, kurum/akademi/müze arşivi) açılıp doğrulanır. DOI'ler Crossref API ile denetlenir: `curl -s -A "research-check/1.0" "https://api.crossref.org/works/<DOI>"`; arama için `https://api.crossref.org/works?rows=5&query.bibliographic=<terimler>`. Arşiv sayfaları için web araması/getirme.
- Öncelik iddiası ("ilk", "keşfetti") ikinci bağımsız kaynakla (Nobel arşivi, akademi, müze, üniversite, derleme makalesi) doğrulanır.
- Asla DOI, sayfa, cihaz tarihi uydurmayın. Bellekten bildiğiniz ama açamadığınız bilgiyi kaynak olarak yazmayın.

## Dallar arası sınırlar (yinelemeyi önlemek için)

Bir keşif yalnız bir dalda ana proje olur. Sınır durumlarında:
- Bir ölçüm cihazının icadı/geliştirilmesi konuysa → INS. Cihazla yapılan bilimsel bulgu konuysa → bulgunun dalı.
- Nano ölçekli malzeme/yapı/sentez → NAN. Enerji dönüşüm/depolama verimi asıl hedefse → ENE.
- İlaç molekülü, farmakokinetik, klinik ilaç denemesi → PHA. Tıbbi cihaz, görüntüleme, implant, biyomalzeme → BME. Sinir sisteminin işleyişi → NEU. Davranış ve zihin → PSY (sinirsel mekanizma ağırlıklıysa NEU).
- Toprak, bitki, hayvancılık, gıda üretimi → AGR. Doğal sistemler, kirlilik, iklim → ENV.
- Uçuş, roket, uzay aracı ve uzay görevi mühendisliği → AER. Uzaydan yapılan yer/iklim gözlemi bulgusu → ENV.
- Mevcut 180 konuyla (brief listesindeki) aynı keşfi farklı adla veya tarihle yeniden yazmayın. Öncül/izleyen çalışma ayrı bir keşifse eklenebilir; farkı `notes_tr`'de açıklayın.

## Dönem dağılımı

Beş dönemi (1900–1929, 1930–1960, 1961–1990, 1991–2010, 2011–2026) tarihsel kanıta göre dağıtın. Önce dal için zaman çizelgesi çıkarın. Her dönemde en az birkaç kayıt olmalı; modern bir dalın erken döneminde öncül çalışmaları dönemin terimleriyle kullanın.

## Denetim

`python docs/research-1020/audit.py docs/research-1020 <DAL>` her partiden sonra çalıştırılır; HATALAR 0 olmalı. (Başka dalların paralel yazdığı dosyalardan gelen hatalar sizi ilgilendirmez; yalnız kendi dalınızınkileri düzeltin.)
