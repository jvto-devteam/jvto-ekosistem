// Review follow-up 2026-11-20: makes the A1 decision text match what the page keeps.
// Usage: node record-a1-fix.mjs <repo-root>
import fs from 'fs';
const f = process.argv[2] + '/state/goals.json';
const raw = fs.readFileSync(f, 'utf8'); const g = JSON.parse(raw);
const ser = (o) => JSON.stringify(o, null, 2).replace(/\n/g, '\r\n') + '\r\n';
if (ser(g) !== raw) throw new Error('goals.json does not round-trip');
const d = g.decisions.find((x) => x.id === 'tour-page-ijen-screening-one-home');
d.decision = 'On a tour page the Ijen screening rule has one home, "Mandatory Requirements", with its documents beside it. It stays in: the hero chip, About This Trip (answerFirst), the itinerary day, What\'s Covered, Booking terms, the "Who is responsible across the journey?" block (its roles line and the folded "Ijen health preparation" stage) and the FAQ. It is no longer restated in: the Health & safety line (marketing.safetyPositioning), the fitness card (tour-detail-copy.json fitness.*), the label and fitReason of the "Who this journey fits" entry ijen-screening-prepared, and travelerRequirements. That entry keeps its two preparation items (share health information with the medical professional; bring a printed passport copy).';
d.note += ' The section count after this change is to be measured on production with tools/topic-stacking.mjs, not assumed. The same push also carries 10 search-index titles that follow meta.navLabel since 22b46486 (catch-up of an output that was not regenerated then).';
fs.writeFileSync(f, ser(g)); console.log('ok');
