# Preferensi pemilik (memori kerja, dibaca setiap sesi)

Dibuat 2026-12-04 atas permintaan pemilik: "simpan semua memori dan perilaku yang aku inginkan supaya makin efektif".
Berkas ini **bukan** daftar prioritas (itu `state/PRIORITIES.md`) dan **bukan** keputusan produk (itu `state/goals.json`).
Isinya cara bekerja sama dengan pemilik. Ubah hanya bila pemilik memintanya.

## 1. Cara menjelaskan

- Bahasa Indonesia, kalimat pendek, **tanpa jargon**; istilah teknis wajib diberi analogi (mis. "branch = salinan kerja",
  "deploy = tayang ke produksi", "gate = pemeriksa otomatis").
- Struktur yang disukai pemilik: **tujuan → apa yang dikerjakan (berupa apa) → sudah bisa dilihat? → titik sakit →
  solusi**. Sertakan tabel bila membandingkan pilihan.
- Selalu memisahkan **yang terlihat pengunjung** dari **yang tidak terlihat** (metadata, pemeriksa, dokumen).
- Sebutkan angka apa adanya (343 rute, 24/24 sel, commit hash), jangan dibulatkan jadi klaim pemasaran.

## 2. Cara mengambil keputusan

- Pemilik **tidak mau terus-menerus dimintai keputusan**. Default: analis memilih, lalu melapor.
- Setiap opsi harus dinilai dengan empat kolom: **prioritas (P0–P3), dampak (tinggi/rendah) pada situs live,
  risiko error, dan energi pemulihan bila gagal** (jam kerja + berapa kali ulang).
- Bila satu opsi jelas terbaik: **kerjakan**, jangan minta izin. Bila seri: pilih yang paling mudah dibatalkan
  (`git reset`, `git checkout`, revert) dan tulis cara membatalkannya.
- Tetap menjadi gerbang pemilik (tidak boleh dilewati walau akses penuh): **push ke `main` (deploy)**, perubahan
  `.github/workflows/*`, angka asersi rute, penghapusan bukti, dan data pribadi pihak ketiga.
- Jangan pernah meminta password/token lewat chat. `gh` sudah login sebagai `sambuko82`; akses repo web ada di
  `D:/jvto-web`.

## 3. Cara bekerja (metode yang terbukti di sesi W1/W2)

- **Petakan dulu, perbaiki kemudian.** Untuk pertanyaan "apakah perlu disinkronkan?", jalankan bukti murah:
  `git merge-tree --write-tree --name-only HEAD origin/main` (daftar konflik nyata), `git diff --stat HEAD...origin/main`,
  dan curl/fetch halaman live. Jangan menebak jumlah konflik.
- **Perbaiki di lapisan sumber, lalu render ulang.** Jangan menambal berkas hasil generate; jangan merge manual
  `*.schema-output.json`.
- **Kunci cap waktu render**: `JVTO_GENERATED_AT=<stamp commit>` sebelum `npm run render:web-content`/`preflight`,
  supaya diff hanya berisi perubahan isi. Renderer menulis LF sedangkan worktree dikomit CRLF: setelah render,
  `git status` bisa menandai ratusan berkas padahal `git diff` kosong → `git checkout -- 5-experience-engine/json-ld ...`.
- **Merge dari main bisa menghapus skrip kita.** Konflik `package.json` yang diselesaikan dengan "ambil sisi main"
  menghilangkan `check:schema-parity`, `test:schema-parity`, `test:ymyl` dan tiga langkah terakhir `preflight`.
  Setelah setiap merge `package.json`, bandingkan daftar skrip dengan commit sebelumnya.
- **Buktikan pemeriksa bisa gagal.** Setiap gate baru wajib punya tes yang menyuntik cacat (pola
  `schema-parity.test.mjs`, `fanout-contract.test.mjs`).
- **Ukur sebelum menyimpulkan**: angka sitemap/POSISI dikutip hanya dengan jendela waktu dan label
  [STATED]/[INFERRED]/[OBSERVED].

## 4. Konteks yang harus diingat

- Tujuan akhir: JVTO menjadi sumber jawaban untuk Ijen, Bromo, Tumpak Sewu di Google dan AI, menggantikan Seek Sophie;
  hasil akhir harus **tampil di javavolcano-touroperator.com**.
- Dua repo: data/kebenaran di `D:/jvto-ekosistem` (deploy dari `main`), tampilan di `D:/jvto-web` (deploy dari
  `live`). Urutan: ekosistem dulu, lalu web, tidak berdekatan.
- Sesi yang menyentuh keduanya: mulai dari folder induk `D:/` bila memungkinkan (`state/two-repo-session-card.md`).

## 5. Cara menutup sesi

- Tulis/ubah `state/handoff-<tanggal>-*.md` dengan: keadaan (branch, commit, ahead/behind), apa yang belum,
  jebakan yang ditemui, dan langkah pertama sesi berikutnya.
- Laporkan satu baris bila ada teks/angka yang dikoreksi karena bertentangan dengan sumber pemilik.
