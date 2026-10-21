# Handoff 2026-10-22: gerbang lintas-repo, penjaga hash, referensi @id

Belum di-commit, belum di-push (menunggu persetujuan pemilik). Rencana: `C:\Users\JAVA VOLCANO\.claude\plans\polymorphic-foraging-orbit.md`.

## Selesai lokal [terukur]
- EKO: `scripts/lib/sha256.mjs` (`requireSha256`) dipakai `render-llms-txt.mjs` dan `lib/evidence-ledger.mjs`: hash kosong/bukan 64 hex kini melempar error, tidak lagi tercetak "undefined" atau hilang diam-diam. Kredensial ber-`documentUrl` wajib punya hash.
- EKO: `verify-evidence-hashes.mjs` gagal bila ada aset inventory tanpa hash/preview/file ("unresolved" sebelumnya hanya dicetak). Hasil: 17 kredensial ok, 49 inventory ok, 0 mismatch.
- EKO: `deploy-vps.yml` langkah baru "Verify public/llms.txt matches the knowledge feed" (render ulang, diff tanpa baris `compiled`); revalidate tanpa secret kini `::warning::` (tetap exit 0).
- EKO: `scripts/verify-jvto.mjs` + `npm run verify:jvto` (14 gerbang offline di dua repo, `--live` menambah verify-live-parity). Offline hijau, 70 detik. Tes: `sha256-guard.test.mjs`, `verify-jvto.test.mjs` (di rantai `test:schema`; bagian web dilewati bila jvto-web tidak ada).
- WEB (cabang `live`): `globalEntityNodes.ts` kini menyelesaikan 14 organisasi eksternal (`/entity/#org-*`) sebagai stub; tes baru di `scripts/global-entity-nodes.test.ts` (20 lulus). `buildPolicySchemas.ts`: fallback hardcoded pembatalan dihapus, node tidak dikeluarkan bila `schemaFacts` kosong; tsc bersih.

## Koreksi atas temuan auditor
- Enam KTA kru tanpa pindaian sudah punya slot terbuka (`crewCredentialSlots`, `awaiting_scan_from_owner`) dan tes menghitungnya: tidak diubah.
- "685 referensi menggantung" = jumlah per-berkas dari 32 id unik di output EKO; sebagian besar disuplai web (orang, WebSite, istilah, `#webpage` tur).

## Belum / keputusan pemilik
1. D3: bukti kredensial Organization hanya di `/`. Usul: simpul `@id` terpisah dari EKO untuk rute lain. Belum dikerjakan.
2. `llms-full.txt` tidak ada generatornya: buat atau keluarkan dari lingkup.
3. `#org-kemenkumham` (51 berkas EKO) tidak ada di `EXTERNAL_ENTITIES` web: perlu entri baru atau penentuan pemilik node.
4. Belum dikerjakan: `CollectionPage` di `SINGLETON_TYPES` (perlu ukur dulu agar tidak menjatuhkan simpul sah), gerbang web tak-CI (`validate:geo` dll.) ke `ci.yml` web, pengecekan harga/lead-time lintas repo, `jvto-config.json` (2019/2016 vs `legal_incorporation_year` null; belum dua metode).
5. Setelah commit: urutan push EKO dulu, tunggu deploy + `curl -sI`, baru WEB. Tinjau langkah llms.txt di CI pada run pertama.
