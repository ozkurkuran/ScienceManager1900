# 1.020 proje araştırması · durum dosyası

Görev tanımı: [../RESEARCH-BRIEF-1020.md](../RESEARCH-BRIEF-1020.md). Bu klasör oyun koduna bağlı değil, yalnız araştırma verisi içerir.

**Durum: tamamlandı.** 10 dalın her birinde 102 kayıt (NAN-X001 … INS-X102). Kapanış denetimi: [AUDIT.md](AUDIT.md).

## Dosyalar

- `<DAL>.jsonl` (`NAN`, `ENE`, `BME`, `AGR`, `ENV`, `NEU`, `PHA`, `PSY`, `AER`, `INS`): bir satır bir proje.
- `sources.jsonl`: tüm kaynaklar. Kimlikler `S0001`–`S0022` (ilk NAN örnekleri) ve `S-<DAL>-0001` biçimindedir. Her kaynakta yazar, başlık, yıl, yayın yeri, DOI veya kalıcı bağlantı, desteklediği iddia ve doğrulama yolu vardır.
- `unverified.jsonl` ve `unverified-<DAL>.jsonl`: doğrulanamayan veya elenen adaylar. Kotaya sayılmaz.
- `progress-<DAL>.md`: her dalın zaman çizelgesi, aday listesi ve parti günlüğü.
- `CONVENTIONS.md`: şema, doğrulama ve dallar arası sınır kuralları.
- `audit.py`, `check_dois.py`, `crosscheck.py`, `merge_sources.py`: denetim araçları (bkz. AUDIT.md).

## Sonraki adımlar

1. Olay yılında kaynağı olmayan 42 kaydı dönemin asıl belgesiyle doğrulamak (liste AUDIT.md'de).
2. Medium güvenli 352 kayda ikinci bağımsız kaynak eklemek; önce PHA ve ENE.
3. Cihaz adlarını dallar arasında tek bir sözlükte eşleştirmek.
4. Cihazsız ampirik çalışmalar için ayrı bir erişim değeri gerekip gerekmediğine karar vermek.

Yeni kayıt eklenirse dala özel kaynak dosyası kullanılabilir. Ardından `merge_sources.py` ile birleştirin ve `audit.py`, `check_dois.py` çalıştırın.
