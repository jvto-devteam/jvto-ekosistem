// Records i18n.<locale>._sourceHash for every overlay of every I18N_FAMILIES file
// (scripts/lib/i18n-source-hash.mjs: destination pillars, travel guides, the two tour hubs).
// Stamp ONLY after the translation was checked against the current English text (owner rule B5,
// state/goals.json decision `id-overlays-rechecked`): stamping a stale translation hides it.
// The file is edited as text, never re-serialised: every `_sourceHash` member directly inside the locale
// object (one-line or multi-line) is removed and one compact line is inserted; the result is re-parsed and
// must equal the input apart from that one key, or nothing is written.
//   node scripts/stamp-i18n-hash.mjs [--check] [--only=<file name or repo-relative path>]
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { isDeepStrictEqual } from "node:util";
import { fileURLToPath } from "node:url";
import { expectedSourceHash, i18nFiles, staleFields } from "./lib/i18n-source-hash.mjs";

/** Brace depth at the start of each line, ignoring braces inside JSON strings. */
function lineDepths(lines) {
  const depths = [];
  let depth = 0;
  let inStr = false;
  let esc = false;
  for (const line of lines) {
    depths.push(depth);
    for (const ch of line) {
      if (inStr) {
        if (esc) esc = false;
        else if (ch === "\\") esc = true;
        else if (ch === '"') inStr = false;
      } else if (ch === '"') inStr = true;
      else if (ch === "{" || ch === "[") depth++;
      else if (ch === "}" || ch === "]") depth--;
    }
  }
  depths.push(depth);
  return depths;
}

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Line indexes [open, close] of the `"<locale>": {` object inside the top-level `"i18n": {`. */
function locateLocale(lines, depths, locale) {
  const i18n = lines.findIndex((l, i) => depths[i] === 1 && /^\s*"i18n":\s*\{\s*$/.test(l));
  if (i18n < 0) throw new Error(`cannot find a top-level "i18n": { line`);
  const re = new RegExp(`^\\s*"${escRe(locale)}":\\s*\\{\\s*$`);
  let open = -1;
  for (let i = i18n + 1; i < lines.length && depths[i] >= 2; i++) if (depths[i] === 2 && re.test(lines[i])) { open = i; break; }
  if (open < 0) throw new Error(`cannot find i18n.${locale} as a multi-line object`);
  let close = open + 1;
  while (close < lines.length && depths[close + 1] > 2) close++;
  return [open, close]; // lines[close] holds the locale object's closing brace
}

/** Member spans [start, end] at depth 3 inside the locale object whose key is `_sourceHash`. */
function sourceHashSpans(lines, depths, open, close) {
  const spans = [];
  for (let i = open + 1; i < close; i++) {
    if (depths[i] !== 3 || !/^\s*"_sourceHash"\s*:/.test(lines[i])) continue;
    let end = i;
    while (end < close && depths[end + 1] > 3) end++;
    spans.push([i, end]);
  }
  return spans;
}

/**
 * Returns `text` with i18n.<locale>._sourceHash set to `hash` as one compact line. Throws, writing nothing,
 * unless the result parses, carries exactly one `_sourceHash` in that object, equals `hash`, and the rest of
 * the document is unchanged.
 */
export function rewriteSourceHash(text, locale, hash) {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.split("\n").map((l) => l.replace(/\r$/, ""));
  let depths = lineDepths(lines);
  for (;;) {
    const [open, close] = locateLocale(lines, depths, locale);
    const [span] = sourceHashSpans(lines, depths, open, close);
    if (!span) break;
    const [s, e] = span;
    lines.splice(s, e - s + 1);
    // It was the last member: the member before it must lose its trailing comma.
    if (e + 1 === close && s - 1 > open) lines[s - 1] = lines[s - 1].replace(/,\s*$/, "");
    depths = lineDepths(lines);
  }
  const [open2, close2] = locateLocale(lines, depths, locale);
  const empty = close2 === open2 + 1;
  const indent = empty ? `${lines[open2].match(/^\s*/)[0]}  ` : lines[open2 + 1].match(/^\s*/)[0];
  lines.splice(open2 + 1, 0, `${indent}"_sourceHash": ${JSON.stringify(hash)}${empty ? "" : ","}`);
  const out = lines.join(eol);

  const before = JSON.parse(text);
  const after = JSON.parse(out);
  if (!isDeepStrictEqual(after.i18n?.[locale]?._sourceHash, hash)) throw new Error(`i18n.${locale}._sourceHash was not written as expected`);
  const d = lineDepths(lines);
  const [o3, c3] = locateLocale(lines, d, locale);
  const count = sourceHashSpans(lines, d, o3, c3).length;
  if (count !== 1) throw new Error(`i18n.${locale} carries ${count} _sourceHash members after the rewrite`);
  const strip = (doc) => {
    const { _sourceHash, ...rest } = doc.i18n[locale];
    return { ...doc, i18n: { ...doc.i18n, [locale]: rest } };
  };
  if (!isDeepStrictEqual(strip(after), strip(before))) throw new Error(`rewriting i18n.${locale}._sourceHash changed other content`);
  return out;
}

function main() {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const check = process.argv.includes("--check");
  const only = process.argv.find((a) => a.startsWith("--only="))?.slice("--only=".length);
  const files = i18nFiles(root).filter(({ name, file }) => !only || name === only || path.relative(root, file) === only || file === path.resolve(only));
  if (only && !files.length) throw new Error(`--only=${only} matches no i18n family file`);
  let changed = 0;
  for (const { family, name, file } of files) {
    let text = readFileSync(file, "utf8");
    const src = JSON.parse(text);
    for (const [locale, overlay] of Object.entries(src.i18n ?? {})) {
      const stale = staleFields(src, overlay, family);
      if (!stale.length) continue;
      console.log(`${name} ${locale}: ${stale.length} unit(s) ${check ? "stale" : "stamped"}`);
      changed++;
      if (check) continue;
      text = rewriteSourceHash(text, locale, expectedSourceHash(src, overlay, family));
      writeFileSync(file, text);
    }
  }
  console.log(`${changed} overlay(s) ${check ? "stale" : "stamped"}`);
  return check && changed ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exit(main());
