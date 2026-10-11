# Handoff: memutus hubungan dengan repo llm-wiki

Dibuat 2026-10-11. Keputusan: `llm-wiki-link-cut` di `state/goals.json`. Label: [terukur] dijalankan dan dilihat; [BELUM] belum dikerjakan.

## Sudah diputus
- **Ekosistem** (commit lokal, belum di-push, jadi nightly sync di GitHub masih jalan sampai push): dihapus `scripts/sync-knowledge-from-llm-wiki.mjs`, `scripts/lib/llm-wiki-sync/`, `scripts/test/llm-wiki-sync/`, `archive/llm-wiki-snapshot/` (9 file), workflow `sync-knowledge-from-llm-wiki.yml` (pendengar `repository_dispatch` dan cron), skrip npm `sync:llm-wiki*` dan `test:llm-wiki-sync`, entri `paths-ignore` dan klasifikasi di `deploy-vps.yml`, `.gitignore`. `trust-claims.json` kini milik ekosistem: angka usang "4.8/5 (51 reviews)" dan "Google 123" dibuang; ia dijaga `trust-claims-integrity.test.mjs` (istilah pensiun, tiga blok claims/aeoSnippets/faq, nomor bukti) dan `no-hand-typed-live-numbers.test.mjs` (kini memindai file itu juga; merah di HEAD, hijau sekarang).
- **Repo llm-wiki** [terukur]: secret `JVTO_EKOSISTEM_DISPATCH_TOKEN` dan `JVTO_WEB_DISPATCH_TOKEN` dihapus (`gh secret list --repo sambuko82/llm-wiki` kosong). Tidak ada pendengar `repository_dispatch` di web [terukur], jadi token web memang tak dipakai.
- **jvto-web**: secret `GH_PAT` dihapus (hanya komentar yang menyebutnya; komentar CI sendiri menulis token itu "no longer authenticates").

## Yang hanya Anda yang bisa: cabut token-nya di GitHub
Menghapus secret tidak mencabut tokennya; token pribadi yang dulu dibuat untuk itu masih berlaku. Buka https://github.com/settings/personal-access-tokens (fine-grained) dan https://github.com/settings/tokens (classic), cari token yang dibuat sekitar 2026-06-09 (untuk web), 2026-08-22 (untuk ekosistem) dan 2026-05-18 (`GH_PAT`), lalu **Delete**. Jangan hapus token `JVTO_WEB_READ_TOKEN` yang baru (dibuat 2026-10-11; dipakai workflow verifikasi hash).

## [BELUM] Sisa di jvto-web (sesi web, perubahan `ci.yml` perlu izin tertulis Anda)
- `.github/workflows/ci.yml` masih men-checkout `sambuko82/llm-wiki` dan menjalankan `npm run sync:packages` + drift check pada `src/data/package-readiness`. Tidak ada pembaca runtime di `src/` [terukur: grep kosong]; hanya `scripts/validate-package-readiness-consumption.mjs`, `scripts/sync-package-readiness.mjs`, `scripts/sync-blog.mjs`, `scripts/check-fact-drift.mjs` (membaca `trust-claims.json` dan `people.json`), `docs/wiki-sync-log.md`, `STATUS.yaml`. Rencana: hapus langkah wiki di `ci.yml`, skrip sync-*, skrip npm `sync:packages`, bundel `src/data/package-readiness` dan pointer `_manifest.json:33`; pertahankan `check-fact-drift` hanya bila ia diganti `reconcile-facts` dari ekosistem. Bukti: `npm run build` lulus, `ci.yml` tidak lagi menyebut llm-wiki, `git grep -i llm-wiki -- src scripts .github` kosong (docs/arsip riwayat dibiarkan).
- Repo `sambuko82/llm-wiki` sendiri tidak diubah (workflow `ci.yml`-nya akan "warn and skip" karena secret tidak ada, tidak merah). Bila Anda tidak lagi memakai wiki, arsipkan repo itu di Settings; bila masih dipakai sebagai ruang kerja Anda, tidak ada yang perlu diubah di sana.

## Verifikasi pasca-push (ekosistem)
`gh run list` menunjukkan tidak ada lagi run "Sync Knowledge from llm-wiki"; `gh workflow list` tidak memuatnya; `node scripts/reconcile-facts.mjs --web=none` bersih; `curl -s ".../api/file?path=1-knowledge-and-evidence-core/credentials-and-public-evidence/trust-claims.json"` tidak memuat "51 reviews".
