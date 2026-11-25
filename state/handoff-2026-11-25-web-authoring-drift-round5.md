# Handoff 2026-11-25: web-authoring-drift round 5, breadcrumbs (LIVE di kedua repo)

LIVE: ekosistem c1a8f2c8 (run 45516521712 sukses: revalidasi + verify live pages lulus; API menyajikan `"crumbLabel":"Verify JVTO"`, `"homeLabel":"Home"`), lalu web a3afd5c4 ke `live` (run 45516851556 sukses). Smoke live 6/6: kelima halaman verify-jvto `[/]Home › [/verify-jvto]Verify JVTO › <navLabel>` (hub: `[/]Home › Verify JVTO`), judul sub-menu "Verify JVTO" di 4 sub-halaman, BreadcrumbList `Home>Verify JVTO>…`; `/why-jvto/our-team/gufron` `[/]Home › [/why-jvto]Why JVTO › [/why-jvto/our-team]Our Team › Gufron`. Berikutnya: `web-authoring-drift-round6-sitewide-crumbs-sidebars.md`.

Hasil: breadcrumb kelima halaman verify-jvto dan profil crew (`/why-jvto/our-team/<slug>`), judul sub-menu verify-jvto, dan
`BreadcrumbList` JSON-LD verify-jvto sekarang membaca label ekosistem (`verify-jvto.source.json` `pageContent.homeLabel`/`crumbLabel`,
chrome + navLabel why-jvto). Tidak ada lagi "Home"/"Verify JVTO"/"Why JVTO"/"Our Team" diketik di file-file itu; label kosong = langkah dilewati,
langkah lain tetap link (penanda `current` eksplisit, bukan posisi).

## Terverifikasi [terukur, 2026-11-25]
- Web: `npx tsc --noEmit -p .` bersih; `test:guards` 11/11 rantai lulus; `test:stale` lulus; `web-authoring-drift` merah di HEAD
  (17 literal kembali) lalu 3/3 hijau (+19 literal RETIRED, termasuk `schema.ts` `name: "Home"`/`name: "Verify JVTO"`).
- Ekosistem: `organization-display-fields.test.mjs` merah sebelum render, hijau sesudah; `test:review-schema` + `test:schema` exit 0
  (76 tes); `validate:schema` 339/339, 0 pelanggaran; `check:single-home` 0 baru di 11 keluarga.
- Lint: 3 error "Cannot create components during render" di `verify-jvto/page.tsx` sudah ada di HEAD (3 -> 3), bukan dari ronde ini.
- Build lokal (server ekosistem lokal :4178) exit 0. Parity lokal vs produksi, 9 rute (5 verify, /why-jvto/our-team, 2 profil crew, kontrol
  /policy): teks identik (sisa hanya artefak email Cloudflare). Urutan + href crumb identik (`[/]Home › [/verify-jvto]Verify JVTO › Legal & Licenses`,
  `[/]Home › [/why-jvto]Why JVTO › [/why-jvto/our-team]Our Team › Gufron`), nama BreadcrumbList JSON-LD identik.
- Review adversarial (2 lensa + verifikasi): 3 temuan nyata diperbaiki (langkah terakhir dianggap halaman aktif dari posisinya -> penanda
  `current`; BreadcrumbList `schema.ts` masih mengetik nama). Sisanya ke ronde 6.

## Dipindah (bukan dibuang)
- `state/fix-ready/web-authoring-drift-round6-sitewide-crumbs-sidebars.md` [SIAP]: nama BreadcrumbList seluruh situs di
  `src/lib/seo/jsonld/builders.ts` (`"verify-jvto": "Verify JVTO"`, `name: "Home"`), sidebar why-jvto (`sidebar.tsx:236`,
  `SidebarDesktop.tsx:155`), pill `why-jvto/[slug]`.

## Commit (menunggu "ya" pemilik), path eksplisit
Ekosistem (main, ahead 1 = docs ronde 4 `53634157`, ikut push ini):
```
git add 1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/verify-jvto.source.json 5-experience-engine/public-website/pages/verify-jvto.website-output.json scripts/test/organization-display-fields.test.mjs state/fix-ready/web-authoring-drift-round5-breadcrumbs.md state/fix-ready/web-authoring-drift-round6-sitewide-crumbs-sidebars.md state/handoff-2026-11-25-web-authoring-drift-round5.md
git diff --cached --numstat
```
Jangan stage: `crew-phone-public-api.md`, `web-guards-not-in-ci.*` (sesi lain), render timestamp-only.
Web (`feat/nav-followups`, = `origin/live` 0f5595eb):
```
git add scripts/web-authoring-drift.test.ts "src/app/(website)/verify-jvto/page.tsx" "src/app/(website)/verify-jvto/legal/page.tsx" "src/app/(website)/verify-jvto/history-artifacts/page.tsx" "src/app/(website)/verify-jvto/police-safety/page.tsx" "src/app/(website)/verify-jvto/press-recognition/page.tsx" "src/app/(website)/verify-jvto/schema.ts" "src/app/(website)/why-jvto/our-team/[slug]/page.tsx" src/lib/ecosystemContent/familyNav.ts src/components/verify/VerifyBreadcrumb.tsx
```

## Urutan push WAJIB: ekosistem dulu
Web baru membaca `crumbLabel`/`homeLabel`. Bila web tayang lebih dulu: crumb "Home" dan "Verify JVTO", judul sub-menu, dan dua nama BreadcrumbList
hilang di 5 halaman verify. Cek setelah deploy ekosistem:
```
curl -s "https://ekosistem.javavolcano-touroperator.com/api/website/page?route=/verify-jvto" | grep -o '"crumbLabel":"[^"]*"'
```
Smoke setelah web live: `/verify-jvto/legal` breadcrumb `Home › Verify JVTO › Legal & Licenses` dengan link `/` dan `/verify-jvto`;
`/why-jvto/our-team/gufron` `Home › Why JVTO › Our Team › Gufron`; BreadcrumbList `Home>Verify JVTO>Legal`.
