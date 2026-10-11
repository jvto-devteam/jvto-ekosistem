# PLAN: ekosistem satu-satunya penulis, web juru tampil

Versi 1 · 2026-10-12. Menggantikan `roadmap-2026-10-11-rapikan-website.md` dan empat handoff yang sudah tertelan (riwayat ada di git). Asal: rencana induk yang disetujui pemilik 2026-10-12 (`C:/Users/JAVA VOLCANO/.claude/plans/pahami-disini-aku-itu-clever-avalanche.md`, di luar repo; dokumen ini cukup berdiri sendiri). Keputusan tetap ada di `state/goals.json`.

Label: [terukur] dijalankan dan dilihat; [terbaca] dari kode; [estimasi] belum diukur.
Repo: **EKO** = `D:\jvto-ekosistem`, **WEB** = `D:\jvto-web`.

## 1. Arsitektur sasaran
1. Satu fakta, satu rumah (`1-knowledge-and-evidence-core/fact-review-and-ownership/fact-registry.json`); salinan hanya referensi atau token. Bila dua tempat berbeda, registri memutuskan (`node scripts/reconcile-facts.mjs`).
2. EKO menentukan APA (data, teks, daftar section dan urutannya lewat field `layout`); WEB menentukan BAGAIMANA (tata letak, interaksi, fetching, tag SEO).
3. WEB punya SATU pintu baca (zod di batas), tanpa teks cadangan tulisan tangan; data tidak ada = tidak dirender.
4. Konstanta yang sama di semua sumber menjadi konstanta renderer, bukan kolom.
5. Perubahan bentuk data berurutan aman: EKO tambah bentuk baru, WEB pindah baca, EKO hapus yang lama. Kolom yang tidak dibaca siapa pun dihapus langsung.
6. Satu klaim, satu rumah halaman: klaim legitimasi (izin, polisi, NIB, verifikasi) ditulis penuh di satu section; tempat lain satu baris plus tautan.

Aturan kerja: dua putaran bukti independen sebelum menghapus; perbaiki di sumber lalu buang kembarannya; tes merah dulu lalu hijau, dan daftarkan ke rantai `test:*` di `package.json` dengan tangan; `git add` path eksplisit + `--numstat`; push hanya atas persetujuan, setelah `git fetch` dan `gh run list` di KEDUA repo tanpa `in_progress`; EKO dan WEB tidak dideploy berdekatan; smoke test (`curl -sI`) setelah deploy. Backslash di alat sering hilang: regex ditulis dengan alat Write sebagai literal, lalu file dibaca ulang.

## 2. Keputusan model data (tiap DELETE sudah difalsifikasi terhadap JSON-LD, llms, Tina, tes)
**Halaman (52 sumber).** Hapus: `cms` (49 identik); `source_trace.{generated_at,migration_note,source_files}` (sesuaikan guard `no-retained-originals` yang membaca `source_files`); `payload.meta`/`payload.frontmatter` (20, 0 nilai berbeda); `payload.lastReviewed/owner/reviewStatus/readingTime/source` (19; 9-12 basi); 18 cangkang `faq` kosong; `meta.faqKey`; `meta.summary` tersembunyi (28); blok `seo` (48 dari 49 identik dengan turunan); `payload.lede[0]` homepage (kembar `meta.description`). Jadi konstanta renderer: `schema_version`, `source_type`, `output_targets`, `meta.status`, `content.format`; gabung `meta.route`/`meta.section` ke `route`/`domain`. Tambah `meta.answerFirst` ke skema bila Tina dipertahankan.
**Tour (17 kontrak).** Hapus: 17 `*.pricing.json`, 17 `*.itinerary.json` (identik byte dengan kontrak), `package-pricing-matrix.json` (basi, "inferred"), `contract_refs`, `add_ons` (turunan), `canonical_id`/`effective*`/`version`/`status`, `pricing.{pricing_rule_ref,currency,high_price,tiers_count}` (llms/parity memakai `offers.aggregateOffer`), `mealsNotes`, `shortLabel`, `activities[].locationImage/locationGeo` (konfirmasi), `travelerRequirements`/`operationalComplexityNote` (konfirmasi `/api/product` tak dipakai luar). Gabung: `channel_availability`+`pickup_coverage`+`luggage_constraints` → `channelMetadata`; `day.overnight` → `accommodationPlan[night]`; `fromLocation/toLocation` → `location`. Pindah ke catatan bersama (identik 17/17): `provider`, referensi `deposit/cancellation/health/closure`, `compliance`, 772 FAQ → spine 95 jawaban, `migration_note`. Kendaraan: satu rumah = `vehicle-rooming-pax-rules.json` (owner_confirmed) + `vehicle-plans.json` untuk model/banner; `STATIC_VEHICLE_PLAN` di WEB dihapus, butir inklusi kendaraan diturunkan dari tangga. SEO: kontrak kanonik atas `website-output`; isi `seoTitle/seoDescription` turunan untuk 17 (sekarang 2).
**Identitas/kepercayaan (11 file → 9).** `trust-claims.json` digabung ke `narrative-claims.json` (tahap 1 buang `name`/`canonical_text` kembar; tahap 2 `evidence/decisions` jadi sub-objek `trust` per klaim C1-C9; `aeoSnippets`/`faq` tanpa pembaca dibuang). `verify-jvto-ssot.json` digabung ke `verify-jvto-assets-inventory.json` (49/49 identik; buang `reconciliation_summary` basi). `organization.hasCredential` jadi daftar kunci ke `credentials.json` (builder dan `verifyEvidence.ts` menyesuaikan). `entity-graph-schema-facts`: pangkas `slogan/award` kembar. `external-entities.answerFirst`: token menggantikan angka harfiah. Inventori: buang `organization_profile` selain `press_coverage`. Perbaiki drift: hash HPWKI `ca1fb1a4…` basi di ssot dan komentar `verifyEvidence.ts`, alamat ", Badean", `_comment` trust-claims. Tambah 11 fakta ke registri (TDUP, AHU PT, AHU HPWKI, SIP, SE.35, SE.1658, Sprin polpar, email, alamat, tahun berdiri, hash HPWKI).
**Tina: pensiun** (keputusan `tina-retired`). Tina hanya 3 koleksi (33 dari 52 halaman), tidak dipakai pemilik, dan skemanya mengunci kolom yang akan dihapus (`seo.*`, `cms`, `payload.readingTime`), sehingga tiap penghapusan butuh sinkron TinaCloud, yang sekali menggagalkan deploy. Hapus `tina/`, paket Tina, skrip `cms:*`, langkah deploy Tina, secret `TINA_TOKEN`/`NEXT_PUBLIC_TINA_CLIENT_ID`, rute `/admin`. Undo: `git revert`.
**Homepage** (keputusan `home-layout-owned-by-ekosistem`): urutan dan keberadaan section ada di field `layout` di `home/index.source.json`, bukan di `page.tsx`. Urutan usulan: (1) Hero apa dan dari mana, (2) paket tour (harga mulai, 1-6 hari), (3) destinasi, (4) mengapa percaya: kredensial + strip logo (sekali), (5) ulasan, (6) pendiri, (7) FAQ hanya yang belum terjawab di atas, (8) CTA satu kalimat. Status gunung api pindah ke halaman destinasi/ops. Homepage tetap tanpa blok answer-first (`homepage-answer-block-restored`).

## 3. Sudah selesai dan live (jangan diulang)
46+18 file kembaran dihapus; angka ketik dibetulkan; G4 (satu field per kalimat: `meta.description`/`meta.summary` satu-satunya tempat edit); gerbang paritas live (`verify-live-parity.mjs`, 55/57 dengan dua pengecualian beralasan di `verify-live-parity.allow.json`); registri fakta + pencocok (9 fakta); putus llm-wiki (`llm-wiki-link-cut`); langkah Tina tidak memblokir deploy; `JVTO_WEB_READ_TOKEN` hidup; catatan logo ISIC/INDECON/Trustpilot/Google/TripAdvisor dan fakta NIB + WhatsApp di EKO (`f76e0681`).

## 4. Urutan sesi (satu irisan vertikal, diukur dan ditutup; jangan loncat)

### Sesi 1: HOMEPAGE end-to-end (EKO lalu WEB)
- **EKO:** `home/index.source.json`: field `layout`; teks yang kini hardcode di WEB (H1 dari `meta.title`, judul section ulasan, judul/eyebrow FAQ, tautan CTA, teks tombol hero); buang `payload.lede[0]`; satukan 3 pasang FAQ hampir kembar; jumlah kredensial lewat token (drift "5" vs "10"); catatan logo HPWKI (pilih satu dari 4 unggahan, field `logo`+`href`); deploy EKO.
- **WEB** (sesi terpisah di `D:\jvto-web`, tambah `D:\jvto-ekosistem` sebagai direktori): Fase 3 baseline hanya-baca dulu; satu pintu baca `client.ts` (G1) hanya untuk jalur homepage; `page.tsx` merender sesuai `layout`; hapus `FALLBACK_*` komponen Home (37 dari 38 string kembar) dan konstanta data homepage (nama/tinggi gunung dari `*.content.json`); strip logo mitra dari registri (satu komponen: home, verify, tour, footer; `TrustBar.tsx` berhenti menyimpan daftar mitra/ID/URL); potong noise: ulasan 551 → ±150 kata (3-4 relevan), FAQ 473 → ±200 (5 pertanyaan yang belum terjawab), status gunung api ke destinasi, hero satu baris legitimasi. Titik live yang bertentangan keputusan dan ikut diperbaiki bila di jalur homepage: `Home/HomeVolcanoStatus.tsx:23` "2,769 m" (keputusan 2,386), `Home/FeaturedTours.tsx:37` harga "IDR 1,000,000" di JSX.
- **Bukti keluar:** homepage < 1.200 kata [estimasi; dilaporkan angka nyata]; klaim legitimasi ≤ 3 kali (sekarang 12 "police", 11 "licen*", 15 "verif*"); `reconcile-facts` tanpa konflik untuk berkas yang disentuh; `verify-live-parity` hijau; lebar 375 dan 1280 satu salinan tiap teks; build web dan HTML dua mode (normal dan `JVTO_ECOSYSTEM_BASE_URL=http://127.0.0.1:9`) sama.
- **Pemilik:** setujui tiap push (EKO dulu, tunggu deploy; WEB berikutnya, tidak berdekatan); satu keputusan: logo pihak ketiga boleh dipasang menurut pedoman merek mereka (proporsi, warna tidak diubah).

### Sesi 2: Potong model data di sumber (EKO saja)
Pensiun Tina dulu (membuka kunci skema), lalu hapus semua kolom yang tidak dibaca siapa pun (bagian 2: halaman dan tour), konstanta ke renderer, kembaran file (`*.pricing.json`, `*.itinerary.json`, matriks harga), `contract_refs`, sesuaikan guard `no-retained-originals`, perbaiki drift identitas, tambah 11 fakta ke registri. Tidak menyentuh kolom yang dibaca WEB.
- **Bukti keluar:** render sebelum/sesudah sama untuk semua `seo`, schema-output, feed, llms; replay derivasi meta web 0 beda; `test:schema` dan `validate:schema` hijau; ukuran berkas turun (angka dilaporkan).

### Sesi 3: Halaman tour (EKO tambah bentuk baru, WEB pindah baca, EKO hapus lama)
- **WEB:** kendaraan dari tangga + `vehicle-plans.json` (Hiace 9, hapus `STATIC_VEHICLE_PLAN` di `tourPackageDetail.ts`, "Max 11 Pax"), `KNOWN_TOUR_SLUGS` dari kontrak; `TourDetail.tsx`: ringkasan hari tercetak sekali (hapus paragraf pratinjau ponsel; keputusan desain teaser = pemilik, default tanpa ringkasan), hapus kalimat hotel "Relax in a curated accommodation…" per malam, hapus klaim kebugaran tulisan tangan (tampilkan hanya `physicalDifficulty`), ulasan tidak ganda (`ReviewsClient` vs `TourGuestReviews`; pertahankan `TourGuestReviews` karena ia menjamin tiap ulasan JSON-LD terlihat) dan N relevan; blok armada/inklusi umum satu bagian menaut ke panduan; `DestinationsHub.tsx:299` "2-3 guests" → 1-3; `channelMetadata`, `accommodationPlan`, catatan bersama, spine FAQ.
- **EKO:** bentuk baru dulu, hapus lama setelah WEB pindah. Keputusan bisnis satu: status `tumpak-sewu-bromo-3d2n` (dijual atau "excluded"; `channelMetadata` dan `package-index` bertentangan).
- **Bukti keluar:** noise tour rata-rata < 3.000 kata dan boilerplate < 20% [estimasi]; paritas tour 17/17; `audit-render-quality --prefix=/tours` duplikasi turun dari 89; JSON-LD tour tidak berubah selain yang disengaja.

### Sesi 4: Sisa halaman, identitas, pagar (WEB + EKO)
- **WEB:** G1 ke semua reader (hapus salinan `ecosystemContentRoot()`, satu ejaan env); hapus semua `fallbackSeo` (±23 file); konstanta kontak/kredensial dari `organization.json`/`credentials.json`; hapus langkah llm-wiki di `ci.yml` (izin tertulis pemilik, sudah diberikan di rencana) beserta `sync-*`, `sync:packages`, bundel `src/data/package-readiness` dan pointer `_manifest.json:33`; `check-fact-drift` dipertahankan hanya bila diganti `reconcile-facts`; `verifyEvidence.ts` menyesuaikan lebih dulu sebelum EKO menggabung identitas; tutup pembukuan `STATUS.yaml` (`TOURS_SURABAYA_PACKAGE_COUNT_STALE`, `META_DESCRIPTION_LENGTH`: verifikasi live dulu, lalu `npm run status:set`).
- **EKO:** gabung `trust-claims` → `narrative-claims`, `verify-jvto-ssot` → inventori, `organization.hasCredential` → kunci.
- **Pagar:** ESLint ratchet literal panjang; `audit:provenance` (dari `state/prototype-audit-provenance.mjs`, logika murni ke `scripts/lib/render-quality-checks.mjs` dengan fixture merah/hijau, allowlist `scripts/render-quality.provenance-allow.json` ditinjau bersama pemilik) memblokir di `deploy.yml` sebelum `pm2 restart`; `reconcile-facts` dan `measure-site-noise` (ambang ratchet) di deploy kedua repo; `audit:ecosystem-visible-content` ke semua rute di `route-output-index.json`.
- **Bukti keluar:** tiap pagar merah pada fixture lalu hijau; `reconcile-facts` tanpa konflik; teks karangan yang sengaja ditulis di WEB gagal di lint/deploy.

### Sesi 5: Penutup
Ukur ulang semua angka baseline; `CLAUDE.md` kedua repo; `STATUS.yaml` web; hapus kolom/berkas yang tersisa; `public/uploads` (191 berkas, 34 MB) hanya setelah dua putaran bukti pembaca; catat tanggal kedaluwarsa `JVTO_WEB_READ_TOKEN`; cek run Senin 2026-10-19 (`verify-evidence-hashes`) dan sync ulasan berikutnya (`render:llms` di CI).

## 5. Sisa di luar repo / milik pemilik
- Cabut di GitHub token pribadi lama (fine-grained dan classic) yang dibuat sekitar 2026-05-18 (`GH_PAT`), 2026-06-09 (web dispatch), 2026-08-22 (ekosistem dispatch). Jangan hapus token `JVTO_WEB_READ_TOKEN` (2026-10-11). Menurut sesi 2026-10-11 pemilik sudah mencabutnya; konfirmasi bila ragu.
- Repo `sambuko82/llm-wiki` tidak diubah; arsipkan di Settings bila tidak dipakai lagi.
- Bukti belum diuji: `ssh` ke VPS web dan `ls /var/www/jvto-ekosistem/5-experience-engine/public-website/pages | head -3` (apakah folder saudara EKO ada di VPS web, dasar gerbang `audit:ecosystem-visible-content`).

## 6. Parkir (satu baris, tidak diselidiki)
- `stable-operational-guidance/travel-guide-pages/cancellation-travel-credit.md` bernama memuat istilah pensiun "travel credit"; pembacanya belum dicek.
- `heroStats` "Version 2026-01-17 (v5)" di `policies/index.source.json` belum diperiksa sumbernya.
- Sisa sengaja G4: `lede == meta.description` (3 sumber), `pageContent.metaDescriptionLong` dan `schemaFacts.description` (dibaca blog Ijen di WEB; ganti ke `meta.description` saat Sesi 4).
- Kalimat VONA dari `travel-guide-pages/index.md` tidak dipindahkan (pulih dari git bila diminta).
- Di luar cakupan: booking/invoice/login, aset `public/`, UI checkout/my-booking, 249 halaman ulasan dan profil kru.

## 7. Prompt pembuka per sesi
Semua sesi diawali: "Baca CLAUDE.md, lalu `state/PLAN.md` sampai habis dan `state/goals.json` (decisions dan backlog). Kerjakan HANYA Sesi N. Aturan: bagian 1 PLAN.md. Laporan Bahasa Indonesia: baris pertama hasil, lalu angka terverifikasi, yang tidak, dan SATU keputusan."

- **Sesi 1:** "…Sesi 1 (homepage end-to-end). Mulai di EKO (`layout`, teks hardcode, buang `payload.lede[0]`, satukan FAQ kembar, logo HPWKI), deploy EKO atas persetujuan; lalu sesi terpisah di `D:\jvto-web` dengan `D:\jvto-ekosistem` sebagai direktori tambahan, mulai dari baseline hanya-baca. Jangan melebar ke Sesi 2."
- **Sesi 2:** "…Sesi 2 (potong model data, EKO saja). Pensiun Tina dulu, lalu hapus kolom/berkas pada bagian 2 yang tidak dibaca WEB. Bukti: render sebelum/sesudah sama, `test:schema` dan `validate:schema` hijau, ukuran berkas turun."
- **Sesi 3:** "…Sesi 3 (halaman tour). Urutan: EKO bentuk baru, WEB pindah baca (kendaraan, `TourDetail`, `channelMetadata`), EKO hapus lama. Tanyakan satu kali status `tumpak-sewu-bromo-3d2n`."
- **Sesi 4:** "…Sesi 4 (sisa halaman, identitas, pagar). WEB: G1 semua reader, hapus `fallbackSeo`, `ci.yml` llm-wiki; EKO: gabung identitas; lalu pagar (ESLint, `audit:provenance`, `reconcile-facts`, `measure-site-noise`)."
- **Sesi 5:** "…Sesi 5 (penutup). Ukur ulang baseline, `CLAUDE.md` kedua repo, `STATUS.yaml`, sisa kolom, `public/uploads` dua putaran, cek 2026-10-19."

## 8. Status (satu baris per sesi, diperbarui saat sesi ditutup)
- Penutup dokumen 2026-10-12: PLAN.md menggantikan roadmap; keputusan `tina-retired` dan `home-layout-owned-by-ekosistem` dicatat. Sesi 1 berikutnya: lihat prompt di atas.
