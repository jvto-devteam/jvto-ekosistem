# web-authoring-drift-round4: tiga kelas yang masih diketik di jvto-web (dipisah dari ronde 3)

Status: SELESAI 2026-11-25, LIVE (lihat handoff-2026-11-25-web-authoring-drift-round4.md; status diperbarui 2026-11-26 dari handoff itu)
Ditemukan: 2026-11-22, sesi ronde 3 (grep di D:/jvto-web working tree)
Repo: keduanya (ekosistem menambah field bila belum ada; web pindah membaca; kosong = tidak tampil)

Ronde 3 sengaja tidak menyentuh tiga kelas ini karena masing-masing berlaku di seluruh situs, bukan di satu halaman:
mengerjakan sebagian (mis. 3 dari 44 `siteName`) menutup instance tapi tidak menutup pola, dan tes drift tidak bisa
mengunci kelas yang baru dikerjakan sebagian.

## Bukti [terukur, 2026-11-22]
1. **Nama merek diketik**: `"Java Volcano Tour Operator"` muncul 44 kali di 31 file `src` (`og:site_name` di 21 blok
   `openGraph`, termasuk `layout.tsx` statis, `staticPageAdapter.buildStaticRouteMetadata`, `website.buildEcosystemRouteMetadata`;
   sisanya alt/judul fallback). Sumber: `organization.json brandName` (dibaca oleh `getOrganizationFacts()` di
   `src/lib/ecosystemContent/siteTrustTiles.ts`).
2. **Alamat kantor diketik** di 6 tempat: `Footer.tsx` (blok Contact: `PT Java Volcano Rendezvous` + `Jl. Khairil Anwar No.102 A, Badean,`
   + `Bondowoso, East Java 68214, Indonesia`), `constants.ts officeAddress`, `organizationSnapshot.ts`, `LegalBadge.tsx`,
   `verify-jvto/page.tsx:621`, `verify-jvto/history-artifacts/page.tsx:66,79,82`.
   `organization.json address` = `{streetAddress "Jl. Khairil Anwar No.102 A", addressLocality "Bondowoso", addressRegion "Jawa Timur",
   postalCode "68214", addressCountry "ID"}`: TIDAK memuat "Badean" (kelurahan) dan wilayahnya bahasa Indonesia.
   Jadi tambah dulu `address.addressNeighborhood: "Badean"` (atau `displayLines[]` berbahasa Inggris) di organization.json, baru web membaca.
3. **Chrome halaman why-jvto diketik**: `pill=` 6, `fileTag=` 6, `<WhyLink>` 10 label ("Read our story", ...), indeks "On this page"
   (Difference/Reviews/...), judul FAQ "Why JVTO: Common Questions". Sumber punya sebagian: `hero-signals.eyebrow_pill`
   ("Why JVTO — Hub", tanda pisah berbeda dari web "Why JVTO · Hub"), `meta.navLabel` per halaman. Pill hub sengaja dibiarkan di
   ronde 3 supaya enam pill tetap seragam; kerjakan keenamnya sekaligus.

## Perbaikan (siap jalan)
- Butir 1: satu helper async `siteNameOg()` dari `getOrganizationFacts().brandName`; `layout.tsx` pindah ke `generateMetadata`;
  kedua builder metadata menerima `siteName` dari pemanggil. Kosong = `siteName` tidak dipancarkan.
- Butir 2: field alamat tampilan di organization.json, lalu satu helper `formatOfficeAddress(orgFacts)`; enam salinan web dihapus.
- Butir 3: field `pill`/`fileTag`/`links[]` per section atau per `meta` (satu bentuk untuk keenam halaman why-jvto).
- Tambah literal ke `scripts/web-authoring-drift.test.ts` (merah di HEAD lewat `git archive HEAD src scripts | tar -x`, lalu hijau).
- Verifikasi: `npx tsc --noEmit -p .`, `npm run test:guards`, build lokal dengan `JVTO_EKOSYSTEM_CONTENT_ROOT=D:/jvto-ekosistem`,
  baca `og:site_name` dan blok footer di `.next/server/app/*.html`.

## Gerbang
Dua push (ekosistem dulu) = persetujuan pemilik.
