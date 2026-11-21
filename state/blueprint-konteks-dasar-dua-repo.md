# Cetak biru: membangun konteks dasar jvto-ekosistem + jvto-web

Ditulis 2026-11-21 dari percakapan penyetelan dua repo. Dibaca di awal sesi 1, 2, dan 3 pembangunan konteks. Bahasa pemilik: Indonesia, tidak teknis. Label: **[terukur]** = dijalankan dan dilihat; **[dugaan]** = belum diverifikasi.

## 1. Peta keluhan pemilik (semua yang disampaikan di percakapan ini)

| # | Keluhan, dengan kata pemilik | Akar masalah | Penangkal | Status |
|---|---|---|---|---|
| 1 | "Selalu jalan buntu", hampir berhenti langganan Max; 75 persen pemakaian hanya untuk dua repo ini, 6 bulan, kemajuan lambat dan absurd | Alat kerja dibuat per repo, kerja pemilik lintas repo | Dua repo saling terhubung dalam satu sesi (`additionalDirectories`), hook mandiri-lokasi | Dibangun; uji hidup dari kedua folder 2026-11-22 [terukur] |
| 2 | "Bolak-balik" antara ekosistem dan web, tidak paham cara pindah | `CLAUDE_PROJECT_DIR` terkunci di folder awal sesi; hook gagal diam-diam | Hook dengan path absolut dan root repo dari lokasi skripnya sendiri; penjaga ekosistem baru; folder awal sesi bebas | 2026-11-21 hanya simulasi; uji hidup dari kedua folder baru 2026-11-22 [terukur] (`state/handoff-2026-11-22-hook-mandiri-lokasi.md`) |
| 3 | "Kamu hanya mencatat dan menyimpulkan, tidak mengeksekusi; banyak hal menumpuk dan tak beraturan" | Tidak ada mekanisme yang memaksa temuan menjadi perbaikan | Jalur A/B/C, folder `state/fix-ready/`, hook awal sesi menampilkan yang SIAP | Dibangun; contoh nyata selesai (16 cabang dihapus) |
| 4 | "Mulai dari nol tiap sesi, tidak ada memori khusus kedua repo" | Memori terpecah di 3 folder (24 + 46 + 17 catatan); sesi hanya membaca satu | Disatukan jadi 85 berkas, dua folder lain menjadi junction | Dibangun dan diuji [terukur] |
| 5 | "Pahami maksudku, jangan ditelan mentah-mentah" | Tidak ada langkah baca niat sebelum bekerja | Skill `jvto-dua-repo` + hook pengingat tiap prompt | Dibangun; aktif sejak sesi baru, belum teruji di banyak prompt [dugaan] |
| 6 | "Tidak terlalu paham teknis, takut salah pilih" | Penjelasan teknis, pertanyaan teknis | Aturan: keputusan teknis diputuskan sendiri; satu pertanyaan hanya bila bisnis/hukum/pihak ketiga, dengan rekomendasi | Aturan ada (memori 2026-11-19); wajib dipatuhi |
| 7 | "Contoh prompt Bromo jelas tidak tepat" | Contoh saya tidak sesuai tujuan: yang diminta konteks dasar, bukan tugas halaman | Cetak biru ini (konteks dasar dulu, tugas halaman sesudahnya) | Dibangun (dokumen ini) |
| 8 | "Berikan langkah jelas berupa prompt untuk sesi berikutnya" | Tidak ada rencana mulai yang siap tempel | Bagian 5 dan 6 dokumen ini | Dibangun |
| 9 | Ragu pada Max, 6 bulan kemajuan lambat | Gabungan 1 sampai 8 | Tolok ukur penerimaan (bagian 7): sesi baru menjawab 10 pertanyaan kontrol tanpa menelusuri ulang | Ukuran ditetapkan, belum dijalankan |

## 2. Apa yang SEBENARNYA dibutuhkan agar saya optimal (jawaban inti)

1. **Pengetahuan yang sudah terkumpul sebelum tugas dimulai**: peta, katalog keluarga halaman, katalog data, keputusan per keluarga. Tanpa ini, setiap sesi menghabiskan separuh tenaganya menelusuri ulang.
2. **Satu tujuan per sesi dengan batas yang jelas**: sesi panjang dan melebar membuat saya lambat dan salah ingat.
3. **Wewenang yang tertulis**: apa yang boleh langsung saya kerjakan (teknis, dalam scope, ada bukti) dan apa yang berhenti di gerbang (push/merge, kredensial, dependency, workflow, penghapusan data, data pribadi pihak ketiga). Ini sudah ada di kartu sesi.
4. **Penutup yang memaksa**: setiap sesi berakhir dengan handoff, baris di `explored.md`, dan blok SESI BERIKUTNYA. Tanpa itu pekerjaan menumpuk.
5. **Dari pemilik hanya hal yang hanya pemilik tahu**: urutan prioritas bisnis, persetujuan push, keputusan redaksi pihak ketiga. Tidak ada pertanyaan teknis.

## 3. Prinsip pembangunan konteks dasar

- **Simpan penunjuk dan aturan, bukan salinan angka.** Angka yang cepat berubah ditulis sebagai perintah pengukur.
- **Satu fakta, satu rumah.** Konteks dasar memetakan dan menunjuk ke sumber (`goals.json`, `trust-claims.json`, `STATUS.yaml`); tidak menggandakan teksnya.
- **Mulai dari yang dibaca pembaca dan AI**: keluarga halaman dengan teks live terbanyak lebih dulu (tur, destinasi, panduan, why-jvto, kebijakan, verify-jvto, beranda, ulasan).
- **Daftar keluarga halaman diambil dari `5-experience-engine/manifests/route-output-index.json` dan `D:/jvto-web/src/lib/routes/publicRouteContract.ts`**, bukan ditebak.
- **Pengumpulan bukti oleh subagen baca-saja**, satu keluarga per subagen, hasil dikembalikan ringkas (maks 40 baris); sesi utama yang menulis ke `state/context/`.
- **Tidak ada commit atau push** selama membangun, kecuali pemilik menyatakan "tayangkan". Semua berkas baru ada di `state/` ekosistem.

## 4. Keluaran (semua di `D:/jvto-ekosistem/state/context/`)

| Berkas | Isi | Dipakai untuk |
|---|---|---|
| `families.md` | Satu bagian per keluarga halaman: pola rute, folder sumber, pemilik teks, pemilik schema, penguji, keputusan terkait, butir terbuka | Tugas halaman tanpa menelusuri ulang |
| `data-catalog.md` | Per domain (1 sampai 5): berkas, isinya, siapa menulis, siapa membaca (rute atau modul web) | Tahu di mana fakta ditulis dan siapa terdampak |
| `decisions-by-family.md` | Keputusan `goals.json` dan keputusan tahun pendirian (`trust-claims.json` `_comment` DEC-002; bukan C8) dikelompokkan per keluarga | Tidak mengulang pertanyaan yang sudah dijawab |
| `open-items.md` | Gabungan butir terbuka (open-items handoff, `STATUS.yaml`, stash, handoff yatim), masing-masing diberi jalur A/B/C | Pekerjaan tidak menumpuk |
| `control-questions.md` | 10 pertanyaan kontrol dan jawabannya (bagian 7) | Uji penerimaan |

Memori pemilik (folder `D--jvto-ekosistem/memory`) hanya menerima: penunjuk ke berkas di atas dan kebiasaan kerja yang stabil. Bukan salinan isi.

## 5. Rencana: tiga sesi

### Sesi 0 (5 menit, sebelum sesi 1): pastikan pemasangan hidup
Buka sesi baru dari folder `D:\jvto-ekosistem` (bukan web). Di awal sesi harus muncul blok `=== STATUS DUA REPO ===` dan pengingat `[JVTO dua repo]` tiap Anda mengirim pesan. Bila tidak muncul: kirim "pemasangan hook tidak aktif, perbaiki" (bagian 6, prompt P0).

### Sesi 1: Peta keluarga halaman (rute, sumber, pemilik)
Tujuan: `families.md` lengkap untuk semua keluarga yang tayang. Selesai bila setiap rute di `route-output-index.json` termasuk tepat satu keluarga dan setiap keluarga punya baris untuk: sumber, pemilik teks, pemilik schema, penguji, keputusan.

### Sesi 2: Katalog data dan keputusan per keluarga
Tujuan: `data-catalog.md` dan `decisions-by-family.md`. Selesai bila setiap berkas JSON di cores 1 sampai 4 tercatat (isi, penulis, pembaca) dan setiap keputusan `goals.json` terkait minimal satu keluarga.

### Sesi 3: Butir terbuka, uji penerimaan, penutupan
Tujuan: `open-items.md` (tiap butir jalur A/B/C, yang A dikerjakan), `control-questions.md`, dan penaikan baris `explored.md` dari H ke T. Selesai bila 10 pertanyaan kontrol dijawab dari berkas, maksimal 3 pembacaan tiap pertanyaan.

Tiap sesi berakhir dengan blok SESI BERIKUTNYA dan prompt sesi berikutnya (sudah tertulis di bagian 6 supaya tidak perlu diminta lagi).

## 6. Prompt siap tempel

### P0: bila hook tidak aktif
```
Pemasangan sesi dua repo tidak aktif (blok STATUS DUA REPO atau pengingat JVTO tidak muncul). Periksa D:/jvto-ekosistem/.claude/settings.json, D:/jvto-web/.claude/settings.local.json, dan skill jvto-dua-repo; perbaiki sampai ketiganya terbukti jalan lewat uji; laporkan hasilnya. Tanpa commit.
```

### P1: sesi 1
```
Tujuan: membangun konteks dasar kedua repo, bagian 1 (peta keluarga halaman), sesuai D:/jvto-ekosistem/state/blueprint-konteks-dasar-dua-repo.md. Repo: ekosistem (menulis), web (membaca). Baca dulu blueprint itu, state/two-repo-map.md, state/explored.md, dan handoff terbaru; jangan bertanya hal teknis, putuskan sendiri dan catat satu baris. Ambil daftar keluarga dari route-output-index.json dan publicRouteContract.ts. Pakai subagen baca-saja, satu keluarga per subagen, hasil ringkas; tulis state/context/families.md dengan semua kolom di bagian 4. Naikkan baris explored.md yang disentuh dari H ke T. Temuan: perbaiki langsung bila teknis dan dalam scope, selain itu tulis state/fix-ready/. Berhenti hanya di gerbang (push/merge, kredensial, dependency, workflow, penghapusan data). Tanpa commit. Tutup dengan handoff dan blok SESI BERIKUTNYA.
```

### P2: sesi 2
```
Tujuan: konteks dasar bagian 2 (katalog data dan keputusan per keluarga), sesuai D:/jvto-ekosistem/state/blueprint-konteks-dasar-dua-repo.md. Baca dulu blueprint, state/context/families.md, explored.md, handoff terbaru. Tulis state/context/data-catalog.md (cores 1 sampai 4: berkas, isi, penulis, pembaca, memakai Graphify gabungan) dan state/context/decisions-by-family.md (goals.json decisions[] dan DEC-002 tahun pendirian di trust-claims.json _comment, bukan C8, tiap keputusan dikaitkan ke keluarga). Subagen baca-saja per domain; sesi utama yang menulis. Jangan bertanya hal teknis. Temuan: jalur A/B/C. Tanpa commit. Tutup dengan handoff dan SESI BERIKUTNYA.
```

### P3: sesi 3
```
Tujuan: konteks dasar bagian 3 (butir terbuka, uji penerimaan), sesuai D:/jvto-ekosistem/state/blueprint-konteks-dasar-dua-repo.md. Baca blueprint, state/context/*, explored.md. Kumpulkan butir terbuka (handoff open-items, STATUS.yaml, dua stash ekosistem, handoff yatim) ke state/context/open-items.md, tiap butir jalur A/B/C, kerjakan yang A. Tulis state/context/control-questions.md: 10 pertanyaan kontrol dan jawabannya dari berkas (maks 3 pembacaan tiap pertanyaan); perbaiki bagian yang gagal. Naikkan semua baris explored.md dari H ke T. Simpan ke memori hanya penunjuk dan kebiasaan stabil. Tanpa commit kecuali saya bilang tayangkan. Tutup dengan handoff dan SESI BERIKUTNYA.
```

## 7. Uji penerimaan: 10 pertanyaan kontrol (jawaban dari berkas, tanpa menelusuri ulang)

Daftar akhir diisi di sesi 3. Contoh bentuknya (jawabannya wajib terukur saat itu, bukan dikutip dari sini):
1. Di mana teks harga tur Ijen ditulis dan siapa yang merendernya?
2. Perintah apa merender ulang halaman dan dalam urutan apa?
3. Apa yang menentukan tahun pendirian yang boleh tayang, dan di mana keputusannya?
4. Keluarga halaman mana yang paling banyak punya teks live, dan di mana sumbernya?
5. Gerbang apa yang menghentikan sebuah push dari dua repo?
6. Berkas mana yang tidak boleh disunting tangan dan mengapa?
7. Keputusan apa yang mengatur beranda tanpa blok answer-first?
8. Dari mana rating publik berasal dan aturannya?
9. Di mana butir terbuka web dicatat dan perintah apa melihatnya?
10. Apa yang dilakukan sebelum push, dan berapa repo yang boleh deploy bersamaan?

Lulus bila 10 dari 10 terjawab dari berkas dengan maksimal 3 pembacaan tiap pertanyaan. Gagal satu = perbaiki berkasnya, jangan menjawab dari ingatan.

## 8. Batas yang diketahui
- Skill dan hook baru terbukti hidup hanya setelah sesi 0 lulus [dugaan sampai itu].
- Baris `explored.md` berkepastian H (dibaca dari nama berkas dan header) belum dibaca penuh; sesi 1 sampai 3 menaikkannya.
- Perubahan penyetelan (`CLAUDE.md` kedua repo, `state/` baru) belum di-commit; commit digabung dengan pekerjaan berikutnya (satu push = satu deploy penuh).
