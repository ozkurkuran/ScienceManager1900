# Tek oyunculu sunucu

Tek oyunculu statik paket. DNS A kaydı VPS'yi göstermeli. Docker Compose mevcut proxy ağı ve Traefik letsencrypt HTTP doğrulamasıyla çalışır. VPS üzerinde GitHub kimlik bilgisi gerekmez. Kaynak kod, araştırma raporları, oyun kayıtları ve oda sunucusu yüklenmez. Parola yoktur. Bağlantıyı alan herkes oynayabilir.

Temiz bir commit üzerinde PowerShell 7.4+ ile `./deploy/publish.ps1 -Server my-server -Domain game.example.org` çalıştırın. Sunucuya özel `compose.yml` ve `default.conf` dosyalarını depo dışında tutuyorsanız klasörünü `-Config` ile verin. `default.conf` arama motorlarına açıktır; `/robots.txt` ve `/sitemap.xml` yanıtlarını sunucunun alan adıyla kendisi üretir. Oyunu başka bir alan adında yayınlıyorsanız `apps/web/index.html` içindeki `game.mikroscix.com` adreslerini (canonical, paylaşım görseli, JSON-LD) değiştirin. Dosya adları içerik özetlidir. Önceki sürümün dosyaları açık oturumlar için korunur. Geri dönüş için VPS'de /opt/docker/sciencemanager1900/site dizininde eski commit dizinini doğruladıktan sonra `ln -sfn ESKI_COMMIT next && mv -Tf next current` çalıştırın.

Sayfaya dışarıdan bir ziyaretçi sayacı ekleniyorsa (örneğin Cloudflare Web Analytics) `default.conf` içindeki `Content-Security-Policy` onu engeller. İzin vermek için kendi `default.conf` dosyanıza `script-src 'self' https://static.cloudflareinsights.com; connect-src 'self' https://cloudflareinsights.com;` ekleyin.

Yeni sürümü almak için tüm oyun sekmelerini kapatıp tekrar açın. Her tarayıcı profili ayrı bir kariyer saklar. Kayıt ekranında JSON içe ve dışa aktarımı vardır.

# GitHub Pages

Oyun bütünüyle statiktir; sunucu kullanmadan GitHub Pages üzerinde de çalışır. `.github/workflows/pages.yml`, `main` dalına her gönderimde oyunu derleyip yayınlar. Depo ayarlarında **Pages → Source: GitHub Actions** seçili olmalıdır. `SITE_BASE` derleme değişkeni sitenin alt yolunu belirler (`/ScienceManager1900`); kendi alan adında veya VPS'te boş kalır.

Kayıtlar tarayıcıda alan adına bağlı saklanır. Oyuncular bir adresten ötekine geçerken kariyerlerini kayıt ekranından JSON olarak dışa ve içe aktarmalıdır. Aynı alan adı GitHub Pages'e yönlendirilirse kayıtlar yerinde kalır.
