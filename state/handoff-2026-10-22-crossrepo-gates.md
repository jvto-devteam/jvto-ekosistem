# Handoff 2026-10-22: jahitan bukti lintas repo, gerbang, vocab schema.org

Status: belum di-commit, belum di-push (menunggu persetujuan pemilik). Rencana: `C:\Users\JAVA VOLCANO\.claude\plans\polymorphic-foraging-orbit.md`. Keputusan pemilik sesi ini: `state/owner-decisions-2026-10-22.md`.
Verifikasi: `npm run verify:jvto` (14 gerbang di dua repo) hijau; web `npx tsc --noEmit` bersih.

## Selesai lokal [terukur]
- Gerbang: `scripts/verify-jvto.mjs`, `requireSha256`, `verify-evidence-hashes` gagal bila hash hilang, langkah CI llms.txt dan (baru) `check:single-home` + `reconcile:facts` di `deploy-vps.yml`; web: `test:robots`, `test:no-new-fallback`, `test:tour-schema` di CI.
- Vocab: `scripts/lib/schema-vocab.mjs` (schema.org 29.2); baseline EKO `{}` (nol pelanggaran); bagian `live` di `schema-vocab-baseline.json` masih angka lama, perbarui setelah deploy.
- Graf: tur = satu simpul `["TouristTrip","Product"]` dari EKO (web tidak membuat Product kedua); blog = satu simpul `["WebPage","BlogPosting"]`; ulasan kru = Review tingkat atas; ulasan ber-rute -> `itemReviewed` tur (Q12); lapisan halaman bersama (inLanguage, publisher, lastReviewed) dipaksa kontrak; dokumen bukti ber-hash dikutip lewat `meta.evidenceDocumentSlugs`; rujukan organisasi berdiri sendiri (stub dari registri).
- Satu rumah: `credentials.json` pemilik tunggal nomor/tanggal/penerbit/hash kredensial; `organization.json` merujuk `credentialKey`; NPWP + AHU masuk inventaris (51 aset, hash cocok); 5 JPG KTA masuk repo web; ISBN Stefan Loose satu nilai (lama = `superseded_isbn_13`).
- llms.txt v1.3.0: bagian Blog (3 artikel), Evidence Index (39 berkas di luar bagian orang, URL + SHA-256), Radar Jember 2021-03-24 + artikel kedua 2021-05-27 (tanpa URL, slot terbuka). Tes: `llms-people-section.test.mjs` kini memeriksa semua hash inventaris, blog, tanggal Radar.
- `robots.ts`: tiap grup crawler AI mengulang Disallow `/api/` dan `/_next/` (grup bernama menggantikan grup `*`). Revalidate CI kini menyertakan `/entity`.
- Bundel basi web dihapus (`src/data/package-readiness/*`, `sync-package-readiness`, `sync-blog`, `jvto-config.json`, langkah llm-wiki di CI).
- Ijen: koordinat/elevasi satu nilai (-8.0635, 114.2362, 2386 m) di EKO dan web; kontak: deskripsi + jam buka dari `schemaFacts`.

## Utang tercatat (bukan hilang)
1. `FALLBACK_*` tertulis di web (16 konstanta, daftar di `scripts/no-new-fallback.test.ts`): gerbang mengunci agar tidak bertambah dan hanya boleh menyusut. Penghapusan = baca dari EKO, kosong bila hilang (entityGraph.ts ~40 titik pakai). Plus `minLeadTimeHours` default 24 di `tourPackageDetail.ts`.
2. Kalimat status gunung bertanggal ("As of 2026-05-16") terketik di 16 kontrak produk: perlu token `{VOLCANO_*}` yang diselesaikan web.
3. Slot terbuka dokumen: URL TIMES Indonesia/detikJatim/Liputan6 untuk SE.35 (hanya Kompas diketahui); URL artikel Radar 2021-05-27; pindaian 6 KTA kru; ISIC/INDECON bukti jaringan (One Planet/AEN tidak ada di repo).
4. Belum dikerjakan: ItemList hub dengan `@id`/harga, `speakable`, `sameAs`/tipe spesifik destinasi, bidang ops (syarat kesehatan, rencana B penutupan) di kontrak, generator feed Things-to-do (Q7), `llms-full.txt` (di luar lingkup).
5. Tindakan pemilik: hapus secret `TINA_TOKEN` dan `NEXT_PUBLIC_TINA_CLIENT_ID`; setujui commit/push.

## Urutan setelah persetujuan
1. Commit dengan path eksplisit, hanya keluaran yang isinya berubah (bandingkan JSON tanpa `generated_at`); jangan stage ratusan berkas hanya-cap-waktu.
2. `git fetch` + `gh run list` di kedua repo (tidak ada run `in_progress`). Push EKO; tunggu CI hijau, `curl -sI https://ekosistem.javavolcano-touroperator.com/health`. Lalu push WEB; tunggu deploy; `curl -sI https://javavolcano-touroperator.com`.
3. `node scripts/crawl-live-jsonld.mjs --out=state/crawl/after.json` lalu `--compare=state/crawl/baseline-2026-10-22.json,state/crawl/after.json`; perbarui bagian `live` baseline vocab; `npm run verify:jvto -- --live`.

## Koreksi atas temuan auditor (tetap berlaku)
- Enam KTA kru tanpa pindaian sudah punya slot terbuka (`crewCredentialSlots`, `awaiting_scan_from_owner`) dan tes menghitungnya.
- Doc Drive 03 tidak andal (NPWP, hash Detik/Radar, tanggal Sprin); Doc 04 `eeatProductionEngine.ts` ditolak (menulis literal di web); harga Doc 05 basi (taman-safari-prigen EKO 3.700.000 = live).
- Doc 01 "bbksdajatim.org mati": curl 200, URL inventaris tidak diganti.

## Tahap 1 jahitan (2026-10-23): tur + WHY JVTO [belum di-commit]
- Tur (17): EKO kini menerbitkan `#webpage` per tur (`buildTourWebPageNode`): `inLanguage`, `publisher`, `dateModified` = `effective_date` kontrak (tanggal data diekstrak, bukan tinjauan pemilik, jadi bukan `lastReviewed`), `citation` NIB + TDUP (+ SIP dokter + SE.1658 untuk tur Ijen) ber-hash. Web menggabungkannya; daftar id dokumen yang diketik di web dan `dateModified: new Date()` (waktu render, palsu) dihapus.
- Hub tur (from-bali, from-surabaya): `meta.evidenceDocumentSlugs` NIB+TDUP di sumber; web mengambil lapisan lewat `getEcosystemWebPageLayer`.
- WHY JVTO: `/why-jvto` (NIB, TDUP, AHU, SPRIN-WAL), `community-standards` dan `our-team` (HPWKI, SPRIN-POLPAR). Profil kru sudah memuat KTA (5 pindaian), 6 sisanya tetap slot terbuka.
- 257 halaman ulasan: WebPage kini punya `inLanguage`, `publisher`, `datePublished` (`buildReviewPageNode.ts`).
- `speakable`: tidak ditambah; web tidak merender blok answerFirst terlihat di halaman ini (menyatakannya = menyatakan teks yang tidak tampil).
- Anggaran ukuran halaman tur/our-team dinaikkan sadar (diukur +5%).

## Tahap 2 (2026-10-23): travel-guide, policy, kalimat status gunung [belum di-commit]
- travel-guide 12/12 dan policy 4/4 kini mengutip dokumen ber-hash lewat `meta.evidenceDocumentSlugs`: halaman Ijen (rijik, weather-and-closures) -> SE.1658; logistik/waktu/perlengkapan -> NIB+TDUP; booking-information/faq/index -> NIB+TDUP+AHU; policy -> NIB+TDUP. Tes: `document-citations.test.mjs` (merah di keluaran lama, hijau).
- 16 kontrak tur memuat kalimat "As of 2026-05-16, PVMBG elevated Mount Bromo to Level II ...": diganti jawaban tahan lama yang menunjuk `/ops/volcanic-status.json` (level Bromo di feed per 2026-10-22: II Waspada, jadi kalimat lama hampir benar tetapi bertanggal dan memuat larangan tangga kawah yang tidak ada di feed). Penjaga (diganti 2026-10-23 oleh `no-volatile-facts.test.mjs`).

## Tahap 3 (2026-10-23): halaman bukti, sisa halaman, destinasi [belum di-commit]
- `/verify-jvto/{legal,police-safety,press-recognition,history-artifacts}` menyatakan semua berkas yang kelompok kategorinya tampilkan (`category_groups` di `verify-jvto-ssot.json`, pengelompokan yang sama dipakai web): `buildVerifyPageEvidence` di `evidence-ledger.mjs`, dipasang di renderer; dokumen -> `citation`, foto/pindaian -> `associatedMedia`, tanpa mengulang hash yang sudah ada. Penjaga: `verify-pages-evidence.test.mjs` (merah di keluaran lama: History/OpsPhoto/Press/Credentials 0). Anggaran police-safety naik 3100 -> 17200 (24 foto).
- NIB+TDUP (+AHU di contact) dikutip di markets (2), isic, contact, blog index (`document-citations.test.mjs`).
- Destinasi: `schema_json.@type` dan `sameAs` yang sudah ditulis di sumber destinasi tidak pernah sampai ke halaman (web hanya membaca `@graph`). Kini node TouristAttraction memuat tipe spesifik (Volcano/Park/Beach) dan Wikidata/Wikipedia dari sumber (`destination-identity.test.ts`). Papuma hanya Wikipedia (tanpa Wikidata: slot terbuka).
- Hub `/destinations` memakai lapisan EKO (`getEcosystemWebPageLayer`); `/entity` mendapat `inLanguage` dan `publisher` (konstanta struktur, bukan teks). Crawler kini mencakup 5 halaman detail destinasi.
- Tetap tahap 4: `FALLBACK_*` (FALLBACK_TOURIST_ATTRACTION_FACTS/GEO masih ada: sumbernya belum memuat semua fakta yang dikandungnya), `speakable`, ItemList hub, bidang ops, feed Things-to-do.

## Pengukuran dampak (2026-10-23) [belum di-commit]
- `state/ai-visibility/`: 30 pertanyaan (`prompts.json`), keterjangkauan bukti (`scripts/ai-visibility.mjs`), baseline pencarian web, baseline Search Console, README cara mengulang. Ulangi pengukuran yang sama 4-8 minggu setelah deploy.
- Temuan: domain JVTO tidak muncul di 0 dari 30 hasil pencarian web; Trustpilot/TripAdvisor yang menjawab. Ringkasan AI memakai profil pihak ketiga yang salah: "didirikan 2016", "berbasis di Surabaya", NIB 0220001393513 (daftar pariwisata) berbeda dari NIB 1102230032918. Tindakan pemilik: koreksi profil TripAdvisor/Trustpilot/listing pariwisata.
- Perbaikan kecil dari pengukuran: halaman `/isic/student-package` kini menyatakan ISIC (meta.aboutEntities, rujukan registri dengan provider ID 259268).
