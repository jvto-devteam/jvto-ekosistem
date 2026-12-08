# EXECUTION_PLAN.md: Tugas Atomik Berurutan, Paket Audit Konten 2026-12-08

Baca dulu `CLAUDE.md` dan `TECH_SPEC.md` di folder ini. ID tugas (T##) merujuk TECH_SPEC.
Dua PR: **PR-E** (jvto-ekosistem) lalu **PR-W** (jvto-web). Keduanya di branch `claude/eloquent-newton-4xpox3`. Pemilik menggabung PR-E, tunggu deploy hijau, baru PR-W.

## Fase 0: Persiapan
| # | Aksi | Perintah / bukti selesai |
|---|---|---|
| 0.1 | Baca handoff terbaru, PRIORITIES, owner-preferences, ketiga berkas paket | — |
| 0.2 | Sinkron dan catat posisi | `git -C /home/user/jvto-ekosistem fetch --all && git -C … status -sb && git -C … log --oneline origin/main..HEAD`; sama untuk W dengan `origin/live` |
| 0.3 | Tidak ada deploy berjalan | `gh api "repos/jvto-devteam/jvto-ekosistem/actions/runs?per_page=3"` (dan `jvto-web`): semua `completed` |
| 0.4 | Baseline hijau sebelum edit | E: `npm run preflight`. W: `npm run validate && npm run test:guards && npx tsc --noEmit`. Kegagalan prasyarat dicatat, bukan diperbaiki |
| 0.5 | Baca `deploy-vps.yml` baris 97 (allowlist fast/full) dan baris ±168 (hitung rute) | catat: edit `governance.json`, `organization.json`, `tour-detail-copy.json`, dan `scripts/` memicu deploy PENUH, bukan fast |
| 0.6 | T00 snapshot "sebelum" dari produksi | `state/qa/audit-pack-2026-12-08-before.json` ≥70 URL; nol `status:null` |
| 0.7 | Catat keputusan pemilik 2026-12-08 di `state/goals.json` `decisions[]` (id `audit-pack-2026-12-08-owner-choices`, kutip kalimat pemilik, tanggal) dan tandai supersede: `ia-audit-travel-guide-keeps-eleven-guides`, `six-questions-block-stays-on-its-pages` (tiga rute), `policy-hub-precedence-shown-twice-until-gate-changes` (setelah T05 terbukti), `travel-guide-text-edits-by-approval` (hanya hub /travel-guide, H1). `/id/` dan `org-rating-removed` ditegaskan TIDAK diubah | `node -e "JSON.parse(require('fs').readFileSync('state/goals.json'))"` lolos; `trust-claims-integrity.test.mjs` hijau |

## Fase 1: PR-E (jvto-ekosistem), urutan commit
Tiap tugas: edit sumber → `JVTO_GENERATED_AT=<ISO> npm run render:web-content` → `npm run render:llms` → tes tugas → `git diff --stat` hanya berkas yang diharapkan → commit `E<id>: <ringkas> (<T##>)`. Bila selisih hanya CRLF: `git checkout -- 5-experience-engine/json-ld`.

| Urut | Commit | Tugas | Selesai bila |
|---|---|---|---|
| 1.01 | E01 | T01 langkah booking | `git grep -F "confirmed WhatsApp"` = 0; `test:schema`, `check:single-home` hijau; i18n hash terbarui |
| 1.02 | E02 | T03 reschedule dipindah ke policy + stempel "Last reviewed" | kalimat reschedule ada di policy; `policy-literals-in-sync`, `payment-policy-parity` hijau; baseline `policies` tidak naik |
| 1.03 | E03 | T05 dedupe `body_md` hub /policy | `npm run audit:ecosystem-visible-content` hijau (di W, render lokal); `single-home` policies menyusut atau tetap |
| 1.04 | E04 | T10 booking-information (potong 8, 9, FAQ 4–6; kotak ringkasan) | `travel-guide-source-shape` (baris diperbarui), `payment-policy-parity` hijau; 0 hit "Recovery Fee" di berkas itu |
| 1.05 | E05 | T07 gabung rijik → weather (+ tautan masuk) | rute `rijik-monthly-closure` hilang dari `route-output-index.json`; `link-graph` R4 hijau |
| 1.06 | E06 | T08 gabung police-escort → safety | idem untuk police-escort |
| 1.07 | E07 | T22 hub /travel-guide (H1, hapus duplikat, kotak precedence, rak, hero stat 9) + T02 | `travel-guide-hub`, `travel-guide-nav-names`, `meta-length` hijau; 0 hit "The rulebook before you book" di `TG/` |
| 1.08 | E08 | T23 batas packing/best-time/weather + `fix-ready/ijen-rim-temperature-conflict.md` | `check:single-home` travel-guide 0 |
| 1.09 | E09 | T25 FAQ 20 jawaban | 20 jawaban memuat tautan; `faq-items`, `closure-remedy-single-rule`, `test:ymyl` hijau |
| 1.10 | E10 | T26 + T28 + T29 + T27 (why-jvto hub, our-story, community-standards, the-jvto-difference) | `/verify-jvto` memuat 4 dokumen proof-locker dengan hash penuh; `why-jvto-chrome`, `no-hand-typed-live-numbers`, `document-citations` hijau; `single-home` why-jvto baseline tidak naik |
| 1.11 | E11 | T06 governance Six Questions + OPS-CREW | `claim-coverage.test.mjs` hijau dan matriks `**90/90**`; bila gagal: pulihkan rute dan tulis `fix-ready` |
| 1.12 | E12 | T30 data landasan verify (registry; null + backlog) | `legal-hash-table`, `verify-pages-evidence`, `sha256-guard`, `corroboration-ledger` hijau; backlog id `verify-registry-gap-*` ada |
| 1.13 | E13 | T39 ijen-crater (MOVE-FIRST dulu: commit terpisah "move" lalu "condense") + overlay ID | 22 blok, id sama; FAQPage/hasPart = 22; 8 tema G6 terpetakan; `i18n-source-hash`, `i18n-locked-facts`, `answer-block-claim-refs`, `fanout-contract`, `ijen-incidents`, `ijen-rim-only-access`, `single-home` destinations + cross-family = 0 |
| 1.14 | E14 | T40 empat pilar lain (satu commit per pilar) | tes sama per pilar |
| 1.15 | E15 | T41 hub /destinations (H1 di sumber, ItemList) | `schema-types-index`, `route-schema-contract` hijau; H1 baru ada di sumber |
| 1.16 | E16 | T42 `referenceCapsule` + `lastReviewed` 17 PDP | `audit:tours`/`test:schema` hijau; `lastReviewed` = hari ini pada kontrak yang outputnya berubah |
| 1.17 | E17 | T32 `siteTrustStrip` + `compact` | `tourist-police-term-locked.test.mjs`, `external-parity` hijau |
| 1.18 | E18 | T34 stub TouristTrip | `test:review-schema` hijau |
| 1.19 | E19 | T35 sisi E (resolveItemReviewed, build-person, render) + gate baru "tak ada Review ber-itemReviewed Person" dengan tes penyuntik cacat; daftarkan ke `test:schema` | gate menangkap cacat suntikan; 11 `why-jvto__our-team__*.schema-output.json` tanpa node Review |
| 1.20 | E20 | T37 sisi E (`acquireLicensePage`) | `image-rights-gate` hijau |
| 1.21 | E21 | T09: `state/redirects-2026-12-08.json`, `deploy-count.patch`, perbarui `PRIORITIES.md`/`context/*`, handoff `state/handoff-2026-12-08-audit-pack.md` | berkas ada; patch memuat tepat dua perubahan angka 55→53 (kondisi `contentRoutes.length !== 55` dan pesan error) + komentar riwayat; `grep -c 55` pada baris itu = 0 setelah patch |
| 1.22 | — | Gerbang penutup | `npm run preflight` hijau; `route-output-index.json` = 339 rute; CMS 53; `git diff --name-only origin/main` TIDAK memuat `.github/`; `git grep -F "/travel-guide/rijik-monthly-closure" -- ':!state' ':!docs' ':!archive'` = 0 |
| 1.23 | — | `git push -u origin claude/eloquent-newton-4xpox3`; PR ready-for-review; `subscribe_pr_activity` | PR memuat tabel tugas, daftar yang sengaja tidak dikerjakan (D, G, noindex, permalink, `/id/`), `deploy-count.patch` (diterapkan pemilik), cara batal `git revert <hash>` per commit |

### Gerbang pemilik pada Fase 1
Pemilik: (a) menerapkan `deploy-count.patch` pada PR yang sama, (b) mengatakan "tayangkan sekarang" untuk merge. Sebelum merge: `git fetch`, `gh run list`, tidak ada deploy jvto-web berjalan. Setelah merge: tunggu deploy hijau + langkah "revalidate" berhasil + `/api/file` 200.

## Fase 2: PR-W (jvto-web), setelah deploy ekosistem hijau
Uji lokal memakai data baru: `JVTO_EKOSYSTEM_CONTENT_ROOT=/home/user/jvto-ekosistem`; jalankan `PORT=4178 node server.mjs` di E setelah render, arahkan `JVTO_ECOSYSTEM_BASE_URL` dan `JVTO_EKOSYSTEM_CONTENT_BASE_URL` ke `http://127.0.0.1:4178`; hapus `.next/cache/fetch-cache`. Catat PID dan matikan setelah selesai. Jangan menimpa `NEXT_PUBLIC_SITE_URL`.
| Urut | Commit | Tugas | Selesai bila |
|---|---|---|---|
| 2.01 | W01 | T48 (rute pensiun: sidebar, `publicRouteContract`, tes GUIDES 9, floors, `eeat-alias-drift`, `typed-text.allow`) | `npm run test:routes`, `validate-public-route-contract`, `test:travel-guide-routes` hijau |
| 2.02 | W02 | WS-9 redirect (11 baris tabel) + tes peta redirect | `npm run test:redirects` hijau; tiap baris diuji status+`location`; `/entity` tidak ter-redirect |
| 2.03 | W03 | T49 render rak hub /travel-guide | `npm run build` sukses; hub tidak memuat sentence ganda |
| 2.04 | W04 | T50 community-standards, hub /why-jvto, pemanggilan mati | `web-authoring-drift`, `home-no-handwritten-copy` hijau |
| 2.05 | W05 | T31 tautan ulasan → PDP + tes | tes baru hijau; `validate:review-pages` memuat pemeriksaan `href` |
| 2.06 | W06 | T33 Footer/Navbar strip kepercayaan | nomor `1102230032918` tetap di 4 lokasi legal; tes `web-authoring-drift` baru hijau; halaman statis tidak berubah jadi dinamis (periksa tabel rute build) |
| 2.07 | W07 | T35 sisi W (`buildTeamSchemas`, `buildVerifySchemas`, `globalEntityNodes`) + tes | `crew-graph`, `global-entity-nodes` hijau |
| 2.08 | W08 | T36 Event → CreativeWork | `validate:jsonld-schema` hijau; nol `"@type":"Event"` di history-artifacts |
| 2.09 | W09 | T51 tabel landasan verify | kolom hanya bila berdata; `legal-hash-table`-padanan hijau |
| 2.10 | W10 | T41 H1 hub dari sumber (fallback lama bila kosong) | DOM H1 = teks sumber |
| 2.11 | W11 | T42 render `referenceCapsule` + `loading` gambar | `audit:tours`, `test:tour-family:ci` hijau |
| 2.12 | W12 | T37 sisi W (`acquireLicensePage`) | nilai identik dengan E |
| 2.13 | W13 | `npm run status:set -- AUDIT_PACK_2026_12_08 IN_PROGRESS "<tugas, commit, bukti lokal, sisa>"` | `npm run status:list` menampilkan item |
| 2.14 | — | Gerbang penutup | `npm run validate && npm run test:guards && npm run test:stale && npm run test:redirects && npx tsc --noEmit && npm run build`; `git grep -n "confirmed WhatsApp\|java-tour.com" src` = 0 |
| 2.15 | — | Verifikasi dua jalur schema (CLAUDE.md web): normal dan `JVTO_ECOSYSTEM_BASE_URL=http://127.0.0.1:9 npx next start` pada build yang sama, hanya untuk rute yang schema-nya berubah (hub destinasi, history-artifacts, kru) | kedua jalur tidak melempar; JSON-LD valid |
| 2.16 | — | Push + PR + subscribe | seperti 1.23 |

## Fase 3: Bukti produksi (setelah pemilik merge)
| # | Aksi | Bukti |
|---|---|---|
| 3.1 | Setelah deploy E: T96 (curl, `verify:live-parity`) | `state/qa/audit-pack-2026-12-08-after-e.json`; 2 rute pensiun → 301 (setelah W), indeks 339 |
| 3.2 | Setelah deploy W: ulang T00 (set URL sama) + 11 redirect + 2 kontrol tak berubah (mis. `/destinations/mount-bromo`, `/policy/privacy`) | `…-after-w.json`; perbandingan sebelum/sesudah per URL; kontrol identik |
| 3.3 | Review → PDP: hitung ulang tautan internal ke 17 PDP | `…-review-links.json`: tiap PDP ≥ angka "sebelum"; tabel di TECH_SPEC WS-5 terisi |
| 3.4 | Schema: sapuan 39 URL audit via `gsc_inspect_url` (MCP) bila tersedia, jika tidak `check:live-jsonld` | 0 FAIL kelas Review/Event/Product; catat WARNING sisa |
| 3.5 | V2 PageSpeed 11 URL | angka sebelum/sesudah; tidak ada klaim perbaikan tanpa angka |
| 3.6 | `DONE` per item hanya yang terbukti live; sisanya `IN_PROGRESS` + catatan | `STATUS.yaml`, `goals.json`, handoff |
| 3.7 | Dampak organik | Jangan nilai sebelum 2026-12-16; ukur ulang pasangan `state/qa/gsc-2026-12-07-before.json`; `DONE` GSC butuh ≥14 hari; P1-BBKSDA-HOME ≥2026-12-24 |

## KPI dan sasaran (diukur ulang, bukan dikutip dari audit)
| Dimensi | Metrik | Cara ukur | Target 60–90 hari (usulan audit, perlu diukur ulang) |
|---|---|---|---|
| Duplikasi | grup baru `check:single-home` | CI | 0; baseline policies & why-jvto hanya menyusut |
| Kontradiksi | pasangan konflik redaksi | `git grep` + T96 | 0 (pembayaran, precedence, kredit, stempel) |
| Alur | tautan bolak-balik: halaman non-rumah memuat paragraf rumah topik lain | `audit:render-quality -- --prefix=…` (DUP/FACT) | 0 temuan DUP lintas klaster pada 6 klaster |
| Indeks | URL tipis/duplikat di GSC | GSC Indexing | turun >90% URL 0-klik pada rute yang digabung |
| CTR | `/destinations` (0,46%), `/tours` (1,65%) | GSC query×page, kecuali ID/merek | `/destinations` ≥1,2%, `/tours` ≥2,5% (usulan) |
| Schema | error FAIL Review/Event/Product | GSC Rich Results | 0 FAIL |
| CWV | TBT/LCP 11 URL | PageSpeed | TBT <200 ms usulan; LCP ijen-crater ≤2,5 dtk |
| AI | Fixed Prompt Set (`state/ai-visibility/prompts.json`, ≥3 run, ID/SG/US) | sesuai PRIORITIES G4/G16 | tanpa set prompt baru |

## Penanganan kegagalan
- Tes gagal 2× → `git checkout -- <path tugas>`; `state/fix-ready/<id>.md` (template `state/fix-ready/README.md`); lanjut.
- Konflik merge dari `main`: berkas generated ambil satu sisi lalu render ulang; bandingkan daftar `scripts` di `package.json` sebelum/sesudah merge.
- Jumlah rute di luar 53/339 → berhenti, batalkan tugas penyebab, lapor 🔴.
- `claim-coverage` tidak 90/90 setelah T06 → kembalikan rute yang menyebabkan celah.
- Overlay ID gagal `i18n-locked-facts` → perbaiki terjemahan, bukan melonggarkan tes.
- Pembatalan: `git revert <hash>` per commit. Setelah revert render ulang; 301 yang sudah live dibatalkan dengan menghapus baris di `next.config.ts` + menaruh kembali sumber panduan dari commit sebelumnya.

## Daftar tindakan pemilik (disajikan sekali di laporan akhir)
O1–O6 di `TECH_SPEC.md` WS-11, ditambah: terapkan `deploy-count.patch`; jawab (bila ingin mengubah default) Q1–Q8 di `CLAUDE.md`.

## Penutup tiap laporan
`## Urgent Next Steps`: 🔴 (risiko produksi, patch hitung rute belum diterapkan, deploy gagal) · 🟡 (keputusan pemilik: Q1 nomor versi kebijakan, Q6 konflik suhu) · 🟢 (backlog `verify-registry-gap-*`, `pdp-zero-reviews-*`, bug `<html lang>` `/id/`). Bila kosong: "Tidak ada urgent next steps".
