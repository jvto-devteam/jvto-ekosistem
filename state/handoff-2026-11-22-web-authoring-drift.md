# Handoff 2026-11-22: web-authoring-drift-families (11 butir) dikerjakan, lokal hijau, BELUM commit/push

## Status
- `state/fix-ready/web-authoring-drift-families.md` Status = DIKERJAKAN, angka di dalamnya.
- Ekosistem (main): 6 sumber diubah (field baru saja) + 7 website-output konten. Sisa diff `5-experience-engine` = timestamp saja: jangan di-stage.
- Web (`feat/nav-followups`, bukan `live`): 12 file `src`. `.claude/launch.json` milik sesi lain: jangan di-stage.
- Review adversarial (workflow 3 lensa + verifikasi): 0 defek terkonfirmasi; 1 hardening diambil (address TouristAttraction kosong tidak dipancarkan).

## Commit (menunggu "ya" pemilik), path eksplisit
Ekosistem:
```
git add 1-knowledge-and-evidence-core/blog/index.source.json 1-knowledge-and-evidence-core/tours/from-bali.source.json 1-knowledge-and-evidence-core/tours/from-surabaya.source.json 1-knowledge-and-evidence-core/destinations/index.source.json 1-knowledge-and-evidence-core/home/index.source.json 1-knowledge-and-evidence-core/why-jvto/our-team.source.json 5-experience-engine/public-website/pages/blog.website-output.json 5-experience-engine/public-website/pages/destinations.website-output.json 5-experience-engine/public-website/pages/home.website-output.json 5-experience-engine/public-website/pages/tours__from-bali.website-output.json 5-experience-engine/public-website/pages/tours__from-surabaya.website-output.json 5-experience-engine/public-website/pages/why-jvto__our-team.website-output.json state/fix-ready/web-authoring-drift-families.md state/fix-ready/web-authoring-drift-round2.md state/handoff-2026-11-22-web-authoring-drift.md
git diff --cached --numstat
```
Web:
```
git add "src/app/(website)/blog/page.tsx" "src/app/(website)/destinations/[slug]/page.tsx" "src/app/(website)/page.tsx" "src/app/(website)/policy/page.tsx" "src/app/(website)/tours/from-bali/page.tsx" "src/app/(website)/tours/from-surabaya/page.tsx" "src/app/(website)/tours/page.tsx" "src/app/(website)/why-jvto/our-team/page.tsx" "src/app/(website)/why-jvto/our-team/[slug]/page.tsx" src/lib/ecosystemContent/blog.ts src/lib/ecosystemContent/destinationDetail.ts src/lib/routes/publicRouteContract.ts src/lib/schemas/buildBlogSchemas.ts src/lib/schemas/buildDestinationsSchemas.ts src/lib/schemas/buildPolicySchemas.ts
git diff --cached --numstat
```

## Urutan push (gerbang pemilik) — WAJIB ekosistem dulu
Build dengan data ekosistem LIVE (field belum ada) membuktikan: bila web tayang duluan, emphasis hub, Service.name/serviceType/areaServed,
"Related Destinations" dan 11 bio kru HILANG (G3). Jadi: push ekosistem `main` -> tunggu deploy + revalidasi sukses -> `curl -s
https://ekosistem.javavolcano-touroperator.com/api/website/page?route=/destinations` memuat `relatedHeading` -> baru web ke `live`
(cabang `feat/nav-followups` dirapikan/digabung dulu, lihat W0 handoff open-items).
Smoke setelah web live: `/tours/from-bali` memuat "Ferry crossing included.", `/destinations/mount-bromo` "Related Destinations",
`/why-jvto/our-team/boy` bio tampil, JSON-LD `/policy` ItemList 3 item.

## Jebakan yang dibayar sesi ini
- `.env.local` web men-set `JVTO_EKOSYSTEM_CONTENT_BASE_URL` (ekosistem LIVE). Build lokal yang menguji sumber lokal:
  `JVTO_EKOSYSTEM_CONTENT_BASE_URL= JVTO_EKOSYSTEM_CONTENT_ROOT=D:/jvto-ekosistem npx next build`, lalu baca `.next/server/app/*.html`.
- `check:typed-text` mengukur LIVE dan tidak menangkap lima literal ronde 1 (substring cocok di string lain): bukan alat ukur untuk butir ini.
- Web tidak punya skrip `typecheck`; pakai `npx tsc --noEmit -p .`.

## Berikutnya
- `state/fix-ready/web-authoring-drift-round2.md` (7 butir, SIAP).
