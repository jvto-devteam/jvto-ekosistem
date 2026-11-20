// Read-only xlsx text extraction (no deps): unzip -p to stdout, parse shared strings + sheets.
import { execFileSync } from 'child_process'; import fs from 'fs';
const [, , xlsx, out] = process.argv;
const z = n => execFileSync('unzip', ['-p', xlsx, n], { encoding: 'utf8', maxBuffer: 1 << 28 });
const dec = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&amp;/g, '&');
const ss = [...z('xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => dec([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(t => t[1]).join('')));
const wb = z('xl/workbook.xml');
const names = [...wb.matchAll(/<sheet [^>]*name="([^"]+)"[^>]*sheetId="(\d+)"/g)].map(m => dec(m[1]));
const col = r => { const l = r.replace(/\d+/g, ''); let n = 0; for (const c of l) n = n * 26 + c.charCodeAt(0) - 64; return n - 1; };
const sheets = {};
names.forEach((name, i) => {
  let xml; try { xml = z(`xl/worksheets/sheet${i + 1}.xml`); } catch { return; }
  const rows = [];
  for (const rm of xml.matchAll(/<row [^>]*>([\s\S]*?)<\/row>/g)) {
    const row = [];
    for (const c of rm[1].matchAll(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const t = (c[2].match(/t="(\w+)"/) || [])[1]; const body = c[3] || '';
      const v = (body.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
      const inl = [...body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x => x[1]).join('');
      row[col(c[1])] = t === 's' ? ss[+v] : t === 'inlineStr' ? dec(inl) : v != null ? dec(v) : '';
    }
    rows.push(row);
  }
  if (!rows.length) { sheets[name] = { header: [], rows: [] }; return; }
  const header = rows[0];
  sheets[name] = { header, rows: rows.slice(1).map(r => Object.fromEntries(header.map((h, j) => [h, r[j] ?? '']))) };
});
fs.writeFileSync(out, JSON.stringify(sheets, null, 1));
for (const [n, s] of Object.entries(sheets)) console.log(n, '|', s.rows.length, 'rows |', s.header.join(', '));
