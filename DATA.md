# Veri hazırlama

Aday kayıtlarını `tools/stage.py` ile `tools/catalog.sql` şemasına aktarın. İnceleme, veritabanı geçişi ve derleme tools/catalog.py içindedir. SQLite user_version ile ilk geçiş uygulanır. Ham dosyaları raw altında, özel ve salt okunur tutun. Teslim manifestinde kapsam, kaynaklar, araştırma tarihi ve kullanılan araçları kaydedin.

## Sentetik deneme

```powershell
python -B tools/stage.py tools/demo.jsonl demo.db
python -B tools/catalog.py review demo.db
python -B tools/catalog.py approve demo.db tools/decision.demo.json
python -B tools/catalog.py compile demo.db synthetic-1 demo demo-pack.json
```

Aynı dosya bir kez işlenir. Örnekte iki bekleyen ve bir karantina satırı vardır. Karar bir kez uygulanır. decision.demo.json yalnızca sentetik onay biçimini gösterir. Gerçek inceleme yapılmış sayılmaz.

## Gerçek adaylar

RESEARCH.md sözleşmesine göre her satıra tek kaynak ve iddia yazın. Kaynak başlığı ekleyin. Tarama ve tarihsel doğrulama insana aittir. Araç ağdan kaynak açmaz. Yapısal geçerlilik tarihsel doğrulama sağlamaz.

```powershell
python -B tools/stage.py raw/candidates.jsonl catalog.db
python -B tools/catalog.py review catalog.db
python -B tools/catalog.py approve catalog.db raw/decision.json
python -B tools/catalog.py compile catalog.db reviewed-1 public raw/reviewed.json
Get-FileHash raw/reviewed.json -Algorithm SHA256
python -B tools/extend.py catalog.db reviewed-1 raw/mapping.json raw/extension.json
```

Karar için demo manifestini örnek alın. batch alanına inceleme raporundaki parti özetini, version alanına reviewed-1, selected listesine kabul edilen satır numaralarını yazın. reviewer ve reason gerçek inceleyiciyi ve gerekçeyi içermelidir. sources yalnız hakları ve kaynakları kontrol edilen adresleri ve birebir izin adlarını içerir. aliases içinde aday kimliği başına doi veya diğer kalıcı kimlikleri eşleyin. Çelişkili değerlerden seçilmeyenler ham tabloda kalır. Çözümlenmeyen bağımlılıklar ve birden çok kimliğe giden eşleşmeler onayı engeller. Tek karar bir parti kapsamındadır. Kaynak ve iddialar aynı işlemde yazılır.

Oyun eşlemesi ayrı bir editör kararıdır. mapping.json örneği aşağıdadır. digest alanına reviewed.json dosyasının küçük harfli SHA-256 değerini koyun. Örnekteki kimliklerin her biri seçilmiş katalog varlığı olmalıdır.

```json
{
  "digest": "dosya-ozeti",
  "reviewer": "içerik editörü",
  "reason": "İncelenmiş etiketlerle tek noktada fizik deneyi",
  "en": {"mat":"Material","prop":"Property","var":"Variable"},
  "questions": {
    "target": {"material":"mat","property":"prop","variable":"var","mode":0,"work":3,"probability":0.8}
  }
}
```

mode 0 optik, 1 elektriksel düzeneği belirtir. İsteğe bağlı requires alanı aynı eşlemedeki bir önceki hedefin kimliğidir. work ve probability oyun parametreleridir. Bunları tarihsel kaynaklardan otomatik türetmeyin. Denetlenen çıktıyı packages/content/extensions.json yerine koyup yeniden derleyin. Önceki dosyayı ve kayıtları arşivleyin. Bu yöntem mevcut fizik modeline yeni konular ekler. Tam tarihsel kampanya ve yeni bilimsel modeller ayrı içerik çalışması gerektirir. Ham satırlar ve özel karar notları tarayıcıya eklenmez. İstemciye verilen simülasyon parametreleri yerelde okunabilir. Gerçek sırlar koymayın.

