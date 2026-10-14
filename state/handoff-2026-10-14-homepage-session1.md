# Handoff 2026-10-14: homepage Sesi 1, sisi ekosistem selesai, sisi web belum

Versi 1. Baca `state/PLAN.md` (bagian 1, 4 Sesi 1, 7, dan baris status) dan `state/goals.json` sesudah ini. Label: [terukur] dijalankan dan dilihat; [terbaca] dari kode; [BELUM] belum dikerjakan.

## Hasil
Ekosistem LIVE (commit `8293a08f`, deploy run `38525477090` hijau). Homepage web LIVE belum berubah: kode web lama tidak membaca `layout` dan tiga section baru. Seluruh pekerjaan WEB masih [BELUM].

## Keadaan saat dokumen ditulis [terukur 2026-10-14]
- EKO: `main` terdepan 1 commit dari `origin/main` (`56f83e5c`, hanya catatan status di PLAN.md) ditambah commit handoff ini. Sengaja belum di-push supaya tidak ada deploy EKO berdekatan dengan deploy web. `state/baseline-web-2026-10-11.md` tidak dilacak dan milik sesi lain: jangan di-`add`.
- WEB (`D:\jvto-web`, branch `live`): tertinggal 2 commit otomatis dari `origin/live`; berisi pekerjaan Sesi 1 yang belum di-commit (±10 berkas `src/components/website/Home/*`, `page.tsx`, `package.json`, tes `scripts/home-no-handwritten-copy.test.ts`, folder `state/`). Jangan reset, stash, atau clean.
- Tidak ada run GitHub yang berjalan di kedua repo; ekosistem dan web 200.
- Workflow `Sync Booking Data` dimatikan (`disabled_manually`); nyalakan lagi dengan `gh workflow enable "Sync Booking Data"`.

## Layout live di ekosistem
hero > differentiators > destinations > volcano-status > tours > reviews > story-teaser > ijen-medical > crew > faq > cta. `trust-verification` dan hanya itu yang `active:false`. Cek: `curl https://ekosistem.javavolcano-touroperator.com/api/website/page?route=/` lalu `payload.page.content.payload.layout`.

## Keputusan pemilik sesi ini (semua ada di goals.json dengan id)
- `crew-permanent-proof-from-reviews`: kru staf tetap; KTA hanya keanggotaan HPWKI; bukti dari hitungan ulasan; section crew tanpa teks ulasan dan tanpa nama tamu.
- `sprin-no-end-date-in-force`: Sprin polisi tanpa tanggal berakhir, berlaku sampai ada Sprin baru, jadi "active" sah.
- `booking-sync-disabled`: dua putaran bukti, tidak ada pembaca di web atau skrip ekosistem. Tidak terukur: pembaca di luar dua repo.
- `reviews-section-kept-as-live`: teks section ulasan sama persis dengan live (dibandingkan dengan HTML live, identik); jangan diubah.
- Urutan section di atas, `trust-verification` nonaktif (tombol Verify JVTO di hero menggantikannya), status gunung api tampil di homepage.
- Ijen Health Screening: judul pertanyaan, lead 53 kata (FD 1,0), lima baris berlabel, foto di SAMPING lead (`photoPlacement: beside-answer`), tidak pernah di atas judul, `sideNote` bersumber dari workflow. Pertanyaan Ijen dibuang dari FAQ (kini 5 pertanyaan).

## Terukur
- Halaman live 2.027 kata (web lama). Kata non-hero dari sumber ekosistem 876. Jumlah halaman baru yang sebenarnya BELUM terukur (butuh build web); target < 1.200 kata dan klaim legitimasi <= 3 kali.
- Audit klaim non-hero memperbaiki: "included on all packages" (hanya tiket masuk dan transfer ada di 17/17 kontrak), Plan B (kebijakan menulis "may offer"), "your guide", FAQ Q4 (`polri.go.id` bukan registri, SE.35 tanpa dokumen), singkatan STR/SIP/SpO2/TDUP. Skrip audit ada di scratchpad sesi itu dan tidak ikut repo; penjaganya ada di `scripts/test/home-copy-coherence.test.mjs`.

## Belum diketahui / sengaja tidak dikerjakan
- Uraian Inggris resmi BBKSDA dan PVMBG tidak ada di repo (uraian Indonesia ada). Belum diuraikan di homepage; butuh uraian dari pemilik.
- Kutipan pendiri "...how every safety decision is made", klaim "published in full" di CTA, dan klaim "recourse that freelance guides cannot offer" di FAQ Q5: milik pemilik, hanya dicatat.
- Komponen status gunung api di web memakai nama "Mount Ijen" dan elevasi 2,769 (benar 2,386): ikut tugas WEB.
- Jebakan: CLAUDE.md meminta membaca `state/handoff-*.md` terbaru; berkas ini yang terbaru. PLAN.md tetap sumber status.

## Urutan berikutnya
1. Buka sesi di `D:\jvto-web` dengan `D:\jvto-ekosistem` sebagai direktori tambahan; tempel prompt di bawah.
2. Sesi web melapor angka dan berhenti sebelum push; pemilik menyetujui push web (setelah `git fetch` dan `gh run list` kedua repo tanpa `in_progress`).
3. Setelah web live: satu push EKO kecil (commit `56f83e5c`, commit handoff, dan pengecualian `/` di `scripts/verify-live-parity.allow.json` diganti ekspektasi heading section baru).
4. Setelah itu: hapus section `reviews` lama bila perlu hanya atas keputusan pemilik (sekarang justru dipakai).

## Prompt sesi WEB (final, 2026-10-14)

```text
Baca CLAUDE.md web, lalu D:\jvto-ekosistem\state\PLAN.md (bagian 1, 4 Sesi 1, 7 dan baris status paling bawah), D:\jvto-ekosistem\state\goals.json keputusan home-layout-owned-by-ekosistem, crew-permanent-proof-from-reviews, reviews-section-kept-as-live, sprin-no-end-date-in-force, web-renders-never-authors, live-numbers-not-typed-in-prose, booking-sync-disabled, dan D:\jvto-ekosistem\1-knowledge-and-evidence-core\home\index.source.json (sumber seluruh teks dan urutan homepage). Kerjakan HANYA Sesi 1 sisi WEB. Jangan melebar ke Sesi 2 dst.

KONDISI YANG SUDAH SAYA UKUR (konfirmasi satu kali, jangan diulang dari nol)
- Working tree web (branch live) berisi pekerjaan bagus yang BELUM di-commit: page.tsx merender dari payload.layout; Hero, FeaturedTours, HomeDestinations, TrustVerification, WhyJVTO, HomeCTA, Differentiators, GoogleReviewsCarousel membaca teks dari ekosistem (tanpa FALLBACK_*); tes scripts/home-no-handwritten-copy.test.ts + skrip test:home-copy (4/4 hijau). LANJUTKAN. Jangan git checkout/stash/reset/clean. Jangan git add state/ (milik sesi lain). Tertinggal 1+ commit dari origin/live (status vulkanik otomatis): git pull --ff-only; berhenti dan tanya hanya bila konflik.
- Ekosistem SUDAH LIVE (commit EKO 8293a08f, deploy hijau). Cek: curl https://ekosistem.javavolcano-touroperator.com/api/website/page?route=/ , payload.page.content.payload.layout dan .sections. Urutan aktif: hero > differentiators > destinations > volcano-status > tours > reviews > story-teaser > ijen-medical > crew > faq > cta. trust-verification active:false (tombol Verify JVTO di hero menggantikannya; JANGAN dikerjakan atau dihapus).
- Seluruh teks section (judul, eyebrow, kartu, deskripsi) sudah diselaraskan dan dikoreksi terhadap sumber di ekosistem. Web TIDAK BOLEH menulis ulang, memendekkan, atau menyimpan salinan teks: baca field apa adanya. Bila tree web masih memuat teks lama, ikuti ekosistem. Contoh yang berubah: kartu All-Inclusive/Plan B/Private, deskripsi tours, FAQ (5 pertanyaan), eyebrow Our Crew / Our Founder / Live Safety Status / Ijen Health Screening / Questions.
- Peta sections di page.tsx baru punya 9 id. TIGA id aktif belum punya renderer dan di-null diam-diam: volcano-status, ijen-medical, crew. Renderer reviews dan differentiators SUDAH ada: pakai, jangan hapus.
- HomeVolcanoStatus.tsx tidak diimpor siapa pun dan masih memuat elevasi literal 2,329/2,769 (Ijen yang benar 2,386).
- Anggaran kata: halaman LIVE sekarang 2.027 kata (terukur, web lama). Kata non-hero dari sumber ekosistem 876. Jumlah halaman baru yang sesungguhnya belum terukur: itu tugas langkah 0 dan 6 di bawah (target homepage < 1.200 kata, klaim legitimasi <= 3 kali).
- Sync booking di ekosistem sudah dimatikan; tidak relevan untuk web.

URUTAN KERJA
0. git fetch, pull --ff-only. Build terhadap layout live (default), simpan snapshot HTML, ukur kata PER SECTION dan klaim legitimasi dengan measure-site-noise (di D:\jvto-ekosistem). Laporkan angka sebelum mengubah apa pun. Jalankan test:home-copy.
1. Commit pekerjaan yang sudah ada sebagai commit terpisah (git add path eksplisit, cek --numstat).
2. Renderer tiga section. Semua teks dari section ekosistem; data tidak ada = tidak dirender; tanpa teks sendiri; ikuti home-no-handwritten-copy.
   a. volcano-status (fields: eyebrow, heading [pertanyaan], description, sourceLabel, verifiedLabel, staleLabel, operatingLabel, suspendedLabel, zoneLabel, staleAfterHours=48, volcanoes=[mount-bromo, ijen-crater]): pasang HomeVolcanoStatus lewat getAllVolcanicStatus(); buang elevasi literal, ambil dari *.content.json (hub_elevation_label / altitude); tampilkan staleLabel bila last_verified lebih tua dari staleAfterHours; hormati refresh_failed; tours_operating diberi label sebagai keputusan JVTO, terpisah dari level PVMBG; feed hilang = section tidak tampil. Satu pembaca getVolcanicStatus: ganti readVolcanicStatus duplikat di destinations/[slug]/page.tsx.
   b. ijen-medical (BENTUK BARU; field lama body/officeLine/outcomeLine/doctorLine/masksLine/limitLine SUDAH TIDAK ADA): fields anchorId, eyebrow, heading (pertanyaan), answer (lead), sideNote, facts [{label,value} x5: Doctor, Where and when, Checked, Result, Included], cta{label,href}, photoSlugs, photoPlacement="beside-answer". Render: <section id={anchorId}>. TATA LETAK (instruksi pemilik): judul dan lead DULU, foto di SAMPING lead, foto tidak pernah di atas judul. Desktop: baris 1 dua kolom (kiri: eyebrow, <h2> = heading, <p> lead = answer sebagai paragraf BIASA tanpa atribut data-answer-block [keputusan homepage-answer-block-restored: homepage tidak boleh punya blok jawaban dan tidak boleh masuk himpunan rute validate-geo-ci], lalu sideNote; kanan: foto + caption), baris 2: <dl> lima baris (label = <dt>, value = <dd>), baris 3: tautan cta. Mobile: eyebrow, h2, lead, sideNote, foto, caption, dl, tautan. Foto dan caption lewat slug aset: caption dibaca dari verify-jvto-assets-inventory.json (jangan disalin); CARI helper slug->URL yang SUDAH ada di web (mis. yang dipakai halaman verify-jvto / person profile); jangan membuat yang baru; bila tidak ada, laporkan dan tampilkan tanpa foto.
   c. crew (fields: eyebrow, heading [pertanyaan], description dengan {CREW_ROSTER_COUNT} dan {CREW_NAMED_REVIEW_COUNT}, membershipLine, perCrewLabel dengan {CREW_REVIEW_COUNT} {CREW_FIRST_REVIEW_YEAR} {CREW_LAST_REVIEW_YEAR}, teamLink, reviewsLink): kartu dari getPublicCrew() (nama depan, peran, bahasa), satu kartu = satu orang; hitungan per kru dihitung dari korpus reviews (getReviewsNamingCrew/reviewLinker; jangan memakai googleReviewMentions yang beku 2026-08-07), lalu perCrewLabel di-resolve per kru. TIDAK ADA teks ulasan dan TIDAK ADA nama tamu di section ini (keputusan pemilik 2026-10-14); hanya tautan teamLink (/why-jvto/our-team) dan reviewsLink (/why-jvto/reviews). Tanpa KTA/NIK/scan. Kru tidak terpublikasi (yusuf, dika, pras) tidak boleh muncul.
   d. liveNumbers.ts: tambah CREW_ROSTER_COUNT, CREW_NAMED_REVIEW_COUNT (turunan, tidak diketik; bila data tidak ada token dibiarkan terlihat, bukan angka karangan). Token section hero dan cta (proofGoogleLabel, proofItinerariesLabel, itinerariesLabel) di-resolve oleh applyLiveNumbers: pertahankan. Token {PRICE_FROM} di tours.description juga harus di-resolve (section tours belum memakai applyLiveNumbers: tambahkan).
   e. reviews: PERTAHANKAN renderer yang ada dan teksnya persis seperti live (keputusan reviews-section-kept-as-live; jangan diubah, jangan dirapikan). Hanya dua hal teknis: URL tombol Google diambil dari review-platforms.json profil "Google Maps" (section.ctaPlatform) menggantikan URL yang diketik di page.tsx (nilainya sama: https://www.google.com/maps?cid=1266403973589689021), dan jumlah ulasan dari section.maxItems (10).
   f. Section lain (differentiators, destinations, tours, story-teaser, faq, cta): hanya pastikan membaca eyebrow/heading/description/kartu dari ekosistem; tidak ada teks cadangan. Hierarki heading: satu H1 (hero), tiap section H2, sub-item (kartu differentiators, kartu kru) H3, tanpa lompat level.
3. Guard baru (merah dulu, masuk skrip test): setiap id aktif di layout ekosistem punya renderer di peta sections (cegah hilang diam-diam); larang literal "2,769"; larang teks ulasan/nama tamu di komponen crew; larang atribut data-answer-block di homepage.
4. JSON-LD: pindahkan builder SpecialAnnouncement/Report dari destinations/[slug]/page.tsx ke modul bersama dan pasang di homepage (expires dari ambang 48 jam); WebPage homepage memuat about/mentions ke Doctor, regulasi BBKSDA, healthApp, dan hasPart WebPageElement dengan @id #ijen-medical (anchorId). FAQPage homepage kini 5 pertanyaan dari ekosistem; jangan menambah pertanyaan di web. public/.well-known/ai-agent-config.json: stale_after_hours 72 -> 48.
5. Anggaran: homepage < 1.200 kata dan klaim legitimasi <= 3 kali. Jika lebih, JANGAN menulis ulang atau memotong teks sendiri: laporkan angka per section dan usulan pemangkasan untuk sesi ekosistem. Section reviews TIDAK boleh diusulkan untuk diubah.
6. Verifikasi: npm run build; node ..\jvto-ekosistem\scripts\reconcile-facts.mjs (konflik 2,769 harus hilang; sisa konflik lain dilaporkan apa adanya); measure-site-noise; lebar 375 dan 1280 (satu salinan tiap teks); HTML mode normal dan JVTO_ECOSYSTEM_BASE_URL=http://127.0.0.1:9 sama; matikan feed vulkanik -> section status tidak dirender; tiap id layout aktif muncul di HTML sesuai urutan; judul section di HTML sama persis dengan API ekosistem; section reviews identik dengan HTML live saat ini (bandingkan string demi string).

JANGAN SENTUH
ci.yml, update-volcanic-status.yml (terkunci), public/uploads, fallbackSeo di page.tsx (Sesi 4), kolom/berkas data ekosistem (perubahan teks/data lewat sesi ekosistem), section trust-verification, booking/invoice/login. Jangan bertanya ulang keputusan yang sudah tercatat: kru staf tetap (KTA hanya keanggotaan HPWKI), pendiri "active" sah karena Sprin tanpa tanggal berakhir (sprin-no-end-date-in-force), status gunung api tampil di homepage, urutan section, crew tanpa ulasan, ulasan persis seperti live.

PUSH
Berhenti sebelum push dan laporkan: baris pertama hasil, angka sebelum/sesudah, yang tidak terverifikasi, SATU keputusan. Ekosistem sudah live dengan layout dan teks terbaru, jadi push web boleh setelah persetujuan saya, sesudah git fetch dan gh run list di KEDUA repo tanpa in_progress. Ada commit docs EKO lokal (56f83e5c dan commit handoff) yang sengaja belum di-push: jangan push EKO dari sesi ini dan jangan deploy berdekatan dengan EKO. Setelah deploy web: curl -sI https://javavolcano-touroperator.com , node ..\jvto-ekosistem\scripts\verify-live-parity.mjs , buka homepage di dua lebar.
```

## Changelog
- v1 2026-10-14: dibuat.
