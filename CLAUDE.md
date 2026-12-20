# TT Design / T. Taşkıran — Proje Rehberi (CLAUDE.md)

Bu dosya, projede çalışan herkes ve AI asistanları (Claude Code) içindir. Claude Code bu dosyayı her oturumda otomatik okur. Projeyle ilgili kalıcı bir bilgi değişirse **bu dosyayı da güncelle**.

Son güncelleme: 2026-12-20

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
| Hosting | **Vercel**, GitHub'a bağlı. `main`'e her push otomatik production deploy olur. PR'lar Vercel preview linki alır |
| Domain | ttaskiran.com |
| İletişim bilgileri | `lib/site.ts` |

Repo public olduğu için içine asla şifre, API anahtarı veya kişisel veri koyma.

## 4. Klasör yapısı

```
app/
  [locale]/layout.tsx          Kök layout, metadata/SEO (SITE_URL burada)
  [locale]/page.tsx            Anasayfa (bölümleri components/'tan dizer)
  [locale]/projeler/[category]/page.tsx   Kategori + proje galerisi
  [locale]/iletisim/page.tsx   İletişim sayfası
  sitemap.ts, robots.ts, globals.css
components/                    Anasayfa bölümleri: Hero, ServiceCategories, TrustMetrics, FeaturedProjects,
                               GalleryGrid, BeforeAfterShowcase, Capabilities, CraftsmanshipProcess,
                               Philosophy, ClientLogos, FAQ, ContactCTA, ContactForm, Footer, Navbar...
messages/tr.json, en.json      TÜM görünen metinler (her iki dosyada da aynı anahtarlar olmalı)
lib/site.ts                    Çevrilmeyen gerçek firma bilgileri: telefon, WhatsApp, e-posta, adres, sosyal medya, kategori listesi
lib/projects.json              Proje listesi + görsel yolları ve boyutları (script ile üretilir)
i18n/                          next-intl routing (diller, yerelleştirilmiş URL'ler), navigation, request
middleware.ts                  Dil yönlendirmesi
scripts/import-projects.mjs    Orijinal fotoğrafları sıkıştırıp public/projects/'e kopyalar ve lib/projects.json'u üretir
scripts/gen-placeholders.mjs   SVG yer tutucular
public/projects/<slug>/NN.jpg  Sitede kullanılan, web için sıkıştırılmış proje fotoğrafları
public/images/                 Kategori SVG'leri, galeri, önce/sonra görselleri
public/logo.png, og.png
```

## 5. Sık yapılan değişiklikler

- **Metin değiştirmek:** `messages/tr.json` ve `messages/en.json` dosyalarında ilgili anahtarı ikisinde birden güncelle. Anahtar yapısı iki dosyada aynı kalmalı, yoksa build veya sayfa hata verir.
- **Telefon, e-posta, adres, sosyal medya:** `lib/site.ts`.
- **Yeni proje veya fotoğraf eklemek:** Orijinal büyük fotoğraflar (`public/St Regis/` vb.) git'te yok, `.gitignore` ile dışarıda tutuluyor ve sadece repo sahibinin bilgisayarında duruyor. Bu yüzden:
  - Fotoğrafları web için hazırla (en fazla 1920px genişlik, JPEG, yaklaşık 150–350 KB) ve `public/projects/<slug>/01.jpg, 02.jpg...` şeklinde koy.
  - `lib/projects.json`'a projeyi ekle: `slug, name, category` (`hotel | villa | business | residence`), `cover`, `images[{src, w, h}]`. `w` ve `h` gerçek piksel boyutları olmalı.
  - Proje isimleri veya açıklamaları çevrilecekse `messages/*.json`'u kontrol et.
- **Kategoriler:** Sabit 4 kategori var (`lib/site.ts` → `CATEGORY_KEYS`). Değiştirirsen URL'ler, çeviriler ve sitemap etkilenir.
- **Yeni sayfa:** `app/[locale]/...` altına ekle, yerelleştirilmiş URL'yi `i18n/routing.ts` → `pathnames`'e ekle, `sitemap.ts`'i güncelle.

## 6. Önemli notlar

- Vercel Image Optimization bilinçli olarak **kapalı** (`next.config.mjs` → `unoptimized: true`). Bunun sebebi Vercel maliyeti. Fotoğrafları büyük boyutta ekleme, önceden sıkıştır.
- İletişim formu sunucuya bir şey göndermez, `mailto:` linki oluşturur. Gerçek form gönderimi (Resend, SMTP vb.) istenirse bir backend ve gizli anahtar gerekir. Bunu repo sahibiyle konuş.
- Test altyapısı yok. Değişiklikleri `npm run build`, `npm run lint` ve tarayıcıda (her iki dilde, mobil ve masaüstünde) elle kontrol ederek doğrula.
- Ortam değişkeni gerekmiyor (`.env.local`'de sadece Vercel CLI'ın oluşturduğu lokal bir token var).

## 7. Çalışma akışı (ÖNEMLİ)

- **Katkıda bulunan** (site güncellemelerini isteyen kişi + onun Claude Code'u): değişiklikleri yapar ve PR açar. Deploy yetkisi yoktur.
- **Repo sahibi** (`Atytmr07`): PR'ları inceler ve merge eder. Merge ile Vercel otomatik yayına alır. Vercel ve domain hesaplarını yönetir.

Adımlar:
1. Her iş için `main`'den yeni bir branch aç. **`main`'e asla doğrudan push etme**, çünkü `main` = canlı site.
2. Değişikliği yap, `npm run build` ile derlendiğini doğrula, branch'i push et.
3. Pull request aç. Açıklamaya sade bir dille şunları yaz: ne değişti, neden değişti, nasıl test edildi, hangi sayfaya bakılmalı.
4. Vercel PR'a bir **preview linki** ekler (PR'daki Vercel yorumu veya check'i). Değişikliği orada iki dilde kontrol et.
5. Repo sahibi merge edince site birkaç dakika içinde canlıya çıkar.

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
- `main`'e push etme, deploy yapma. Repo public olduğu için gizli bilgi commit'leme.
- Commit mesajları kısa ve açıklayıcı olsun (ör. `Update hero copy (tr/en)`, `Add Lara villa project`).
- Projeyle ilgili kalıcı bir bilgi değişirse bu dosyayı aynı PR'da güncelle.
