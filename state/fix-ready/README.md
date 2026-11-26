# state/fix-ready: temuan yang sudah disiapkan untuk diperbaiki

Aturan (keputusan pemilik 2026-10-23 dan 2026-11-19, diwujudkan 2026-11-21): **temuan tidak boleh berhenti di catatan.** Setiap temuan sesi diselesaikan lewat salah satu dari tiga jalur, pada giliran yang sama ia ditemukan.

| Jalur | Syarat | Yang dilakukan |
|---|---|---|
| A. Perbaiki sekarang | murni teknis, dalam scope tugas, ada bukti tertulis (kode, log, commit), tidak menyentuh gerbang | kerjakan, ukur sebelum dan sesudah, tulis satu baris di handoff |
| B. Siapkan, jalankan di sesi berikutnya | benar dan terukur, tapi perlu gerbang (push ke `main`/`live`, dependency, workflow) atau terlalu besar untuk giliran ini | tulis `state/fix-ready/<id>.md` memakai templat di bawah, siap dijalankan satu persetujuan |
| C. Ke pemilik | keputusan bisnis, hukum, redaksi pihak ketiga, atau data pribadi | satu pertanyaan, dengan rekomendasi, alasan awam, dan risiko; sebut syarat A mana yang gagal |

Dilarang: temuan hanya masuk daftar tanpa jalur. Hook awal sesi (`two-repo-status.mjs`) menampilkan semua berkas yang baris `Status:`-nya berisi SIAP; sesi berikutnya mengerjakannya lebih dulu.

## Templat (salin ke `state/fix-ready/<id-singkat>.md`)

```
# <id-singkat>: <satu kalimat apa yang salah>

Status: <SIAP | DIKERJAKAN | SELESAI | KE-PEMILIK>   (tulis satu kata; baris templat ini sengaja diawali "<" agar hook tidak mendaftar README sebagai pekerjaan siap)
Ditemukan: YYYY-MM-DD, sesi <ringkas>
Repo: ekosistem | web | keduanya

## Bukti [terukur]
<perintah yang dijalankan dan hasilnya, atau path:baris>. Tandai [dugaan] bila belum dijalankan.

## Dampak ke pembaca atau AI
<apa yang dilihat pengunjung atau dibaca AI; kalau tidak ada, nyatakan dan turunkan prioritas>

## Perbaikan (siap tempel)
1. <berkas>: <perubahan persis>
2. render: npm run render:web-content, lalu npm run render:llms (bila menyentuh sumber)

## Verifikasi
<perintah dan angka yang harus keluar; sertakan satu halaman kontrol yang TIDAK boleh berubah>

## Undo
<git revert / berkas yang dikembalikan>

## Gerbang
<yang butuh persetujuan pemilik, mis. satu push ke main>
```

Setelah dijalankan dan terverifikasi di server hidup: ubah `Status: SELESAI` dan tambahkan satu baris bukti (apa yang diukur, nilainya, kapan). Berkas SELESAI tetap disimpan sebagai riwayat.
