# Handoff 2026-12-02: Batch Pembeli Asing (live), aturan kerja baru

Baca ini dulu sesudah compact. Tulis kepada pemilik dalam bahasa awam (lihat aturan di bawah).

## Goal (tidak berubah)
Mengalahkan Seek Sophie dan OTA di Google untuk **pembeli asing** (Ijen, Bromo, Tumpak Sewu), sampai jadi booking.
`state/PRIORITIES.md` tetap menjadi daftar prioritas kanonik.

## Aturan kerja pemilik (2026-12-02, sudah ada di `jvto-web/.claude/skills/jvto-ship/SKILL.md` §0, §0a, §9)

1. **Bahasa awam.** Tidak memakai singkatan atau istilah tanpa arti. Tulis "bahasa Indonesia", bukan "ID".
2. **Alur jelas berarti langsung dikerjakan.** Tidak ada menu pilihan. Bertanya maksimal satu kali, dan harus dengan rekomendasi.
3. **Simulasi dulu, baru minta keputusan.**
   - Perubahan halaman: screenshot sebelum dan sesudah di 390 dan 1280 px.
   - Perubahan judul/deskripsi: pratinjau tampilan di Google.
   - Perubahan data: tabel nilai lama dan baru.
   - Semuanya disajikan dalam satu halaman Artifact.
4. **Satu batch, satu persetujuan ("setuju batch").**
   - Setelah persetujuan, merge kedua repo mengikuti urutan §3 tanpa bertanya per langkah.
   - Bukti dan handoff tidak dijadikan PR sendiri.
5. **Rekomendasi harus berasal dari goal dan data.**
   - Saran tanpa angka tidak disampaikan.
   - Data GSC: pisahkan negara pembeli dari Indonesia, karena Indonesia menyumbang sekitar 55% tampilan.

## Live 2026-12-02 (terverifikasi di produksi)

| Item | Hasil |
|---|---|
| eko PR jvto-devteam/jvto-ekosistem#66 (merge bcb7bf6, deploy run 46829100634) | hijau |
| web PR jvto-devteam/jvto-web#225 (merge 47a8a7b, deploy run 46829868229) | hijau |
| Judul dan deskripsi Google: homepage, /tours, /tours/from-bali, panduan best-time, halaman Bromo, 3 contoh paket | 10/10 sama dengan simulasi; kontrol /policy tidak berubah |
| `seoDescription` 15 paket (sebelumnya dipotong otomatis) | 15/15 tampil |
| Musim Bromo "Dry season (Apr-Oct)" | tampil |
| `verify:live --sitemap` | 84/84 lulus. Peringatan panjang judul pada / dan /tours muncul karena alat menghitung "&" sebagai 5 huruf |
| `verify-live-parity` | 60/61 (/contact memang dikecualikan) |

- Simulasi dan hasil live: https://claude.ai/artifact/FVvzqzb1pUC1s5Mf9fMLrh
- Bukti: `state/qa/buyer-batch-before-2026-12-02.json` (di main) dan `state/qa/buyer-batch-after-2026-12-02.json` (di branch).

## Belum di-merge: ikut batch berikutnya, jangan jadikan PR atau deploy sendiri

- **eko** branch `claude/admiring-ptolemy-nigs6m`: `state/qa/buyer-batch-after-2026-12-02.json` + handoff ini.
- **web** branch `claude/admiring-ptolemy-nigs6m`, commit 96d3abf: perbaikan skill §0. Batch mengikuti urutan deploy di §3 (web dulu bila data menunjuk foto/PDF). Ini temuan Codex di web #225 yang sudah dibalas di thread.
- **eko PR jvto-devteam/jvto-ekosistem#65** (handoff sesi sebelumnya, hanya dokumen): masih terbuka. Gabungkan ke batch berikutnya.

## Terjadwal (send_later ke sesi ini)

- **16 Des 2026, 09:07 WIB** (`trig_01H7VYakYUkuhF5YMgM7iJc2`): ukur dampak di GSC.
  - Negara di luar Indonesia.
  - Kueri: indonesia volcano tour, east java volcano tour, east java tour from bali, bromo ijen tour from bali, java tour operator, best time to visit mount bromo.
- **30 Des 2026, 09:07 WIB** (`trig_018ZhAhEEmvJNsuz7yztApM2`): ukur ulang, lalu satu rekomendasi batch berikutnya bila angkanya mendukung.

## Kandidat batch berikutnya (dari data GSC 2026-09-02..11-30; belum dikerjakan; simulasikan dulu)

| Kandidat | Data |
|---|---|
| Pilar Ijen di negara pembeli | Inggris posisi 14, Australia 23, Kanada 44 (rata-rata 9,8 hanya karena Indonesia) |
| "java tour" / "east java tour" mendarat di homepage, bukan /tours | homepage posisi 10–13 (172 + 126 tampil); /tours posisi 32–46 |
| Musim kemarau: panduan best-time (Mei–Okt, untuk 3 destinasi) vs pilar Bromo, Ijen, Papuma (Apr–Okt) | Tumpak Sewu dan Madakaripura juga menulis Mei–Okt. Belum dianggap kontradiksi; tabel bulan di panduan menilai April "Good" untuk Bromo |

## Ditutup, jangan diangkat lagi

- Feed Things-to-Do: sudah di-upload ulang oleh pemilik (2026-12-02).
- (Versi bahasa Indonesia dikembalikan pemilik 2026-12-03, keputusan `id-locale-restored`; lihat handoff 2026-12-03.)
