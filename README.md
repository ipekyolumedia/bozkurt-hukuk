# Bozkurt Hukuk Danışmanlık & Arabuluculuk web sitesi

Sunucusuz, bağımlılıksız statik site. Yayın: https://avbozkurthukuk.com/

- `icerik/site.json`: sitedeki tüm içerik (yönetici paneli bu dosyayı günceller)
- `public/`: görseller ve yazı tipleri; panelden yüklenenler `public/media/u/`
- `kaynak/`: sayfa iskeleti, stil ve kod
- `ayar.json`: yayın adresi, alt klasör ve arama motoru ayarı
- `node build.mjs`: siteyi `dist/` klasörüne kurar. `main` dalına her kayıtta GitHub Actions yayınlar.

Özel alan adına geçerken `ayar.json` içinde `origin` yeni adres, `base` `/`, `aramayaKapali` `false` yapılır.

Yönetici paneli `/yonetim/` adresindedir. Erişim anahtarının açık hali depoda veya kodda bulunmaz. Yönetici ortak girişi açarsa anahtar, şifresiyle kilitli olarak `public/yonetim/giris.json` dosyasında durur ve her cihazdan kullanıcı adı ve şifreyle girilir. Eski kilitli sürümler git geçmişinde kalır: şifre açığa çıkarsa anahtar GitHub'da silinip yenilenmelidir.

Tasarım: [İpekyolu Media](https://www.ipekyolumedia.com)
