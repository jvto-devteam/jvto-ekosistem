# web-authoring-drift-round3: teks/schema masih diketik di jvto-web (ditemukan saat ronde 2)

Status: SELESAI 2026-11-22, LIVE (lihat state/handoff-2026-11-22-web-authoring-drift-round3.md; status diperbarui 2026-11-26 dari handoff itu). Riwayat: DIKERJAKAN 2026-11-22.
siteName (butir 1, baris terakhir) dipindah ke web-authoring-drift-round4.md: kelasnya 44 salinan di 31 file, bukan 3.
Ditemukan: 2026-11-22, sesi ronde 2 (pembacaan berkas + review adversarial)
Repo: keduanya (ekosistem menambah field baru dulu bila belum ada; web pindah membaca; kosong = tidak tampil)

## Bukti [terukur, D:/jvto-web working tree 2026-11-22]
1. `/why-jvto` hub (`src/app/(website)/why-jvto/page.tsx`):
   - h2 tim `{counts.total} named crew. No freelancers.` diketik, padahal sumber `why-jvto/index.source.json` section `team-strip`
     punya `heading_template: "{count} active crew."` + `heading_accent: "No freelancers."`: kata web menimpa kata pemilik ("named" vs "active").
   - eyebrow diketik: `§ 03 · Our Story`, `§ 04 · Our Team`, `§ 06` (sumber punya `eyebrow_num`/`eyebrow_label` per section).
   - "Tap a year.", "Proof and trust stack.", fallback `"Our Story"`, `"Hero signals"`, lede fallback "We keep key artifacts accessible...",
     stat label `"Guides"`/`"Drivers"` (sumber `stat-labels` punya ketiganya) dan fallback `"Active crew"`.
   - `siteName: "Java Volcano Tour Operator"` (juga di destinations/[slug] dan entity) -> `organization.json brandName`.
2. Node dokter `src/lib/schemas/entityGraph.ts` (`buildDoctorSchema`): nomor SIP `503.446/664/DRU/4/430.9.13/2026`, STR `QN00001073380217`,
   URL SATUSEHAT dan URL PDF SIP diketik; semuanya ada di `people.json medicalPartner.credentials`/`hasCredential[]`.
   `peopleEvidenceProfiles.ts` mengetik `practicePlace: "RS Bhayangkara Bondowoso"` (nama ada di `hasCredential[].name`).
3. Footer `src/components/website/Footer.tsx` `COLUMNS`: nama halaman diketik ("Mount Bromo", "Ijen Crater", "All Private Tours", "Insights",
   "From Singapore", ...). Pola yang benar sudah dipakai sebagian kolom: link tanpa `label` mengambil `navLabel` sumber.
   Destinasi detail tidak punya `*.source.json`: nama dari `destination-knowledge/*.content.json name`.
4. Tes yang SUDAH merah di HEAD: `scripts/evidence-graph.test.ts` "people.json facts reach the doctor and founder nodes"
   -> `founder.hasCredential[0].description` undefined (TypeError baris 98). Tidak ada di rantai test:guards, jadi CI tidak menangkapnya.

## Perbaikan (siap jalan)
- Butir 1: baca `heading_template`/`heading_accent`/`eyebrow_*`/`stat-labels` dari section; tambah field baru hanya untuk teks yang belum ada
  di sumber ("Tap a year.", "Proof and trust stack."). Teks tampil berubah "named crew" -> "active crew" (kata pemilik di sumber menang).
- Butir 2: identifier dan URL dari people.json; hilang = tidak dipancarkan. Uji: node dokter di `/` dan `/verify-jvto` identik sebelum/sesudah.
- Butir 3: label footer -> navLabel / nama destinasi; tanpa nama = link tidak dirender.
- Butir 4: perbaiki tes atau builder (cari mana yang benar: fixture `policeAssignment` vs `buildFounderSchema`), lalu daftarkan `test:evidence-graph` ke `test:guards`.
- Tambah literal ke `scripts/web-authoring-drift.test.ts` (merah dulu di HEAD, lalu hijau).
- Verifikasi: `npx tsc --noEmit -p .`, `npm run test:guards`, `npm run validate:public-routes`, build lokal
  `JVTO_EKOSYSTEM_CONTENT_BASE_URL= JVTO_EKOSYSTEM_CONTENT_ROOT=D:/jvto-ekosistem npx next build`, baca `.next/server/app/*.html`.

## Gerbang
Dua push (ekosistem dulu) = persetujuan pemilik.
