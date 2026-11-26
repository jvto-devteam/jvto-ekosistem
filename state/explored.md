# Buku catatan eksplorasi: apa yang sudah pernah ditelusuri (kedua repo)

Aturan pakai: sebelum menelusuri suatu topik, cari barisnya di sini. Bila ada dan syarat "ulangi bila" belum terpenuhi, baca hasilnya, jangan ulangi. Setelah selesai menelusuri sesuatu yang bisa terpakai lagi, tambah SATU baris. Fakta yang berubah cepat ditulis sebagai perintah pengukur, bukan angka.

Keyakinan: **T** = isi dibaca/diukur sesi yang menulis baris; **H** = dari nama berkas dan penanda header (belum dibaca penuh), sesi pertama yang menyentuh topiknya wajib memeriksa dan menaikkan ke T.

Disusun 2026-11-21 dari inventaris; baris lama ber-H.

| Topik | Tanggal | Hasil ada di | Status | Ulangi bila | Kepastian |
|---|---|---|---|---|---|
| Audit IA dan SSOT (nama menu, narasi bertumpuk) | 2026-11-20 | `state/handoff-2026-11-20-ia-ssot-audit.md`, memori `project-ia-ssot-audit-2026-11-20`, keputusan `single-execution-order-2026-11-20` | Sebagian: nama menu why-jvto dan policy live (`familyNav.ts`, `meta.navLabel`); approval-list A2/A3/A5/A6/A8 masih menunggu pemilik (`state/qa/ia-ssot-audit-2026-11-20/approval-list.md`); per keluarga di `state/context/families.md` | sumber halaman keluarga berubah | T (2026-11-21, families.md) |
| Daftar kerja konten aktif (paket E1-E9) | 2026-11-21 | `state/handoff-2026-11-21-open-items.md` | E1, E2, E4, E5, E7 selesai; E3, E6 ditutup; E8 menunggu pemilik; E9 belum | tiap awal sesi konten | T (ditulis sesi sebelumnya, diukur) |
| Skrining Ijen di halaman tur (A1) | 2026-11 | keputusan `tour-page-ijen-screening-one-home`; live `e83663e6` | Selesai, jangan dibuka ulang | halaman tur Ijen berubah | T |
| Eksposur Seek Sophie, mekanisme Google/AI, kanibalisasi GSC Ijen/Bromo/Tumpak, rating node Organization | 2026-11-26 | `docs/research/2026-11-26-mekanisme-ai-eksposur-seek-sophie.md`, `docs/research/2026-11-26-strategi-jvto-gantikan-seek-sophie.md`; prioritas `state/PRIORITIES.md` | Diukur; eksekusi P0-P5 belum mulai; OD1-OD7 menunggu pemilik | jendela G (90 hari) bergeser, atau P0 selesai | T (baca laporan; feed GTTD masih 17/17 ber-rating, diukur 2026-11-26) |
| Satu fakta satu rumah | rutin | `npm run check:single-home`, baseline `scripts/test/single-home-baseline*.json` (hanya boleh menyusut) | Berjalan | tiap perubahan teks halaman | T |
| Brief v1.3 (Sesi A, llms.txt) | 2026-11-19 | `state/handoff-2026-11-19-brief-v1.3.md`, backlog `brief-v1.3-open` di goals.json | Sebagian terbuka: 8 butir `brief-v1.3-open` dipetakan ke keluarga di `state/context/families.md`; butir (1) dikoreksi 2026-11-21 (destinations-master PUNYA pembaca) | backlog berubah | T (2026-11-21, families.md) |
| Registry paparan data (stored = shown) | 2026-10-24 | `state/handoff-2026-10-24-data-exposure.md`, memori `project-data-exposure-registry`, `report:exposure` | Live; sisa file dan key terbuka | data baru ditambah | H |
| 14 konstanta FALLBACK_* dihapus | 2026-10-23 | `state/handoff-2026-10-23-fallback-removed.md` | Selesai | konstanta fallback baru muncul | H |
| Render-quality dan duplikasi teks | 2026-10-05/06 | memori `project-render-quality-handoff`, skill `lanjut-render-quality` | Selesai (utang alat audit di web dicatat di memori) | hasil `audit:render-quality` berubah | H |
| Gerbang lintas repo dan kosakata schema.org | 2026-10-22/23 | `state/handoff-2026-10-22-crossrepo-gates.md`; push EKO `55ed2dfe`, WEB `830e09ad` per handoff 10-23 | Selesai | gerbang CI berubah | H |
| Beranda sesi 1 | 2026-10-14 | `state/handoff-2026-10-14-homepage-session1-closed.md` (ARSIP) | Selesai; keadaan kini (layout 12 id, sumber, schema, penguji, keputusan) di `state/context/families.md` bagian home | `home/index.source.json` layout berubah | T (2026-11-21, families.md) |
| Profil orang (dr. Irwandanu, Sam) | 2026-10-09/10 | `state/handoff-2026-10-09-irwandanu-profile.md`, memori `person-profile-hub-pattern` | Selesai; roster dan aturan terbit kru di `state/context/families.md` bagian crew-detail (`person-profile-assets` 2 profil lulus) | orang baru ditambah | T (2026-11-21, families.md) |
| EEAT dan YMYL | 2026-11-09 | `state/handoff-2026-11-09-eeat.md` | Web sudah tayang (`c4c30e4c` leluhur HEAD jvto-web, diukur 2026-11-26) | tidak ada; lanjutan di `state/PRIORITIES.md` | T |
| Skin v2 digulung balik | 2026-11-03 | memori `project_skin_rolled_back_2026-11-03` (web) | Jangan dihidupkan lagi tanpa pemilik | pemilik meminta desain ulang | H |
| Pilot travel-guide | 2026-10-18 | memori `project_travel_guide_pilot_2026-10-18`; keputusan `travel-guide-pilot-order` | Selesai (hub + 11 panduan, navOrder 1..12 unik, 24 output ada); sisa: 9 gambar OG (pemilik), `BLUE_FIRE_HOURS_SOURCE_CONFLICT` | panduan baru | T (2026-11-21, families.md) |
| SEO why-jvto, JSON-LD, fakta basi | 2026-09-19..27 | memori `project_session_2026-09-*` (web), `docs/website-audit/2026-09-*` | Selesai | `npm run test:stale` merah | H |
| Inventaris kode mati | 2026-09-02 | memori `reference_dead_code_inventory_2026-09-02` | Peringatan: grep nama salah | ingin menghapus kode | H |
| Kebersihan cabang | 2026-11-21 | `state/fix-ready/stale-branches-cleanup.md` | Selesai (16 cabang dihapus) | `session-hygiene` memperingatkan lagi | T |
| Penyetelan dua repo (hook, junction memori, skill) | 2026-11-21 | `state/handoff-2026-11-21-setup-dua-repo.md`, `state/two-repo-map.md`, skill `jvto-dua-repo` | Selesai lokal, belum di-commit | berpindah komputer atau profil | T |
| Peta keluarga halaman (15 keluarga, 339 rute + 2 keluarga hanya-web) | 2026-11-21 | `state/context/families.md`; pengukur `node state/context/check-family-coverage.mjs` | Selesai (konteks dasar bagian 1); temuan K0..X1 berjalur A/B/C/N | rute baru di luar pola (pengukur exit 1) atau sumber keluarga pindah | T |
| Paparan nomor kru lewat `/api/website/page` | 2026-11-21 | `state/fix-ready/crew-phone-public-api.md`; penjaga `no-personal-phone-in-public-outputs.test.mjs` | SELESAI, live `84c9296f` (0 nomor kru di API) | nomor pribadi baru masuk sumber (tes merah) | T |
| Penjaga web di luar CI | 2026-11-21 | `state/fix-ready/web-guards-not-in-ci.md` (11 skrip; `validate:public-routes` merah positif palsu) | SIAP, gerbang workflow | ci.yml/deploy.yml berubah | T |
| Berkas data tanpa pembaca (itinerary/pricing/activity-profiles) | 2026-11-21 | `state/fix-ready/orphan-data-files-no-reader.md` | SIAP (bandingkan), hapus KE-PEMILIK | pembaca baru ditambah | T |
| Hook dua repo dari folder mana pun | 2026-11-22 | `state/handoff-2026-11-22-hook-mandiri-lokasi.md` (root dari lokasi skrip, tanpa awalan env, cek global baru, uji hidup kedua folder) | SELESAI, di-commit lokal (web 30124bc6 + ekosistem), belum push | settings/hook berubah | T |

## Yang diketahui belum dikerjakan (bukan eksplorasi, tapi bahan sesi berikutnya)
Dua stash di ekosistem belum diperiksa isinya; 5 handoff ekosistem dan 4 handoff web ditandai `orphan-handoffs` oleh `session-hygiene` (butuh baris "SELESAI, digantikan oleh <file>" setelah dibaca); cabang `feat/nav-followups` web punya 1 commit belum di-push.

## Rencana konteks dasar (2026-11-21)
Cetak biru tiga sesi untuk membangun `state/context/` (keluarga halaman, katalog data, keputusan per keluarga, butir terbuka, 10 pertanyaan kontrol): `state/blueprint-konteks-dasar-dua-repo.md`. Prompt sesi 1 sampai 3 sudah tertulis di bagian 6 berkas itu.
