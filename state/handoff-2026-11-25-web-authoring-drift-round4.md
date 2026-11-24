# Handoff 2026-11-25: web-authoring-drift round 4 (LIVE di kedua repo)

LIVE: ekosistem 333503a2 (Deploy JVTO Ecosystem sukses: revalidasi + verify live pages lulus; API menyajikan `"pill":"Why JVTO · Hub"` dan `"subNavLabel":"Proof library overview"`), lalu web 0f5595eb ke `live` (run 45513580061 sukses, validate JSON-LD + review pages di dalam deploy lulus). Smoke live 13/13: /why-jvto pill, fileTag, judul FAQ, "Read the difference", aria "Named crew, scroll sideways", alamat footer "Jl. Khairil Anwar No.102 A, Badean", og:site_name; /verify-jvto/legal "Proof library overview" + "Legal &amp; Licenses", "Legal Identity" 0; / og:image:alt "Java Volcano Tour Operator - JVTO". Deploy web sebelumnya (45351618273, 2026-11-24) merah karena 502 sesaat di /why-jvto/reviews/66 dan /68 setelah restart; keduanya 200 saat dicek ulang. Berikutnya: `web-authoring-drift-round5-breadcrumbs.md`.

Hasil: nama merek (og:site_name, nama WebSite/Organization, judul review, footer pencarian, checkout, feed), alamat kantor
(footer, JSON-LD verify-jvto dan history), chrome keenam halaman why-jvto, dan menu verify-jvto sekarang dibaca dari
ekosistem. Tidak ada lagi yang diketik di web; nilai kosong = tidak tampil (G3). 

## Terverifikasi [terukur, 2026-11-25]
- Web: `npx tsc --noEmit -p .` bersih; `npm run test:guards` exit 0 (11 rantai, 0 gagal); `test:stale` 11/11.
- Merah di HEAD (`git archive HEAD src scripts`): `web-authoring-drift.test.ts` 2 dari 3 tes gagal; di working tree 3/3 lulus.
  Tes kelas baru memindai seluruh `src` untuk `siteName: "`, `Khairil Anwar`, `Badean|68214`, dan merek sebagai string utuh;
  RETIRED +79 literal (72 chrome why-jvto, tiap literal diperiksa ada di HEAD dan hilang sekarang).
- Ekosistem: `render:web-content` + `render:llms` exit 0; `test:review-schema` dan `test:schema` exit 0 (76 tes, termasuk
  `why-jvto-chrome.test.mjs` dan `organization-display-fields.test.mjs` yang baru); `validate:schema` 339/339, 0 pelanggaran;
  `check:single-home` 0 baru di semua keluarga.
- Build lokal exit 0, diarahkan ke `server.mjs` ekosistem lokal (:4178). Parity teks tampak + meta + aria + JSON-LD,
  lokal vs produksi, 22 rute (6 why-jvto, 5 verify-jvto, /, /contact, PDP, travel-guide, destinations + 1 destinasi, blog, entity,
  review 62, markets/singapore, kontrol /policy): identik kecuali
  - menu verify-jvto: `Legal Identity` -> `Legal & Licenses` (navLabel halaman tujuan, aturan satu nama per halaman);
  - JSON-LD timeline history: alamat kini `Jl. Khairil Anwar No.102 A` + addressRegion `Jawa Timur` (organization.json,
    sama dengan node Organization ekosistem); hal yang sama di node org fallback /verify-jvto;
  - tanggal 2026-11-16 -> 2026-11-23 di /verify-jvto: data commit bot hash mingguan `34018a08`, bukan perubahan ini.
- Build pertama yang membaca ekosistem PRODUKSI: semua chrome why-jvto hilang. Ini membuktikan urutan push di bawah.
- Review adversarial (3 lensa, 17 temuan, tiap temuan diverifikasi): diperbaiki og:image:alt (`brand - short`), crumb aktif
  verify-jvto dari navLabel, aggregateRating hanya bila node bernama, `<name>` reviews-xml hanya bila merek ada,
  aria-labelledby checkout, `getOrganizationFacts` dibungkus React `cache()`, 2 literal RETIRED tambahan, pola Badean/68214.

## Tidak dikerjakan (dipindah, bukan dibuang)
- `state/fix-ready/web-authoring-drift-round5-breadcrumbs.md` [SIAP]: crumb `Home` (6x) dan `Verify JVTO` (4x) masih diketik.
- Prosa yang memuat nama merek di tengah kalimat di schema fallback (`history-artifacts` timeline description, `verify-jvto` HowTo
  description) dan `DEGRADED_LLMS_TXT` (pemberitahuan saat ekosistem tak terjangkau, memang tidak bisa membaca sumber): bukan
  kelas "nama sebagai nilai", dibiarkan.
- Kode mati, tidak dihapus: `heroCopy` di `src/constants.ts` (tidak diimpor di mana pun). `LegalBadge.tsx` DIHAPUS
  (hanya diimpor di TourDetail, tidak pernah dirender; impornya ikut dihapus).

## Commit (menunggu "ya" pemilik), path eksplisit
Ekosistem (main, ahead 1 = docs ronde 3 yang belum di-push, ikut push ini):
```
git add 1-knowledge-and-evidence-core/organization-identity/organization.json 1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/verify-jvto.source.json 1-knowledge-and-evidence-core/why-jvto/index.source.json 1-knowledge-and-evidence-core/why-jvto/our-story.source.json 1-knowledge-and-evidence-core/why-jvto/the-jvto-difference.source.json 1-knowledge-and-evidence-core/why-jvto/community-standards.source.json 1-knowledge-and-evidence-core/why-jvto/our-team.source.json 1-knowledge-and-evidence-core/why-jvto/reviews.source.json 5-experience-engine/public-website/pages/verify-jvto.website-output.json 5-experience-engine/public-website/pages/why-jvto.website-output.json 5-experience-engine/public-website/pages/why-jvto__our-story.website-output.json 5-experience-engine/public-website/pages/why-jvto__the-jvto-difference.website-output.json 5-experience-engine/public-website/pages/why-jvto__community-standards.website-output.json 5-experience-engine/public-website/pages/why-jvto__our-team.website-output.json 5-experience-engine/public-website/pages/why-jvto__reviews.website-output.json scripts/lib/claim-coverage.mjs scripts/test/why-jvto-chrome.test.mjs scripts/test/organization-display-fields.test.mjs package.json state/fix-ready/web-authoring-drift-round4.md state/fix-ready/web-authoring-drift-round5-breadcrumbs.md state/handoff-2026-11-25-web-authoring-drift-round4.md
git diff --cached --numstat
```
Jangan stage: render timestamp-only dan `uploadDate` (CI me-render ulang), `public/llms.txt` (timestamp), `state/context/families.md`,
`state/explored.md`, `crew-phone-public-api.md`, `web-guards-not-in-ci.*`, `handoff-2026-11-21-konteks-dasar-1.md`, `redesign-validation/`,
`.tmp.driveupload/` (sesi lain).

Web (`feat/nav-followups`, sinkron dengan `origin/live` f07399a0): semua path di `git status` kecuali `.claude/launch.json`,
`.tmp.driveupload/`, `state/handoff-2026-11-16-detox-cleanup.md`. LegalBadge lewat `git rm src/components/website/LegalBadge.tsx`.

## Urutan push WAJIB: ekosistem dulu
Web baru membaca `pageContent.chrome` (6 halaman), `pageContent.subNavLabel` (verify-jvto) dan `address.displayLines`. Bila web tayang
lebih dulu: pill, fileTag, indeks, link, judul FAQ why-jvto hilang; link "Proof library overview" hilang; alamat footer hilang.
Jadi: push ekosistem -> deploy + revalidasi sukses ->
```
curl -s "https://ekosistem.javavolcano-touroperator.com/api/website/page?route=/why-jvto" | grep -o '"pill":"[^"]*"'
curl -s "https://ekosistem.javavolcano-touroperator.com/api/website/page?route=/verify-jvto" | grep -o '"subNavLabel":"[^"]*"'
```
-> baru web ke `live`. Smoke setelah web live: `/why-jvto` berisi "Why JVTO · Hub" dan "Why JVTO: Common Questions"; footer berisi
"Jl. Khairil Anwar No.102 A, Badean"; `/verify-jvto/legal` menu berisi "Proof library overview" dan "Legal &amp; Licenses";
`og:site_name` = "Java Volcano Tour Operator" di `/` dan `/why-jvto`. Skrip parity: scratchpad sesi ini `parity.mjs` (lokal vs produksi).

## Jebakan
- Build lokal yang membaca ekosistem PRODUKSI tidak menunjukkan field baru: arahkan `JVTO_ECOSYSTEM_BASE_URL` dan
  `JVTO_EKOSYSTEM_CONTENT_BASE_URL` ke `server.mjs` lokal.
- `node -e` dengan pencocokan multi-baris gagal diam-diam pada berkas CRLF: normalisasi `\r\n` dulu atau pakai Edit.
- `MSYS_NO_PATHCONV=1` untuk argumen yang diawali `/` di Git Bash (rute diubah jadi path Windows).
