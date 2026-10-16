# Baseline web — Fase 3 (ukur dasar, baca-saja)

Versi 1 · 2026-10-11 · diukur dari `D:\jvto-web` HEAD `23c2278d` (local, tertinggal 1 commit dari `origin/live` = `26da716d`, commit otomatis status vulkanik) dan produksi `https://javavolcano-touroperator.com`. Tidak ada perubahan kode/commit di jvto-web.
Label: [terukur] dijalankan dan dilihat; [terbaca] dari kode.

## Preflight [terukur]
- `git fetch --all` web: live behind 1; hanya `?? state/` (milik sesi lain, tidak disentuh). Tidak ada `.git/*.lock`.
- `gh run list` web dan EKO: tidak ada `in_progress`. EKO: ahead 2 dari origin/main, `deploy-vps.yml` termodifikasi (bukan milik sesi ini). Satu run EKO "Deploy JVTO Ecosystem" 11:17Z gagal, run 11:28Z sukses.

## Angka dasar
| Ukuran | Hasil | Perintah |
|---|---|---|
| reconcile-facts | **9 konflik** (roadmap menyebut 10; selisih 1, lihat Tidak diketahui) — 1 elevasi Ijen 2769≠2386 (`HomeVolcanoStatus.tsx:23`), 1 Hiace maxPax 11≠9 (`tourPackageDetail.ts:92`), 7 Trustpilot 4.8≠4.7 (`destinations/page.tsx:28`, `destinations/[slug]/page.tsx:68-71` ×4, `tours/from-bali/page.tsx:31`, `tours/from-surabaya/page.tsx:31`). Exit 1; 7 fakta, 474 file | `node scripts/reconcile-facts.mjs` (di EKO) |
| measure-site-noise | 62 halaman, 155.554 kata; pengulangan satu halaman 1,3% (1.974 kata); boilerplate (10+ halaman) 29,2% (45.488 kata); 207 kalimat boilerplate; 46 pasangan near-dup | `node scripts/measure-site-noise.mjs` (di EKO) |
| — tour | 20 halaman, rata-rata **5.248 kata**, **43%** boilerplate, 14 near-dup | idem |
| — seksi lain (halaman, kata rata-rata, boilerplate) | home 1p 2.377w 0% · blog 4p 1.096w · contact 1p 227w · destinations 6p 944w · isic 1p 345w · policy 4p 743w · travel-guide 12p 1.345w (21 near-dup; 17 di `/travel-guide/ijen-health-screening`) · verify-jvto 5p 1.235w · why-jvto 6p 1.627w | idem |
| audit-render-quality `--prefix=/tours` (produksi) | 20/20 rute, **105 temuan**: DUP-EXACT 70 + DUP-CONTAINED 19 = **89 duplikasi**; NAMING 16; FACT(info) 15. Exit 1 | `MSYS_NO_PATHCONV=1 node scripts/audit-render-quality.mjs --prefix=/tours` (di web) |
| audit-provenance (prototipe `state/prototype-audit-provenance.mjs`, dijalankan lewat salinan sementara di `scripts/`, sudah dihapus) | 63 rute, 3.127 blok ≥60 karakter, **49 blok hanya-web** (NEW=49, allowlist tidak dipakai). Exit 1 | `node scripts/_tmp-prov.mjs --root=D:/jvto-ekosistem --allowlist=D:/nonexistent.json` |

## G0.2 — build web tanpa akar ekosistem
**Varian A (semua jalur mati)**: `JVTO_EKOSYSTEM_CONTENT_ROOT=/nonexistent`, `JVTO_EKOSYSTEM_CONTENT_BASE_URL`, `JVTO_ECOSYSTEM_BASE_URL`, `NEXT_PUBLIC_ECOSYSTEM_BASE_URL` = `http://127.0.0.1:9`, fetch-cache dihapus. Hasil: **`npm run build` GAGAL (exit 1)**: `Failed to collect page data for /why-jvto/our-team/[slug]` ← `canonicalPeople: could not read people.json from jvto-ekosistem (local sibling dir and HTTP fetch both failed)` (satu `throw` yang disengaja, `src/lib/people/canonicalPeople.ts:102` [terbaca]). Jadi tidak ada daftar "halaman kosong" dari varian ini: web tidak bisa dibangun tanpa ekosistem sama sekali.

**Varian B (perintah literal)**: `JVTO_EKOSYSTEM_CONTENT_ROOT=/nonexistent` dan `JVTO_EKOSYSTEM_CONTENT_BASE_URL=` kosong. [terbaca] `configuredBase || DEFAULT_ECOSYSTEM_BASE_URL` di tiap reader: kosong **tidak** mematikan HTTP, jatuh ke ekosistem produksi (itu yang dibuktikan 2026-09-02). Hasil: build exit 0, 106/106 halaman statis; `next start -p 4179` dibandingkan dengan produksi untuk **325/325 rute sitemap** (teks tampak, setelah normalisasi email Cloudflare `[email protected]` dan spasi): **325 identik, 0 berubah, 0 kosong, 0 non-200**. Dua selisih mentah yang tersisa adalah artefak: tanggal verifikasi vulkanik (`/`: 2026-10-11 live vs 2026-10-10 lokal, karena web lokal tertinggal 1 commit) dan spasi sebelum email di 5 rute tour.
Kesimpulan terukur: dengan HTTP hidup, tier disk tidak dibutuhkan (konsisten dengan keputusan "web tidak memakai VPS"); lubang yang ditutup teks cadangan hanya akan tampak bila HTTP juga mati — dan di situ build berhenti sebelum teks cadangan sempat dipakai.

## Tidak diketahui
- Selisih 9 vs 10 konflik: roadmap menyatakan 10. Kandidat [dugaan, BELUM DIVERIFIKASI]: satu salinan sudah diperbaiki sejak angka itu ditulis, atau pola pencocok berubah. Menutupnya: `git log -p` untuk `fact-registry.json` dan web sejak angka 10 dicatat.
- Daftar pasti teks cadangan yang menutup lubang saat HTTP mati: butuh mode di mana `canonicalPeople` tidak melempar (itu perubahan kode, di luar Fase 3) atau pembacaan statis `FALLBACK_*` (Fase 6b).
- Pemulihan: build web terakhir di `.next/` sekarang = Varian B (lokal). Tidak ada yang di-commit.

## Changelog
- v1 2026-10-11: dibuat.
