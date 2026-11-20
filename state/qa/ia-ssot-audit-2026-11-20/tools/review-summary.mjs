// Summarises the adversarial-review workflow journal: findings per lens with the second reviewer's verdict.
import fs from 'fs';
const [, , journal, out] = process.argv;
const lines = fs.readFileSync(journal, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
const results = lines.filter(l => l.type === 'result');
const val = r => r.result ?? r.value ?? r.output ?? r;
const finders = results.map(val).filter(v => v && Array.isArray(v.findings));
const verds = results.map(val).filter(v => v && Array.isArray(v.verdicts)).flatMap(v => v.verdicts);
const all = [];
for (const f of finders) for (const x of f.findings) { const v = verds.find(y => y.title === x.title); all.push({ ...x, verdict: v?.verdict ?? 'NOT RECHECKED', recheck_reason: v?.reason ?? '' }); }
fs.writeFileSync(out, JSON.stringify({ finders: finders.length, verdicts: verds.length, findings: all }, null, 1));
console.log('result lines', results.length, '| finder results', finders.length, '| findings', all.length, '| verdicts', verds.length);
const order = { high: 0, medium: 1, low: 2 };
for (const f of all.sort((a, b) => order[a.severity] - order[b.severity])) {
  console.log(`\n[${f.severity} / ${f.verdict}] ${f.title}`);
  console.log('   where: ' + f.where.replace(/\s+/g, ' ').slice(0, 200));
  console.log('   evidence: ' + f.evidence.replace(/\s+/g, ' ').slice(0, 520));
  if (f.recheck_reason) console.log('   recheck: ' + f.recheck_reason.replace(/\s+/g, ' ').slice(0, 300));
}
