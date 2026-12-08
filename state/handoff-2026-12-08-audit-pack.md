# Handoff 2026-12-08: paket audit konten (PR-E, jvto-ekosistem)

Branch: `claude/funny-cerf-xomuc8` (harness sesi ini; paket menyebut `claude/eloquent-newton-4xpox3`, yang tidak ada di remote). Basis: `origin/main` sesudah PR #86 dan deploy `bd9b994a` hijau.
Rencana: `state/audit-pack-2026-12-08/{CLAUDE,TECH_SPEC,EXECUTION_PLAN,APPROVED_PLAN}.md`. Keputusan pemilik A–G + default Q1–Q8 dicatat di `state/goals.json` (`audit-pack-2026-12-08-owner-choices`, E00).

## Status per commit (semua: bukti LOKAL = IN_PROGRESS sampai diukur di produksi)

| Commit | Tugas | Isi |
|---|---|---|
| E00 | T00 | snapshot produksi "sebelum" `state/qa/audit-pack-2026-12-08-before.json` + alat + tes |
| E01 | T01 | langkah booking 01 tidak lagi menyuruh WhatsApp dulu (EN+ID) |
| E02 | T03 | aturan reschedule pindah ke kebijakan booking + "Last reviewed 2026-08-11" (bukan v5) |
| E03 | T05 | hub /policy: body_md tinggal intro |
| E04 | T10 | booking-information: salinan hukum dibuang, ringkasan + tautan |
| E05/E06 | T07/T08 | rijik-monthly-closure → weather-and-closures; police-escort-for-groups → safety-on-tours (isi dipindah dulu) |
| E07 | T22+T02 | hub /travel-guide: H1 "East Java Field Guide" (tanpa "Rulebook"), satu penunjuk precedence, empat rak |
| E08 | T23 | satu rumah per topik packing / best-time / weather; suhu bibir kawah 5–10°C (5–8°C Jul–Agu) |
| E09 | T25 | /travel-guide/faq: 20 jawaban pendek + tautan rumah |
| E10 | T26–T29 | hub why-jvto, the-jvto-difference (bagian 7 tabel perbandingan), our-story, community-standards |
| E11 | T06 | Six Questions + kartu kru/KTA dicabut dari 3 rute (keputusan C) |
| E12 | T30 | celah registri dokumen verify diisi dari sumber repo; sisanya slot `verify-registry-gap-*` di goals backlog |
| E13a/b | T39 | pilar Ijen: pindah fakta ke rumahnya dulu, lalu ringkas (22 blok + id tetap) |
| E14a–d | T40 | Bromo, Tumpak Sewu, Madakaripura, Papuma diringkas |
| E15 | T41 | H1 hub /destinations di sumber + ItemList lima pilar |
| E16 | T42 | data kapsul rujukan tur + lastReviewed 17 kontrak |
| E17 | T32 | `siteTrustStrip` + label ringkas tile di organization.json |
| E18 | T34 | stub trip di arsip ulasan = TouristTrip (bukan Product) |
| E19 | T35 | tidak ada Review ber-itemReviewed Person: 59 ulasan → paket, 34 → tanpa node; gate `no-review-of-person.test.mjs` |
| E20 | T37 | acquireLicensePage → /policy/image-license; daftar 82 ImageObject pihak ketiga `state/qa/audit-pack-2026-12-08-imageobject-rights.md` |
| E21 | T09 | `state/redirects-2026-12-08.json`, `deploy-count.patch`, PRIORITIES/context/CLAUDE.md 55→53, indeks lama dibersihkan, handoff ini |

## Gerbang pemilik (berurutan)
1. **Terapkan `state/audit-pack-2026-12-08/deploy-count.patch`** di PR yang sama (`git apply state/audit-pack-2026-12-08/deploy-count.patch`). Tanpa itu deploy gagal di langkah hitung rute (CMS 53, bukan 55).
2. Kata "tayangkan sekarang" → merge PR-E. Sebelumnya: tidak ada deploy jvto-web berjalan.
3. Setelah deploy E hijau (revalidate + parity), PR-W (jvto-web, Fase 2): W01 T48 rute pensiun, W02 redirect WS-9 (termasuk 2× 301 di atas), strip navbar/footer (T32), tabel verify (T51), kapsul tur (T42), H1 hub destinasi (T41), the-jvto-difference, T35-W (`buildTeamSchemas`, `reviewLinker`, `globalEntityNodes`), T36 history-artifacts, T37-W (`src/lib/schemas/imageRights.ts` → `/policy/image-license`; `scripts/image-rights.test.ts` membandingkan kedua repo), `audit:tours`.

## Jeda antara deploy E dan W (diketahui, disengaja)
- **Wajib di PR-W sebelum deploy web berikutnya** (review adversarial 2026-12-08): `jvto-web/scripts/validate-review-detail-pages.mjs:155-160` mensyaratkan node `#review` untuk setiap id ulasan dan berjalan di `deploy.yml:143`; 34 ulasan sengaja tanpa node Review sejak E19. Ubah validator agar melewati id yang graph ekosistemnya tidak memuat Review, atau deploy web gagal.
- T35 belum selesai di live sampai PR-W: `jvto-web/src/lib/schemas/buildTeamSchemas.ts:147` masih mengemit Review atas Person di halaman kru (gate ekosistem hanya membaca output ekosistem).
- ItemList `/destinations` (E15) belum tayang sampai web membaca graph ekosistem: `builders.ts:469` membuat `#destination-list` sendiri dan `schema.ts:112` hanya menyalin lapisan halaman.
- `jvto-web/scripts/travel-guide-routes.test.ts:33-34` (`GUIDES.length === 11`) dan `publicRouteContract.ts:230-231` gagal terhadap indeks baru sampai W01.
- Dua panduan yang dihapus mengembalikan 404 sampai W02 tayang (redirect ada di web). Jalankan W segera setelah E hijau.
- `verify-live-parity` mungkin menandai teks baru yang belum dirender web (strip, kapsul, H1 hub). Bila gagal: cek urutan deploy, bukan konten.
- Web `scripts/image-rights.test.ts:111` gagal sampai T37-W.

## Verifikasi
```bash
cd /home/user/jvto-ekosistem && npm run preflight
node -e 'console.log(require("./5-experience-engine/manifests/route-output-index.json").routes.length)'   # 339
git grep -F "/travel-guide/rijik-monthly-closure" -- ':!state' ':!docs' ':!archive' | wc -l          # 0
node state/qa/tools/audit-pack-snapshot.mjs --out=state/qa/audit-pack-2026-12-08-after.json          # setelah deploy E+W
```
Dampak GSC: jangan dinilai sebelum 2026-12-16; DONE GSC ≥14 hari setelah tayang.

## Sengaja tidak dikerjakan
D (`/id/` dan hreflang), G (rating Organization), noindex halaman ulasan/kru, pengembalian permalink ulasan, title/description batch 2026-12-02 (ukur ulang 2026-12-16).
