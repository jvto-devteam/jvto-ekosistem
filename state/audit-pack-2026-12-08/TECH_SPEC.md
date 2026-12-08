# TECH_SPEC.md: Cetak Biru Level Kode, Paket Audit Konten 2026-12-08

Notasi: **E** = `/home/user/jvto-ekosistem`, **W** = `/home/user/jvto-web`. `KE` = `E/1-knowledge-and-evidence-core`,
`TG` = `KE/travel-guide`. JSON path di bawah `content.payload` kecuali disebut lain. Baris adalah petunjuk; cari ulang dengan `git grep -n -F` sebelum edit.
Dasar: audit Google Doc `1bBNmEIT…` + verifikasi kode 2026-12-08 (HEAD E `1fd52470`).

## Peta pemilik topik (SSOT), hasil akhir yang dituju
| Topik | Satu-satunya rumah | Halaman lain |
|---|---|---|
| Skrining medis Ijen, SE.35, IHS-SOP-001, SIP dokter | `/travel-guide/ijen-health-screening` | ringkas 1–2 kalimat + tautan |
| Penutupan (cuaca, PVMBG, Rijik) | `/travel-guide/weather-and-closures` (+ `#rijik-monthly-closure`) | idem |
| Keselamatan lapangan, pengawalan polisi ≥18 pax | `/travel-guide/safety-on-tours` (+ `#police-escort-for-groups`) | idem |
| Musim terbaik | `/travel-guide/best-time-to-visit` | idem |
| Pakaian, suhu, kebugaran | `/travel-guide/packing-and-fitness` | idem |
| Alur checkout, Portal, rekening, FOC, titik jemput, WIB/WITA | `/travel-guide/booking-information` | idem |
| Pembatalan, kredit, reschedule, flight disruption, urutan dokumen | `/policy/*` (urutan 5 tingkat di `/policy`) | idem |
| Armada, inklusi mengikat | `/policy/inclusions-exclusions` | idem |
| Dokumen legal, SHA-256, SIP, SPRIN, pers, sejarah | `/verify-jvto/*` | idem |
| Rute, harga, itinerari, hotel | `/tours/*` | idem |
| Geografi, elevasi, status vulkanik, pengalaman | `/destinations/*` | idem |
| Perbandingan JVTO vs operator lain, kru, etika, kisah | `/why-jvto/*` | idem |

---

## WS-0. Snapshot "sebelum" (wajib, sebelum edit apa pun)
**T00.** Tulis `state/qa/tools/audit-pack-snapshot.mjs` (node, tanpa dependensi). Untuk daftar URL di bawah, `fetch` produksi dan simpan ke
`state/qa/audit-pack-2026-12-08-before.json`: `status`, `location` (redirect), `canonical`, `h1`, `<title>`, jumlah kata `<main>`, jumlah node JSON-LD per `@type`,
jumlah `<a href>` ke `/tours/*`, ada/tidaknya string "Six questions", "Tourist Police-Led", "1102230032918".
URL: 6 hub + 5 destinasi + 12 panduan + 5 policy + 5 verify + 4 why-jvto + `/why-jvto/reviews`, `/why-jvto/reviews/page/1,2,24`, 11 profil kru, 17 PDP,
8 path redirect WS-9, 2 permalink ulasan (`/why-jvto/reviews/63`, `/why-jvto/reviews/106`). Tambah `scripts/test/audit-pack-snapshot.test.mjs` (fixture HTML) dan daftarkan ke `test:schema`.
Selesai bila: berkas ada, ≥70 URL, nol `status: null`.

---

## WS-1. Kontradiksi redaksi (E)
**T01. Langkah booking tidak menyuruh WhatsApp lebih dulu.**
- `KE/tours/from-bali.source.json` `pageContent.bookingSteps[0].text` (+ `i18n.id.pageContent.bookingSteps[0]`); `KE/tours/from-surabaya.source.json` idem.
- Sekarang: "WhatsApp +62 822 4478 8833 with your dates, group size, preferred package, and Bali pick-up location." (Surabaya: tanpa lokasi jemput).
- Baru EN: "Choose your package, dates and group size on the JVTO website. WhatsApp +62 822 4478 8833 is for questions only." Bali: tambahkan "Tell us your Bali pick-up location in the booking form." hanya bila formulir memang punya kolom itu (cek `web:src/.../CheckoutInner.tsx`); bila tidak, pakai "...pick-up location when you confirm." Jangan menulis klaim yang tidak ada di checkout.
- ID: padanan; periksa; `node scripts/stamp-i18n-hash.mjs`.
- Dasar: `KE/policies/booking-payment-cancellation.source.json:66` (booking hanya lewat situs) dan `KE/tours/index.source.json:46` (WhatsApp hanya pertanyaan). Konflik pada halaman yang sama.
- Uji: `npm run test:schema`, `npm run check:single-home`, `git grep -n -F "confirmed WhatsApp"` = 0.

**T02. Satu urutan Document Precedence.** Kanonik: `KE/policies/index.source.json` `pageContent.precedence[0..4]`.
- `TG/index.source.json` `sections[5]` id `if-two-documents-disagree` (4 tingkat, 83 kata): DIGANTI kotak rujukan satu kalimat + tautan `/policy` (lihat T22).
- `TG/faq.source.json` `sections[5].blocks[0].items[2]` ("Where can I read the full legal policy?"): tulis ulang menunjuk `/policy` (lihat T25).
- `TG/booking-information.source.json:159` ("vouchers/policies take precedence"): pertahankan bila tidak bertentangan.
- Uji: `check:single-home --cross-family`, `travel-guide-source-shape`.

**T03. Kebijakan booking: stempel peninjauan + reschedule.**
- MOVE-FIRST: `TG/booking-information.source.json` `sections[8]` ("One free reschedule is available if requested 48 hours or more before Day 1", 51 kata) belum ada di `KE/policies/booking-payment-cancellation.source.json`. Tambahkan ke blok `lifetime-package-guarantee` `blocks[0].items`. Narrative claim `POL-BPC-10` menyebut policy sebagai rumahnya.
- Stempel: baris awal `sections[]`: "**Last reviewed:** 2026-08-11" (dari `lastReviewed` sumber). JANGAN "v5" (Q1). Bila `policy-version-claims.test.mjs` hanya membaca `body_md`, tidak perlu ubah tes.
- `KE/policies/index.source.json` `heroStats` "Version 2026-01-17 (v5)" dan `meta.answerFirst` menyatakan hanya privacy & inclusions v5: biarkan; catat ketidakkonsistenan di `fix-ready/policy-version-number.md`.
- Uji: `check:single-home` (family policies, baseline 3 jangan naik), `policy-literals-in-sync`, `payment-policy-parity`.

**T04. Alamat/ulasan basi.** `info@java-tour.com`, "Google 204", Trustpilot 4.5/61: 0 hit di repo. Jangan edit. Verifikasi live di T96 (V1). (Angka "204" adalah id ulasan 204, bukan jumlah.)

---

## WS-2. Hub /policy dan halaman kebijakan (E)
**T05. Dedupe `body_md` hub.** `KE/policies/index.source.json`:
- Hapus dari `payload.body_md`: H2 "Read the Rulebook Before You Book." (H1 berasal dari `pageContent.heroHeading`), daftar 4 kartu (`## Policies`), blok `## Document Precedence`, salinan ganda "issuer & channels" (sisakan satu).
- Pertahankan `pageContent` (policyTiles ×4 termasuk `image-license`, `precedence` ×5). Gerbang web (`web:scripts/audit-ecosystem-visible-content.mjs`, langkah `deploy.yml:89`) membaca `body_md`/`sections`/`faq.items` dan abaikan `pageContent`: hapus dari `body_md` AMAN tanpa ubah web.
- Hapus slash akhir: `/policy/booking-payment-cancellation/` dll. di berkas ini dan `KE/policies/inclusions-exclusions.source.json:56`.
- Supersede catatan keputusan `policy-hub-precedence-shown-twice-until-gate-changes`: sebab pengunci (gerbang web) terbukti tidak terpengaruh. Tulis bukti: `npm run audit:ecosystem-visible-content` hijau di W setelah render lokal.
- Uji: `single-home` policies (tulis ulang baseline bila menyusut, `--write-baseline`), `travel-guide-nav-names`, `policy-literals-in-sync`.

**T06. Cabut Six Questions dan KTA.** `KE/evidence-amplification/governance.json`:
- `travelerQuestionsRoutes` (±baris 62): hapus `/why-jvto/the-jvto-difference`, `/policy/booking-payment-cancellation`, `/policy/inclusions-exclusions`. Sisa 10 rute tetap.
- `OPS-CREW.applicablePages` (±baris 134): hapus `/policy/inclusions-exclusions`. `KE/policies/inclusions-exclusions.source.json` `payload.body_mdClaimIds`: hapus `OPS-CREW` (dan `OPS-CONTACT` bila hanya melayani kartu itu; periksa).
- Regenerasi: `node scripts/generate-evidence-amplification.mjs`; matriks: `node scripts/lib/claim-coverage.mjs --matrix` → `state/qa/core-trust-matrix.md` harus memuat `**90/90**` (`claim-coverage.test.mjs` menegaskan `cells.length === 90`). Bila ada paragraf trust-kritis tak tertutup, jangan hapus: pulihkan rute itu dan tulis `fix-ready`.
- Tes: `evidence-amplification.test.mjs`, `claim-coverage.test.mjs`; W: `claim-evidence.test.ts`.
- Catat supersede: `six-questions-block-stays-on-its-pages` (3 rute), `crew-permanent-proof-from-reviews` (tidak dilanggar: KTA tetap di rumahnya).
- W (opsional kebersihan, W07): `PolicyEcosystemPage.tsx:10,384`, `the-jvto-difference/page.tsx:19,267` tetap aman (render null bila rute tak terdaftar).

---

## WS-3. Klaster /travel-guide (E, lalu W)
**T07. Gabung rijik → weather-and-closures.**
- Target `TG/weather-and-closures.source.json`: tambah `sections[]` id `rijik-monthly-closure` (judul wajib agar `<h2 id>` terbit), letakkan setelah `kawah-ijen--gas-activity-access-rules--closures`.
- Pindahkan dari `TG/rijik-monthly-closure.source.json` (kutip 12 kata + jumlah kata di commit): `sections[0]` intro (112), `[1]` what-is-rijik (94), `[2]` check-your-dates (159), `[4]` rijik-vs-pvmbg (108), `[5]` how-jvto-handles (115). `[3]` why-it-matters (111): ringkas ≤50 kata, simpan bila ada angka/fakta unik yang tidak ada di weather.
- FAQ: tambahkan `faq.payload.items[0]` (75 kata) dan `[1]` (63) ke FAQ weather (4→6 butir).
- Meta weather: hapus `meta.scope.notHere[1]` (menunjuk dirinya); perluas `scope.answers` (harus unik antar halaman); `answerFirst` tetap 40–60 kata; tambah evidence slug `bbksda-surat-edaran-se-1658-ksa-9-2024`.
- Hapus `TG/rijik-monthly-closure.source.json` dan hasil render-nya (render yang menghapus). Perbarui tautan masuk: `TG/best-time-to-visit.source.json meta.scope.notHere[1]` (hapus), `TG/faq.source.json notHere[2]` (hapus), `TG/ijen-health-screening.source.json notHere[0]` (arahkan ke weather), `TG/index.source.json` `sections[3]` baris 70 dan kartu `pageContent.articles` baris 184, `KE/destination-knowledge/ijen-crater.content.json` blok `is-ijen-open-today` `scope.notHere` (±5002) + overlay ID (±5494) (hapus; entri weather sudah ada), `KE/destination-knowledge/ijen-route-profiles.json:43`, `scripts/render-llms-txt.mjs` `PRIORITY_ROUTES` baris 55, `scripts/test/document-citations.test.mjs:17`, `scripts/test/travel-guide-source-shape.test.mjs` (baris REFERENCE + fixture mutasi baris 121–122), `scripts/test/ijen-rim-only-access.test.mjs:65` (ganti `readFileSync` ke weather), `KE/fact-review-and-ownership/content-mapping.md:40`.
- Uji: `travel-guide-source-shape` (files 12→10; baris weather: section ids + `faqItems` 6), `travel-guide-hub`, `travel-guide-nav-names`, `link-graph` (R4: tak boleh ada tautan ke rute pensiun; fragmen dihitung rute dasar), `single-home` travel-guide (baseline 0), `closure-remedy-single-rule` (weather harus memuat "Lifetime Package Credit" dan "refund of the affected component"), `fanout-contract`, `answer-block-claim-refs`.

**T08. Gabung police-escort → safety-on-tours.** Sama dengan T07:
- Target `TG/safety-on-tours.source.json`: `sections[]` id `police-escort-for-groups` (claimIds OPS-POLICE), isi dari `TG/police-escort-for-groups.source.json` `sections[0]` what-is (149), `[1]` how-it-works (105), `[2]` who-qualifies (120). Nomor SPRIN yang ada di `meta.answerFirst` sumber (SPRIN/70/II/HUK.6.6./2024, SPRIN/4954/XI/2020) dibawa ke badan. Tambah tautan `[SPRIN documents](/verify-jvto/police-safety)`.
- `meta.evidenceDocumentSlugs` safety: tambah `sprin-wal-travel-2024-02-12`. Hapus `meta.scope.notHere[3]` (menunjuk dirinya).
- Tautan masuk: `TG/faq.source.json notHere[7]`, `TG/booking-information.source.json notHere[2]`, `TG/index.source.json` `sections[1]` baris 60 + kartu, `KE/credentials-and-public-evidence/verify-jvto-pages/police-safety.source.json:422` (FAQ), `5-experience-engine/contracts/data-exposure-registry.json:198`, `scripts/render-llms-txt.mjs` baris 57, `document-citations.test.mjs`, `travel-guide-source-shape.test.mjs` baris 84.
- `TG/faq.source.json` item 17 (police escort) menaut `/travel-guide/safety-on-tours#police-escort-for-groups`.

**T09. Redirect + indeks.** Catat kedua 301 di `state/redirects-2026-12-08.json` (ikuti `state/redirects-2026-11-26.json`). Tulis `state/audit-pack-2026-12-08/deploy-count.patch`: ubah `deploy-vps.yml` DUA literal (terverifikasi `:179-180`): kondisi `contentRoutes.length !== 55` → `!== 53` DAN pesan "Expected 55 live-aligned CMS routes" → 53 (+ komentar riwayat: 53 pada 2026-12-08, dua panduan digabung). **Pemilik menerapkan patch ini** (gerbang §4.2). Sisi W: T48.
- Supersede di `goals.json decisions[]`: `ia-audit-travel-guide-keeps-eleven-guides`, juga rujukan `travel-guide-pilot-order`; perbarui `state/PRIORITIES.md:133`, `state/context/contract-travel-guide.md:28`, `state/context/families.md:116`.

**T10. Booking-information: potong duplikasi hukum.** `TG/booking-information.source.json`:
| `sections[i]` | id | Verdik |
|---|---|---|
| 0 | lead | KEEP; tambah kotak ringkasan 3 poin (deposit 20% / pembatalan ≥48 jam jadi Lifetime Package Credit / aturan lengkap) menaut `/policy/booking-payment-cancellation`; ubah tautan jadi relatif |
| 1 | how-to-book (201) | KEEP |
| 2 | payment-steps-and-details (300) | KEEP tabel BRI/BCA, Xendit, biaya, tunai di kantor, "never ask card numbers"; 3 paragraf pertama (20%, 14-hari 100%, pelunasan 5d/3d) dilipat ke kotak ringkasan |
| 3 | foc-group-discount-scheme (98) | KEEP |
| 4 | my-booking-portal (109) | KEEP |
| 5 | your-e-voucher--the-booking-reference (86) | KEEP; kalimat precedence ringkas + tautan `/policy` |
| 6 | how-your-crew-meets-you | KEEP (`dataRef` meeting-points, 6 titik jemput) |
| 7 | time-zones-java-and-bali (162) | KEEP (`scripts/verify-live-parity.mjs:207` mensyaratkan "Bali keeps Bali time (WITA, UTC+8), one hour ahead of Java") |
| 8 | amendments-and-reschedules (51) | PINDAH ke policy (T03) lalu HAPUS |
| 9 | cancellation-and-package-credit (187) | HAPUS (seluruh teks, termasuk paragraf flight-disruption lama) |
FAQ `faq.payload.items`: 0–3 KEEP (atau lipat ke kotak); 4 (batal ≥48 jam), 5 (batal <48 jam/no-show) HAPUS; 6 ("Where do I find the binding rules?") HAPUS atau arahkan ke `/policy`.
- Uji: `travel-guide-source-shape` (baris REFERENCE: section ids, `faqItems` 7→3/4), `payment-policy-parity`, `document-citations` (nib, tdup, ahu tetap), `closure-remedy-single-rule`, `scripts/ai-benchmark.questions.json` S3 (rute tetap ada).

**T22. Hub /travel-guide.** `TG/index.source.json`:
- H1: `pageContent.hero.heading` → "East Java Field Guide: Preparation, Health & Logistics" (55 karakter); `hero.accent` substring "Field Guide". Perbarui twin: `meta.title`, `meta.browserTitle`, `seo.title`, `payload.frontmatter.title`/`browserTitle`, `meta.description`, `meta.summary` (menyebut police escort dan Rijik: ganti 10 panduan), `meta.answerFirst` (59 kata; tulis ulang 40–60, tanpa nama dua panduan yang digabung). `meta.lastReviewed` + twin = hari ini.
- Hapus `sections[1]` before-you-book (23), `[2]` health-and-safety (20), `[3]` conditions-and-access (79), `[4]` preparing-to-travel (75): duplikat kartu §04 dan memuat tautan ke dua rute pensiun.
- `sections[5]` if-two-documents-disagree → satu kotak rujukan: "If two documents disagree, the order in the Policy Hub applies." + tautan `/policy` (tanpa daftar tingkat).
- Empat rak: `pageContent.shelves[]` = Before You Go (packing-and-fitness, best-time-to-visit, booking-information, faq), Destination Logistics (mount-bromo-logistics, tumpak-sewu-logistics), Health/Safety/Access (ijen-health-screening, weather-and-closures, safety-on-tours), Quick Reference (faq). Satu slug boleh di satu rak saja; FAQ di "Quick Reference". Setiap rak: `heading`, `slugs[]` (label dari `meta.navLabel` panduan, bukan diketik).
- `pageContent.articles` hapus kartu rijik & police; `heroStats` "Guide articles" → 9. Hapus `headings.official` bila bagian `sections[]` kosong; `visible.official` sesuai.
- Uji: `travel-guide-hub` (setiap kunci `headings`; articles = sumber panduan; jumlah), `travel-guide-source-shape` (baris `index`), `meta-length`, `document-citations`, `single-home`.

**T23. Batas packing / best-time / weather.**
- `TG/packing-and-fitness.source.json`: hapus teks musim terbaik (hanya FAQ[1] "rain protection in wet season" dan kalimat musim di `answerFirst`/`sections[1]`/`[2]`); suhu Bromo 5–15°C dan bibir Ijen 10–15°C TETAP di sini sebagai rumah suhu pakaian; halaman lain menaut.
- Konflik fakta: best-time "5–8°C Jul–Agu" vs packing "10–15°C" untuk bibir Ijen: TIDAK diedit (Q6). Tulis `state/fix-ready/ijen-rim-temperature-conflict.md` dengan kedua sumber.
- `best-time-to-visit` = rumah musim; `weather-and-closures` = penutupan & rencana B. Pasangan tumpang tindih (best-time `per-destination` Bromo/Ijen/Tumpak ↔ weather `mount-bromo--closures--seasonal-patterns` 141 kata, paragraf "Blue Fire visibility", `tumpak-sewu--madakaripura--rainfall--canyon-conditions`; FAQ best-time[3] hujan & [6] Desember ↔ FAQ weather "bad weather", "blue fire guarantee"): sisakan satu rumah per topik; di sisi lain 1 kalimat + tautan. Kasada: rumah = best-time; weather menaut.
- Uji: `check:single-home` travel-guide (0), `travel-guide-source-shape`.

**T25. /travel-guide/faq (20 Q&A).** `TG/faq.source.json` `sections[s].blocks[0].items[j]`: tiap jawaban 2–3 kalimat answer-first + satu tautan markdown ke rumahnya; tidak ada angka baru. Peta: 1(0.0)→`/why-jvto/the-jvto-difference`; 2(0.1, 103 kata)→`/policy/inclusions-exclusions`; 3(0.2) keep→booking-information; 4,5(0.3,0.4)→`/policy/booking-payment-cancellation`; 6,7(1.0,1.1)→ijen-health-screening; 8,10(1.2,1.4)→safety-on-tours; 9(1.3)→packing-and-fitness; 11,13(2.0,2.2)→weather-and-closures; 12(2.1)→weather atau best-time; 14,15(3.0,3.1)→packing-and-fitness; 16(4.0)→`/isic/student-package`; 17(4.1)→`/travel-guide/safety-on-tours#police-escort-for-groups`; 18(5.0)→`/contact`; 19(5.1) keep→booking-information; 20(5.2)→`/policy` (urutan 5 tingkat). Pertahankan id section (tes menyebut "students-groups-police-escort").
- Kewajiban: setiap jawaban memuat kembali fakta terkunci yang relevan (skrining wajib semua tamu; Lifetime Package Credit; tanpa masa berlaku surat sehat). Hapus `meta.scope.notHere[2]` dan `[7]`.
- Uji: `faq-items.test`, `closure-remedy-single-rule`, `payment-policy-parity`, `prohibited-wording-visible`, `single-home`, `ymyl-language` (lewat `npm run test:ymyl`).

---

## WS-4. Klaster /why-jvto dan /verify-jvto (E, lalu W)
**T26. Hub /why-jvto.** `KE/why-jvto/index.source.json`:
- Hapus section `proof-locker` (4 dokumen: nib `FA20DDE3…`, sprin `03C8578D…`, screening `C52194BB…`, hpwki-kta `CA1FB1A4…`) dan `pageIndex` `#proof`. MOVE-FIRST: pastikan `/verify-jvto` memuat keempat dokumen dengan hash penuh (`KE/credentials-and-public-evidence/verify-jvto-pages/*.source.json` dan `evidence-registry.output.json`); bila ada yang hilang, tambahkan dari registry sebelum menghapus.
- `press-evidence` dan `trust-stack`: pertahankan (Q4).
- Skor ulasan: pakai token `{TRUSTPILOT_RATING}`, `{TRUSTPILOT_COUNT}`, `{GOOGLE_RATING}`, `{GOOGLE_REVIEW_COUNT}`, `{TRIPADVISOR_*}` (`W:src/lib/publicContent/liveNumbers.ts`); tidak ada angka ketik (`no-hand-typed-live-numbers.test.mjs`).
- Teks tautan keliru `/why-jvto/ijen-health-screening`: 0 hit di kedua repo; periksa alt/aria kartu "Health Screening" dan HTML live di T96; jangan mengedit tanpa bukti.
- Uji: `why-jvto-chrome.test.mjs`, `single-home` why-jvto (baseline 1 kunci `d8ef49b000`; tulis ulang bila hilang), `document-citations`, `our-team-hub`.

**T27. /why-jvto/the-jvto-difference jadi halaman perbandingan.** `KE/why-jvto/the-jvto-difference.source.json`:
- `[0]` police-led (91 kata, hash `179b061a…`, `03c8578d…`): hapus `body_md`, ganti 1–2 kalimat + `/verify-jvto/police-safety`. `[1]` armada (103) → `/policy/inclusions-exclusions`. `[2]` inklusi (118) → idem. `[3]` skrining (118) → ijen-health-screening. `[5]` plan-B (97) → weather-and-closures + policy. `[4]` lisensi (79) → `/verify-jvto/legal`.
- Pertahankan klaim unik: satu-satunya operator East Java dipimpin Polisi Pariwisata aktif (sumber: `trust-claims.json` C-id terkait); "A shared group runs on the slowest member's timing…"; tautan blog `why-not-unlicensed-ijen-operator`. Tambahkan tabel HTML perbandingan JVTO vs operator tak berlisensi vs tur bersama (kontrol privat, kru tetap vs freelancer, rencana B tertulis, all-inclusive tanpa pungutan lokal): setiap sel dari klaim yang sudah ada di sumber (`narrative-claims.json`), bukan kalimat baru.
- Tetap simpan slug dokumen untuk `document-citations` (sip-dr-ahmad-irwandanu-2026, sprin-polpar, hpwki-approval).

**T28. our-story.** `KE/why-jvto/our-story.source.json`: `[3]` the-evidence-chain-3 (75) dan FAQ[2] ("Where can I see the historical artifacts?") menaut `/verify-jvto/history-artifacts` dan `/verify-jvto/press-recognition`; tidak mengulang ISBN/halaman 287 lebih dari satu kali (rumah: press-recognition).

**T29. community-standards (E sisi sumber).** Tidak ada ringkasan policy di sumber; semuanya dirender web (W06). Sisi E: tidak ada edit, kecuali judul `[0]` tidak berubah. `[3]` what-we-don't-do (134) mengulang keselamatan pembayaran: potong ke fakta etika; tautan ke `/policy/booking-payment-cancellation` untuk aturan bayar.

**T30. verify-jvto: landasan HTML polos tiap dokumen.**
- Sumber data: `evidence-registry.output.json` (`contentHash` ada di semua rekaman). Tabel per dokumen: nomor, penerbit, tanggal terbit, ruang lingkup, SHA-256, tautan verifikasi publik. Halaman: `legal` (tambah tabel per dokumen di samping `forensicAnchors`), `police-safety` (kolom penerbit/nomor/verifikasi di `docsTable`), `press-recognition` (kolom hash), `history-artifacts` (tabel arsip: ID snapshot, tanggal, URL arsip).
- Celah registry (JANGAN mengarang): nomor hilang: `sprin-polpar`, `sprin-wal-travel-2024-02-12`; tanggal hilang: `hpwki-approval`, `sprin-polpar`; URL verifikasi hilang: tdup, sprin-polpar, sprin-wal-travel-2024-02-12, bbksda-se-1658, se-2047, sip-dr-ahmad-irwandanu-2026, ahu-ptjvr-2023, npwp-ptjvr; pers tanpa penerbit/nomor/tanggal; "ruang lingkup" tidak tersimpan di mana pun. Isi dari sumber yang sudah ada di berkas halaman verify (mis. teks di `legal.source.json`); bila tidak ada → slot `null` + butir backlog `state/goals.json` `backlog[]` (id `verify-registry-gap-<slug>`), sel kosong dirender tanpa placeholder (G3).
- Render: W06. `legal-hash-table.test`, `verify-pages-evidence.test`, `sha256-guard.test`, `hash-extension-pairing.test`, `corroboration-ledger.test` harus tetap hijau.

---

## WS-5. Ulasan → halaman paket (opsi 3)
Fakta terverifikasi: corpus 269 rekaman (11 halaman arsip × 25); 165 punya `packageSlug`+`packageName`, 104 tidak; `packageName` = `name` kontrak (10 slug dicek). Kartu arsip sudah menaut ke PDP dengan nama tur (`web: reviews/page/[n]/page.tsx:383,413-417`). Tidak ada PDP yang kehilangan tautan; halaman penaut turun 165→11, anchor generik "View Tour Details →" → nama tur.
| PDP | Ulasan bertaut | Halaman arsip |
|---|---|---|
| from-surabaya/ijen-bromo-madakaripura-3d2n | 85 | 8 |
| from-surabaya/ijen-papuma-tumpak-sewu-bromo-4d3n | 28 | 7 |
| from-surabaya/bromo-madakaripura-ijen-3d2n | 16 | 5 |
| from-surabaya/ijen-bromo-madakaripura-4d3n | 15 | 4 |
| from-surabaya/tumpak-sewu-bromo-ijen-4d3n | 9 | 3 |
| from-surabaya/ijen-papuma-tumpak-sewu-bromo-5d4n | 5 | 5 |
| from-bali/bromo-ijen-3d2n | 4 | 3 |
| bromo-1d1n, ijen-2d1n, from-bali/ijen-papuma-tumpak-sewu-bromo-4d3n | 1 | 1 |
| 7 PDP lain | 0 | 0 |

**T31 (W05).** Kerjakan yang masih kurang:
1. Pindahkan `packageHref` ke `W:src/lib/reviews/reviewArchive.ts` dan pakai di arsip, hub, kru.
2. Kartu hub `reviews/page.tsx:289-290`: teruskan `packageSlug`/`packageName` dan tampilkan tautan PDP dengan `packageName`.
3. Kartu arsip: `prefetch={false}` (sama dengan `TourGuestReviews`). Jangan menambah teks berawalan; label hanya dari `pc.permalink.labels` (ekosistem).
4. Kartu kru `our-team/[slug]/page.tsx:420-421`: pastikan teks tautan = `r.package.name`.
5. Tes: tambah di `scripts/web-authoring-drift.test.ts` pemeriksaan bahwa komponen arsip tidak mengetik nama tur; di `scripts/validate-review-detail-pages.mjs` periksa kartu ber-slug memuat `href="/<packageSlug>"`; JANGAN bergantung pada `review-page-layer.test.ts` (menguji `buildReviewPageNode` yang tidak punya pemanggil).
6. Ukuran: sebelum/sesudah, hitung dari HTML produksi: tautan internal ke tiap PDP dari `/why-jvto/reviews/page/*` + hub + profil kru; tulis ke `state/qa/audit-pack-2026-12-08-review-links.json`.
7. Kendala: tidak ada `aggregateRating` di hub; jangan menjumlahkan platform; jangan menyimpulkan atribusi baru untuk 104 ulasan tanpa slug (aturan atribusi: tepat satu produk cocok + catat `packageAttribution`). 7 PDP tanpa ulasan → butir backlog `pdp-zero-reviews-<slug>`, bukan klaim.
8. Catatan: `packageAttribution` TIDAK dibaca web dan tidak dipakai sebagai anchor.

---

## WS-6. Strip kepercayaan global (E data, W render)
**T32 (E).** `KE/organization-identity/organization.json`: tambah `siteTrustStrip` = `{ text, href: "/verify-jvto" }` dengan teks ringkas tanpa nomor registrasi (mis. nama tiga fakta: Tourist Police-Led, Licensed Operator, Bondowoso Office, dari label tile yang ada); tambah `compact` opsional per `siteTrustTiles[]`. JANGAN ubah `siteTrustTiles[id=police].label` ("Tourist Police-Led") dan field lain. Tes `tourist-police-term-locked.test.mjs:16`, `scripts/external-parity.mjs:72-74` harus hijau; tambah asersi bahwa strip memuat istilah itu.
**T33 (W04).**
- `W:src/components/website/Footer.tsx:86-101`: kisi 3 ubin penuh → bila rute termasuk `{/verify-jvto/*, /contact}` tampilkan 3 ubin penuh; selain itu satu strip dari `siteTrustStrip`. Hindari pembacaan pathname di layout server `(website)/layout.tsx:117` (membuat halaman dinamis): jadikan `Footer` menerima prop `variant`, ditentukan oleh pulau klien kecil atau, lebih baik, oleh halaman verify yang menyuntikkan ubin penuh sendiri (`verify-jvto/page.tsx`, `legal`, `police-safety`) dan `contact`.
- Navbar `Navbar.tsx:370,374,559`: ketik tangan → baca dari ekosistem (`siteTrustStrip`/tile `compact`); hapus sufiks "(No. 1102230032918)" pada rute non-legal. Nomor tetap di `verify-jvto/legal/page.tsx:35,44`, `verify-jvto/page.tsx:632,637`, `constants.ts:7-8`.
- Tes: `web-authoring-drift.test.ts`: tambah `Khairil|1102230032918|Tourist Police-Led` terlarang di `Navbar.tsx` dan `Footer.tsx` (tes saat ini mengunci nomor di 2 berkas legal, baris 40/60: jangan hapus). `home-no-handwritten-copy.test.ts` tidak berubah.
- Urutan: E deploy dulu (field baru), web menangani field kosong dengan fallback ke perilaku lama selama E belum live (tidak mengubah field lama).

---

## WS-7. Schema
**T34 (E). Stub TouristTrip arsip tanpa `Product`.** `scripts/lib/review-schema/build-review-nodes.mjs:77` `buildReviewTripStub`: tipe `["TouristTrip","Product"]` → `"TouristTrip"`. Cek `W:.../reviews/page/[n]/page.tsx:~205`, `scripts/test/review-schema/build-review-nodes.test.mjs`.
**T35 (E+W). Review bukan lagi menunjuk Person.** (Q3)
- E: `build-review-nodes.mjs:54` `resolveItemReviewed`: bila review punya `packageSlug` → stub TouristTrip paket; bila tidak → tidak ada node Review di JSON-LD (teks ulasan tetap di HTML). `scripts/lib/build-person.mjs:136` `crewReviewNodes` dan pemakaiannya `scripts/render-web-content-sources.mjs:435`: hapus Review node di halaman profil kru; hitung ulang/hapus `interactionStatistic.userInteractionCount` (±baris 222–228). `scripts/lib/crew-review-tokens.mjs` ("N reviews name X") harus tidak bergantung pada `crewReviewNodes`.
- W: `src/lib/schemas/buildTeamSchemas.ts:63` `buildCrewPersonNode`, `:114` `buildTeamProfileSchema` (review bersarang ±124–160); `buildVerifySchemas.ts:179 buildReviewCrewMentions`; `globalEntityNodes.ts:253`; `reviewLinker.ts`.
- Tes diubah: E `crew-profile-graph.test.mjs:43-47`, `our-team-hub.test.mjs:72-75`, `review-archive.test.mjs`, `schema-size-budget.test.mjs`, `schema-types-index.test.mjs`, `validate-schema.test.mjs`; W `scripts/crew-graph.test.ts:70,109-110`, `global-entity-nodes.test.ts:133-174`. Tambah gate baru: tidak ada `Review` dengan `itemReviewed @type Person` di `json-ld/pages/*.schema-output.json` (tes menyuntik cacat).
- Dampak bukti: teks ulasan, nama kru, `crewCodes` tetap tampil dan `Person.knowsAbout`/`hasCredential` tetap; hanya node Review ber-Person yang hilang.
**T36 (W). history-artifacts bukan Event.** `W:src/app/(website)/verify-jvto/history-artifacts/page.tsx` ±67, 90, 108, 122, 136: 5 node `Event` (`#event-2015-booking`, `#event-2018-stefan-loose`, `#event-2021-detik`, `#event-2023-tdup`, `#event-today-active`) → `@type: "CreativeWork"`, `@id` diganti `#milestone-*`; hapus `startDate`, `location`, `organizer`, `eventStatus`, `eventAttendanceMode`; tanggal ke `dateCreated`/`temporalCoverage`; nilai tetap cocok teks yang tampil. Bungkus dalam `ItemList` kronologi. Tes: `validate:jsonld-schema`, `schema-vocab-baseline.json`, `route-schema-contract`, `verify-jvto.test`.
**T37 (E+W). `acquireLicensePage`.** Pra-cek keputusan `pdp-hero-image-rights`. `scripts/lib/image-rights.mjs:25` dan `W:src/lib/.../imageRights.ts:56`: `…/contact` → `https://javavolcano-touroperator.com/policy/image-license`. Kedua nilai harus identik (`image-rights-gate.test.mjs`). Cek ImageObject yang belum punya lima bidang (mis. `policy`, `markets__singapore`, `travel-guide__rijik-monthly-closure`; yang terakhir dihapus T07): daftar di laporan, perbaiki di builder bila sumber foto punya `creator`.
**T38. BreadcrumbList, creator string, rating Organization, safety-on-tours Review:** sudah beres/tidak ada di kode; hanya diverifikasi live (T96). `Breadcrumbs.tsx:23` placeholder `https://jvto.example.com` = kode mati; biarkan kecuali pemilik minta.

---

## WS-8. Pilar destinasi dan halaman paket (E, W)
Prinsip: blok dan id TIDAK dihapus (FAQPage/hasPart mengikuti `answerBlocks`; delapan tema G6; `i18n-locked-facts`; `answer-block-fd-workstream-closed`: jangan menulis ulang `answer` demi skor). Yang dipangkas: `body_md` yang menyalin rumah topik lain. Aturan tiap blok CONDENSE: `body_md` ≤ 40 kata + tautan `notHere`/`queryOwner`; `answer` tidak diubah kecuali MOVE-FIRST. Setiap tautan rumah wajib ada di `body_md` (`fanout-contract`).

**T39. `KE/destination-knowledge/ijen-crater.content.json` (22 blok; file 207 KB).**
| # | id | Verdik | Tindakan |
|---|---|---|---|
| 0 | is-ijen-open-today | KEEP jawaban | MOVE-FIRST: kalimat `ops/volcanic-status.json` dan baris "02:00 to 12:00 WIB" (tak ada di panduan mana pun) → pertahankan di blok ini (rumah = pilar); tabel dipangkas jadi tautan ke weather-and-closures dan Rijik |
| 1 | health-certificate-mandatory | CONDENSE | MOVE-FIRST: baris SE.1658 ("reopened 8 September 2024"; tanggal itu belum ada di rumah) dan "JVTO holds no copy of SE.35, no hash" → tambahkan ke `TG/ijen-health-screening.source.json` dulu; lalu `body_md` ≤40 kata + tautan |
| 2 | health-screening-how | CONDENSE | tidak ada konten unik |
| 3 | blue-fire-when | KEEP | — |
| 4 | crater-floor-closed | KEEP | kalimat tiket TWA dikunci (`ijen-rim-only-access.test.mjs`); anchor `operationalCard` |
| 5 | gas-mask | KEEP | — |
| 6 | height-location | KEEP | tabel 1 |
| 7 | hike-difficulty | KEEP | tabel 2 |
| 8 | who-can-hike-age | KEEP | "at least 10" terkunci; pangkas butir |
| 9 | is-ijen-dangerous | CONDENSE | tabel risiko menyalin guide skrining & safety; sisakan 3 baris penunjuk; `ijen-incidents.test.mjs` membaca blok ini via id |
| 10 | best-time | KEEP | tabel 3 (kering/basah Ijen) |
| 11 | how-cold-what-to-bring | CONDENSE | MOVE-FIRST: "UV index 8 to 11" dan "headlamp, bring your own as backup" → `TG/packing-and-fitness.source.json`; lalu 3 baris + tautan; tabel 4 dipangkas |
| 12 | from-bali | KEEP singkat | potong daftar 4 tautan; ferry Gilimanuk–Ketapang tetap |
| 13 | from-surabaya | KEEP singkat | potong daftar 9 tautan |
| 14 | who-operates | KEEP jawaban | tabel 6 baris lisensi → tautan `/verify-jvto/legal`, `/verify-jvto/police-safety` (8 claimRefs tetap) |
| 15 | field-crew | CONDENSE | tabel KTA 11 baris menyalin profil kru → tautan `/why-jvto/our-team` |
| 16 | reviews | CONDENSE | 1 kalimat + tautan arsip |
| 17 | miners | KEEP | "200–300 penambang" dan penutupan Hutan Mati tidak boleh kembali |
| 18 | culture-nature | KEEP | — |
| 19 | crater-lake | KEEP | tanpa `body_md` |
| 20 | private-or-shared | CONDENSE | daftar inklusi → `/policy/inclusions-exclusions` |
| 21 | closure-plan-b | CONDENSE | Lifetime Package Credit ada di dua halaman rumah; Rijik reorder di weather |
- Id yang dikunci tes dan tidak boleh berubah: lihat `scripts/test/i18n-locked-facts.test.mjs` (health-certificate-mandatory, health-screening-how, gas-mask, who-can-hike-age, is-ijen-dangerous, how-cold-what-to-bring tetap grup `health-safety`); `answer-block-claim-refs.test.mjs` (`NO_CLAIM`: height-location, best-time, how-cold-what-to-bring, miners, culture-nature: bila blok mendapat `claimRefs`, keluarkan dari daftar; bila CONDENSE menghapus refs blok lain, tes gagal: pertahankan refs).
- Kartu lain di berkas: `health_certificate_coordination` (duplikat blok 1) → biarkan satu; `why_jvto_tiles`, `inclusions`: pangkas bila menyalin policy. `operationalCard` (3 persyaratan, anchor ke blok 1, 4, 8) tetap.
- Overlay: setiap perubahan EN di `body_md` → tulis ulang `i18n.id.answerBlocks[i].body_md`, periksa fakta terkunci (SE.35, SE.1658, Lifetime Package Credit satu-satu, tanpa masa berlaku, tanpa kerangka bersyarat), baru `stamp-i18n-hash.mjs`.
- Verifikasi: `generate-destination-schema.test.mjs` (FAQPage & hasPart = 22), `fanout-coverage.json` 8 tema tetap terpetakan (`check-schema-parity.mjs`), `answer-block-claim-refs`, `fanout-contract`, `single-home` destinations + cross-family (0), `ijen-incidents`, `ijen-rim-only-access`. `lastReviewed` + `freshness.lastSignificantChange` = hari ini. Hero web sudah `priority`+`fetchPriority="high"`; LCP 2,6 dtk diukur ulang setelah pemangkasan (V2), bukan diubah.

**T40. Empat pilar lain.** Aturan sama; kandidat (verifikasi per blok dengan `queryOwner`/`notHere`):
| Pilar | Blok | CONDENSE ke |
|---|---|---|
| mount-bromo (22) | bromo-health-certificate, who-operates (7 refs), field-crew, reviews, from-surabaya, from-bali, tickets-park, closures-kasada-fire | ijen-health-screening, `/verify-jvto/*`, `/why-jvto/our-team`, arsip ulasan, `/tours/from-*`, weather-and-closures |
| tumpak-sewu-waterfall (20) | entrance-fees (3 refs), rain-closure, who-operates (6), field-crew, reviews, from-* | `/policy/inclusions-exclusions`, weather-and-closures, … |
| madakaripura-waterfall (20; `lastReviewed` 2026-07-15) | health-screening, rain-closure, best-time, what-to-wear (semuanya `queryOwner` bukan halaman ini), from-*, who-operates, field-crew, reviews | panduan pemilik masing-masing |
| papuma-beach (19) | fees-private (4 refs), who-operates, field-crew, reviews, from-* | policy, verify, kru, arsip, tours |
Syarat sama dengan T39 (id tetap, refs tetap, overlay ID, stamp, `NO_CLAIM`).

**T41. Hub /destinations.** `meta.description` sudah ada (audit keliru). Kerjakan: (a) H1 dari web (`W:src/components/website/DestinationsHub.tsx:62` "Five destinations." + "One operator.") dipindah ke sumber `KE/destinations/index.source.json` `pageContent.hero.heading` = "East Java Volcanoes & Waterfalls: 5 Sites on One Private Circuit"; web membaca field itu dengan fallback ke teks lama bila kosong; (b) tambah `ItemList` (5 destinasi, `@id` ke `#attraction`/halaman) pada graf hub: lacak generator (`git grep -n "CollectionPage" scripts/`), tambah node, tes `schema-types-index.test.mjs`, `route-schema-contract.test.mjs`; (c) `meta.lastReviewed` + twin: `meta.lastReviewed` 2026-08-06 vs `content.payload.lastReviewed` 2026-08-07 sudah tidak sinkron → samakan ke hari ini.

**T42. Halaman paket (PDP).**
- Pasangan 3D2N: sudah dibedakan (`P1-3D2N-TWINS` DONE; judul "…Overland from Surabaya to Bali" vs "…Discovery from Surabaya", lead "One-way" vs "Round-trip"); tidak ada tugas. Verifikasi live saja.
- Bukti SHA-256/SIP di PDP = kartu `ijenSafetyEvidence` (`KE/tours/tour-detail-copy.json`, 3 evidenceIds) di samping Mandatory Requirements: DIIZINKAN keputusan `tour-page-ijen-screening-one-home`; JANGAN dihapus. Prosa pendek di kontrak (`inclusions[3]`, `itineraryDays[0].activities[4]`, `answerFirst`, `faqs[4]`, `journeyResponsibility.stages[2]`) tetap.
- **Kapsul rujukan dekat tombol Checkout** (belum ada; hanya "View Cancellation Policy" `TourDetail.tsx:1960–1976`): E: `KE/tours/tour-detail-copy.json` tambah `referenceCapsule` = `{ items: [{label, href}] }` untuk (1) `/verify-jvto` (lisensi & otoritas polisi), (2) `/travel-guide/ijen-health-screening` (hanya kontrak rute Ijen: pakai field kontrak yang sudah menandai rute Ijen, mis. `ijenScreeningStep`), (3) `/policy/booking-payment-cancellation`. Teks label ≤6 kata, tanpa angka. W10: render di `TourDetail.tsx` dekat tombol, hanya bila data ada. Semua 17 PDP `lastReviewed` = hari ini (output PDP berubah). Tes: `audit:tours`, `test:tour-family:ci`, `tour-contract-single-home`.
- Perbaikan `<img>`: `TourDetail.tsx` ±786, 1244, 1307, 2097 tambah `loading="lazy" decoding="async"` (hero 619–627 jangan disentuh). Ukur TBT/LCP (V2); tidak ada klaim perbaikan tanpa angka.

---

## WS-9. Redirect dan URL lama (W)
Pola: `W:src/middleware.ts` `redirectMap` (301 persis, ±219-277), aturan prefix (±288-307), `goneUrls`; `W:next.config.ts` `redirects()` (permanent=308; untuk 301 gunakan `statusCode: 301`). `next.config` dijalankan lebih dulu.
| Dari | Ke | Tempat |
|---|---|---|
| `/travel-guide/rijik-monthly-closure` | `/travel-guide/weather-and-closures#rijik-monthly-closure` | next.config `statusCode: 301` |
| `/travel-guide/police-escort-for-groups` | `/travel-guide/safety-on-tours#police-escort-for-groups` | next.config `statusCode: 301` |
| `/policy/return`, `/policy/booking-cancellation` | `/policy/booking-payment-cancellation` | `redirectMap` |
| `/destinations/madakaripura` | `/destinations/madakaripura-waterfall` | `redirectMap` (dekat bromo/ijen/tumpak-sewu ±231-241) |
| `/public/destinations/mount-ijen` | `/destinations/ijen-crater` | `redirectMap` |
| `/why-jvto/trust` | `/verify-jvto` | next.config (dekat `/trust` ±281) |
| `/why-jvto/entity` | `/entity` | next.config |
| `/tours/from-surabaya/2d1n` | `/tours/from-surabaya` | `redirectMap` |
| `/experiences/*` (selain 4 path `goneUrls`) | `/tours` | aturan prefix |
| `/travel-guide/bromo-vs-ijen-comparison` | `/travel-guide` | `redirectMap` (rekomendasi approval-list B1) |
| `/travel-guide/finish-in-bali` | `/tours/from-surabaya` | `redirectMap` |
- JANGAN: redirect `/entity`; sentuh `/id/*`; ubah `/packages/*` (sudah). Tidak ada yang berubah untuk `/privacy-policy`, `/trust`, `/blog/2026-06-11-…`, short-slug destinasi (sudah).
- Tes: `npm run test:redirects` (tambah baris fixture; tambah tes yang membaca peta, karena belum ada), `npm run test:routes`, `validate-public-route-contract`.
**T48 (W02).** Dampak penghapusan 2 rute di W: `src/app/(website)/travel-guide/sidebar.tsx:40-41` (hapus kunci `ShieldAlert`/`CalendarX` + impor), `src/lib/routes/publicRouteContract.ts:230-231` (+ komentar "12/12"), `scripts/travel-guide-routes.test.ts` (`:34`, `GUIDES.length === 11` → 9, `:131` slug lama), `scripts/validate-public-route-contract.mjs` `SOURCE_FLOORS.guideRoutes` 11→9, `scripts/eeat-alias-drift.test.ts:65` `>= 12` → `>= 10`, `scripts/typed-text.allow.json` ("11 guides"), `src/app/sitemap.ts:25` komentar; opsional hapus `public/assets/img/og/{rijik-monthly-closure,police-escort-for-groups}.webp` dan entri `state/asset-manifest/tours-general.json` (~9501, 9511, 9567).
**T49 (W03).** `src/app/(website)/travel-guide/page.tsx:464-503`: render rak (`pageContent.shelves`); hapus pita "Official guide text" bila `sections[]` kosong; tipe `HubContent` diperluas; tidak ada teks baru diketik.
**T50 (W06b).** `community-standards/page.tsx`: hapus `policyBlock`, `policyPages`, `policyRows`, pencarian `writtenRules` (id `written-rules-before-booking-1` tidak ada); sisakan satu tautan `/policy`; JANGAN ubah label literal yang dikunci `web-authoring-drift.test.ts:128-135`. `why-jvto/page.tsx:27,522`: hapus impor dan panggilan mati `TravelerQuestions` serta `id="proof"` band; `PolicyEcosystemPage.tsx:384` dan `the-jvto-difference/page.tsx:267`: biarkan atau hapus panggilan (render null).
**T51 (W06c).** Render tabel landasan verify (T30) pada `verify-jvto/{page,legal,police-safety,press-recognition,history-artifacts}/page.tsx`: kolom hanya bila ≥1 baris berdata; sel null kosong.

---

## WS-10. Verifikasi live tanpa edit
**T96 (V1).** Setelah tiap deploy: `curl` (`^HTTP/` + `location:` + `canonical`), `npm run verify:live-parity` (E), `npm run verify:live` (W); periksa: `info@java-tour.com` nihil; `/travel-guide/safety-on-tours` dan `/tumpak-sewu-logistics` 200 (durasi 0,65 dtk tidak terlihat dari kode: tidak ada redirect/JS penyebab; ukur lewat GA4 setelah ≥14 hari); "confirmed WhatsApp" nihil; skor ulasan = token; teks tautan salah label nihil.
**T97 (V2).** PageSpeed API mobile 11 URL audit sebelum dan sesudah (TBT/LCP/Speed Index); simpan `state/qa/audit-pack-2026-12-08-cwv.json`.

## WS-11. Di luar repo (agen hanya menulis daftar; pemilik mengerjakan)
| ID | Tindakan | Tempat |
|---|---|---|
| O1 | Cabut Key Event dari `page_view`, `view_package`, `click_private_tours`, `click_package`; jadikan `form_submit` Key Event | GA4 Admin |
| O2 | `purchase` 1× per `transaction_id` pada pembayaran terkonfirmasi; blok `/my-booking/*` (runbook `state/purchase-recon/2026-11-29.json` `fixChecklist`) | GTM `GTM-N9P3BLBK` |
| O3 | Ganti URL iklan `/tour-from-*` dan `mail.*`, cabut `utm_medium=organic`, negative keywords (bromotenggersemeru, bookingbromo, istilah generik) | Google Ads |
| O4 | `help.*`/`mail.*`: redirect domain-level atau matikan (`STATUS.yaml` `GOOGLE_ADS_AIMAX_MAIL_SUBDOMAIN_LEAK`) | DNS/Hostinger |
| O5 | Akses GSC untuk service account (OD2) | Search Console |
| O6 | Terapkan `deploy-count.patch` (55→53 pada kondisi DAN pesan) pada PR ekosistem | `.github/workflows/deploy-vps.yml` |

## Peta ke tindak lanjut audit yang SUDAH selesai (tidak ada tugas, hanya diverifikasi di T96)
Flight disruption (policy = guide); transfer kredit "once"; image-license tile; hub policy punya 4 kartu; BreadcrumbList; ImageObject creator (433/433); rating Organization; noindex ulasan (permalink 308); `/id/*` (dipertahankan); judul 3D2N kembar; blog skrining 301 (P1-BBKSDA-HOME diukur ≥2026-12-24); 8 URL redirect sudah ada (`/tour-from-*`, `/packages/*`, `/destinations/bromo|ijen|tumpak-sewu`, `/privacy-policy`, `/why-jvto/proof-transparency`, `/trust`, blog).
