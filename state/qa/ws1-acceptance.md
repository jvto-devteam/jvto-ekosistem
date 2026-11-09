# WS1 acceptance — 2026-11-09

Build lokal: jvto-web `next build` exit 0, 107/107 halaman statis, `next start` :3100 dengan ekosistem lokal (`JVTO_EKOSYSTEM_CONTENT_ROOT=D:/jvto-ekosistem`, API :4178).
Baseline produksi sebelum perubahan: `baseline-2026-11-09/` — `verify:live --sitemap` 334/334 pass; AI visibility live 30/30 prompt, 50/50 needle.

## Defek WS1

| Defek | Sebab terbukti | Perbaikan | Bukti |
|---|---|---|---|
| Navbar: logo menimpa "Travel Guide" | 5 link `xl:gap-8 tracking-wider` lebih lebar dari setengah kontainer | `lg:gap-2 xl:gap-5 lg:text-[11px] tracking-wide` | celah logo↔link sebelum −27…−36 px; sesudah +34 px di 1024/1280/1366/1440/1536 |
| Search modal macet | `isLoadingTours` di deps effect; cleanup membuang respons | ref `toursRequestInFlight`, deps tanpa `isLoadingTours` | modal memuat hasil |
| Search: "Ijen screening" 0 hasil | generator membaca `meta` (tidak ada) → judul = route, ringkasan kosong; filter frasa utuh; browser cache heuristik | generator baca `page`/`seo`; `rankSearch` token-AND berbobot; `max-age=0` | tes 9/9; UI 8/8 query benar di top-3 (lama: 5/8 gagal) |
| Search: tanpa Esc/panah, tanpa role dialog | — | `role=dialog`, Esc, Enter, ArrowUp/Down, label | ArrowDown fokus hasil 1, Esc menutup |
| Instant Book kembali ke PDP dengan `?` | submit GET native sebelum hidrasi (form tanpa `action`) | tombol `disabled` sampai ter-mount | alur terhidrasi → `/checkout?pid=package-SUB-3D2N-002`, payload tersimpan, total IDR 7.140.000 = PDP; berhenti sebelum bayar |
| Bromo 2D1N "medical checkup covered" | `allInclusiveNote` global | `allInclusiveNoteNonIjen`, dipilih oleh `ijenRelevant` | Bromo: teks non-Ijen; Ijen 3D2N: teks Ijen tetap |
| Bromo/non-Ijen: guide list menyebut Ijen, responsibleTeam menyebut physician | teks salin di 4 kontrak; generator tidak bersyarat | scope ke `route`; `responsibleTeam` kondisional | `non-ijen-route-scope.test.mjs` merah di HEAD, hijau sesudah |
| Footer "maximum safety" (prosa ditulis di web) | tile hardcode di `Footer.tsx` | `organization.json siteTrustTiles[]` + loader; frasa masuk `prohibitedWording` | `git grep` = 0 di teks tampil; `prohibited-wording-visible.test.mjs` |
| "Expert Guide" tampil di /why-jvto/our-team (frasa terlarang C7) | label archetype | "Geology & Bromo Route Guide" (spesialisasi tercatat) | tes larangan 70 file, 0 hit |
| Dua angka Trustpilot di PDP (5/5·44 vs 4.7·61) | header widget mengetik "Excellent" + 5★, menghitung subset korpus | header dari profil `review-platforms.json`; subset berlabel "N shown here" | PDP: "4.7 / 5 · 61 reviews" + "44 shown here" |

## Matrix layout & link (1440 / 768 / 390)

17 rute (14 core + 3 PDP): overflow horizontal 0 di ketiga lebar, `<title>` ada, celah navbar 34 px. 62 link internal unik dari main+footer: 0 status ≥400.

## Tes

Ekosistem `test:schema` (incl. 3 tes baru) hijau; `validate:schema` 330/330.
Web: `tsc` 0; `test:tour-audience-fit`, `test:tour-schema`, `test:checkout-pricing`, `test:crew-graph`, `test:tour-booking-terms`, `test:no-new-fallback`, `test:stale`, `test:search-relevance` fail 0; `validate schema` + `validate routes` PASS.

## Catatan

- Hook typecheck/guardrail jvto-web tidak berjalan di sesi ini (CLAUDE_PROJECT_DIR = ekosistem); `tsc` dijalankan manual setiap edit.
- Klik koordinat di panel terskala tidak andal; Instant Book diuji via klik DOM pada tombol submit asli (handler React yang sama).
