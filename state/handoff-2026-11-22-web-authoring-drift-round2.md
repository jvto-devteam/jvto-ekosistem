# Handoff 2026-11-22: web-authoring-drift-round2 dikerjakan, lokal hijau, BELUM commit/push

## Status
- `state/fix-ready/web-authoring-drift-round2.md` Status = DIKERJAKAN, angka di dalamnya. Sisa kelas yang sama: `web-authoring-drift-round3.md` (SIAP).
- Ekosistem (main, ahead 1 = 1c2ecb98 catatan ronde 1): 4 sumber + 2 output konten. Diff `5-experience-engine`/`public` lain = timestamp saja: jangan di-stage.
- Web (`feat/nav-followups`, sudah fast-forward ke `origin/live` 14a4fe3f): 17 file `src` + `package.json` + tes baru. `.claude/launch.json` bukan milik sesi ini.

## Commit (menunggu "ya" pemilik), path eksplisit
Ekosistem:
```
git add 1-knowledge-and-evidence-core/organization-identity/organization.json 1-knowledge-and-evidence-core/organization-identity/external-entities.json 1-knowledge-and-evidence-core/tours/from-bali.source.json 1-knowledge-and-evidence-core/tours/from-surabaya.source.json 5-experience-engine/public-website/pages/tours__from-bali.website-output.json 5-experience-engine/public-website/pages/tours__from-surabaya.website-output.json state/fix-ready/web-authoring-drift-round2.md state/fix-ready/web-authoring-drift-round3.md state/handoff-2026-11-22-web-authoring-drift-round2.md
git diff --cached --numstat
```
Web:
```
git add package.json scripts/web-authoring-drift.test.ts "src/app/(api)/api/indexnow/route.ts" "src/app/(api)/api/product/[slug]/route.ts" "src/app/(website)/blog/[slug]/page.tsx" "src/app/(website)/destinations/page.tsx" "src/app/(website)/entity/page.tsx" "src/app/(website)/layout.tsx" "src/app/(website)/tours/from-bali/page.tsx" "src/app/(website)/tours/from-surabaya/page.tsx" "src/app/(website)/why-jvto/page.tsx" src/components/website/Footer.tsx src/components/website/WhyJvtoInteractive.tsx src/lib/ecosystemContent/externalEntities.ts src/lib/ecosystemContent/peopleEvidenceProfiles.ts src/lib/ecosystemContent/siteTrustTiles.ts src/lib/schemas/entityGraph.ts src/lib/seo/jsonld/builders.ts
git diff --cached --numstat
```

## Urutan push — WAJIB ekosistem dulu
Web baru membaca `regionLabel`, `pageCopy.browserTitle`, `packagesHeadingLead`. Bila web tayang lebih dulu: footer kehilangan wilayah,
judul /entity jadi "Entity Registry" saja, h2 paket hub hilang. Jadi: push ekosistem -> deploy + revalidasi sukses ->
`curl -s ".../api/website/page?route=/tours/from-bali" | grep packagesHeadingLead` dan
`curl -s ".../api/file?path=1-knowledge-and-evidence-core/organization-identity/organization.json" | grep regionLabel` -> baru web ke `live`.
Smoke setelah web live: footer "2015-2026 PT Java Volcano Rendezvous | East Java, Indonesia"; `<title>` /entity
"Entity Registry | Java Volcano Tour Operator"; h2 hub "4 Private Tours from Bali. Ferry crossing included."; JSON-LD / node dokter
punya name + worksFor.address; /destinations CollectionPage name = "East Java Destinations | Bromo, Ijen & More | JVTO"; /why-jvto panel tetap.

## Jebakan
- `git stash` dipakai sekali untuk membandingkan dengan HEAD (dilarang di sesi bersama); isi dipulihkan utuh. Pakai `git archive HEAD src | tar -x -C <scratch>` (cara yang dipakai untuk uji merah-di-HEAD).
- Heredoc/`sed` memakan backslash; skrip patch ditulis dengan Write tool lalu dijalankan.
