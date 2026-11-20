// After a render: lists files whose diff is content, and restores the ones that changed only a timestamp.
// Usage: node split-render-diff.mjs <worktree> [--restore]
import { execSync } from 'child_process';
const [, , wt, flag] = process.argv;
const run = c => execSync(c, { cwd: wt, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1 << 28 });
const files = run('git -c core.safecrlf=false diff --name-only').split('\n').filter(Boolean);
const real = [], ts = [];
for (const f of files) {
  const d = run(`git -c core.safecrlf=false diff -U0 -- "${f}"`);
  const ch = d.split('\n').filter(l => /^[+-]/.test(l) && !/^(\+\+\+|---) /.test(l)).filter(l => !/generated_at|generatedAt|"updated_at"|lastGenerated|Generated:|generated on/i.test(l));
  (ch.length ? real : ts).push(f);
}
console.log('changed', files.length, '| timestamp-only', ts.length, '| content', real.length);
for (const f of real) console.log('  ' + f);
if (flag === '--restore') { for (let i = 0; i < ts.length; i += 40) run('git checkout -- ' + ts.slice(i, i + 40).map(f => `"${f}"`).join(' ')); console.log('restored', ts.length); }
