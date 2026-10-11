# Peta kerja: merapikan website JVTO sampai tuntas

Dibuat 2026-10-11. Satu urutan, satu pemilik tiap fase, bukti selesai yang bisa dijalankan. Jangan loncat: fase berikutnya hanya dimulai bila bukti fase sebelumnya hijau. Rincian teknis: `state/handoff-2026-10-11-web-single-author-strategy.md` dan rencana `C:\Users\JAVA VOLCANO\.claude\plans\pahami-disini-aku-itu-clever-avalanche.md`.

Prinsip: ekosistem satu-satunya penulis; web hanya menampilkan; bila dua tempat berbeda, `fact-registry.json` memutuskan; satu klaim satu rumah (anti-noise). Aturan deploy: ekosistem dan web TIDAK dideploy berdekatan; satu push per fase; tiap push atas persetujuan Anda.

Legenda repo: **EKO** = `D:\jvto-ekosistem`, **WEB** = `D:\jvto-web`, **WIKI** = `sambuko82/llm-wiki` (GitHub).

## STATUS 2026-10-11 (akhir sesi)
- Fase 1 selesai dan live (deploy `d1d9e717`; gerbang paritas 55/57; pencocok fakta bersih).
- Fase 2 selesai di EKO, secret WIKI dan secret WEB; tersisa `ci.yml` web (Fase 5). Token pribadi sudah Anda cabut; `JVTO_WEB_READ_TOKEN` tetap hidup.
- Tina: pilihan A dikerjakan (langkah Tina tidak memblokir deploy); pensiun (B) diputuskan di Fase 8.
- Fase 4 sebagian: catatan logo ISIC/INDECON/Trustpilot/Google/TripAdvisor dan fakta NIB + WhatsApp sudah di ekosistem. TERSISA untuk sesi berikutnya: logo HPWKI, folder gambar tunggal, field `layout` dan teks homepage, harga "From" per kontrak dan jumlah paket di registri.
- Sesi berikutnya: homepage (EKO: `layout` + teks; lalu WEB Fase 3, 5, 6, 7, 8).

## Fase 0 — Selesai (jangan diulang)
EKO: 46 file asli dan kembaran basi dihapus; angka ulasan/harga/ketinggian yang salah dibetulkan; MPV 1–3; G4 (satu field per kalimat); gerbang paritas live; registri fakta + pencocok; tes penjaga; 4 commit tertahan (lihat Fase 1). Token `JVTO_WEB_READ_TOKEN` dibuat dan workflow verifikasi hash hijau.

## Fase 1 — Rilis yang sudah siap  [EKO]
- Tindakan: `git fetch --all`, `gh run list` di EKO dan WEB (tidak ada `in_progress`), push 4 commit (`0b9fa47e`, `3e6d678e`, `6994c356`, `4e543ecd`), tunggu deploy penuh.
- Bukti selesai: deploy hijau termasuk langkah baru "Verify live pages show the ekosistem text"; `node scripts/verify-live-parity.mjs` ≥ 55/57; `curl -sI https://ekosistem.javavolcano-touroperator.com/health` 200; 22 halaman website-output tidak berbeda di web.
- Anda: setujui push.

## Fase 2 — Putuskan hubungan dengan repo llm-wiki  [EKO + WIKI + WEB]
Diganti dari rencana semula (membersihkan wiki): wiki tidak perlu dibersihkan bila tidak ada yang membacanya. Rincian dan alasan: `state/handoff-2026-10-11-llm-wiki-cut.md`, keputusan `llm-wiki-link-cut`.
- EKO (sudah dikerjakan lokal, ikut push Fase 1): sync, workflow, snapshot, pendengar dispatch dihapus; `trust-claims.json` milik ekosistem dan dijaga tes.
- WIKI (sudah dikerjakan): dua secret dispatch dihapus.
- WEB `GH_PAT` (sudah dikerjakan): secret mati dihapus.
- Anda: cabut token pribadi terkait di GitHub (daftar di handoff). Bagian web (`ci.yml` + `sync:packages`) dikerjakan di sesi web pada Fase 5 dengan izin tertulis Anda untuk `ci.yml`.
- Bukti selesai: tidak ada run "Sync Knowledge from llm-wiki" sesudah push; `git grep -i llm-wiki -- scripts .github` kosong di EKO; `reconcile-facts --web=none` bersih.

## Fase 3 — Ukur dasar sebelum mengubah web  [WEB, hanya baca]
- Tindakan (sesi baru di `D:\jvto-web`): G0.2 matikan akar ekosistem di build lokal dan catat halaman yang kosong/berubah (daftar pasti teks cadangan yang menutupi lubang); `node ../jvto-ekosistem/scripts/reconcile-facts.mjs` (harus 10 konflik); `node ../jvto-ekosistem/scripts/measure-site-noise.mjs` (baseline: tour 5.248 kata, 43% boilerplate); `audit-render-quality` (89 duplikasi tour); prototipe `audit-provenance` (49 blok hanya-web).
- Bukti selesai: satu file angka dasar `state/baseline-web-YYYY-MM-DD.md` di EKO (jangan di web). Tidak ada perubahan kode.

## Fase 4 — Teks yang dibutuhkan web masuk ke ekosistem dulu  [EKO]
Mengapa sebelum Fase 6: bila web menghapus teks tulisan tangan sebelum ekosistem punya padanannya, halaman jadi kosong.
- Tindakan: dari daftar Fase 3, tulis SEKALI di ekosistem: teks Home (TrustVerification, Differentiators, HomeCTA, WhyJVTO), tagline `DestinationDetailView`, catatan transport `DestinationsHub`, harga "from" di `FeaturedTours` (sebagai token/field, bukan angka), deskripsi kebugaran per tingkat (bila Anda memutuskan perlu), fakta kontak/WA/NIB sudah ada di `organization.json`. Daftarkan fakta baru ke `fact-registry.json` (harga "From" per kontrak, jumlah paket, NIB, nomor WA).
- Logo dan lencana mitra (ISIC, INDECON, HPWKI, Kemenparekraf, Polri/Polpar, BBKSDA, Google, TripAdvisor, Trustpilot): daftar yang SUDAH ada adalah `organization-identity/external-entities.json` (16 organisasi, belum punya field logo) dan `credentials-and-public-evidence/review-platforms.json` (profil platform ulasan). Tambahkan di sana field `logo` = {path di web, alt, width, height, sumber asli, tanggal ambil, sha256} dan `href`; daftarkan hash-nya di `verify-jvto-assets-inventory.json`. Berkas gambar tetap di web (`public/assets/brand/partners/<slug>.<ext>`), karena server ekosistem hanya melayani JSON.
- Bukti selesai: tiap teks punya jalur di ekosistem; `test:schema` hijau (render + pencocok); deploy EKO hijau; `verify-live-parity` tetap hijau. Halaman live TIDAK berubah (data baru belum dipakai web).
- Anda: setujui push; satu keputusan teks bila ada (kalimat kebugaran, teaser ponsel) — defaultnya: tidak ada kalimat kebugaran, teaser tanpa ringkasan hari.

## Fase 5 — Satu pintu baca  [WEB] (G1)
- Tindakan: buat `src/lib/ecosystemContent/client.ts` (satu env, satu urutan HTTP→disk→null berlog, satu tag cache, validasi zod); pindahkan ±15 reader menjadi pemanggil tipis; satu ejaan env.
- Bukti selesai: `git grep -n ecosystemContentRoot` hanya di client; `npm run build` lulus; HTML dua mode (normal, dan `JVTO_ECOSYSTEM_BASE_URL=http://127.0.0.1:9`) identik dengan sebelum; `reconcile-facts` masih 10 (belum menyentuh teks).
- Deploy WEB sendiri (tidak berdekatan dengan deploy EKO).

## Fase 6 — Hapus penulisan konten di web  [WEB] (G2), empat langkah, satu commit tiap langkah
- 6a Konstanta data → ekosistem: `STATIC_VEHICLE_PLAN` dari `vehicle-plans.json` (Hiace 9), `KNOWN_TOUR_SLUGS` dari route index, elevasi `HomeVolcanoStatus` dari `*.content.json` (Ijen 2,386), nomor WA/NIB/TDUP dari `organization.json`.
- 6b Hapus semua `FALLBACK_*`/`fallbackSeo` prosa (±23 file); pengganti tier disk dan satu konstanta netral di `site.ts`.
- 6c Teks pemasaran komponen (Home/*, DestinationsHub, TrustVerification, FeaturedTours) membaca field dari Fase 4.
- 6f Alur cerita homepage: urutan dan keberadaan section ditentukan di ekosistem (field `layout` di `home/index.source.json`: daftar id section berurutan + aktif/tidak), bukan di `page.tsx`. Satu section = satu tujuan pengunjung; klaim legitimasi (izin, polisi, NIB, verifikasi) punya SATU rumah (section kredensial) dan hero hanya satu baris. Usulan urutan: (1) Hero = apa dan dari mana, (2) Paket tour (harga mulai, 1-6 hari), (3) Destinasi, (4) Mengapa percaya: kredensial dan strip logo (sekali), (5) Bukti sosial: ulasan, (6) Pendiri: cerita singkat, (7) FAQ hanya pertanyaan yang belum dijawab di atas, (8) CTA satu kalimat. Status gunung api pindah ke halaman destinasi/ops, bukan inti homepage. Target: homepage < 1.200 kata; klaim legitimasi disebut maksimal 3 kali (sekarang 12 kali "police", 11 "licen*", 15 "verif*").
- 6e Strip kepercayaan visual: satu komponen membaca `external-entities.json` + `review-platforms.json` (nama, logo, tautan, fakta terverifikasi) dan tampil di home, verify-jvto, halaman tour dan footer; `TrustBar.tsx` berhenti menyimpan daftar mitra, nama, ID ("Provider ID 259268") dan URL di kode. Satukan logo ke satu folder, hapus salinan ganda (`public/uploads/*hpwki_logo*` x4, logo ISIC di domain legacy), dan periksa dua putaran sebelum menghapus isi `public/uploads` (191 berkas, 34 MB). Patuhi pedoman merek tiap pemilik logo (proporsi, tidak diubah warna).
- 6d Noise halaman tour: ringkasan hari tercetak sekali, hapus kalimat hotel dan klaim kebugaran tulisan tangan, ulasan tidak ganda, tampilkan N ulasan paling relevan, blok armada/inklusi umum menjadi satu bagian yang menaut ke panduan.
- Bukti selesai tiap langkah: `reconcile-facts` turun ke 0; `audit-render-quality` tour < 20 duplikasi; `measure-site-noise` tour < 3.000 kata rata-rata dan boilerplate < 20% (estimasi; laporkan angka sebenarnya); halaman live berubah hanya pada koreksi yang disengaja; dua lebar peramban (375, 1280) satu salinan tiap teks; `verify-live-parity` dari EKO hijau.
- Deploy WEB setelah 6a+6b, lalu setelah 6c+6d.

## Fase 7 — Pagar supaya tidak kembali  [WEB + EKO] (G3)
- WEB: ESLint `no-restricted-syntax` untuk literal panjang di `src/app/(website)/**` dan `src/components/website/**` (ratchet dari angka Fase 6); `audit:provenance` memblokir di `deploy.yml` sebelum `pm2 restart`; `audit:ecosystem-visible-content` diperluas ke semua rute; `reconcile-facts` dipanggil di `deploy.yml`. `ci.yml` tidak disentuh.
- EKO: `reconcile-facts` dan `measure-site-noise` (ambang ratchet) di `deploy-vps.yml` setelah revalidate.
- Bukti selesai: tiap pagar merah pada fixture lalu hijau; satu perubahan uji yang sengaja menulis teks karangan di web gagal di lint/deploy.

## Fase 8 — Tutup  [EKO + WEB]
- Ukur ulang semua angka Fase 3 dan bandingkan; perbarui `goals.json`, `CLAUDE.md` kedua repo (paragraf "web tidak menulis konten", cara menambah fakta ke registry), `STATUS.yaml` web, memori; tulis handoff terakhir.
- Pantau: Senin 2026-10-19 run `verify-evidence-hashes` mandiri hijau; catat tanggal kedaluwarsa `JVTO_WEB_READ_TOKEN`; sync ulasan berikutnya membuktikan `render:llms` di CI.
- Di luar cakupan: booking/invoice/login, aset `public/`, UI checkout/my-booking, 249 halaman ulasan/profil kru.

## Ringkasan: siapa mengerjakan apa
| Fase | Repo | Anda perlu |
|---|---|---|
| 1 Rilis | EKO | setujui push |
| 2 Putus wiki | EKO + WIKI + WEB | cabut token pribadi di GitHub; izin `ci.yml` web |
| 3 Ukur | WEB (baca) | tidak ada |
| 4 Teks ke ekosistem | EKO | setujui push (+ keputusan teks, default tersedia) |
| 5 Satu pintu | WEB | setujui push |
| 6 Hapus hardcode + noise | WEB | setujui 2 push |
| 7 Pagar | WEB + EKO | setujui push |
| 8 Tutup | EKO + WEB | tidak ada |
