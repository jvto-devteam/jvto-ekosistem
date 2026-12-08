<!-- Disetujui pemilik 2026-12-08. Dibaca SETELAH CLAUDE.md, TECH_SPEC.md, EXECUTION_PLAN.md; bila bentrok, berkas ini menang (keputusan lebih baru: konflik data diputuskan agen, tanpa fix-ready). -->
# Rencana Eksekusi: Audit Konten JVTO (paket 2026-12-08)

## Context
Tujuan pemilik: narasi di website tidak lagi tumpang tindih dan alur pelanggan tidak bolak-balik. Tiap topik punya SATU rumah; halaman lain hanya 1–2 kalimat + tautan. Semua fakta/bukti tetap tampil di rumahnya.
Keputusan pemilik sesi ini (dieksekusi, tidak ditanyakan ulang): A = tetap konsolidasi ulasan + perkuat tautan ulasan→PDP (anchor `packageName`); B = 301 rijik→weather-and-closures, police-escort→safety-on-tours; C = cabut Six Questions dari 3 rute + KTA dari inclusions; E = judul `/travel-guide` tanpa "Rulebook"; F = pangkas duplikasi lintas halaman di pilar destinasi (22 blok + id tetap); **D (`/id/`) dan G (rating Organization) TIDAK disentuh**.
Spesifikasi lengkap sudah ada dan sudah di PR #86 (`state/audit-pack-2026-12-08/{CLAUDE,TECH_SPEC,EXECUTION_PLAN}.md`). Rencana ini adalah CARA menjalankannya tanpa berputar.

## Cara kerja (anti-putar)
1. **Satu PR per repo, branch yang sama** `claude/eloquent-newton-4xpox3`. PR-E = PR #86 yang sudah ada (komit eksekusi ditumpuk di atasnya). PR-W dibuat setelah PR-E tayang dan hijau.
2. **Satu arahan "mulai" = Fase 0 sampai 1.23 tanpa berhenti.** Berhenti hanya di gerbang keras: merge/push ke `main`/`live`, `.github/workflows/*` (hook memblokir; patch ditulis, pemilik menerapkan), kredensial, dependency, penghapusan DATA, tindakan di luar repo.
3. **Konflik data = putuskan, pilih yang terbaik, HAPUS yang kalah, di commit yang sama. Tidak ada utang, tidak ada fix-ready untuk perbedaan data.** Logika pemilih, berurutan:
   1. keputusan pemilik (`goals.json`, ucapan sesi ini) →
   2. dokumen primer/registry (`evidence-registry.output.json`, `credentials.json`, `organization.json`, kontrak tur) →
   3. mayoritas sumber independen yang sepakat (2 dari 3 menang; yang menyimpang = salah) →
   4. rumah topik menurut tabel SSOT menang atas salinan di halaman lain.
   Contoh yang SUDAH diputuskan sekarang (bukan ditunda):
   - **Suhu bibir kawah Ijen:** pilar `ijen-crater.content.json:5234` ("sebelum fajar 5–10°C, 5–8°C Jul–Agu, siang 15–25°C"), `best-time-to-visit.source.json:293` (5–8°C Jul–Agu) dan `destinations-master.json:50` (malam 2–10°C) saling cocok; hanya `packing-and-fitness.source.json:83` ("10–15°C") menyimpang. **Keputusan: packing diperbaiki ke "5–10°C sebelum fajar, 5–8°C pada Juli–Agustus" (angka pilar); "10–15°C" dihapus.** Bukan konflik lagi, hanya koreksi faktual atas sumber pemilik sendiri (aturan CLAUDE.md root: dilaporkan satu baris).
   - **Nomor versi kebijakan:** hanya `privacy` dan `inclusions` memuat "v5 / 2026-01-17"; stat hub `policies/index.source.json:68` ("2026-01-17 (v5)") menyiratkan semua. **Keputusan: stat hub diperbaiki menyebut persis dokumen yang ber-v5; kebijakan booking memakai "Last reviewed 2026-08-11"; tidak ada "v5" untuk booking.** Selesai di E02.
   - **Daftar tingkat precedence:** 5 tingkat di `/policy` menang atas 4 tingkat di guide (rumah topik); versi 4 tingkat dihapus (T02/T22).
   - **Celah registry verify (nomor/tanggal/URL hilang):** isi dulu dari sumber yang sudah ada di repo (`legal.source.json`, `credentials.json`, halaman verify lain); hanya yang benar-benar tidak ada di mana pun menjadi slot `null` (aturan tertulis CLAUDE.md root: dilarang mengarang). Itu batas data, bukan utang.
4. **Pindahkan dulu, hapus kemudian.** Konten unik dipindah ke rumah tujuan di commit terpisah sebelum bagian lama dihapus; kutip 12 kata pertama + jumlah kata di pesan commit.
5. **Hanya KEGAGALAN TEKNIS (tes tak lolos 2×) → revert path tugas itu, tulis fix-ready, lanjut.** Perbedaan data tidak pernah masuk jalur ini (poin 3). Jumlah rute di luar 53/339 → berhenti, batalkan tugas penyebab, lapor 🔴.
6. **Tidak ada "pekerjaan kecil" terpisah.** Semua 23 commit E dan 16 commit W di bawah dikerjakan; tidak ada butir yang diturunkan jadi saran.
7. Laporan hanya di 3 titik: akhir Fase 1 (siap merge E), akhir Fase 2 (siap merge W), akhir Fase 3 (bukti produksi). Tiap laporan ditutup `## Urgent Next Steps`.

## Gelombang eksekusi (jvto-ekosistem, PR-E; urutan = EXECUTION_PLAN §Fase 1)
| Gelombang | Commit | Isi (tugas TECH_SPEC) | Hasil bagi pelanggan |
|---|---|---|---|
| 0 Persiapan | — | sinkron repo, cek tidak ada deploy jalan, baseline `npm run preflight`, snapshot produksi "sebelum" (≥70 URL, T00), catat keputusan di `goals.json` + supersede 4 keputusan lama | bukti sebelum/sesudah |
| 1 Kontradiksi & kebijakan | E01–E04 | T01 langkah booking tak lagi menyuruh WhatsApp dulu; T03 reschedule pindah ke policy + stempel "Last reviewed 2026-08-11"; T05 dedupe hub /policy; T10 booking-information tanpa salinan klausul hukum | satu aturan bayar/batal, satu jalur booking |
| 2 Klaster travel-guide | E05–E09 | T07 rijik→weather, T08 police→safety, T22 hub (H1 baru, 4 rak, 1 kotak precedence + T02), T23 batas packing/best-time/weather, T25 FAQ 20 jawaban → tautan ke rumah | 12→10 panduan, tidak ada daftar ganda, urutan dokumen 5 tingkat di satu tempat |
| 3 Why-jvto & verify | E10–E12 | T26 hub (proof-locker dipindah ke /verify-jvto), T27 the-jvto-difference jadi halaman perbandingan, T28/T29, T06 cabut Six Questions + KTA (`claim-coverage` 90/90 wajib), T30 tabel landasan dokumen (celah registry → slot null + backlog, tidak dikarang) | halaman bukti = satu rumah, perbandingan unik |
| 4 Destinasi & paket | E13–E16 | T39 ijen-crater (22 blok, move-first lalu condense, overlay ID + stamp), T40 4 pilar lain, T41 hub /destinations (H1 ke sumber + ItemList), T42 kapsul rujukan di 17 PDP | pilar tak lagi menyalin skrining/lisensi/kru |
| 5 Kepercayaan & schema | E17–E20 | T32 `siteTrustStrip`, T34 stub TouristTrip tanpa Product, T35 Review tak menunjuk Person (+ gate baru dengan tes penyuntik cacat), T37 `acquireLicensePage`→`/policy/image-license` | strip ringkas, schema tanpa Review→Person |
| 6 Penutup E | E21, 1.22–1.23 | `redirects-2026-12-08.json`, `deploy-count.patch` (DUA literal 55→53 di `deploy-vps.yml:179-180`), update PRIORITIES/context, handoff, gerbang `preflight` hijau, indeks 339 rute | siap merge |

**Berhenti #1 (gerbang pemilik, satu kali):** pemilik (a) menerapkan `deploy-count.patch` di PR-E, (b) berkata "tayangkan sekarang". Agen lalu merge PR-E, menunggu deploy hijau + revalidasi + `/api/file` 200.

## jvto-web (PR-W; setelah deploy E hijau; EXECUTION_PLAN §Fase 2)
W01 rute pensiun (sidebar, contract, tes) · W02 11 redirect (301 rijik/police + celah legacy + 2 target B1) · W03 render rak hub · W04 community-standards/hub why-jvto bersih · W05 tautan ulasan→PDP (`packageHref` bersama, hub + arsip + kru, tes) · W06 Footer/Navbar strip kepercayaan (nomor tetap di 4 lokasi legal) · W07 schema Review/Person · W08 Event→CreativeWork · W09 tabel landasan verify · W10 H1 /destinations dari sumber · W11 kapsul PDP + `loading="lazy"` · W12 `acquireLicensePage` · W13 `status:set`. Gerbang: `validate && test:guards && test:stale && test:redirects && tsc && build`; verifikasi schema dua jalur (normal + `JVTO_ECOSYSTEM_BASE_URL=http://127.0.0.1:9`).
**Berhenti #2:** "tayangkan" untuk merge PR-W. Catatan risiko: antara deploy E dan deploy W dua URL pensiun bisa 404 beberapa menit; mitigasi = merge W segera setelah E hijau (urutan wajib, tidak berdekatan mengikuti aturan satu-VPS: tunggu deploy E selesai penuh).

## Bukti produksi (Fase 3)
Snapshot "sesudah" sama persis dengan "sebelum" + 11 redirect + 2 kontrol tak berubah; hitung ulang tautan ke 17 PDP; sapuan schema 39 URL; PageSpeed 11 URL; `DONE` hanya yang terbukti live. Dampak GSC tidak dinilai sebelum 2026-12-16; DONE GSC ≥14 hari; P1-BBKSDA-HOME ≥2026-12-24.

## Default yang dijalankan (pemilik boleh membatalkan satu per satu)
Q1 diputuskan (lihat poin 3) · Q2 Six Questions dicabut hanya 3 rute · Q3 Review→TouristTrip stub bila ada `packageSlug`, selain itu node dihilangkan · Q4 press-evidence/trust-stack tetap di hub why-jvto · Q5 3 kartu penuh hanya di `/verify-jvto/*` + `/contact` · Q6 diputuskan: packing mengikuti angka pilar (poin 3) · Q7 anchor = `packageName` · Q8 profil kru tetap terindeks.

## Di luar repo (agen hanya mencatat, pemilik mengerjakan)
O1 GA4 Key Events · O2 GTM purchase ganda · O3 Google Ads URL/negatif keyword · O4 DNS `help.*`/`mail.*` · O5 akses GSC service account · O6 terapkan `deploy-count.patch`.

## Verifikasi end-to-end
E: `npm run preflight`, `check:single-home` (baseline hanya menyusut), `claim-coverage` 90/90, indeks 339 / CMS 53, diff tanpa `.github/`. W: gerbang di atas. Produksi: curl (`^HTTP/` + `location:`), `verify:live-parity`, `verify:live`, snapshot sebelum/sesudah, kontrol tak berubah.
