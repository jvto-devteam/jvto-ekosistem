# stale-branches-cleanup: 16 cabang lokal sudah ter-merge, tersisa sebagai sumber konflik kejutan

Status: SELESAI
Ditemukan: 2026-11-21, sesi penyetelan dua repo (keluaran `session-hygiene.mjs start --brief`: WARN local-branches di kedua repo)
Repo: keduanya

## Bukti [terukur 2026-11-21]
- ekosistem: `git branch --merged origin/main` memuat `chore/data-hygiene`, `chore/ia-audit-execution` (dan `codex/eeat-core`, TIDAK disentuh: dipakai worktree, ditandai `+`).
- web: `git branch --merged origin/live` memuat 14 cabang tanpa worktree: `claude/asset-curator-ugc-bd7c84`, `claude/port-commerce-8276d5`, `claude/port-home-f890e4`, `claude/port-story-994e10`, `claude/port-support-b25b4a`, `claude/skin-wave1-evidence-why-support-729351`, `claude/skin-wave2-destination-guide-ff1f51`, `codex/eeat-ymyl-evidence-amplification`, `feat/nav-from-ekosistem`, `fix/pdp-itinerary-first`, `fix/privacy-policy-redirect`, `rollback-2026-10-25`, `rollback/pre-skin`, `tour-pdp-v2`.
- Tidak ter-merge, JANGAN dihapus: ekosistem `backup/pre-rollback-2026-10-27`, `codex/tour-forensic-conformance`; web `backup/pre-rollback-2026-10-27`, `claude/audit-design-sistem-c780dc`, `design/skin-v2`, `codex/tour-forensic-conformance`, `feat/nav-followups` (cabang aktif, 1 commit belum di-push).
- Stash ekosistem (2 entri) tidak disentuh; butuh pemeriksaan isi.

## Dampak ke pembaca atau AI
Tidak ada. Ini kebersihan alat kerja; manfaatnya: sesi tidak lagi memuat 20+ cabang basi dan peringatan hygiene berkurang.

## Perbaikan (siap tempel)
Hanya menghapus pointer cabang lokal; commit tetap ada di `origin`. `-d` (huruf kecil) menolak cabang yang belum ter-merge, jadi aman bila daftar di atas keliru.
```
cd /d/jvto-ekosistem && git branch -d chore/data-hygiene chore/ia-audit-execution
cd /d/jvto-web && git branch -d claude/asset-curator-ugc-bd7c84 claude/port-commerce-8276d5 claude/port-home-f890e4 claude/port-story-994e10 claude/port-support-b25b4a claude/skin-wave1-evidence-why-support-729351 claude/skin-wave2-destination-guide-ff1f51 codex/eeat-ymyl-evidence-amplification feat/nav-from-ekosistem fix/pdp-itinerary-first fix/privacy-policy-redirect rollback-2026-10-25 rollback/pre-skin tour-pdp-v2
```

## Verifikasi
`node D:/jvto-web/scripts/session-hygiene.mjs start --brief`: jumlah `local-branches` turun dari 25 (web) dan 5 (eko) ke 11 dan 3. Kontrol: `git log -1 origin/live` dan `origin/main` tidak berubah.

## Undo
`git branch <nama> <sha>` dari `git reflog`, atau `git fetch origin <nama>` bila cabangnya ada di remote.

## Gerbang
Penghapusan massal butuh izin eksplisit (aturan global). Satu "ya hapus cabang lokal ter-merge" dari pemilik cukup.

## Bukti penutup [terukur 2026-11-21]
Dihapus 16 cabang lokal (2 ekosistem, 14 web) dengan `git branch -d`, semuanya sukses tanpa penolakan. Cabang lokal: ekosistem 6 -> 4, web 26 -> 12. `origin/main` bc91d9b6 dan `origin/live` 889876d3 tidak berubah. Izin pemilik: "Ya, hapus" (2026-11-21). SHA terakhir tiap cabang ada di keluaran hapus; pulihkan dengan `git branch <nama> <sha>`.
