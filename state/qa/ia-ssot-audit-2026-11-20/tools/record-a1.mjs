// Records the owner's A1 decision (2026-11-20) and corrects rows A1 and A7 of approval-list.md.
// Usage: node record-a1.mjs <repo-root>
import fs from 'fs';
const root = process.argv[2];
const f = root + '/state/goals.json';
const raw = fs.readFileSync(f, 'utf8'); const g = JSON.parse(raw);
const ser = (o) => JSON.stringify(o, null, 2).replace(/\n/g, '\r\n') + '\r\n';
if (ser(g) !== raw) throw new Error('goals.json does not round-trip');
if (g.decisions.some((d) => d.id === 'tour-page-ijen-screening-one-home')) throw new Error('already recorded');
g.decisions.push({
  id: 'tour-page-ijen-screening-one-home',
  date: '2026-11-20',
  decision: 'On a tour page the Ijen screening rule has one home, "Mandatory Requirements", with its documents beside it. It stays in: the hero chip, About This Trip (answerFirst), the itinerary day, What\'s Covered, Booking terms, the folded "Ijen health preparation" stage and the FAQ. It is no longer restated in: the Health & safety line (marketing.safetyPositioning), the fitness card (tour-detail-copy.json fitness.*), the "Who this journey fits" entry (label and fitReason of ijen-screening-prepared, which now carries the permit and passport preparation) and travelerRequirements.',
  why: 'Owner complaint 2026-11-20: narrative stacked on the live site. Measured: the screening was stated in 11-12 of about 35 sections on the 13 Ijen tour pages. The first proposal (11 to 6) could not be done: scripts/test/pdp-answer-first.test.mjs requires the SE.35 sentence in answerFirst, scripts/verify-live-parity.mjs requires the Booking terms health row, and the audience entry holds the only passport-copy line on 9 pages. The owner chose the 9-section version.',
  note: 'scripts/sync-audience-fit.mjs writes these fields; scripts/test/audience-fit.test.mjs fails if one of them names the screening or the physician again. scripts/audit-pdp-matrix.mjs used to demand the screening in safetyPositioning and now refuses it. Not changed: 5-experience-engine/partner-feed/google-things-to-do.feed-output.json still holds one "Pre-hike health screening" line; that file has not been regenerated since b8061e57 and differs from the contracts in about 100 other lines.',
});
fs.writeFileSync(f, ser(g));

const a = root + '/state/qa/ia-ssot-audit-2026-11-20/approval-list.md';
const lines = fs.readFileSync(a, 'utf8').split('\r\n');
const i1 = lines.findIndex((l) => l.startsWith('| A1 |'));
const i7 = lines.findIndex((l) => l.startsWith('| A7 |'));
if (i1 < 0 || i7 < 0) throw new Error('rows not found');
lines[i1] = '| A1 | 13 halaman tur yang memuat Ijen (bukan 15) | DIPUTUSKAN 2026-11-20, versi 9 bagian. Skrining Ijen disebut di 11-12 dari ±35 bagian | Dihapus dari: baris Health & safety, kartu Fitness level (7 halaman), butir "bring or meet" (1 halaman); entri "Who this journey fits" diubah menjadi persiapan izin dan paspor. Tetap: chip hero, About This Trip, Itinerary, What\'s Covered, Mandatory Requirements, Documents, Booking terms, Ijen health preparation (terlipat), FAQ. Usulan awal 11 → 6 tidak bisa dijalankan: tiga penjaga menahannya (lihat keputusan `tour-page-ijen-screening-one-home`) | Pembaca yang hanya membuka Health & safety tidak melihat syarat itu di situ |';
lines[i7] = '| A7 | `/verify-jvto/press-recognition` | DITARIK: usulan awal menunjuk blok `body_md` yang tidak tampil di halaman, jadi menghapusnya tidak mengubah apa pun. Rujukan ISBN/halaman 287 Stefan Loose tercetak 4 kali | Perlu jejak ulang tiap cetakan ke field yang benar-benar dirender sebelum diajukan lagi | - |';
fs.writeFileSync(a, lines.join('\r\n'));
console.log('ok');
