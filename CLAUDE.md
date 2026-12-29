# TT Design / T. Taşkıran — Proje Rehberi (CLAUDE.md)

Bu dosya, projede çalışan herkes ve AI asistanları (Claude Code) içindir. Claude Code bu dosyayı her oturumda otomatik okur. Projeyle ilgili kalıcı bir bilgi değişirse **bu dosyayı da güncelle**.

Son güncelleme: 2026-12-26

---

## 1. Proje nedir?

**ttaskiran.com**, T. Taşkıran Ltd. Şti. (TT Design) için kurumsal tanıtım sitesi. Firma Antalya'da otel, villa, iş merkezi ve konut renovasyonu yapan bir müteahhit.
- Site iki dilli: Türkçe (varsayılan) ve İngilizce. URL'ler her zaman dil önekiyle başlar: `/tr/...`, `/en/...`.
- Sayfalar: anasayfa, proje kategorileri (`/tr/projeler/[category]` ↔ `/en/projects/[category]`) ve iletişim (`/tr/iletisim` ↔ `/en/contact`).
- Veritabanı, backend ve admin paneli yok. Tüm içerik repodaki dosyalardan gelir. İletişim formu `mailto:` ile kullanıcının kendi mail uygulamasını açar.

## 2. Teknoloji

Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS v3, next-intl v3 (çeviri ve yerelleştirilmiş URL'ler), framer-motion, lucide-react.

## 3. Hosting ve hesaplar

| Ne | Nerede |
|---|---|
| Kod | GitHub `Atytmr07/ttaskiran` (**public** repo, yani herkes görebilir), branch `main` |
| Hosting | **Vercel**, deploy'lar **GitHub Actions** ile yapılır (`.github/workflows/vercel-deploy.yml`, repo sahibinin Vercel token'ıyla). `main`'e her push/merge otomatik production deploy olur. Her PR için preview deploy yapılır ve link PR'a yorum olarak yazılır. Vercel'in kendi Git deploy'u `vercel.json` ile kapalı (Hobby plan, sahibi dışındaki commit yazarlarını engelliyor) |
| Domain | ttaskiran.com → otomatik olarak **www.ttaskiran.com**'a yönlenir (asıl adres www). Kodda site adresi tek yerde: `lib/site.ts` → `SITE_URL`. Vercel'de ana domain değişirse bunu da güncelle |
| İletişim bilgileri | `lib/site.ts` |

Repo public olduğu için içine asla şifre, API anahtarı veya kişisel veri koyma.

## 4. Klasör yapısı

```
app/
  [locale]/layout.tsx          Kök layout, metadata/SEO (site adresi: lib/site.ts → SITE_URL)
  [locale]/page.tsx            Anasayfa (bölümleri components/'tan dizer)
  [locale]/projeler/[category]/page.tsx   Kategori + proje galerisi
  [locale]/iletisim/page.tsx   İletişim sayfası
  [locale]/not-found.tsx       İki dilli 404 sayfası ([...rest] bilinmeyen adresleri buraya yönlendirir)
  sitemap.ts, robots.ts, globals.css
components/                    Anasayfa bölümleri: Hero, ServiceCategories, TrustMetrics, FeaturedProjects,
                               GalleryGrid, BeforeAfterShowcase, Capabilities, CraftsmanshipProcess,
                               Philosophy, ClientLogos, FAQ, ContactCTA, ContactForm, Footer, Navbar...
                               (ClientLogos şu an anasayfada GİZLİ: gerçek logolar gelince page.tsx'e geri ekle,
                               FAQ/ContactCTA bölüm numaralarını da birer artır. Ayrıntı: Bölüm 10)
messages/tr.json, en.json      TÜM görünen metinler (her iki dosyada da aynı anahtarlar olmalı)
lib/site.ts                    Site adresi (SITE_URL) ve çevrilmeyen gerçek firma bilgileri: telefon, WhatsApp, e-posta, adres, sosyal medya, kategori listesi
lib/projects.json              Proje listesi + görsel yolları ve boyutları (script ile üretilir)
i18n/                          next-intl routing (diller, yerelleştirilmiş URL'ler), navigation, request
middleware.ts                  Dil yönlendirmesi
scripts/import-projects.mjs    Orijinal fotoğrafları sıkıştırıp public/projects/'e kopyalar ve lib/projects.json'u üretir
scripts/gen-placeholders.mjs   SVG yer tutucular
public/projects/<slug>/NN.jpg  Sitede kullanılan, web için sıkıştırılmış proje fotoğrafları
public/images/                 Kategori SVG'leri, galeri, önce/sonra görselleri
public/logo.png, og.png
public/apple-touch-icon.png    Telefon ana ekranı kısayolunun simgesi (180×180 kare, sadece yuvarlak TT işareti)
```

## 5. Sık yapılan değişiklikler

- **Metin değiştirmek:** `messages/tr.json` ve `messages/en.json` dosyalarında ilgili anahtarı ikisinde birden güncelle. Anahtar yapısı iki dosyada aynı kalmalı, yoksa build veya sayfa hata verir.
- **Telefon, e-posta, adres, sosyal medya:** `lib/site.ts`.
- **Yeni proje veya fotoğraf eklemek:** Orijinal büyük fotoğraflar (`public/St Regis/` vb.) git'te yok, `.gitignore` ile dışarıda tutuluyor ve sadece repo sahibinin bilgisayarında duruyor. Bu yüzden:
  - Fotoğrafları web için hazırla (en fazla 1920px genişlik, JPEG, yaklaşık 150–350 KB) ve `public/projects/<slug>/01.jpg, 02.jpg...` şeklinde koy.
  - `lib/projects.json`'a projeyi ekle: `slug, name, category` (`hotel | villa | business | residence`), `cover`, `images[{src, w, h}]`. `w` ve `h` gerçek piksel boyutları olmalı.
  - Sitede görünen proje adını iki dilde `messages/*.json` → `ProjectNames` altına, projenin `slug`'ı ile ekle (zorunlu, yoksa ad görünmez).
- **Kategoriler:** Sabit 4 kategori var (`lib/site.ts` → `CATEGORY_KEYS`). Değiştirirsen URL'ler, çeviriler ve sitemap etkilenir.
- **Yeni sayfa:** `app/[locale]/...` altına ekle, yerelleştirilmiş URL'yi `i18n/routing.ts` → `pathnames`'e ekle, `sitemap.ts`'i güncelle.

## 6. Önemli notlar

- **SEO / Google:** Anasayfada (`app/[locale]/page.tsx`) iki yapılandırılmış veri (JSON-LD) bloğu var: firma bilgisi (`GeneralContractor`/`LocalBusiness`) ve site adı (`WebSite`, ad: "TT Design", diğer adlar: "T Taşkıran", "T. Taşkıran Ltd. Şti."). Google'da marka adıyla bulunmak için bunlar korunmalı. Google Search Console ve Google İşletme Profili site dışındadır, repo sahibi/kullanıcı yönetir.
- Vercel Image Optimization bilinçli olarak **kapalı** (`next.config.mjs` → `unoptimized: true`). Bunun sebebi Vercel maliyeti. Fotoğrafları büyük boyutta ekleme, önceden sıkıştır.
- İletişim formu sunucuya bir şey göndermez, `mailto:` linki oluşturur. Gerçek form gönderimi (Resend, SMTP vb.) istenirse bir backend ve gizli anahtar gerekir. Bunu repo sahibiyle konuş.
- Test altyapısı yok. Değişiklikleri `npm run build` ve tarayıcıda (her iki dilde, mobil ve masaüstünde) elle kontrol ederek doğrula. `npm run lint` henüz kurulu değil (ESLint paketi ve ayar dosyası yok, komut kurulum sorusu sorup duruyor). Kurulması ayrı bir PR olarak önerilebilir.
- Ortam değişkeni gerekmiyor (`.env.local`'de sadece Vercel CLI'ın oluşturduğu lokal bir token var).
- `.github/workflows/vercel-deploy.yml` ve `vercel.json` deploy altyapısıdır: değiştirme, silme.

## 7. Çalışma akışı (ÖNEMLİ)

Siteyi yöneten kişi (GitHub: `TTmarketing07`) ve onun Claude Code'u, değişiklikleri baştan sona kendisi yapar ve kişinin onayıyla canlıya alır. Repo sahibi (`Atytmr07`) Vercel ve domain hesaplarının sahibidir.

Her değişiklik isteğinde izlenecek akış:
1. **Anla:** İsteği netleştir. Belirsizse kısa sorular sor.
2. **Uygula:** `main`'den yeni bir branch aç ve değişikliği yap. `main`'e doğrudan commit atma.
3. **Kontrol et:** `npm run build` ve `npm run lint` çalıştır. Diff'i gözden geçir ve iki dilin de güncellendiğinden emin ol. Branch'i push et ve PR aç. GitHub Actions ("Vercel Deploy" check'i) birkaç dakika içinde PR'a **"Önizleme (preview) hazır"** yorumuyla bir link ekler. Check başarısız olursa build hatasıdır, loglara bak ve düzelt. Mümkünse değişikliği bu linkte iki dilde, mobilde ve masaüstünde kontrol et.
4. **Raporla ve sor:** Kullanıcıya sade bir dille ne değiştiğini ve kontrolde ne gördüğünü söyle. Preview linkini ver ve **"Canlıya alalım mı?"** diye sor.
5. **Canlıya al (sadece açık onaydan sonra):** PR'ı `main`'e merge et (squash). `main`'deki "Vercel Deploy" GitHub Actions çalışması canlıya deploy eder. Bu çalışmanın başarılı bittiğini doğrula (`gh run list --branch main --limit 1`) ve bildir. Merge'ü araçlarınla yapamıyorsan kullanıcıya PR sayfasındaki "Merge pull request" butonunu tarif et.
6. **Sorun çıkarsa:** Revert PR'ı aç, onay alıp merge et.

Onay olmadan asla merge etme.

## 8. Geliştirme

```bash
npm install
npm run dev      # http://localhost:3000 → /tr'ye yönlenir
npm run build    # PR öncesi zorunlu
npm run lint
```

## 9. AI asistanı için kurallar

- Kullanıcıyla Türkçe konuş. Kullanıcı teknik olmayabilir: isteğini netleştir, ne yapacağını sade bir dille anlat, işin sonunda PR linkini ve preview linkini ver.
- Her metin değişikliğini iki dilde yap. İngilizce çeviri doğal ve profesyonel olsun.
- Firma bilgilerini (telefon, adres, proje adları, referanslar, rakamlar) uydurma. Sadece kullanıcının verdiği bilgiyi kullan.
- Bölüm 7'deki akışa uy: branch → kontrol → PR + preview → "Canlıya alalım mı?" → onaydan sonra merge. Repo public olduğu için gizli bilgi commit'leme.
- Commit mesajları kısa ve açıklayıcı olsun (ör. `Update hero copy (tr/en)`, `Add Lara villa project`).
- Projeyle ilgili kalıcı bir bilgi değişirse bu dosyayı aynı PR'da güncelle.

## 10. Alınan kararlar ve bekleyen işler

Kullanıcıyla konuşularak verilen kararlar. Kullanıcı açıkça istemedikçe geri alma.

**Kararlar (2026-12):**
- **Rakamlar:** Anasayfadaki eski "12 yıl / 120+ proje / 85.000+ m²" rakamları gerçeği yansıtmadığı için kaldırıldı. `TrustMetrics` bölümü artık "20+ yıllık saha tecrübesi" gösteriyor (`messages/*.json` → `TrustMetrics`). Kurucu sektöre 2004'te başladı. T. Taşkıran Ltd. Şti. 2022'den beri faaliyette. Metinlerde şirket 2004'te kurulmuş gibi yazma. Proje sayısı, m² gibi rakamları kullanıcı doğrulamadan ekleme.
- **İş ortakları logoları:** Gerçek logo olmadığı için `ClientLogos` bölümü gizlendi. Gerçek, onaylı logolar gelmeden geri açma.
- **Site adresi:** Asıl adres `https://www.ttaskiran.com` (`lib/site.ts` → `SITE_URL`).
- **Google'da marka adı:** JSON-LD'de site adı "TT Design" (Bölüm 6, SEO).
- **Yan menü etiketi:** St. Regis bölümünün yan menü etiketi çeviriden gelir (`BeforeAfter.caption.project`). Sabit metin yazma.

**Bekleyen işler:**
- **Adres değişikliği:** Kullanıcı yeni adresi verince şu yerlerin hepsini güncelle:
  - `lib/site.ts`: `ADDRESS_LINE` ve `MAPS_QUERY`
  - `app/[locale]/page.tsx`: JSON-LD `address` alanı (sabit yazılı)
  - `messages/tr.json` ve `messages/en.json`: `address` ve `mapAlt` anahtarları; semt değişirse `Meta.description`
  - `app/[locale]/layout.tsx`: anahtar kelimeler (semt adı)
  
  Ardından kullanıcıya Google İşletme Profili ve Google Search Console kurulumunu adım adım anlat. Profildeki ad, adres ve telefon sitedekiyle birebir aynı olmalı.
- **E-posta linklerine konu:** Sitedeki `mailto:` linklerine (Footer, ContactCTA, iletişim sayfası) otomatik "ttaskiran.com üzerinden" konusu eklenip eklenmeyeceği kullanıcıya sorulacak. Amaç, siteden gelen mailleri e-posta programında filtreleyebilmek. İletişim formunun konusu zaten sabit: `ContactForm.mailSubject`.
