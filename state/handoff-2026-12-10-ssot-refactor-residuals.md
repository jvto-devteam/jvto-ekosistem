# Handoff 2026-12-10: "SSOT refactor" prompt — residuals only

Permintaan pemilik: jalankan prompt 6 langkah (ulasan, ImageObject, H1–H6, copy, gerbang CI, render). Fase 0 menunjukkan
prompt itu ditulis dari snapshot SEBELUM audit pack 2026-12-08; yang sudah tayang tidak dikerjakan ulang (lihat tabel
"Already done" di rencana). Pembekuan `focus-paid-bookings-2026-12-07` dihormati: tidak ada edit judul/deskripsi tour demi posisi,
tidak ada putaran foto/hak gambar.

## Keadaan
| Repo | Cabang | Isi |
|---|---|---|
| jvto-ekosistem | `claude/elegant-pasteur-72kvt0` | perubahan di bawah; `npm run preflight` exit 0; indeks 339 rute / 53 CMS (tanpa ubah workflow) |
| jvto-web | tidak disentuh | hanya catatan serah-terima di bawah |

## Yang berubah (terlihat pengunjung)
- Ulasan: Google Maps disebut pertama di /why-jvto/reviews (H1 baru "Verified JVTO Guest Reviews: Google Maps, Trustpilot & TripAdvisor"),
  markets MY/SG, blog unlicensed-operator, hub why-jvto, kartu rating /verify-jvto; profil Google Maps pertama di `review-platforms.json`.
- Kalimat "No other East Java operator…" (4 halaman) diganti fakta berbukti: Sprin/4954/XI/2020, Detik.com 14 Mar 2021, NIB 1102230032918
  (keputusan `police-claim-evidence-anchored-2026-12-10`).
- /policy: answer-first dan summary menyebut empat halaman (tiga v5.1 + image licence Version 1).
- Judul H2 panduan: Tumpak Sewu, Bromo, Ijen health screening, packing (tidak lagi "The route", "Related Destination", dst.).
- BBKSDA: teks yang menyebut bbksdajatim.org sebagai portal saat ini → ayoketamannasional.kehutanan.go.id (situs lama kini dialihkan ke
  situs polisi desa di AS, dicek 2026-12-10). Artikel pelatihan HPWKI 2024 → URL KSDAE dari pemilik; artikel KSDAE 2 Nov 2026
  (kepengurusan jasa transportasi/troli Ijen, BBKSDA + Koperasi Artha Wana + HPWKI) masuk ledger koroborasi + press_coverage.
- Hiperbola "breathtaking" dihapus dari pilar Ijen dan Tumpak Sewu. Bio Rendi ("unforgettable moments") tidak diubah: kata-katanya sendiri.

## Yang berubah (tidak terlihat)
- JSON-LD: 70 Review di arsip ulasan yang menunjuk `#organization` (self-serving) dihapus; Review hanya untuk ulasan ber-paket.
- `scripts/lib/crew-author-guard.mjs` + `sync-google-reviews.mjs`: ulasan baru berpenulis bernama kru/pendiri tidak masuk; ulasan di
  `archive/reviews-excluded-*.json` tidak kembali.
- `page.h1` di setiap `*.website-output.json` (`scripts/lib/page-h1.mjs`); H1 empat subhalaman /verify-jvto disalin ke sumber
  (`pageContent.hero.h1`, teks identik dengan yang tayang).
- legal.source.json: 5 preview `.png` → `.webp` yang ada di inventaris; slug `*-preview-png` yang menggantung → `-webp`.
- Inventaris: foto pendiri self-hosted (`/founder/agung_sambuko.webp`, Wikimedia tetap sebagai `image_same_as`).
- vehicle-plans jeep `capacity` "4-6 pax" → "4 pax" (sama dengan `maxPax: 4` dan aturan rooming).
- Rute array kontrak `bromo-madakaripura-ijen-3d2n` mengikuti urutan itinerary (Bromo → Madakaripura → Ijen).
- Lima gerbang baru di `test:schema`: review-crew-and-default, image-paths-and-hosts, headings-readability, whatsapp-booking-boundary,
  llms-url-hash-parity (masing-masing dengan cacat suntikan).

## Ke pemilik (tidak dikerjakan)
- Ulasan #315 "Kiki C" (TripAdvisor 2019-01-19): nama depan sama dengan guide Kiki. Tamu atau kru? Tercatat di `AUTHOR_CHECK_PENDING`.
- ~~Kredensial SE.1658 menaut PDF `05012024_Edaran_Pembukaan_TWA_Kawah_Ijen.pdf` … cek isi PDF.~~ SELESAI 2026-12-12: pemilik menyatakan isi PDF adalah SE.1658 (dugaan SE.35 tidak pernah dicek). PDF kini tampil di galeri /verify-jvto.
- Panduan/pilar Bromo menulis "jeeps seat up to 6" (kursi fisik) sementara aturan operasional 4 tamu per jeep. Tidak diubah.
- T-shirt: kontrak (10+, selalu) vs policy §3.8 (≥12, bila tertulis) dibiarkan (keputusan `tshirt-contract-wording-kept-2026-12-10`).

## Serah-terima jvto-web (tidak wajib untuk deploy ini)
1. Baca `page.h1` dari output alih-alih memilih field per template.
2. Empat subhalaman /verify-jvto: render H1 dari `pageContent.hero.h1` (sekarang diketik di `page.tsx`).
3. H1 /why-jvto/reviews mengikuti `meta.title` otomatis; tidak ada perubahan kode.

## Urutan tayang
Merge PR ekosistem ke `main` (= deploy, izin pemilik), tunggu `deploy-vps.yml` hijau + revalidasi + `verify-live-parity`.
Sesudah tayang: `curl -s https://javavolcano-touroperator.com/why-jvto/reviews | grep -c "Verified JVTO Guest Reviews"` (≥1) dan
`curl -s https://javavolcano-touroperator.com/tours/from-bali | grep -c "No other East Java"` (0).
