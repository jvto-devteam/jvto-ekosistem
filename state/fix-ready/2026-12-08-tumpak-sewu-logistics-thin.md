# tumpak-sewu-logistics-thin: panduan Tumpak Sewu hanya 408 kata, paling tipis di keluarga travel-guide

Status: SELESAI (lokal 2026-12-10, cabang claude/sharp-cray-ccoslb; tayang setelah merge ke main. Jam blok dipakai di kolom tabel agar tidak bertentangan dengan "2-3 hours on site" pemilik)
Ditemukan: 2026-12-08, sesi P0 gap (prompt "P0 architecture")
Repo: ekosistem

## Bukti [terukur]
- Produksi 2026-12-08, Playwright 390 px: `/travel-guide/tumpak-sewu-logistics` 200, H1 ada, 0 error konsol, 0 redirect klien,
  `main` = 408 kata. Pembanding: `/travel-guide/safety-on-tours` = 2.229 kata.
- Audit pemilik menyebut halaman ini ditinggalkan dalam 0,65 detik. Tidak ada cacat kode; yang terukur hanya isinya tipis.
- Pilar `/destinations/tumpak-sewu-waterfall` sudah memegang 20 pertanyaan (tinggi, musim, pakaian, tiket, dari Surabaya/Bali).
  Jadi panduan ini tidak boleh mengulang pilar (`check:single-home --cross-family`, baseline 0).

## Dampak ke pembaca atau AI
Pembaca yang mencari "bagaimana harinya berjalan" tidak mendapat jadwal. Itu satu-satunya sudut yang belum punya rumah.

## Perbaikan (siap tempel, butuh persetujuan teks: keputusan `travel-guide-text-edits-by-approval`)
Berkas: `1-knowledge-and-evidence-core/travel-guide/tumpak-sewu-logistics.source.json`, tambah satu section sesudah `route`.
Semua jam diambil dari `itineraryDays` dua kontrak produk (bukan angka baru):
`tours__from-surabaya__tumpak-sewu-bromo-ijen-4d3n` (hari 1-2) dan `tours__from-surabaya__ijen-papuma-tumpak-sewu-bromo-4d3n` (hari 3).

```json
{
  "id": "how-the-day-runs",
  "title": "How the day runs on a JVTO tour",
  "body_md": "There are two ways the Tumpak Sewu morning is scheduled, depending on your route.\n\n| Route | Night before | Leave | At the waterfall | After |\n|---|---|---|---|---|\n| Tumpak Sewu first (from Surabaya) | Homestay near Tumpak Sewu, check-in about 15:30 | Walk out after breakfast | 07:30, four hours on site | Lunch 11:30, then about 4.5 hours by road to the Bromo area |\n| Tumpak Sewu after Papuma (from Jember) | Hotel in Jember | 03:30, about 3 hours by road | 06:30, four hours on site | Lunch 12:00, then about 3 hours by road to Bromo |\n\nThe four hours cover the rim viewpoint, the descent, time at the base and the climb back. Bromo sunrise is the next morning on both routes, so this is a long day with a short night after it."
}
```

Opsional di commit yang sama: `payload.hero.heading` "Tumpak Sewu: trek & safety." → "Tumpak Sewu Logistics: the trek, the timing, the day" (H1 kini tidak memuat kata "logistics" yang ada di title), dan `meta.lastReviewed` hari ini.

1. tempel section di atas (payload.sections)
2. render: `npm run render:web-content`, lalu `npm run render:llms`
3. `npm run check:single-home -- --cross-family` harus tetap 0 grup baru

## Verifikasi
Live: jumlah kata `main` 408 → lebih besar; tabel 0 → 1. Kontrol: `/travel-guide/mount-bromo-logistics` tidak berubah.

## Cara membatalkan
`git revert` commit-nya; satu berkas sumber.
