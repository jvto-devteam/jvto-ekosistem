# PRIORITAS KANONIK: SEO dan visibilitas AI (satu urutan, satu rumah)

Dibuat 2026-11-26 dari laporan riset `docs/research/2026-11-26-mekanisme-ai-eksposur-seek-sophie.md` (bagian
"Prioritas Goal Kanonik"). **Baca berkas ini tepat sesudah handoff terbaru dan sebelum menanyakan apa pun kepada pemilik
tentang prioritas SEO/visibilitas AI.** Cermin mesin: `state/goals.json` → `priorities[]` (urutan dan status harus sama
dengan tabel P di bawah; ubah keduanya dalam satu commit). Keputusan pemilik tetap di `goals.json` → `decisions[]`
(dan DEC-002 di `trust-claims.json` → C8 → `decisions[]`); berkas ini tidak membuat keputusan baru.

Gerbang tetap berlaku untuk setiap item: commit dan push ke `main` (ekosistem) / `live` (jvto-web) butuh kata pemilik per
kali, deploy kedua repo tidak berdekatan, ekosistem lebih dulu bila web membaca bentuk baru.

## FOKUS SEKARANG (2026-12-07, keputusan `focus-paid-bookings-2026-12-07`) — baca ini dulu

**Satu metrik utama: booking terbayar** (backoffice). Metrik lain (klik, posisi, AI) dipakai hanya bila terhubung ke itu.
Rencana lain (Waves 1–4, Strategi delta W1–W4, Trust-fortress F1–F6, "tiga proyek") **dilebur ke berkas ini**; jangan dibuka lagi sebagai daftar sendiri.

| Urutan | ID | Langkah tersisa | Siapa | Selesai bila |
|---|---|---|---|---|
| 1 | P3-PURCHASE-RECON | **Ditahan 2026-12-08:** tag GA4 Purchase dipause di GTM v23 (09:51 WIB). Pastikan dulu jalur purchase yang aktif (DebugView setelah satu pembayaran); baru putuskan syarat trigger. GA4 unwanted referral `checkout.xendit.co` tetap jalan. | Pemilik | Purchase tercatat di GA4, event / transaction_id unik ≤1,1 selama 14 hari |
| 2 | P0-GTTD-STATUS | **Dikoreksi 2026-12-08: listing tayang** (Ads: 800–1.000 impresi/hari, 0–2 klik). Tidak ada tindakan; GSC 11-27 hanya derau | — | Selesai |
| 2b | — | Short link booking `jvto.me/b/<kode>` jatuh ke beranda (307); uji satu kode asli, perbaiki aturan Cloudflare `jvto.me/b/*` → `javavolcano-touroperator.com/b/$1`; link chat/partner di app legacy masih host lama (`state/qa/domain-move-2026-12-08.json`) | Pemilik / app legacy | Short link asli 302 ke `/my-booking/...` |
| 3 | — | Ukur 16 Des & 30 Des (trigger terjadwal), putuskan dengan aturan di bawah | Sesi terjadwal | Satu baris keputusan |

**Dibekukan sampai December 2026 core update selesai + 1 minggu** (panduan Google: tunggu ≥1 minggu sesudah update, jangan ubah
konten yang sudah bekerja): edit title/description/isi halaman tour demi posisi; investigasi GSC di luar ukur 16/30 Des; dokumen
rencana baru; putaran /id; putaran foto/hak gambar.

**Aturan keputusan 30 Des** (posisi `/tours/from-*` vs kontrol `/travel-guide/*`, Worldwide dan per negara):

| Hasil | Tindakan |
|---|---|
| Tour kembali ≤12 | Tutup: fluktuasi / core update |
| Tour >20, kontrol stabil, December update belum/sedang jalan | Tunggu sampai selesai + 1 minggu |
| Tour >20 sesudah update selesai + 1 minggu, kontrol stabil | Satu hipotesis halaman (kemiripan isi antar-PDP), satu perubahan, satu ukur |
| Tour dan kontrol sama-sama turun | Faktor situs / Google: tunggu, jangan ubah |

Dasar: proyek 1 ditutup "pantau" (`state/qa/gsc-2026-12-07-cohort.json`: klik Des = dasar Agu–Okt, November lonjakan; posisi tour
turun nyata sejak 11-28, sebab tidak bisa dibuktikan dari GSC). Search Status Dashboard: November 2026 core update 10–24 Nov;
December 2026 core update diumumkan 24 Nov, belum mulai per 2026-12-07.

## Tujuan

Menggantikan Seek Sophie di Google organik dan di jawaban AI untuk Ijen, Bromo, dan Tumpak Sewu. Diukur 2026-11-26, sasaran
itu terpecah dua:

| Sasaran | Siapa lawannya | Keadaan JVTO |
|---|---|---|
| Slot informasional ("mount ijen", "mount bromo") | Seek Sophie di **#9**, plus Wikipedia/AllTrails/UNESCO | Tidak di top 10 (posisi GSC 31,8 / 43,2) |
| Slot komersial ("... tour", "from surabaya") | OTA (Traveloka, Klook, Tiket, GetYourGuide, Viator) dan operator lokal; Seek Sophie absen | Tidak di top 10; satu-satunya #1: "ijen medical certificate" |

Ukuran keberhasilan primer: pertanyaan pembeli dijawab dengan fakta JVTO yang benar, kunjungan kanal AI, dan klik organik.
Posisi head term (G7–G9) adalah diagnostik, bukan tujuan.

## Urutan eksekusi P0–P5

Status per 2026-11-27 (live): lihat `statusNote` tiap item di `goals.json` `priorities[]`. Tersisa terbuka: P1-BBKSDA-HOME (ukur ulang ≥2026-12-24), P2-CREW-FIELD (foto lapangan berkreator dari pemilik), P3-PURCHASE-RECON; keputusan pemilik OD2, OD3, OD5, OD6. Selesai F5: P2-PRICE-REVIEWS, P2-REVIEW-LINKS, P3-CORROBORATION, P5-CWV. Handoff terbaru: lihat `state/handoff-*.md` bertanggal paling baru. Keputusan F5 2026-11-27 di `goals.json` `decisions[]`: `ijen-entry-booking-not-park-clearance`, `ijen-minimum-age-10`, `ijen-unsourced-facts-locked`, `review-permalinks-consolidated`, `no-summed-review-count`. (tanpa keputusan kebijakan baru)

Kerjakan dari atas; status terkini = kolom Status di tabel ini dan `goals.json` `priorities[]`.

| ID | Rank | Item | Goal | Repo dan berkas | Verifikasi selesai | Status |
|---|---|---|---|---|---|---|
| P0-AI-BASELINE | 0 | Ulang baseline AI 30 prompt, ≥3 run, ID/SG/US, jendela 2026-11-20 → 12-18 | G4 | eko `state/ai-visibility/` (pakai ulang `prompts.json`) | Berkas hasil bertanggal ≤2026-12-18, per hostname | DONE |
| P0-LASTMOD | 0 | `lastmod` 24 URL (/entity, 5 pilar, 17 PDP, 1 blog) dari perubahan signifikan di sumber, bukan waktu request; tanggal tampak di pilar; `datePublished` Report = waktu laporan PVMBG | G2, G3 | eko renderer + `route-output-index.json`; web `src/app/sitemap.ts`, `sitemap-utils` | Sapuan sitemap live: 0 `lastmod` dalam 1 jam dari waktu fetch; 5/5 pilar tanggal tampak = JSON-LD = lastmod | DONE live 2026-11-27 (sitemap 346 URL, 0 lastmod dalam 1 jam dari fetch; dicek ulang di kode 2026-11-30: `parseSourceDate` di `sitemap-utils.ts`) |
| P0-SEO-BASELINE | 0 | Simpan baseline SEO "sebelum" dari produksi (GSC 90 hari, ambang 50 impresi) | G7–G13 | eko `state/seo-baseline/2026-11-26.json` | Berkas ada sebelum merge apa pun | DONE |
| P1-IJEN-ANSWERS | 1 | Answer block 8 tema Ijen, subjudul berbentuk pertanyaan, blok "Who operates this trip" | G6, G7 | eko `destination-knowledge/ijen-crater.content.json`, sumber health-screening | `npm run check:single-home` hijau; curl live memuat tiap passage | DONE |
| P1-GRAPH-IDS | 1 | Graf `@id`: ItemList memakai `#tour`, hari tur merujuk `#attraction`, Person ganda di `/verify-jvto` | — | web `buildDestinationsSchemas.ts`; eko `scripts/lib/build-tourist-trip.mjs` | R1 hijau pada sapuan | DONE |
| P1-BBKSDA-HOME | 1 | Satu rumah "bbksda ijen"/surat sehat: blog duplikat di-301 ke rumahnya setelah isi uniknya dipindah (`consolidation-301-allowed`) | G12, G13 | eko sumber blog | GSC 90 hari: ≤4 URL pada "bbksda ijen" | IN_PROGRESS |
| P1-3D2N-TWINS | 1 | Kembar 3D2N dibedakan lewat judul/lead menurut urutan rute (bukan merge) | G13 | eko `*.product-contract.json` (teks butuh persetujuan pemilik, OD7) | Kueri terjemahan berpindah ke satu PDP | DONE |
| P2-PRICE-REVIEWS | 2 | Harga "From" dan jumlah ulasan per platform tampak di pilar (via `{TOKEN}`), tidak pernah digabung lintas platform | G10 | eko sumber | Paritas live | DONE 2026-11-27 (kartu operasional live di 3 pilar) |
| P2-CREW-FIELD | 2 | Passage lapangan kru + foto asli ber-`creator` di tiga pilar; ganti og:image Ijen (foto 2019) | G7–G9 | eko + `public/uploads` | Tampak di DOM, `creator` = `#person` | IN_PROGRESS (2026-12-02: 16 foto lapangan ber-`creator` di 4 pilar, og:image Ijen diganti; passage kru belum; 2026-12-10: diblokir data, `observations.json` 0 catatan, kru/pemilik mencatat kunjungan dulu) |
| P2-REVIEW-LINKS | 2 | Konsolidasi 271 permalink ulasan ke hub berpaginasi + 301; PDP dan profil kru menaut ke anchor (keputusan `review-permalinks-consolidated`) | — | web/eko | 271/271 permalink 301 ke halaman hub yang memuat `#review-<id>` | DONE 2026-11-27 (271/271 live) |
| P3-CORROBORATION | 3 | Ledger koroborasi + pasangannya di `/verify-jvto` | G15 | eko `corroboration-ledger.json` (baru) | Tiap kredensial punya ≥1 konfirmasi independen atau slot `null` | DONE 2026-11-27 (16 baris, 9 terkonfirmasi, live di /verify-jvto §05) |
| P0-GTTD-STATUS | 0 | Things to Do via Spotinga: pastikan listing tayang | G17 | Spotinga / Things to Do Center (di luar repo) | Impresi Ads `gttd_spotinga` > 0 | DONE 2026-12-08 (dikoreksi: Ads 800–1.000 impresi/hari 12-03..06; bacaan GSC 12-07 derau) |
| P3-PURCHASE-RECON | 0 | Rekonsiliasi purchase Ads/GA4/Booking ID/Xendit (P0-C panduan GTTD 23-Nov) | G17 | GTM/GA4 | Event purchase / transaction_id unik ≤1,1 selama 14 hari | IN_PROGRESS (2026-12-07 `state/purchase-recon/2026-12-07.json`: Ads sudah beres; GA4 56 event / 33 booking; sisa 2 syarat trigger GTM + 1 unwanted referral GA4) |
| P4-BROMO-TUMPAK | 4 | Pilar Bromo dan Tumpak Sewu, 8 tema masing-masing | G6 | eko | Seperti P1-IJEN-ANSWERS | DONE |
| P5-CWV | 5 | TBT homepage, CWV | — | web | Lab TBT ≤600 ms | DONE 2026-11-27 (TBT 480 ms) |

## Goal G1–G17 (baseline [terukur] 2026-11-26 kecuali disebut lain; target = usulan analis)

| ID | Metrik | Baseline | Tahap 0 ≤2026-12-26 | Tahap 1 ≤2027-02-24 | Tahap 2 ≤2027-05-25 | Tahap 3 ≤2027-11-26 |
|---|---|---|---|---|---|---|
| G1 | URL dengan `aggregateRating` pada node Organization | 344/344 (sitemap live) | **0** bila OD1 disetujui | 0 | 0 | 0 |
| G2 | URL sitemap dengan `lastmod` = waktu request | 24/345 | **0** | 0 | 0 | 0 |
| G3 | Pilar dengan `dateModified` tampak = JSON-LD = lastmod | 0/5 | 5/5 | 5/5 | 5/5 | 5/5 |
| G4 | Baseline AI 30 prompt (multi-run, multi-negara) | 0/30 (satu run, 2026-10-23) | diukur ≤2026-12-18 | ≥5/30 | ≥10/30 | ≥15/30 |
| G5 | Fakta entitas salah di ringkasan AI (tahun, kota, NIB) | 3 | sumber pihak ketiga diinventaris | ≤1 | 0 | 0 |
| G6 | Sub-pertanyaan Ijen dengan passage mandiri di satu rumah (8 tema: tinggi, surat sehat, buka hari ini, blue fire, kesulitan, gas/masker, operator berlisensi, dari Bali/Surabaya + harga) | ~3/8 | 8/8 di sumber | 8/8 live | + Bromo 8/8 | + Tumpak Sewu 8/8 |
| G7 | Posisi "mount ijen" (90 hari, ≥50 impresi) | 31,8 | — | ≤20 | ≤12 | ≤8 |
| G8 | Posisi "mount bromo" | 43,2 | — | ≤30 | ≤18 | ≤9 |
| G9 | Posisi "tumpak sewu waterfall" | 20,4 (6 bln) / 4,4 (28 hari, n=10) | tetapkan ulang dengan aturan 90 hari | ≤10 | ≤6 | ≤3 |
| G10 | CTR klaster non-merek Ijen / Bromo / Tumpak | 0,74% / 0,12% / 0,8% | — | ≥1,0 / 0,4 / 1,2% | ≥1,8 / 0,9 / 2,0% | ≥3,0 / 1,5 / 3,0% |
| G11 | Klik klaster per 6 bulan Ijen / Bromo / Tumpak | 17 / 3 / 5 (GSC 2026-06-01 → 11-24) | — | — | ≥60 / 20 / 20 | ≥150 / 60 / 50 |
| G12 | Jumlah URL pada "bbksda ijen" | 9 | — | ≤4 | ≤3 | ≤3 |
| G13 | Porsi impresi URL sekunder per klaster Ijen / Bromo | 6,8% / 6,2% | — | ≤5% | ≤4% | ≤3% |
| G14 | JVTO di top-10 proksi SERP (11 kueri) | 1/11 | — | 2/11 | 4/11 | 6/11 |
| G15 | Rujukan pihak ketiga independen yang menyebut fakta yang bisa dicek (NIB, dokter, BBKSDA, nama kru) | belum dihitung | inventaris | +3 | +8 | +15 |
| G16 | Sesi AI Assistant per bulan (GA4) | 168 (Oktober 2026) | — | ≥220 | ≥300 | ≥450 |
| G17 | Purchase terekonsiliasi Ads / GA4 / Booking ID / Xendit | 1 / 0 / — / 14 (tidak cocok) | satu definisi | selisih ≤10% | ≤5% | ≤5% |

## Aturan pengukuran

1. Posisi GSC = posisi tertimbang impresi, jendela bergulir 90 hari, ambang ≥50 impresi per kueri; di bawah ambang ditulis
   "tidak cukup data", tidak dikutip.
2. Visibilitas AI: 30 prompt `state/ai-visibility/prompts.json`, ≥3 run per prompt, di ≥3 negara (ID, SG, US), dilaporkan per
   hostname. Jangan membuat set prompt baru (turnover sitasi harian 67%, Jaccard lintas mesin 0,0079, arXiv:2609.22655).
3. Proksi SERP 11 kueri hanya indikator arah.
4. Kueri bermerek dan kueri soal ujian dikeluarkan.
5. Setiap angka di tabel G basi begitu jendelanya lewat: ukur ulang, jangan kutip (sama dengan aturan jvto-web
   `STALE-FACTS-CHECKLIST.md`). `DONE` hanya dari server hidup.

## Tuas yang signifikan (L1–L8) dan yang bukan

| # | Tuas | Dasar (Google / arXiv) | Selesai bila |
|---|---|---|---|
| L1 | Kepatuhan structured data sebelum mengejar fitur: `aggregateRating` keluar dari node Organization (emitter eko + tiga pass-through web, satu pass); teks "Google Maps" dan `sameAs` CID tetap | Manual actions; review snippet tidak eligible untuk Organization yang mengontrol ulasannya | G1 = 0 pada sapuan 345 URL (butuh OD1) |
| L2 | Kejujuran tanggal | Lastmod dipakai bila "consistently and verifiably accurate" (build-sitemap; blog lastmod 2023) | G2 = 0, G3 = 5/5 |
| L3 | Satu passage per sub-pertanyaan nyata, di satu rumah: H2/H3 pertanyaan, jawaban 40–100 kata yang menyebut subjek, angka, sumber, tanggal | arXiv:2609.35077 (β +0,37, tahan kontrol domain), 2610.15382, 2605.14021, 2505.21700 | G6; lulus `check:single-home` |
| L4 | Tanggung jawab dan pengalaman tangan pertama di atas lipatan (badan hukum, NIB, kru bernama, dokter) | QRG §2.5, §3.4, §5.2.2 | Blok tampak di pilar dan PDP |
| L5 | Dokumentasi untuk margin masuk: harga "From IDR" + jumlah ulasan per platform di HTML | arXiv:2608.07069 (OR 1,92 / 1,64 / 1,54) | Paritas live; rating tidak digabung |
| L6 | Koroborasi independen dan entitas (koreksi sumber yang menyebut 2016, Surabaya, NIB salah; Business Profile; Wikidata `inception` kosong; liputan media) | QRG §2.5, §3.3.3; Knowledge Graph help; arXiv:2607.15771 | G5, G15 |
| L7 | Konsolidasi rumah jawaban: satu rumah, duplikat di-301 (`consolidation-301-allowed`) | How Search works (klaster kanonik); keputusan 2026-11-20 | G12, G13 |
| L8 | Pengukuran multi-run | arXiv:2609.22655, 2604.27790 | G4 diukur dengan aturan di atas |

**Bukan tuas** (boleh dikerjakan hanya untuk paritas, tidak pernah sebagai pengganti L1–L8):

- **FAQPage sebagai pengejar rich result:** Google menghentikan FAQ rich result **2026-05-07** (developers.google.com/search/updates).
  FAQPage tetap hanya bila Q&A tampil di UI (paritas).
- **llms.txt** bukan standar ranking Google; nilainya untuk asisten lain.
- **Statistics-stuffing / rewrite bergaya GEO:** "Statistics" menurunkan peringkat di 19 dari 24 setting (arXiv:2506.11097).
- **Schema saja / menambah tipe schema tanpa konten baru:** efeknya hilang setelah kontrol domain (arXiv:2609.35077).
- `SpecialAnnouncement`; framing scarcity/exclusivity (arXiv:2502.01349); taktik manipulatif (klaim peringkat, daftar unggulan
  buatan sendiri, sisipan merek; terdeteksi F1 0,944, arXiv:2608.16824); CWV di luar ambang ("when all other signals are
  relatively equal"); melaporkan markup Seek Sophie ke Google.

## Antrean keputusan pemilik (OD1–OD7)

**Dijawab pemilik 2026-11-26** (`goals.json` `decisions[]`): OD1 **setuju** (`org-rating-removed`), OD4 **jalan sekarang**
(`id-locale-now`), OD7 **setuju, teks ditulis dari ekosistem tanpa persetujuan per kalimat** (`copy-authored-in-ekosistem`),
301 konsolidasi **diizinkan** (`consolidation-301-allowed`). Ritme: push per fase, ekosistem dulu lalu web, tidak berdekatan.
Rencana eksekusi F0–F5: `docs/research/2026-11-26-*` + PR sesi ini. Sisa terbuka: OD2, OD3, OD5, OD6.

Pemilik cukup menjawab "setuju" atau "tidak, karena X". Tanpa alasan spesifik, default = rekomendasi.

| OD | Keputusan | Rekomendasi | Alasan awam | Risiko bila rekomendasi salah |
|---|---|---|---|---|
| OD1 | Hapus `aggregateRating` Google Maps dari node Organization di 344 URL; teks tampak dan `sameAs` tetap | **Setuju, P0** | Google menyatakan pola ini tidak eligible untuk bintang dan masuk kategori manual action. Keputusan "rating publik Google Maps saja" tetap berlaku untuk teks | Bintang SERP, bila memang tampil, hilang; kemungkinan besar memang tidak sah |
| OD2 | Tambahkan service account sebagai pengguna Restricted di properti `sc-domain` GSC | **Setuju, P0** (izin, bukan kode) | Tanpa itu subdomain `mail.` dan varian lain tidak terlihat (Search Console masih 403, `handoff-2026-11-21-open-items.md` P3/D1) | Tidak ada |
| OD3 | Program koroborasi luar (koreksi profil 2016/Surabaya/NIB salah, Business Profile, Wikidata `inception` kosong, media) | **Setuju, P1** (tindakan pemilik) | Rater mempercayai sumber independen di atas klaim diri; KG dibentuk dari web terbuka | Edit Wikidata COI tanpa referensi independen bisa dihapus |
| OD4 | Locale bahasa Indonesia untuk pilar | **Diputuskan: `id-locale-restored` (2026-12-03); dibekukan, jangan diputar lagi** (sebelumnya: tunda ke Tahap 2) | Kueri Indonesia dikuasai OTA domestik; terjemahan tanpa nilai tambah berisiko scaled content; rute baru mengubah asersi jumlah rute CI | Kehilangan kanal /id/ 6 bulan |
| OD5 | Rute things-to-do Ijen berbasis kunjungan kru | **Setuju setelah P1** | "Things to do" adalah tema fan-out | Duplikasi dengan pilar bila tidak berbasis kunjungan nyata |
| OD6 | Pengumpulan ulasan first-party per tur | **Backlog menengah** | Google melarang agregasi rating dari situs lain; `per-tour-aggregate-rating` tetap | Ketergantungan pada atribusi teks berlanjut |
| OD7 | Teks pembeda kembar 3D2N | **Setuju** (teks butuh persetujuan pemilik) | Dua produk nyata, jadi bukan merge | Satu siklus lagi bila teks ditolak |

Butir terbuka lama yang masuk antrean ini: feed Google Things to Do (`handoff-2026-11-21-open-items.md` E8, web `STATUS.yaml`
`GOOGLE_THINGS_TO_DO_FEED`). **Dikoreksi 2026-11-26 [terukur]:** feed masih memuat `rating` 4,9/195 di 17/17 produk, di repo
dan di `/api/file` produksi; klaim inventaris riset "feed 0 rating" salah.

## Sudah diputuskan, jangan ditanyakan ulang

| Usulan | Sumber usulan | Ditutup oleh |
|---|---|---|
| noindex `/why-jvto/reviews/[id]` | Drive "02" WS1, "Audit Struktur Konten" | `review-permalinks-stay-indexed` (2026-11-20) |
| 301 rijik → weather-and-closures, police-escort → safety-on-tours | "02" WS3, Audit | **DIBALIK 2026-12-08** (paket audit, pilihan pemilik B, `audit-pack-2026-12-08-owner-choices`): kedua panduan digabung ke rumahnya dan di-301 (`state/redirects-2026-12-08.json`); panduan kini hub + 9. Sebelumnya ditutup oleh `ia-audit-travel-guide-keeps-eleven-guides` (2026-11-20, kini superseded) |
| Pindahkan/hapus Six Questions dari /policy | Audit, "02" WS2/WS4 | `six-questions-block-stays-on-its-pages` |
| SSOT `ssot-entities-and-rules.json` di repo Next.js | "02" Guardrail 5 | `web-renders-never-authors` |
| FAQPage sebagai `requiredTypes` / pengejar rich result | "02" WS5, EEAT Drive | Fitur dihentikan Google 2026-05-07; FAQPage hanya paritas |
| Fallback rating hard-coded `?? 4.9 … ?? 204` | EEAT Drive | `live-numbers-not-typed-in-prose` |
| taxId `01.000.000.0-000.000`, deposit/cancellation dari "02" | "02" | Placeholder; hanya dari `policies/booking-payment-cancellation.source.json` |
| Tahun inkorporasi PT apa pun | — | DEC-002 (`trust-claims.json` C8 `decisions[]`): `legal_incorporation_year` = `null` |
| Rating gabungan lintas platform | — | Keputusan 2026-08-15: rating publik Google Maps saja |
| `aggregateRating` di node Organization | — | `org-rating-removed` (2026-11-26); dijaga `checkNoOrganizationRating` |
| Tunda locale /id/ | PRIORITIES OD4 lama | `id-locale-now` (2026-11-26) |
| Urutan kerja tindak lanjut audit IA | — | `single-execution-order-2026-11-20` (izin push-nya sudah habis) |

## Disiplin sumber

Mekanisme hanya dari dokumentasi milik/rujukan Google (Search Central, Search Quality Rater Guidelines, help center) dan riset
arxiv.org. Label: [STATED] dinyatakan sumber, [INFERRED] kesimpulan analis, [OBSERVED]/[terukur] diukur langsung. Klaim tanpa
salah satu label itu tidak dipakai untuk menaikkan prioritas. Dokumen Drive ("02 - Panduan Eksekusi", "Branch • EEAT Strategy")
bukan sumber fakta; "Panduan Praktis GTTD & AI Max 23-Nov" dan "Audit Struktur Konten" (KPI) tetap dipakai.

Laporan lengkap (versi di repo, 2026-11-26):

- `docs/research/2026-11-26-mekanisme-ai-eksposur-seek-sophie.md`: mekanisme, G1–G17, L1–L8, graf JSON-LD, prioritas, higiene.
- `docs/research/2026-11-26-strategi-jvto-gantikan-seek-sophie.md`: laporan pertama (beberapa klaim dikoreksi di laporan kedua,
  tabel K1–K13).

## Cara memperbarui berkas ini

Ubah status di tabel P **dan** di `goals.json` `priorities[]` dalam commit yang sama, dengan satu baris bukti (apa yang diukur,
nilainya, kapan). Item baru masuk hanya dengan dasar Google/arXiv atau pengukuran, dan diberi rank; jangan membuat daftar
prioritas kedua di handoff, `PLAN.md`, atau `STATUS.yaml` (di sana cukup rujukan ke ID di sini).
