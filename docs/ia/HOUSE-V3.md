# Rumah JVTO v3 — satu rumah, delapan sayap

Status: blueprint eksekusi, 2026-12-04. Basis data: `origin/main` (bukan checkout lokal yang tertinggal).
Tujuan: menggabungkan struktur Seek Sophie, disiplin bukti Intelligence Studio, dan blueprint pilar
Competitive SEO Audit menjadi satu rumah yang datanya berasal dari JVTO.

Peta keputusan teknik (adopt / adapt / defer / jangan ulang): [ADOPTION-MAP.md](ADOPTION-MAP.md).

## 0. Hukum rumah

1. Satu niat, satu rumah. Setiap URL hanya menjawab satu kelompok pertanyaan; topik yang sama tidak
   dibuat menjadi URL kedua.
2. Satu H1, lalu H2/H3 yang tumbuh sesuai niat: panduan 1 : 4 : 14, hub 1 : 4 : 11, produk 1 : 14 : 8
   (angka Seek Sophie, dipakai sebagai arah bukan target kaku).
3. Jawaban sebelum penjelasan. Setiap halaman punya answer-first 40–100 kata yang menyebut subjek,
   angka, sumber, dan tanggal.
4. Setiap halaman menaut satu langkah naik (hub/destinasi) dan satu langkah turun (produk/POI/panduan).
5. Bukti duduk di sebelah klaim: angka + sumber + tanggal + otoritas. Null berarti tidak dirender,
   bukan diisi tebakan.
6. Modul, bukan halaman bebas. Halaman disusun dari pustaka modul yang sama; tampilan berubah karena
   data, bukan karena kode baru per halaman.
7. Schema mengikuti entitas: WebPage + TouristAttraction + FAQPage (pilar), TouristTrip + Product +
   Offer (PDP), Article + BreadcrumbList (panduan), CollectionPage + ItemList (hub), Organization
   (entitas).
8. Gambar membawa creator, credit, copyrightNotice, license, acquireLicensePage; foto tamu tidak
   pernah diklaim milik JVTO.
9. Teks yang terlihat ditulis di `jvto-ekosistem`; `jvto-web` hanya merender
   (`web-renders-never-authors`).
10. Rute baru hanya lahir bila ada minimal tiga modul unik yang belum punya rumah, dan ada data untuk
    mengisinya. Kalau belum, perluas rumah yang ada.

## 1. Tiga referensi, tiga kontribusi

| Referensi | Yang diambil | Yang tidak diambil |
|---|---|---|
| Seek Sophie (clone `ia-reverse-engineering`) | Archetype magazine/itineraries/cities/collections/experiences/hosts/locale; rasio heading; kepadatan gambar; fan-out FAQ; matriks tautan antar-archetype; urutan modul halaman koleksi dan experience | Skala 4.209 URL, rating host, review bercampur, markup Product untuk artikel |
| Competitive SEO Audit Ijen | Blueprint pilar Ijen (H1, definition block, quick facts, heading lengkap, answer blocks, modul akses, POI, product ladder); diagnosis kanibalisasi; prioritas data integrity | Angka kompetitor yang belum diverifikasi; klaim bahwa struktur tertentu menyebabkan ranking |
| Intelligence Studio V4 | SSOT/claim register, evidence class, dynamic access/tariff, route intelligence, overland loop, DOM↔JSON parity, owner gates, roadmap 25 tugas | Angka rute/geometri yang masih `pending_validation`; rute baru sebelum disetujui |

Prinsip penggabungan: **Seek Sophie memberi bentuk, Intelligence Studio memberi disiplin bukti, Audit
memberi cetak biru pilar dan komersial. JVTO memberi isi.**

## 2. Peta rumah

Delapan sayap, 24 template. Angka "live" per 2026-12-04 dari `origin/main`: 81 halaman live,
269 review redirect, route index 341 (four crew-name reviews removed 2026-12-05).

| Sayap | Template | Rute sekarang | Status |
|---|---|---|---|
| 1. Front door | home | `/` | ada, upgrade |
| | hub destinasi | `/destinations` | ada, upgrade |
| | hub tur | `/tours`, `/tours/from-bali`, `/tours/from-surabaya` | ada, upgrade |
| 2. Destinasi | pilar destinasi | 5 `/destinations/<slug>` | ada, upgrade |
| | modul POI | di dalam pilar | ada sebagian |
| 3. Niat | things-to-do | belum | tunda sampai 3 crew visit |
| | access & closures | `/travel-guide/weather-and-closures`, `/travel-guide/rijik-monthly-closure` | ada, gabung sebagai modul |
| | health | `/travel-guide/ijen-health-screening` | ada, kuat |
| | getting there | di pilar/panduan | ada, belum mandiri |
| | stay | di pilar | ada, belum mandiri |
| 4. Itinerary | itinerary 3D2N/4D3N/5D4N | 17 PDP | ada di PDP, belum jadi halaman rencana |
| | overland loop | belum | riset V4, belum rute |
| 5. Tur | PDP | 17 `/tours/...` | ada, upgrade |
| | banding tur | di pilar | tambah modul, bukan URL |
| 6. Panduan | hub panduan | `/travel-guide` | ada |
| | panduan spoke | 11 | ada, sebagian perlu TOFU |
| | blog/field notes | 2 | ada, tambah tautan |
| 7. Trust | hub trust | `/why-jvto`, `/verify-jvto`, `/why-jvto/our-team` | ada |
| | spoke trust | 7 | ada |
| | review hub + arsip | `/why-jvto/reviews`, `/page/N` | ada, upgrade |
| | entity/person | `/entity`, 11 crew | ada |
| 8. Lokal & pasar | locale `/id/` | 8 | ada |
| | market | `/markets/malaysia`, `/markets/singapore` | ada |
| | legal/utility | 5 policy + contact + isic | ada |

### Rute baru: hanya empat kandidat, semuanya bergerbang data

| Kandidat | Syarat | Rumah data |
|---|---|---|
| `/destinations/<slug>/things-to-do` | ≥3 POI dengan crew visit (tanggal, crew id, foto ber-creator) | `things-to-do-ijen.places.json` (sekarang 0/3) |
| `/travel-guide/east-java-loop` | rute, jarak, toll, jam, dan penginapan tervalidasi | `ijen-route-*`, `east-java-loop-*` (masih kandidat) |
| `/itineraries/<slug>` | 3 itinerary unik yang tidak sekadar menyalin PDP | itinerary intelligence + product contracts |
| `/compare/<cluster>` | ≥3 produk dengan harga/durasi/pickup yang bisa dibandingkan | 17 product contracts (data sudah ada) |

Urutan: **compare** paling siap (data ada, satu URL), lalu **things-to-do** setelah crew visit,
lalu **loop**, lalu **itinerary**. Jangan buat empat-empatnya sekaligus.

## 3. Anatomi template inti

### 3.1 Pilar destinasi (Seek Sophie collection + audit pillar)

1. Hero: H1, answer-first, 6 quick facts, status chip, CTA.
2. At a glance: elevasi, trailhead, jarak, durasi, difficulty, harga dari.
3. Why go / what makes it unique.
4. What to do or see: kartu POI, tautan ke things-to-do bila ada.
5. Route & terrain: route ID, jarak, elevation gain, waktu, profil.
6. Access status: alert level, rim, crater floor, closure, sumber + tanggal.
7. Health & safety: certificate, screening, doctor, gas mask.
8. Getting there: Bali, Surabaya, Banyuwangi, Bondowoso.
9. Best time & weather.
10. Where to stay.
11. Compare tours: tabel/card, harga From, durasi, pickup, destinasi.
12. Field notes: panduan/blog yang relevan.
13. Reviews: ringkasan platform, 6 kutipan, tautan arsip.
14. FAQ: pertanyaan sebagai heading.
15. Sources & freshness.

### 3.2 PDP tur (Seek Sophie experience + JVTO evidence)

1. Hero: nama, harga From, durasi, origin, rating per tur.
2. Highlights.
3. About this trip / who it fits.
4. Itinerary day-by-day.
5. Accommodation.
6. Transport & pickup.
7. Inclusions / exclusions.
8. Requirements & health.
9. Booking terms / cancellation.
10. Packing.
11. Who operates this trip: PT, NIB, crew, verify link.
12. Reviews.
13. Destinations on this tour.
14. More tours.
15. FAQ.
16. Schema.

### 3.3 Review archive (Seek Sophie reviews + JVTO platform separation)

1. Header: total, average from stars, platform note.
2. Platform summary: Google/Trustpilot/TripAdvisor, each with its own count.
3. Rating distribution.
4. Filters: platform, stars, tour, guide, photos.
5. Cards: platform badge, stars, date, quote, reviewer, tour, crew, original link, photo.
6. Pagination.
7. Schema: CollectionPage + Review + ItemList, filtered pages noindex.

### 3.4 Panduan (magazine)

1. H1 + answer-first.
2. Quick answer / key facts.
3. Question H2/H3.
4. Evidence block with source and date.
5. Related tours.
6. Related guides.
7. FAQ.
8. Sources.

### 3.5 Hub (cities/collections)

1. H1 + intro.
2. Filters/chips.
3. Cards (produk/panduan/POI).
4. FAQ.
5. Field notes.
6. Explore more.
7. Schema CollectionPage/ItemList.

## 4. Yang sudah ada (jangan diulang)

- 5 pilar sudah punya answer-first, 22 answer block Ijen, galeri 91 foto, profil rute, status PVMBG,
  health section, dan 13 tautan tur.
- 17 PDP sudah merender destinasi dari `destinationModules`, punya itinerary, inclusions, FAQ,
  review per tur, dan schema TouristTrip.
- 269 review sudah punya hub, arsip 11 halaman, anchor, 308, dan schema per review.
- 585 foto kru sudah punya creator/credit/license/acquire/copyrightNotice (main, 2026-12-04).
- Web CI sudah menjalankan guards; EKO deploy sudah menjalankan `test:schema` yang memuat
  `ia-contracts`.
- 4 review overlap (291, 293, 295, 296) sudah dihapus dari korpus publik 2026-12-05; 293 = Ghufrano Septyan, alias Gufron yang sebelumnya tidak terdaftar. Rekaman disimpan di archive/reviews-excluded-2026-12-05.json.

## 5. Cara cepat: page factory, bukan page-by-page

Satu slice vertikal = 6 langkah:

1. **Source** di `jvto-ekosistem`: field/modul baru di `*.source.json` atau `*.content.json`.
2. **Contract**: tambah modul ke `house-v3.json` (nama, required data, schema types).
3. **Data adapter** di `jvto-web`: baca field, jangan menulis teks.
4. **Component**: satu komponen modul, dipakai semua halaman.
5. **Schema**: builder di eko, parity test.
6. **Gate**: `ia:gates`, `test:schema`, screenshot mobile/desktop.

Tiga track paralel:

| Track | Isi | Output |
|---|---|---|
| A. Data/evidence | POI crew visit, route measurement, reviewer names, image rights | slot terisi, bukan tebakan |
| B. Template | pilar, PDP, review archive, hub | komponen + schema |
| C. Content | perluasan panduan TOFU, field notes, compare copy | halaman terisi |

Urutan 4 gelombang:

| Gelombang | Deliverable | Ukuran selesai |
|---|---|---|
| W1 (2–3 hari) | Review archive v3 | filter, distribusi, kartu, noindex filter, screenshot |
| W2 (3–5 hari) | Ijen pillar v3 | 15 modul, compare table, field notes, schema, DOM parity |
| W3 (1 minggu) | 4 pilar lain + 17 PDP | modul sama, data sama, tidak ada teks baru per halaman |
| W4 (1 minggu) | Hub, origin, compare | 3 hub + 2 origin + 1 compare; rute baru hanya yang lolos gerbang |

## 6. Riset yang benar (hanya 3 lubang)

1. **POI crew visit**: 3 tempat (Jagir, Kalibendo, Kawah Wurung) butuh tanggal, crew id, foto
   ber-creator. Sumber: crew/ops, bukan scraping.
2. **Route measurement**: jarak, elevation gain, durasi, gate hours, toll. Sumber: GPX/driver log,
   bukan AllTrails/Seek Sophie.
3. **Reviewer names**: 4 pilar tanpa reviewer record. Sumber: owner/doctor, bukan rekaan.

Selain tiga itu, data sudah ada di eko. Jangan riset ulang yang sudah ada; jangan mengisi null dengan
asumsi.

## 7. Definisi selesai satu halaman

- Answer-first terlihat, 40–100 kata.
- Modul wajib ada; modul opsional hanya tampil bila data ada.
- Schema valid, tidak ada node yatim.
- Minimal 1 tautan naik + 1 turun, keduanya kontekstual.
- Mobile 375 px dan desktop 1440 px terlihat.
- `ia:gates` tidak menambah error; `test:schema` hijau.
- Tidak ada teks yang hanya ada di web.

## 8. First slice: review archive v3

Alasan: halaman yang paling terlihat, data 269 review sudah lengkap, tidak perlu rute baru.
Yang ditambah: ringkasan distribusi, filter platform/rating/tour/guide/foto, kartu dengan foto,
noindex untuk URL filter, pagination yang mempertahankan filter. Teks filter ditulis di
`reviews.source.json`, bukan di web.

## 9. Catatan koreksi data

- Produksi/main: 269 review setelah pembersihan (Google 208, Trustpilot 40, TripAdvisor 21); platform total Google 206,
  Trustpilot 63, TripAdvisor 21. Jangan pakai 271/273 dari checkout lama.
- `copyrightNotice` sudah ada di main (commit 616fecd6); jangan ulang proyek 1.208 gambar.
- PDP sudah merender link pilar; jangan tambah dua link pilar lagi.
- CI web sudah punya `guards.yml`; patch lama obsolete.
