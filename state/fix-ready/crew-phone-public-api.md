# crew-phone-public-api: 11 nomor ponsel pribadi kru terbaca publik lewat API ekosistem

Status: SELESAI (2026-11-21, commit 84c9296f, deploy run 44922664995 success; live: API our-team 0 nomor non-perusahaan, 11 item kru tetap; HTML 11/11 tautan kru; llms.txt 0 nomor)
Ditemukan: 2026-11-21, sesi konteks dasar bagian 1 (peta keluarga halaman)
Repo: ekosistem

## Bukti [terukur]
- `1-knowledge-and-evidence-core/why-jvto/our-team.source.json`, blok `crew_grid`: 11/11 item punya field `phone`; 11 nomor berbeda, 0 sama dengan `organization.json` `telephone` (nomor perusahaan). Nilai tidak dicetak di sini.
- Render menyalinnya utuh ke `5-experience-engine/public-website/pages/why-jvto__our-team.website-output.json`.
- Live 2026-11-21: `GET https://ekosistem.javavolcano-touroperator.com/api/website/page?route=/why-jvto/our-team` -> HTTP 200 tanpa token; jalur `payload.page.content.payload.sections[].blocks[].items[].phone` memuat 11 nomor; 11 cocok dengan sumber. `server.mjs:224-246` (`handleWebsitePage`) tidak memeriksa akses (allowlist `/api/file` tidak berlaku di sini).
- HTML `https://javavolcano-touroperator.com/why-jvto/our-team`: 0 nomor kru (hanya nomor perusahaan). Tidak ada komponen web yang merender `phone` kru: `src/components/content/CrewGrid.tsx:17` dan `our-team/[slug]/page.tsx:60` hanya mendeklarasikan tipe. `public/llms.txt`, knowledge-feed, manifest, JSON-LD: 0 nomor kru.
- Sumber terakhir disentuh `22b46486` (2026-11-20); bidang `phone` berasal dari migrasi halaman lama.

## Dampak ke pembaca atau AI
Pengunjung tidak melihatnya. Siapa pun yang membuka API (termasuk crawler/AI yang menemukan endpoint) mendapat nomor ponsel pribadi 11 orang yang bukan pemilik usaha. Ini data pribadi pihak ketiga.

## Pertanyaan ke pemilik (jalur C; syarat A yang gagal: menyentuh data pribadi pihak ketiga)
Hapus 11 nomor ponsel kru dari sumber publik? **Rekomendasi: ya, hapus.** Alasan awam: situs tidak pernah menampilkannya, tamu menghubungi lewat WhatsApp perusahaan, dan nomor pribadi yang bisa diambil siapa saja berisiko disalahgunakan. Nomor tetap ada di riwayat git dan di catatan internal tim. Risiko bila tidak dihapus: nomor terus tersedia publik.

## Perbaikan (siap tempel, setelah "ya")
1. `1-knowledge-and-evidence-core/why-jvto/our-team.source.json`: hapus kunci `phone` dari 11 item `crew_grid` (node one-liner pada `content.payload.sections[].blocks[]` tipe `crew_grid`; sunting bedah, jangan format ulang berkas).
2. Tambah penjaga merah-dulu: tes baru `scripts/test/no-personal-phone-in-public-outputs.test.mjs` yang gagal bila ada nomor `+62 8…` selain `organization.json` `telephone` di `5-experience-engine/public-website/**` atau sumber `why-jvto/*.source.json`; daftarkan ke rantai `test:schema`.
3. `npm run render:web-content` lalu `npm run render:llms`; `npm run test:schema`.
4. Opsional web (tidak wajib): hapus `phone?` dari tipe di `CrewGrid.tsx:17` dan `our-team/[slug]/page.tsx:60`.

## Verifikasi
- Sebelum deploy: tes baru merah pada HEAD, hijau setelah langkah 1.
- Sesudah deploy: ulangi `GET /api/website/page?route=/why-jvto/our-team`, hitung nomor `62 8…` -> hanya nomor perusahaan (1). Kontrol: halaman `/why-jvto/our-team` tetap menampilkan 11 kartu kru dengan bio dan foto.

## Undo
`git revert <commit>`; nomor kembali dari riwayat.

## Gerbang
Persetujuan pemilik (data pribadi pihak ketiga), lalu push ke `main` (deploy penuh). Riwayat git publik? Repo privat [dugaan]; bila publik, penghapusan dari riwayat adalah keputusan terpisah.
