# Handoff 2026-11-22: web-authoring-drift round 3 (LIVE di kedua repo)

LIVE: ekosistem de1a2061 (run 45021311325 sukses, API menyajikan navLabel/band_heading/tap_hint/foto), lalu web 17082081
ke `live` (run 45021556503 sukses). Smoke live 21/21: /why-jvto ("active crew.", § 01–§ 06, "Tap ...", foto homestay, tanpa
"named crew."), footer 7 label baru + "Tumpak Sewu Waterfall", tanpa "All Private Tours"; node dokter `/` dan `/verify-jvto`
identik dengan sebelum deploy. Commit di bawah sudah dijalankan; berikutnya: `web-authoring-drift-round4.md`.

Hasil: /why-jvto hub, node dokter, label footer dan tes evidence-graph sekarang membaca ekosistem; tidak ada lagi teks/nomor itu diketik di web.

## Terverifikasi [terukur]
- Web `npx tsc --noEmit -p .` bersih; `npm run test:guards` exit 0 (11 tes, 0 gagal; `test:evidence-graph` kini di rantai).
- Merah di HEAD (salinan `git archive HEAD src scripts`): `test:web-authoring-drift` 1 gagal, `test:evidence-graph` 2 gagal. Hijau di working tree.
- Ekosistem: `test:review-schema && test:schema` lulus, `check:single-home` 0 baru, `validate:schema` 339/339. Render: 8 output berubah isi, sisanya timestamp.
- Build lokal (`JVTO_EKOSYSTEM_CONTENT_ROOT=D:/jvto-ekosistem`) exit 0. Teks tampak lokal vs live:
  - /why-jvto: hanya `11 named crew.` -> `11 active crew.` (kata sumber pemilik `heading_template`), eyebrow digabung jadi satu node teks (kata sama).
  - footer semua halaman: `All Private Tours` -> `All Tours` (tours `navLabel` sumber), `Tumpak Sewu` -> `Tumpak Sewu Waterfall` (nama record destinasi).
  - gambar `<img>` identik. Foto homestay §03 dulu fallback web; kini blok image di sumber `story-timeline` (URL sama).
- Node JSON-LD dokter di `/` dan `/verify-jvto`: identik byte-per-byte live vs lokal.
- Review adversarial (workflow, 3 lensa + verifikasi): 0 cacat kode; 3 temuan = dua perubahan kata di atas + urutan push di bawah.

## Tidak dikerjakan di ronde ini (dipindah, bukan dibuang)
- `state/fix-ready/web-authoring-drift-round4.md` [SIAP]: `siteName`/nama merek 44 salinan di 31 file, alamat kantor 6 salinan (organization.json belum punya "Badean"), chrome why-jvto (pill, fileTag, WhyLink, indeks, judul FAQ, aria-label "Named crew").

## Commit (menunggu "ya" pemilik), path eksplisit
Ekosistem:
```
git add 1-knowledge-and-evidence-core/why-jvto/index.source.json 1-knowledge-and-evidence-core/blog/index.source.json 1-knowledge-and-evidence-core/markets/singapore.source.json 1-knowledge-and-evidence-core/markets/malaysia.source.json 1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/legal.source.json 1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/police-safety.source.json 1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/press-recognition.source.json 1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages/history-artifacts.source.json 5-experience-engine/public-website/pages/why-jvto.website-output.json 5-experience-engine/public-website/pages/blog.website-output.json 5-experience-engine/public-website/pages/markets__singapore.website-output.json 5-experience-engine/public-website/pages/markets__malaysia.website-output.json 5-experience-engine/public-website/pages/verify-jvto__legal.website-output.json 5-experience-engine/public-website/pages/verify-jvto__police-safety.website-output.json 5-experience-engine/public-website/pages/verify-jvto__press-recognition.website-output.json 5-experience-engine/public-website/pages/verify-jvto__history-artifacts.website-output.json state/fix-ready/web-authoring-drift-round3.md state/fix-ready/web-authoring-drift-round4.md state/handoff-2026-11-22-web-authoring-drift-round3.md
git diff --cached --numstat
```
Web (`feat/nav-followups`, sinkron dengan `origin/live` 96fb7465):
```
git add package.json scripts/evidence-graph.test.ts scripts/web-authoring-drift.test.ts "src/app/(website)/layout.tsx" "src/app/(website)/why-jvto/page.tsx" src/components/website/Footer.tsx src/lib/ecosystemContent/familyNav.ts src/lib/ecosystemContent/peopleEvidenceProfiles.ts src/lib/schemas/entityGraph.ts
git diff --cached --numstat
```
Jangan stage: `.claude/launch.json` (web), `state/context/families.md`, `state/explored.md`, `crew-phone-public-api.md`, `web-guards-not-in-ci.*`, `handoff-2026-11-21-konteks-dasar-1.md`, `redesign-validation/` (sesi lain), timestamp-only output.

## Urutan push WAJIB: ekosistem dulu
Web baru membaca `navLabel` (blog, markets x2, verify-jvto x4), `tap_hint`, `band_*`, blok image story-timeline. Web tayang lebih dulu =
7 link footer hilang, h2 §06 dan dua kalimat "Tap ..." hilang, foto §03 hilang. Jadi: push ekosistem -> deploy + revalidasi sukses ->
```
curl -s "https://ekosistem.javavolcano-touroperator.com/api/website/page?route=/blog" | grep -o '"navLabel":"[^"]*"'
curl -s "https://ekosistem.javavolcano-touroperator.com/api/website/page?route=/why-jvto" | grep -o '"band_heading":"[^"]*"'
```
-> baru web ke `live`. Smoke setelah web live: footer berisi "Insights", "Legal &amp; Licenses", "Tumpak Sewu Waterfall";
/why-jvto berisi "active crew.", "Tap a year.", "trust stack.", foto homestay; node dokter `/` masih punya SIP + STR identifier.

## Jebakan
- Edit/heredoc memakan backslash: regex tes ditulis `[.]`, bukan escape.
- `whyMetaRows(..., [])`: fallback NIB di web dihapus; meta-rows sumber yang tampil.
