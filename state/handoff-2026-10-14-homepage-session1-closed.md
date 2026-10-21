> ARSIP per 2026-10-21: sejarah saja. Item terbuka dari berkas ini harus ada di STATUS.yaml (web) atau state/goals.json (ekosistem); daftar kerja aktif: web state/handoff-2026-10-21-typed-text-all-families.md.

# Handoff 2026-10-14: homepage Sesi 1 ditutup

Versi 3. Menggantikan `handoff-2026-10-14-homepage-session1.md` (yang menunggu sisi web). Sumber status tetap `state/PLAN.md` (baris "Sesi 1 DITUTUP") dan `state/goals.json`.

## Hasil
Sesi 1 selesai di kedua repo. EKO live (`6ad56390`, run `38580002448` hijau), WEB live (`47711e63`). Target teks diganti keputusan `home-word-budget-source-only`.

## Terukur 2026-10-14
- Sumber (`home/index.source.json`, section aktif non-reviews + FAQ): 899 → 829 kata. licen*/verif*: 14 → 9.
- HTML live `<main>`: 1.968 → 1.898 kata. Reviews 587 dan tiga blok tour (52+131+107) tidak berubah, keputusan pemilik: 10 kartu tour tetap.
- Paritas 55/57 (2 pengecualian lama). Health EKO dan web 200.
- Ukur ulang: `node D:\jvto-web\state\measure-2026-10-14\sections.cjs <html live>` (HTML dari `curl -s https://javavolcano-touroperator.com/`). Penjaga: `node scripts/test/home-source-integrity.test.mjs`.

## Belum
- [SELESAI lokal, belum di-push] Pengecualian `/` dihapus dari `scripts/verify-live-parity.allow.json`; `verify-live-parity.mjs` kini memeriksa judul tiap section aktif dan 5 pertanyaan FAQ homepage. Terukur live: paritas 56/57; kontrol negatif (basis example.com) GAGAL di `/` dengan 15 elemen hilang.
- Lebar 375 dan 1280 di live setelah deploy web akhir belum diperiksa.
- 8 konflik `reconcile-facts` di luar homepage: Trustpilot 4.8 vs 4.7 (7 tempat), Hiace 11 vs 9 (`tourPackageDetail.ts:92` di web). Sesi 3/4.
- Run `Update Volcanic Status` gagal 1x (`38504259826`, 2026-10-14); workflow terkunci, pantau run terjadwal berikutnya.
- Sesi 2 (potong model data, EKO saja) siap dimulai; prompt di `PLAN.md` bagian 7.

## Jebakan
- 375 berkas keluaran render berubah hanya cap waktu setelah `render:web-content`: jangan di-stage. Gunakan pembanding JSON tanpa `generated_at` untuk melihat perubahan isi.
- `state/baseline-web-2026-10-11.md` tidak dilacak, milik sesi lain: jangan di-add.

## Schema homepage (v3, lokal sampai push)
- Graf JSON-LD homepage live sebelum: 26 node (baseline `curl` + parse, 2026-10-14), tanpa ItemList. Ditambah: `ItemList` `/#tour-list` (17 paket, @id/nama/harga-dari dari kontrak produk), Organization `identifier` (5 nomor dari organization.json), `knowsAbout` (5 destinasi), `hasOfferCatalog`; WebPage `inLanguage` dan `hasPart` (#tour-list, #faq). Penjaga: `scripts/test/home-schema-graph.test.mjs` (di rantai `test:schema`); kontrak rute `home` mewajibkan ItemList. Pembangun: `scripts/lib/build-home-schema.mjs`.
- Belum (sesi web): perkaya node Dr. Irwandanu, beri @id pada GovernmentService, ItemList di hub /tours, /tours/from-surabaya, /tours/from-bali.

## Changelog
- v1 2026-10-14: dibuat.
- v2 2026-10-14: pengecualian `/` diganti ekspektasi judul section + FAQ.
- v3 2026-10-14: schema homepage (ItemList, identifier, knowsAbout, hasPart).
