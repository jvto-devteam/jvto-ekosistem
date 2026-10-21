> ARSIP per 2026-10-21: sejarah saja. Item terbuka dari berkas ini harus ada di STATUS.yaml (web) atau state/goals.json (ekosistem); daftar kerja aktif: web state/handoff-2026-10-21-typed-text-all-families.md.

# Handoff 2026-10-10 - perbaikan node Person founder di jvto-web

Untuk sesi yang dibuka dari `D:\jvto-web` (hook proyek harus aktif; cek `CLAUDE_PROJECT_DIR` = `D:/jvto-web`).
Keputusan pemilik: "kerjakan dulu perbaikan Person di jvto-web, lalu satu deploy". Jangan tanya ulang, kerjakan.

## Tujuan
Node Person `/#agung-sambuko` (dibangun `buildFounderSchema` di `src/lib/schemas/entityGraph.ts`, baris ~400-470; kredensial di `buildFounderHasCredential`, ~356-398)
adalah yang dibaca mesin. Isinya tertinggal dari bukti yang sudah dikumpulkan di ekosistem. Jangan hapus data yang ada; hanya tambah/benarkan.

## Perubahan (semua nilai sudah terverifikasi; salin, jangan karang)
1. `alternateName`: `['Mr. Sam', 'Bripka Agung Sambuko']` (sekarang hanya `'Mr. Sam'`).
2. `memberOf`: bungkus `EXTERNAL_ENTITIES.hpwki` sebagai `OrganizationRole` dengan `roleName: 'Anggota Pengawas (Supervisory organ member)'`,
   `startDate: '2024-01-27'`, `memberOf: EXTERNAL_ENTITIES.hpwki` (definisi HPWKI tetap tertanam penuh). Bukan ketua/pengurus.
   Dasar: lampiran SK Menkumham AHU-0001072.AH.01.07.TAHUN 2024 (ditetapkan 27 Jan 2024): AGUNG SAMBUKO = organ PENGAWAS, jabatan ANGGOTA.
3. SPRIN POLPAR credential: tambah `dateIssued: '2020-11-13'` dan identifier kedua `PropertyValue` `propertyID: 'Sprin'`, `value: 'Sprin/4954/XI/2020'`
   (identifier jadi array bersama hash SHA-256 yang sudah ada). Dokumen: berlaku sejak diterbitkan, tanpa tanggal akhir - JANGAN menambah `validThrough`.
4. Kredensial baru: "HPWKI supervisory organ membership - Menkumham decree AHU-0001072.AH.01.07.TAHUN 2024", `dateIssued: '2024-01-27'`,
   identifier SHA-256 `dbb57389b62b1554e4d66ccd82c6888dd4c31cb0f85619601a9bef...` (ambil nilai LENGKAP 64 hex dari
   `../jvto-ekosistem/1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json`, slug `hpwki-approval`),
   `url: ${BASE_URL}/legal/HPWKI-approval.pdf`, `recognizedBy: entityRef('hpwki')`.
5. SPRIN WAL-TRAVEL credential: tetap; tambah `description`: 'Traffic-escort order for PT Java Volcano Rendezvous (names the escort officers, not the founder); kept as company-level evidence.'
6. `subjectOf` (tambah di samping Detik + Stefan Loose, jangan ganti) berupa `ImageObject` dengan `contentUrl`, `caption`, dan `identifier` SHA-256 (nilai dari inventaris, slug):
   - `booking-2015-plaque` - 'Booking.com Guest Review Award 2015, 9.4/10, issued to Ijen Bondowoso Home Stay (predecessor business at the same Bondowoso address)'
   - `group-at-jvto-office` dan `guest-welcome-evening` - foto kantor, Mr. Sam terlihat (konfirmasi pemilik 2026-10-10)
   - `agung-sambuko-portrait-jpg` sudah ada sebagai `image[0]`; pastikan caption tetap.
Sumber fakta lengkap: `../jvto-ekosistem/1-knowledge-and-evidence-core/people-and-crew/people.json` -> `leadership[0]` (`hpwkiPosition`, `policeAssignment`, `recognition`, `evidence.assetSlugs`, `claimBoundary`).

## Jangan
- Jangan isi "Incorporated"; jangan tambah tahun inkorporasi. Jangan tulis Mr. Sam sebagai ketua/pengurus HPWKI.
- Jangan tulis NRP, nomor KTP, tanggal lahir, alamat rumah.
- Jangan ubah `jobTitle` ('Active Tourist Police Officer') - itu data yang dipertahankan pemilik.
- Jangan sentuh workflow deploy/CI, jangan tambah dependency.

## Tambahan keputusan pemilik 2026-10-10 (potret) - kerjakan di sesi jvto-web
- Foto utama founder = `agung_sambuko.jpg` (natural). PNG hasil edit `mr-sam-tourist-police-portrait.png` di-NON-PUBLISH (bukan dihapus: masih dirujuk, URL sudah tayang). Di ekosistem sudah dikerjakan (`is_show:false` di SSOT + inventaris, entri PNG dibuang dari `people.json` image[]).
- Berkas `D:/jvto-web/public/founder/agung_sambuko.jpg` SUDAH dikompres di working tree (belum di-commit di jvto-web): 382.128 B -> 123.686 B, 934x1408, tanpa EXIF, sha256 `ff59cf343fe8725533fb912cf4322326a07bbc211a2d478ec6307319a22ab421`. Asli ada di scratchpad sesi ekosistem; undo = `git checkout -- public/founder/agung_sambuko.jpg`. Hash baru sudah di inventaris ekosistem dan `llms.txt`. COMMIT berkas ini bersama perubahan kode.
- Kode jvto-web: `entityGraph.ts` buang ImageObject PNG dari `image[]` (sisakan JPG); `src/constants.ts:34` imageUrl -> `https://javavolcano-touroperator.com/founder/agung_sambuko.jpg`; `src/lib/assets/verifyJvtoImageVariants.ts` tambah `/founder/agung_sambuko.jpg` -> `/founder/agung_sambuko.webp`; `src/app/(website)/verify-jvto/page.tsx:244` kondisi `asset.slug === "mr-sam-tourist-police-portrait-png"` diperluas ke `|| asset.slug === "agung-sambuko-portrait-jpg"` agar ImageObject founder (about Person) tetap terbit.
- Hapus `startDate: '2024-01-27'` dari `memberOf` OrganizationRole (itu tanggal SK, bukan tanggal kursinya).
- Urutan deploy BARU: jvto-web dulu (file kecil + kode), tunggu selesai, baru ekosistem (hash di llms.txt). Sesudah KEDUANYA tayang: `curl -s https://javavolcano-touroperator.com/founder/agung_sambuko.jpg | sha256sum` harus = `ff59cf34...` dan sama dengan hash di `llms.txt`.

## Verifikasi (aturan CLAUDE.md jvto-web)
1. `cd D:/jvto-web && npx tsc --noEmit` (0 error), `npm run validate schema`, `npm run test:stale`.
2. Build lokal yang memakai data ekosistem baru: ikuti resep di CLAUDE.md jvto-web ("Build lokal yang BENAR-BENAR memakai data ekosistem baru"); JANGAN timpa `NEXT_PUBLIC_SITE_URL`.
3. `npx next start`; ambil JSON-LD `/` dan `/verify-jvto`; pastikan node `#agung-sambuko` memuat: alternateName 2 nilai, `memberOf` bertipe OrganizationRole + roleName,
   kredensial SPRIN POLPAR ber-`dateIssued`, kredensial HPWKI baru, `subjectOf` ImageObject (4). Kontrol: satu rute yang tidak menyentuh founder harus identik.
4. Simpan angka "sebelum" dari produksi ke berkas SEBELUM push (aturan 9): `curl` `/` dan `/verify-jvto`, ekstrak node founder.

## Urutan deploy (satu deploy per repo, jangan berdekatan; satu VPS)
1. (URUTAN DIGANTI, lihat bagian Tambahan: jvto-web dulu, ekosistem sesudahnya.) Ekosistem: `cd D:/jvto-ekosistem && git fetch && git log origin/main..main --oneline` (harus 6 commit) -> `gh run list` kedua repo tanpa `in_progress` -> push SAJA atas kata pemilik -> tunggu deploy + Revalidate -> `curl -s https://javavolcano-touroperator.com/llms.txt | grep -c "Named People and Their Evidence"` (harus 1).
2. Baru jvto-web: periksa `git log --oneline origin/live..HEAD`, push atas kata pemilik, tunggu deploy, `npm run verify:live -- --sitemap` penuh, ukur ulang node founder live (kontrol tak berubah).
3. Status `STATUS.yaml` maksimal IN_PROGRESS sampai bukti live; `DONE` hanya dengan angka + tanggal.

## Status ekosistem saat handoff ditulis
`main` ahead 5 dari `origin/main`, bersih, belum di-push. Tes hijau (`test:review-schema`, `test:schema`, `validate:schema` 319 rute 0 pelanggaran).
Utang kecil di luar scope ini: `narrative-claims.json` punya 7 rujukan slug `*-preview-png` yang tak ada di inventaris.
