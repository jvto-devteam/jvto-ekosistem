# Handoff 2026-12-10: Cetak Biru Enam Pilar MECE, §5 per poin

Permintaan pemilik 2026-12-10: kerjakan cetak biru re-clustering per poin, mulai §5. Cetak biru ditulis dari data sebelum
audit pack 2026-12-08; sebagian besar poinnya sudah tayang. Status di bawah diukur di PRODUKSI 2026-12-10 lewat browser
(fetch ke javavolcano-touroperator.com), bukan dari dokumen.

## Cabang
| Repo | Cabang | Isi |
|---|---|---|
| jvto-ekosistem | `claude/project-thread-8xy8z1` | "Rulebook" hanya di /policy, FAQ precedence 5 tingkat, CTA why-jvto, `policyNextSteps`; preflight exit 0 |
| jvto-web | `claude/project-thread-8xy8z1` | 51 URL tur lama 410 → 301, "Next step" di subhalaman /policy, arsip ulasan noindex; tsc/lint/test:redirects/build lulus |

Urutan tayang: ekosistem dulu (deploy + revalidasi hijau), lalu web. Jangan berdekatan (satu VPS).

## 5.1 Matriks enam pilar
| Pilar | H1 live | Status |
|---|---|---|
| /destinations | "East Java Volcanoes & Waterfalls: 5 Sites on One Private Circuit" | sudah tayang |
| /tours | "Private East Java Volcano Tours from Surabaya & Bali" | sudah tayang |
| /travel-guide | "East Java Field Guide: Preparation, Health & Logistics" | sudah tayang |
| /why-jvto | "Why Travel with JVTO: Private, Police-Led & Accountable" | sudah tayang |
| /verify-jvto | "Verify JVTO: Official Licenses, Police Orders & Public Audit Trail" | sudah tayang |
| /policy | "Booking Rulebook & Legal Policies" | sudah tayang; kata "Rulebook" di community-standards + CTA home dibuang (cabang ini) |

## 5.2 A/B/C
Sudah tayang (diukur): 301 /destinations/{bromo,ijen,tumpak-sewu,madakaripura}, /public/destinations/mount-ijen, /tour-from-*,
/packages/*, /experiences/*, /tours/from-surabaya/2d1n, rijik → weather-and-closures#, police-escort → safety-on-tours#,
bromo-vs-ijen-comparison, finish-in-bali, blog medical checkup → ijen-health-screening, /why-jvto/proof-transparency, /trust,
/privacy-policy, /policy/return, /policy/booking-cancellation, /id/* → EN. Email java-tour.com 0 di /destinations. "or confirmed
WhatsApp" 0 di /tours/from-bali. H1 pasangan 3D2N sudah beda (Overland Surabaya→Bali vs Discovery from Surabaya). Six Questions
dan KTA 0 di /policy/*. history-artifacts tanpa Event. Profil kru tanpa Review. Canonical ?utm_* bersih. Breadcrumb bernama.

Cabang ini: 51 URL tur lama (N-day slug, /tours/tours/*, /tours/destination/*, /tours/from-*/Nd, /tours/yogyakarta*) 410 → 301
ke produk yang sama; FAQ jawaban terakhir menyebut hierarki 5 tingkat; arsip /why-jvto/reviews/page/N noindex, follow + keluar
sitemap (keputusan pemilik 2026-12-10, web#262).

Tidak dikerjakan, dengan alasan:
- /entity → /verify-jvto/legal: /entity halaman hidup yang dikunci tes `live pages are never redirected` (jvto-web). Dipertahankan.
- Six Questions di 3 panduan (ijen-health-screening, safety-on-tours, weather-and-closures): panel = kapsul 1 kalimat + tautan
  ke rumah bukti, persis format yang cetak biru minta; mencabutnya membuat sel matriks kepercayaan tak terjawab
  (`claim-coverage.test.mjs`, baseline hanya boleh menyusut). Dipertahankan.
- Tautan 2 paket alternatif di PDP: ditahan oleh `focus-paid-bookings-2026-12-07` (bekukan edit halaman tur sampai core update
  Desember + 1 minggu).

## 5.3
Sudah: satu H1 per halaman (29 rute dicek), trust strip footer (W06), rak 4 di /travel-guide, destinasi menaut 2+ destinasi lain.
Cabang ini: CTA why-jvto ke /tours dan /verify-jvto; subhalaman /policy menaut balik ke booking-information + /tours.

## Manual untuk pemilik (di luar repo)
- help./mail.: `jvto-web/infra/subdomain-redirects.conf` (help. belum punya DNS; mail. host email).
- Google Ads: ganti final URL warisan, hentikan iklan ke /travel-guide/faq dan halaman non-komersial, cabut utm_medium=organic.
- GBP Activities + Spotinga: link ber-`utm_medium=organic` (GSC 2026-06..12) berasal dari sana.
- GA4: Key Events (§6.2).

## Verifikasi sesudah tayang
```bash
curl -sI https://javavolcano-touroperator.com/tours/3-day-ijen-and-bromo-and-madakaripura-waterfall-from-bali-to-surabaya | grep -iE '^(HTTP/|location:)'  # 301 -> /tours/from-bali/ijen-bromo-madakaripura-3d2n
curl -s https://javavolcano-touroperator.com/policy/privacy | grep -c data-policy-next-steps   # >=1
curl -s https://javavolcano-touroperator.com/travel-guide/faq | grep -c "five levels apply"     # >=1
curl -s https://javavolcano-touroperator.com/why-jvto/community-standards | grep -ci rulebook   # 0
curl -s https://javavolcano-touroperator.com/destinations | grep -c data-policy-next-steps      # 0 (kontrol)
curl -s https://javavolcano-touroperator.com/why-jvto/reviews/page/2 | grep -o 'name="robots" content="[^"]*"'  # noindex, follow
```
