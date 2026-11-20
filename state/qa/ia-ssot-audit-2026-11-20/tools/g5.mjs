// G5: layer trace L1 -> L7 per Page_ID. Reads audit sheets + page-id-map + both repos. Writes .audit/discovery only.
import fs from 'fs'; import path from 'path';
const [, , sheetsJson] = process.argv;
const E = 'D:/jvto-ekosistem', OUT = E + '/.audit/discovery';
const sheets = JSON.parse(fs.readFileSync(sheetsJson, 'utf8')); const tabs = Object.values(sheets);
const by = (t, id) => tabs[t].rows.find(r => r.Page_ID === id) || {};
const mapFile = OUT + '/page-id-map.json'; const map = JSON.parse(fs.readFileSync(mapFile, 'utf8'));
const inv = JSON.parse(fs.readFileSync(OUT + '/ekosistem-inventory.json', 'utf8'));
const rd = f => { try { return fs.readFileSync(path.join(E, f), 'utf8'); } catch { return ''; } };
const norm = s => s.toLowerCase();
const dnorm = s => s.toLowerCase().replace(/(\d)[.,\s](?=\d)/g, '$1');
const anchors = fact => [...new Set((fact.match(/[A-Za-z0-9][A-Za-z0-9./\-]*\d[A-Za-z0-9./\-]*/g) || []).map(t => t.replace(/[.,/\-]+$/, '')).filter(t => !/^00[0-9][A-Z]?$/.test(t) && t.toUpperCase() !== 'SHA-256').filter(t => t.replace(/\D/g, '').length >= 3 || /[a-z]/i.test(t) && t.length >= 6))];
const has = (hay, hayD, tok) => hay.includes(norm(tok)) || (tok.replace(/\D/g, '').length >= 3 && hayD.includes(dnorm(tok)));
const clip = (s, n = 170) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

const d1files = inv.source_files.items.map(x => x.file).concat(fs.readdirSync(E + '/1-knowledge-and-evidence-core', { recursive: true }).map(String).filter(x => x.endsWith('.json')).map(x => '1-knowledge-and-evidence-core/' + x.split(path.sep).join('/')));
const D1raw = [...new Set(d1files)].map(rd).join('\n'); const D1 = norm(D1raw), D1d = dnorm(D1raw);
for (const p of map.pages) {
  const id = p.page_id, t3 = by(2, id), t2 = by(1, id), t1 = by(0, id);
  const isDyn = /\[/.test(p.L1_audit.url_slug); const prefix = p.L1_audit.url_slug.replace(/\[.*$/, '');
  const famRoutes = isDyn ? inv.route_output_index.routes.filter(r => r.route.startsWith(prefix)) : [];
  const l2files = [...inv.source_files.items.filter(s => s.route && (isDyn ? s.route.startsWith(prefix) : s.route === p.L1_audit.url_slug)).map(s => s.file), ...p.L2_ekosistem_source.data_files];
  const l3files = isDyn ? famRoutes.map(r => r.websiteOutput).filter(Boolean) : [p.L3_ekosistem_output.index_entry?.websiteOutput].filter(Boolean);
  const l2 = l2files.map(rd).join('\n'), l3 = l3files.map(rd).join('\n');
  const H2 = norm(l2), H2d = dnorm(l2), H3 = norm(l3), H3d = dnorm(l3);
  const raw = t3.Entitas_Fakta_Terverifikasi || '';
  const placeholder = raw.includes('BUTUH_INPUT_DATA') && raw.length < 120;
  const facts = raw && !placeholder ? raw.split(/;\s*/).filter(Boolean) : [];
  const rows = [];
  for (const f of facts) for (const a of anchors(f)) rows.push({ fact: clip(f, 90), token: a, in_L2_source: l2 ? has(H2, H2d, a) : null, in_L3_output: l3 ? has(H3, H3d, a) : null, in_domain1_anywhere: has(D1, D1d, a) });
  const title = t3.Meta_Title_Aktual || '';
  const titleOk = title && !/BUTUH_INPUT_DATA/.test(title);
  p.L6_facts = {
    audit_cell: raw ? (placeholder ? '[BUTUH_INPUT_DATA]' : 'filled') : 'empty',
    tokens_elsewhere_in_domain1: rows.filter(r => !r.in_L2_source && !r.in_L3_output && r.in_domain1_anywhere).map(r => r.token),
    tokens_nowhere_in_domain1: rows.filter(r => !r.in_L2_source && !r.in_L3_output && !r.in_domain1_anywhere).map(r => r.token),
    facts_listed: facts.length, tokens_checked: rows.length,
    tokens_in_L2_source: rows.filter(r => r.in_L2_source).length, tokens_in_L3_output: rows.filter(r => r.in_L3_output).length,
    tokens_in_neither: rows.filter(r => !r.in_L2_source && !r.in_L3_output).map(r => r.token),
    meta_title_audit: titleOk ? title : null,
    meta_title_in_L2_source: titleOk && l2 ? H2.includes(norm(title)) : null, meta_title_in_L3_output: titleOk && l3 ? H3.includes(norm(title)) : null,
    files_read: { L2: l2files.length, L3: l3files.length }, detail: rows,
    method: 'Token presence only (identifiers and numbers taken from the audit cell; digit separators ignored). It does not test meaning or correctness.'
  };
  p.L1_audit.topik_klaim_inti = clip(t2.Topik_Klaim_Inti, 220);
  p.L1_audit.pola_internal_linking = clip(t2.Pola_Internal_Linking, 220);
  p.L1_audit.breadcrumb = clip(t1.Label_Navigasi_Breadcrumb, 120);
  p.L7_status = p.L7_status ?? p.L7_status_provisional; delete p.L7_status_provisional;
}
map.fase3_at = new Date().toISOString();
map.rule.status = map.rule.status ?? map.rule.status_provisional; delete map.rule.status_provisional;
fs.writeFileSync(mapFile, JSON.stringify(map, null, 1));

// ---------- layer-trace.md ----------
const c = s => '`' + s + '`';
const L = [];
const cnt = {}; for (const p of map.pages) cnt[p.L7_status] = (cnt[p.L7_status] || 0) + 1;
L.push('# Layer trace L1 → L2 → L3 untuk 26 Page_ID', '');
L.push(`Dibuat ${map.fase3_at}. Potret: jvto-ekosistem ${c(map.ekosistem_head.slice(0, 8))}, jvto-web ${c(map.web_head.slice(0, 8))} (cabang ${c(map.web_branch)}, checkout lokal, bukan live). Crawl live: brief v1.3, 19 Nov 2026 (${map.crawl_records} URL).`, '');
L.push('Dokumen ini mencatat keadaan nyata. Tidak menilai sisi mana yang benar dan tidak memuat saran perbaikan.', '');
L.push('## Aturan', '');
L.push('| Tanda | Arti |', '|---|---|');
for (const [k, v] of Object.entries(map.rule.status)) L.push(`| ${k} | ${v} |`);
for (const [k, v] of Object.entries(map.rule.labels)) L.push(`| [${k}] | ${v} |`);
L.push('', 'Langkah L6 hanya memeriksa keberadaan token (nomor, kode, angka) dari sel audit `Entitas_Fakta_Terverifikasi` di file sumber L2 dan di website-output domain 5. Pemisah digit diabaikan. Bukan uji makna.', '');
L.push('## Ringkasan', '');
L.push(`Status: ${Object.entries(cnt).map(([k, v]) => `${k} ${v}`).join(', ')}.`, '');
L.push('| Page_ID | Slug audit | Status | Label | Sumber L2 | page.tsx L3 | Token audit: di L2 / di keluaran / diperiksa |', '|---|---|---|---|---|---|---|');
for (const p of map.pages) {
  const f = p.L6_facts; const src = p.L2_ekosistem_source.files[0] || p.L2_ekosistem_source.data_files[0];
  const red = [...p.L5_redirect_live.next_config, ...p.L5_redirect_live.middleware][0];
  L.push(`| ${p.page_id} | ${c(p.L1_audit.url_slug)} | ${p.L7_status} | ${p.L7_labels.map(l => '[' + l + ']').join(' ') || '–'} | ${src ? c(src.replace('1-knowledge-and-evidence-core/', '1-…/')) + (p.L2_ekosistem_source.count > 1 ? ` +${p.L2_ekosistem_source.count - 1}` : '') : '–'} | ${red ? 'redirect → ' + c(red.destination) : p.L4_web_route ? c(p.L4_web_route.page_tsx.replace('src/app/(website)/', '')) : '–'} | ${f.tokens_checked ? `${f.tokens_in_L2_source} / ${f.tokens_in_L3_output} / ${f.tokens_checked}` : f.audit_cell} |`);
}
L.push('');
L.push('## Jejak per Page_ID', '');
for (const p of map.pages) {
  const a = p.L1_audit, f = p.L6_facts, o = p.L3_ekosistem_output, r5 = p.L5_redirect_live; const live = r5.crawl_2026_11_19;
  const red = [...r5.next_config, ...r5.middleware];
  L.push(`### ${p.page_id} ${c(a.url_slug)}`, '');
  L.push(`- **L1 Klaim audit.** Klaster ${a.klaster}, level ${a.level_ia}. Status_SSOT: "${a.status_ssot}". Rekomendasi_Migrasi: "${a.rekomendasi_migrasi}".${a.planned_301_target ? ' Rencana 301 ke ' + c(a.planned_301_target) + '.' : ''} Breadcrumb audit: ${a.breadcrumb || '–'}.`);
  if (a.pola_internal_linking) L.push(`  - Pola linking (Tab 2): ${a.pola_internal_linking}`);
  L.push(`- **L2 Sumber ekosistem.** ${p.L2_ekosistem_source.count + p.L2_ekosistem_source.data_files.length ? [...p.L2_ekosistem_source.files.slice(0, 3), ...p.L2_ekosistem_source.data_files].map(c).join(', ') + (p.L2_ekosistem_source.count > 3 ? ` dan ${p.L2_ekosistem_source.count - 3} file lain` : '') : 'Tidak ada `*.source.json` dengan rute ini.'}`);
  L.push(`- **L3 Keluaran ekosistem.** ${o.index_routes != null ? `${o.index_routes} rute keluarga ini di ${c('route-output-index.json')}; contoh ${c(o.example?.websiteOutput || '–')}` : o.index_entry ? `${c(o.index_entry.websiteOutput)} (ada: ${o.website_output_exists ? 'ya' : 'tidak'}), ${c(o.index_entry.schemaOutput)} (ada: ${o.schema_output_exists ? 'ya' : 'tidak'})` : 'Tidak ada entri di `route-output-index.json`.'}`);
  L.push(`- **L4 Rute web.** ${p.L4_web_route ? c(p.L4_web_route.page_tsx) + ' (' + p.L4_web_route.kind + ')' + (red.length ? '; hanya tercapai bila redirect di L5 tidak ada' : '') : 'Tidak ada `page.tsx` yang melayani slug ini.'}`);
  L.push(`- **L5 Redirect dan status live.** ${red.length ? red.map(x => `${c(x.source)} → ${c(x.destination)} di ${c(x.file + ':' + x.line)}`).join('; ') : 'Tidak ada aturan redirect dengan slug ini sebagai sumber.'}${r5.gone_410.length ? ' Terdaftar 410.' : ''} Crawl: ${live.urls_in_crawl != null ? `${live.urls_in_crawl} URL, HTTP ${live.statuses.join(', ')}` : live.status ? `HTTP ${live.status}, canonical ${c(live.canonical || '–')}` : 'tidak ada di crawl sitemap'}.${r5.inbound_redirects.length ? ' Redirect masuk: ' + r5.inbound_redirects.map(c).join(', ') + '.' : ''}`);
  L.push(`- **L6 Fakta dan JSON-LD.** Tipe schema: ${p.L6_json_ld?.types?.length ? p.L6_json_ld.types.join(', ') : 'tidak ada schema-output'}. Sel fakta audit: ${f.audit_cell}${f.tokens_checked ? `; ${f.facts_listed} fakta, ${f.tokens_checked} token diperiksa: ${f.tokens_in_L2_source} ada di sumber L2, ${f.tokens_in_L3_output} ada di website-output` : ''}.${f.tokens_in_neither.length ? ' Token yang tidak ada di file halaman maupun keluarannya: ' + f.tokens_in_neither.map(c).join(', ') + '.' + (f.tokens_elsewhere_in_domain1.length ? ' Dari itu, ada di file lain domain 1: ' + f.tokens_elsewhere_in_domain1.map(c).join(', ') + '.' : '') + (f.tokens_nowhere_in_domain1.length ? ' Tidak ada di domain 1: ' + f.tokens_nowhere_in_domain1.map(c).join(', ') + '.' : '') : ''}${f.meta_title_audit ? ` Meta title audit "${f.meta_title_audit}": di sumber L2 ${f.meta_title_in_L2_source === null ? 'tidak diperiksa' : f.meta_title_in_L2_source ? 'ada' : 'tidak ada'}, di website-output ${f.meta_title_in_L3_output === null ? 'tidak diperiksa' : f.meta_title_in_L3_output ? 'ada' : 'tidak ada'}.` : ''}`);
  L.push(`- **L7 Label dan status.** ${p.L7_status}${p.L7_labels.length ? ' ' + p.L7_labels.map(l => '[' + l + ']').join(' ') : ''}.`, '');
}
fs.writeFileSync(OUT + '/layer-trace.md', L.join('\n'));
console.log('status', JSON.stringify(cnt));
for (const p of map.pages) { const f = p.L6_facts; console.log(p.page_id.padEnd(8), f.audit_cell.padEnd(20), `facts ${f.facts_listed} tok ${f.tokens_checked} L2 ${f.tokens_in_L2_source} L3 ${f.tokens_in_L3_output}`, 'title', f.meta_title_in_L2_source, f.meta_title_in_L3_output, '| missing:', f.tokens_in_neither.slice(0, 6).join(' ')); }
