# Handoff untuk sesi jvto-web: strategi "web tidak menulis konten"

Dibuat 2026-10-11. Rencana lengkap yang disetujui owner: `C:\Users\JAVA VOLCANO\.claude\plans\pahami-disini-aku-itu-clever-avalanche.md`. Dokumen ini hanya memuat apa yang BARU sejak handoff `state/handoff-2026-10-10-jvto-web-dedupe-hardcode.md` (baca itu juga; Titik 1 dan Titik 2 di sana masuk gelombang G2 dan G3 di bawah).
Label: [terukur] dijalankan dan dilihat; [terbaca] dibaca dari kode; [BELUM DIVERIFIKASI] jangan jadi dasar tindakan.

## 0. Aturan keras (turunan dari handoff 10-10)
- Jalankan di `D:\jvto-web` (Git Bash). Mulai: `git fetch --all && git status -sb && git log --oneline origin/live..HEAD`. Folder `state/` yang belum dilacak bukan milik Anda.
- `git add` path eksplisit + `--numstat`. Push ke `live` hanya atas persetujuan owner; jangan deploy berdekatan dengan deploy ekosistem; `gh run list` di kedua repo tanpa `in_progress`.
- Satu perubahan = satu titik kendali. Teks baru yang dibutuhkan ditulis SEKALI di ekosistem, tidak dikarang di web.
- `ci.yml` jangan disentuh (izin tertulis diperlukan). Izin yang diberikan: `deploy.yml` dan `eslint.config.mjs`.
- Backslash di heredoc/Edit lewat alat sering hilang; tulis regex dengan alat Write sebagai literal, lalu baca ulang filenya.

## 1. Diagnosis (empat akar) [terukur dari kode, laporan sesi ekosistem 2026-10-11]
- R1 tidak ada satu pintu baca: ±15 reader di `src/lib/ecosystemContent/*.ts` menyalin `ecosystemContentRoot()` dan `fetch` sendiri; dua ejaan env (`JVTO_EKOSYSTEM_CONTENT_*` vs `JVTO_ECOSYSTEM_BASE_URL` di `schema.ts:22`); error ditelan tanpa log (`schema.ts:50` satu-satunya `console.error`).
- R2 web menulis konten: ±750 string ≥40 karakter di ±75 file; `fallbackSeo`/`FALLBACK_*` di 17-23 file; konstanta data `STATIC_VEHICLE_PLAN` (`tourPackageDetail.ts:80-110`, dipasang tanpa syarat di `:227`) dengan Hiace `maxPax: 11` yang live sebagai "Max 11 Pax" di `TourDetail.tsx:1302`, padahal `4-operations-core/vehicle-assignment/vehicle-plans.json` dan keputusan `vehicle-capacity-ladder` berkata 9.
- R3 fallback tulisan tangan padahal tier disk sudah ada: `website.ts` membaca HTTP, lalu `5-experience-engine/public-website/pages/<route>.website-output.json` dari disk.
- R4 tidak ada pagar: ESLint tanpa aturan konten; `audit:ecosystem-visible-content` hanya `/travel-guide`, `/policy`, `/why-jvto` dan hanya arah ekosistem→web.

## 2. Hasil G0 yang sudah dikerjakan
- G0.1 web dan ekosistem berbagi VPS [terbaca, tidak diuji langsung]: `deploy.yml` web menjalankan `audit:ecosystem-visible-content` yang membaca sibling `../jvto-ekosistem` dan itu memblokir `pm2 restart`; gerbang itu pernah berjalan di produksi (CLAUDE.md web baris 89), jadi folder saudara ada di VPS web. Bukti langsung: `ssh` ke VPS, `ls /var/www/jvto-ekosistem/5-experience-engine/public-website/pages | head -3`.
- G0.2 BELUM: matikan akar ekosistem saat build lokal (`JVTO_EKOSYSTEM_CONTENT_BASE_URL=` kosong, `JVTO_EKOSYSTEM_CONTENT_ROOT=/nonexistent`), `npm run build`, `npx next start`, ambil HTML tiap rute, dan catat rute yang kosong atau berubah. Itu daftar pasti hardcode yang menutupi lubang.
- G0.3 prototipe audit asal: `state/prototype-audit-provenance.mjs` (49 blok hanya-web terukur 2026-10-10).
- Sudah live dari sisi ekosistem (G3.4): `scripts/verify-live-parity.mjs` dipasang di `deploy-vps.yml` sesudah revalidate. Baseline [terukur 2026-10-11]: 55 dari 57 rute menampilkan teks ekosistem; dua pengecualian beralasan di `scripts/verify-live-parity.allow.json` (`/` keputusan owner, `/contact` kalimat answerFirst tidak dirender walau faktanya tampil; periksa apakah `/contact` memang membaca ekosistem).

## 3. Urutan kerja di jvto-web
1. **G1 satu pintu baca.** Buat `src/lib/ecosystemContent/client.ts` (satu env, urutan HTTP → disk → `null` dengan log, satu tag cache, validasi bentuk dengan zod). Pindahkan ±15 reader menjadi pemanggil tipis. Bukti: `git grep -n "ecosystemContentRoot"` hanya di client; `npm run build`; HTML dua mode (normal, dan `JVTO_ECOSYSTEM_BASE_URL=http://127.0.0.1:9`).
2. **G2 hapus penulisan konten.** (a) `STATIC_VEHICLE_PLAN` dibaca dari `vehicle-plans.json` (Hiace 9) dan `KNOWN_TOUR_SLUGS` diturunkan dari kontrak/route index; (b) hapus `FALLBACK_*`/`fallbackSeo` prosa, pengganti tier disk dan satu konstanta netral di `site.ts`; (c) konstanta data kontak/kredensial/elevasi/price_range dari `organization.json`, `credentials.json`, `*.content.json`, kontrak; (d) Titik 1 handoff 10-10 (TourDetail: ringkasan hari, kalimat hotel, klaim kebugaran, ulasan ganda). Teks pemasaran komponen Home/DestinationsHub yang tidak punya padanan: tulis sekali di ekosistem (catat sebagai tugas ekosistem), jangan dikarang. Dua titik live yang bertentangan dengan keputusan dan harus ikut: `DestinationsHub.tsx:299` "2–3 guests" (keputusan `solo-guest-mpv-aligned`: 1–3) dan `Home/FeaturedTours.tsx:37` harga "IDR 1,000,000" ditulis di JSX.
3. **G3 pagar.** ESLint `no-restricted-syntax` berbasis ratchet; `audit:provenance` (dari prototipe) di `deploy.yml` sesudah build dan sebelum `pm2 restart`, memblokir; perluas `audit:ecosystem-visible-content` ke semua rute di `route-output-index.json`.
4. Per langkah: render sebelum/sesudah, halaman live tidak berubah kecuali koreksi yang disengaja; satu push per gelombang atas persetujuan; setelah deploy jalankan `node scripts/verify-live-parity.mjs` dari `D:\jvto-ekosistem` (harus 55/57 atau lebih baik) dan `audit-render-quality`.

## 4. Di luar cakupan
Booking/invoice/login (API lama, Prisma), aset `public/`, UI transaksional (checkout, my-booking), 249 halaman ulasan dan profil kru.

## 5. Tambahan 2026-10-11 (sesudah arahan owner): kebenaran data, noise, G4

### 5a. Mana yang benar? (sudah dibangun di ekosistem)
- `1-knowledge-and-evidence-core/fact-review-and-ownership/fact-registry.json` = tangga otoritas + rumah kanonik tiap fakta (file + path, bukan nilainya). `node scripts/reconcile-facts.mjs` (di ekosistem; memindai web otomatis bila `../jvto-web` ada) melaporkan salinan yang berbeda: `STALE-COPY` = perbaiki salinan; `REVIEW` = salinan berubah SESUDAH file kanonik, konfirmasi kebenarannya dulu, perbarui ekosistem, baru perbaiki yang lain. Tes `facts-reconcile.test.mjs` menjaga ekosistem sendiri.
- Hasil terhadap jvto-web hari ini [terukur] (semua harus hilang di G2; jalankan ulang untuk bukti, harus `no conflicting copies`):
  - `Home/HomeVolcanoStatus.tsx:23` "Mount Ijen 2,769 m" (live di homepage); keputusan: 2,386 m (bibir kawah). 2,769 m adalah titik acuan lain (puncak gunung, node `Volcano` di `ijen-crater.content.json`); bila ingin menampilkannya, label sebagai puncak, jangan sebagai "Ijen".
  - `lib/ecosystemContent/tourPackageDetail.ts:92` Hiace `maxPax: 11` (keputusan: 9).
  - Trustpilot 4.8 di `destinations/page.tsx:28`, `destinations/[slug]/page.tsx:68-71`, `tours/from-bali/page.tsx:31`, `tours/from-surabaya/page.tsx:31` (kanonik 4.7).
- Menambah fakta baru: tambahkan satu objek ke registry (id, tier, `canonical`, `patterns`), jalankan `reconcile-facts`, perbaiki hasilnya. Tambahkan ke registry fakta berikutnya yang pernah salah: harga "From" per kontrak, jumlah paket, nomor NIB/TDUP, nomor WA.

### 5b. Noise dan pengulangan kata (terukur live 2026-10-11, `node scripts/measure-site-noise.mjs` di ekosistem)
- 62 halaman, 155.554 kata. Pengulangan kalimat persis di dalam satu halaman hanya 1,3%; **masalah utamanya ada di halaman tour**: 20 halaman rata-rata **5.248 kata** (halaman lain 230-2.400) dan **43% katanya kalimat yang sama di 10+ halaman** (rata-rata situs 29%, bagian lain ≈0%).
- Kalimat yang tampil di 17-18 halaman tour: kutipan ulasan tamu yang sama (18 halaman), blok armada "Travel in comfort and safety with our private fleet / MPV for 1-3 guests / Toyota Hiace for 4-9 guests", "This includes fuel, tolls and parking fees", "Meals, gear and medical checkup covered".
- Kemiripan di dalam halaman (bukan persis sama): 46 pasangan kalimat; terbanyak di `/travel-guide/ijen-health-screening` (17, keterangan foto bernomor), `/tours/from-surabaya/ijen-*` ("screening completed after hotel check-in" ditulis dua kali).
- Aturan yang diusulkan (anggaran konten): **satu klaim, satu rumah.** Klaim yang sama (armada, inklusi, ulasan yang sama, kredensial) ditulis lengkap di SATU halaman pemilik dan di halaman lain hanya satu baris plus tautan. Untuk halaman tour: tampilkan N ulasan paling relevan paket itu (bukan semua), blok armada dan inklusi umum menjadi satu bagian ringkas yang menaut ke halaman panduan, ringkasan hari tampil sekali (Titik 1 handoff 10-10).
- Ratchet: `measure-site-noise.mjs` dijalankan setelah tiap perubahan template; target awal [estimasi]: rata-rata halaman tour < 3.000 kata dan boilerplate < 20%; angka sebenarnya dilaporkan, tidak dipaksakan. Keputusan terdahulu `page-faq-owns-its-qa-and-may-restate-the-page` dan `policy-pages-source-copies-are-intentional` membolehkan pengulangan di FAQ dan kebijakan; ukuran di atas menunjukkan bagian itu bukan sumber noise terbesar, jadi tidak dibatalkan.

### 5c. G4 selesai (ekosistem)
`meta.description` dan `meta.summary` adalah satu-satunya tempat edit; `seo.description` diturunkan oleh render dan hanya menjadi override (Tina diberi label). 90 salinan dihapus dari 49 sumber, output `seo` identik di semua 57 halaman, derivasi meta di web identik (0 beda). Guard `no-duplicate-source-strings`. Sisa sengaja: `lede == meta.description` (3 sumber), `pageContent.metaDescriptionLong` dan `schemaFacts.description` (dibaca langsung oleh halaman blog Ijen di web: `pc.metaDescriptionLong ?? FALLBACK...`; saat G2 ganti ke `meta.description`).
