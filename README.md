# Bozkurt Hukuk Danışmanlık & Arabuluculuk web sitesi

Sunucusuz, bağımlılıksız statik site. Yayın: https://ipekyolumedia.github.io/bozkurt-hukuk/

- `icerik/site.json`: sitedeki tüm içerik (yönetici paneli bu dosyayı günceller)
- `public/`: görseller ve yazı tipleri; panelden yüklenenler `public/media/u/`
- `kaynak/`: sayfa iskeleti, stil ve kod
- `ayar.json`: yayın adresi, alt klasör ve arama motoru ayarı
- `node build.mjs`: siteyi `dist/` klasörüne kurar. `main` dalına her kayıtta GitHub Actions yayınlar.

Özel alan adına geçerken `ayar.json` içinde `origin` yeni adres, `base` `/`, `aramayaKapali` `false` yapılır.

Yönetici paneli `/yonetim/` adresindedir. Erişim anahtarı depoda veya kodda bulunmaz; yöneticinin kendi cihazında şifreyle kilitli durur.

Tasarım: [İpekyolu Media](https://www.ipekyolumedia.com)
