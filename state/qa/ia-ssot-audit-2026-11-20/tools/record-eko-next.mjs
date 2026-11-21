// Paket 1 (2026-11-21): bounds the push authorisation recorded on 2026-11-20 and adds the open owner items.
// Usage: node record-eko-next.mjs <repo-root>
import fs from 'fs';
const root = process.argv[2];
const f = root + '/state/goals.json';
const raw = fs.readFileSync(f, 'utf8'); const g = JSON.parse(raw);
const ser = (o) => JSON.stringify(o, null, 2).replace(/\n/g, '\r\n') + '\r\n';
if (ser(g) !== raw) throw new Error('goals.json does not round-trip');
const d = g.decisions.find((x) => x.id === 'single-execution-order-2026-11-20');
const LIMIT = ' Limit, added 2026-11-21: the push authorisation in this decision covered the 2026-11-20 plan only and is used up; every later push needs the owner\'s word again. The menu push to jvto-web (161858d3) went out with two gates of that plan not green (five viewport widths, fallback path without ekosistem); the five widths were measured clean on production afterwards, the fallback path is still untested.';
if (d.note?.includes('Limit, added 2026-11-21')) throw new Error('already recorded');
d.note = (d.note ?? '') + LIMIT;
fs.writeFileSync(f, ser(g));

const a = root + '/state/qa/ia-ssot-audit-2026-11-20/approval-list.md';
let text = fs.readFileSync(a, 'utf8');
if (text.includes('## E. Butir baru 2026-11-21')) throw new Error('section E exists');
const E = [
  '',
  '## E. Butir baru 2026-11-21',
  '',
  '| # | Yang terukur | Rekomendasi | Risiko bila rekomendasi salah |',
  '|---|---|---|---|',
  '| E1 | Alamat email di `/contact` tidak terbaca di teks halaman oleh pembaca tanpa JavaScript (tolok ukur 2026-11-21: S4 "NOT ON PAGE"; Cloudflare menyamarkannya) dan tidak ada di `llms.txt`. Email hanya terbaca di JSON-LD | Tambahkan email ke `llms.txt` (satu baris di sumber feed); penyamaran Cloudflare di halaman dibiarkan karena menahan spam | Alamat lebih mudah dipanen robot spam dari `llms.txt` |',
  '| E2 | Metrik privat tersimpan di repo: `metrics-baseline-2026-11.json` (sesi GA4 per halaman, ID properti), `tools/audit-sheets.json` dan `tools/audit-docx01.txt` (klik, impresi, posisi per URL), alamat akun layanan pembaca. Repo privat; tidak dilayani API ekosistem; ikut ter-rsync ke VPS | Biarkan. Riwayat git tetap memuatnya walau dipindah, dan angka ini dipakai untuk ukur ulang 2026-12-18 | Bila repo suatu hari dibuka, angka trafik ikut terbuka |',
  '| E3 | Feed Google Things to Do (`5-experience-engine/partner-feed/google-things-to-do.feed-output.json`) tertinggal dari kontrak tur: regenerasi uji 2026-11-20 mengubah 114 baris tambah / 136 baris hapus (antara lain "Quality Hotel Accommodation", "Milky Way stargazing", dan satu baris skrining yang sudah dihapus dari halaman). Tidak ada langkah npm atau CI yang menjalankan pembuatnya | Regenerasi dalam satu commit tersendiri dan tinjau seluruh diff sebelum push, karena feed ini dibaca Google | Teks produk di Google berubah sekaligus di 17 tur; bila ada rumusan baru yang keliru, ia ikut terbit |',
  '',
  'Tidak diajukan sebagai butir: blok "Six questions to ask any operator". Terukur di `stacking/topic-stacking-2026-11-20.json`: blok itu tampil di 14 halaman dan menambah tepat 1 bagian untuk tiga topik (skrining Ijen, legalitas, penutupan) di tiap halaman itu. Pemilik sudah memutuskan blok ini tetap (`six-questions-block-stays-on-its-pages`).',
  '',
].join('\r\n');
text = text.replace(/(\r\n)*$/, '\r\n') + E;
fs.writeFileSync(a, text);
console.log('ok');
