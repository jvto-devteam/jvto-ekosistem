> Superseded by `state/handoff-2026-11-27-f5.md`; its "Open" list is closed or moved there.

# Handoff 2026-11-27 — eksekusi rencana "gantikan Seek Sophie" (F0–F4 tayang)

Acuan prioritas: `state/PRIORITIES.md` + `state/goals.json` `priorities[]` (status per item di `statusNote`).
Keputusan pemilik 2026-11-26 (di `goals.json` `decisions[]`): `org-rating-removed`, `consolidation-301-allowed`,
`id-locale-now`, `copy-authored-in-ekosistem`. Riset: `docs/research/2026-11-26-*.md`.

## Tayang dan terverifikasi live (2026-11-27)

| Item | Ukuran live |
|---|---|
| Rating Organization dicabut | 346/346 URL sitemap 200, 0 node Organization/LocalBusiness/TravelAgency ber-`aggregateRating` |
| lastmod jujur | 0 lastmod dalam 1 jam dari fetch (sebelumnya 24) |
| Pilar Ijen / Bromo / Tumpak Sewu | 22 / 22 / 18 H2 pertanyaan; tautan PDP 13 / 16 / 10; FAQPage + `hasPart` dari blok yang sama |
| Locale /id/ | 3 pilar 200, hreflang en/id/x-default timbal balik, ada di sitemap |
| Konsolidasi | 2 blog Ijen 308 ke rumahnya; CMS route 49 |
| Feed Things to Do | 0 field rating |
| Baseline "sebelum" | `state/seo-baseline/2026-11-26.json`, `state/ai-visibility/ai-baseline-2026-11-26.json` |

PR: ekosistem #38 #39 #40 (+ ini), web #205 #206 #207 #208.

## Terbuka

- **Ukur ulang** GSC (protokol `seo-baseline`) dan baseline AI (protokol `_protocol` di file baseline) pada ≥2026-12-24.
- **Keputusan pemilik:** kalimat "JVTO holds BBKSDA park clearance" (`ijen-crater.content.json` planB dan answer block
  crater-floor, `destinations/index.source.json` answerFirst) tidak punya kredensial pendukung di `credentials.json`;
  tetap tayang karena teks pemilik. Rekomendasi: ganti jadi "JVTO books TWA Kawah Ijen entry tickets for every guest".
- **Butuh sumber:** batas usia Ijen (`CONFLICT-MINIMUM-AGE`); penutupan Hutan Mati (CIT-002); 200–300 penambang (CIT-003);
  foto Ijen dengan kreator tercatat (hero masih foto WhatsApp 2019).
- **OD2:** service account `jvto-reader@jvto-gdata-mcp.iam.gserviceaccount.com` sebagai Restricted user di GSC `sc-domain`.
- **Belum dikerjakan:** P2-PRICE-REVIEWS, P2-CREW-FIELD, P2-REVIEW-LINKS, P3-CORROBORATION (+OD3), P3-PURCHASE-RECON, P5-CWV
  (TBT homepage 3.040 ms).
- **Catatan teknis:** prerender build web dapat membawa data ekosistem lama sampai revalidasi; deploy ekosistem dulu
  lalu web, atau andalkan revalidasi pasca-deploy ekosistem. Rute /id/ tidak ada di daftar revalidasi ekosistem
  (ISR 3600 detik).
