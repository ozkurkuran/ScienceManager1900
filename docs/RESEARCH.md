# Derin araştırma ana promptunun sonuna ekle

Önceki kapsam ve güvenlik sınırlarını koru. Veri aktarımı açısından aşağıdaki sözleşme öncelikli. Rapor ve alan bazlı dosyalara ek olarak UTF-8 candidates.jsonl üret. Her satır TEK kaynakta yer alan TEK iddia olsun. Başlık satırı, yorum, markdown ve iç içe liste kullanma. Örnek satırlar demo.jsonl içinde. Kurgusal örnekleri araştırmana taşıma.

Zorunlu alanlar
- id küçük ASCII harfle başlayan sabit aday kimliği. Sonraki karakterlerde küçük ASCII harf, rakam, nokta, alt çizgi, kısa çizgi kullan. Kimliğe tarihi, ülkeyi veya disiplini gömme. Bilinen eşleştirme listesini kullan. Yeni kimlikleri aday kabul et.
- kind için discovery, concept, scientist, paper, institution, instrument, capability, method, journal, event veya award kullan.
- label Türkçe kısa ad veya özel adın aslı.
- predicate tek bir kontrollü alan adı. Tarihler için proposed, observed, announced, submitted, published, replicated, commercial_release, widely_adopted, founded, closed. İlişkiler için authored_by, affiliated_with, cites, enables, requires, alternative_to, measured_by. Teknik özellik için özelliğin sabit kodu. Referans kimlikleri için doi, wikidata, openalex, orcid.
- type yalnızca date, quantity veya text. value bu tipe uygun değer. İlişkinin hedefi text olarak başka aday id. Boş değerleri gönderme, eksik listesine taşı.
- date için YYYY veya YYYY-MM veya YYYY-MM-DD. Yıl aralığında iki ayrı predicate son eki _earliest ve _latest ile sınırları belirt. Tarih kesinliğini artırma.
- quantity için sonlu JSON sayısı ve ayrı unit zorunlu. Ölçüm koşullarını conditions ile ekle. Çözünürlük, gürültü tabanı, doğruluk ve hassasiyeti ayrı tut.
- source erişilen özgün belgenin http(s) bağlantısı, locator sayfa, tablo, bölüm veya kalıcı kayıt numarası. rights bilinen yeniden kullanım lisansı, bilinmiyorsa unknown. Kaynak adı için source_title ekle.
- Farklı kaynakları ayrı satırlarda tut. Çelişkileri silme. Bağımlılıkların gerekçesini rationale alanında belirt. Salt tarihsel ardışıklık zorunluluk değildir.
- Amaca uygun kısa, özgün ifadeler kullan. Makale tam metinleri, görseller, logolar ve katalog kopyalarını ekleme. Kanıt bulunmayan kaydı oluşturma. Araştırma puanları, erken keşif yılları, haberler ve tüm kurgu ayrı simulation_proposals.jsonl dosyasında kalsın.
- Aktarım gerçeklerini raporla. Gerçekten oluşturmadığın dosyaları oluşturulmuş gösterme. Eksik alanları ve incelenemeyen kaynakları belirt.
