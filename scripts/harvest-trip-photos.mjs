#!/usr/bin/env node
// Harvest the crew trip photos behind the Instagram posting queue into a
// structured, PII-free inventory the website can draw from.
//
// Source: the "Upload Instagram Lists" Google Sheet that crew-portal writes,
// sosmed-studio edits and jvto_instagram_automation publishes from. Its
// column layout is the contract in sosmed-studio src/lib/sheet.ts (COL) and
// jvto_instagram_automation sheet_queue.py; this script reads the same 15
// columns from a CSV export of it.
//
// The CSV is NOT committed and is never read from the repo: it carries guest
// names (column C). Pass it with --csv from wherever it was exported to.
// Nothing guest-identifying is written: the booking id is reduced to a
// one-way hash, and the customer and caption columns are not read at all.
//
// The stage of a photo comes from its FILE NAME, not the sheet label. The
// crew portal names every upload <booking>-<stage>-<n>-<rand>.jpg when it is
// taken, while the label is hand-editable and has been seen pointing a
// "Mount Bromo" label at a pickup photo. Both are kept; a disagreement is
// flagged as labelMismatch, never silently resolved.
//
// Photographer = the "Listed By" crew member (decision
// guest-trip-photos-consented, 2026-12-02: the uploader is the photographer).
// Only PUBLISHED roster codes are ever written (G2): a name that matches no
// published crew member leaves the slot null rather than guessing.
//
// Usage:
//   node scripts/harvest-trip-photos.mjs --csv <sheet.csv> [--cache <dir>] [--dry-run] [--no-fetch]
//
// --cache  keep downloaded originals here (default: no cache, bytes discarded)
// --no-fetch  skip downloads; sha256/width/height stay null
// --pace   milliseconds between downloads (default 3000; the crew portal answers 429 to bursts)

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
export const INVENTORY_PATH = path.join(
  REPO_ROOT,
  "1-knowledge-and-evidence-core/media/trip-photo-inventory.json",
);
const PEOPLE_PATH = path.join(REPO_ROOT, "1-knowledge-and-evidence-core/people-and-crew/people.json");
const CONTRACTS_DIR = path.join(REPO_ROOT, "2-product-and-commercial-core/tour-products");

/** Sheet columns, zero-based. Mirror of sosmed-studio src/lib/sheet.ts COL. */
const COL = { BOOKING_ID: 1, PACKAGE_CODE: 4, CREW: 5, LISTED_BY: 7, LINKS: 8, UPLOADED_AT_IG: 11, UPLOADED_AT_FB: 13 };

/** File-name destination token -> destination-knowledge slug. */
export const DESTINATION_SLUGS = {
  "mount-ijen": "ijen-crater",
  "ijen-crater": "ijen-crater",
  "mount-bromo": "mount-bromo",
  "madakaripura-waterfall": "madakaripura-waterfall",
  "tumpak-sewu-waterfall": "tumpak-sewu-waterfall",
  "papuma-beach": "papuma-beach",
  papuma: "papuma-beach",
};

// ---------------------------------------------------------------- parsing

/** RFC 4180 CSV: quoted fields may hold commas, quotes ("") and newlines. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

/** Same rule as sheet.ts parsePhotos: one "Label: url" per line, split on the FIRST ": ". */
export function parsePhotos(cell) {
  return String(cell ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      const at = line.indexOf(": ");
      if (at === -1) return null;
      const url = line.slice(at + 2).trim();
      return url ? { label: line.slice(0, at).trim(), url } : null;
    })
    .filter(Boolean);
}

/**
 * Stage and destination from the uploaded file name.
 *   crew portal: jvto-3777-destmount-bromo-1-cXmCYZyf.jpg, klook-3306-pickup-0-nKNWYZUQ.jpg
 *   ImgBB era:   KLOOK-3474-dest-Mount-Ijen-1.jpg
 */
export function classify(url) {
  let name;
  try { name = decodeURIComponent(new URL(url).pathname.split("/").pop() ?? ""); }
  catch { return { stage: null, destinationToken: null, destinationSlug: null }; }
  const base = name.toLowerCase().replace(/\.[a-z0-9]+$/, "");
  const m = base.match(/^[a-z]+-\d+-(pickup|drop|medical|dest-?([a-z-]+?))-\d+(?:-[a-z0-9]{6,})?$/);
  if (!m) return { stage: null, destinationToken: null, destinationSlug: null };
  if (!m[2]) return { stage: m[1], destinationToken: null, destinationSlug: null };
  const token = m[2].replace(/^-|-$/g, "");
  return { stage: "destination", destinationToken: token, destinationSlug: DESTINATION_SLUGS[token] ?? null };
}

/** What the sheet label claims, in the same vocabulary as classify(). */
export function labelStage(label) {
  const l = label.toLowerCase();
  if (l.includes("jemput") || l.includes("pickup")) return { stage: "pickup", slug: null };
  if (l.includes("drop") || l.includes("pulang")) return { stage: "drop", slug: null };
  if (l.includes("medical") || l.includes("checkup")) return { stage: "medical", slug: null };
  const token = l.replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
  return { stage: "destination", slug: DESTINATION_SLUGS[token] ?? null };
}

/** Crew names in the sheet are first names or nicknames; match against PUBLISHED roster only. */
export function rosterMatcher(roster) {
  const byName = new Map();
  for (const r of roster) {
    byName.set(r.code.toLowerCase(), r.code);
    for (const token of String(r.name).toLowerCase().split(/[^a-z]+/).filter(Boolean)) {
      if (!byName.has(token)) byName.set(token, r.code);
    }
  }
  return (raw) => byName.get(String(raw ?? "").trim().toLowerCase()) ?? null;
}

/** JPEG/PNG/WebP pixel size from the header, no dependency. */
export function imageSize(buf) {
  if (buf.length > 24 && buf[0] === 0x89 && buf.toString("ascii", 1, 4) === "PNG") {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf.length > 30 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
    const chunk = buf.toString("ascii", 12, 16);
    if (chunk === "VP8X") return { width: 1 + buf.readUIntLE(24, 3), height: 1 + buf.readUIntLE(27, 3) };
    if (chunk === "VP8 ") return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
    if (chunk === "VP8L") {
      const b = buf.readUInt32LE(21);
      return { width: (b & 0x3fff) + 1, height: ((b >> 14) & 0x3fff) + 1 };
    }
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) { i++; continue; }
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
        return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
      }
      i += 2 + len;
    }
  }
  return { width: null, height: null };
}

const sha = (s) => createHash("sha256").update(s).digest("hex");
const dateOnly = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(iso ?? "") ? iso.slice(0, 10) : null);

// ---------------------------------------------------------------- build

export function buildRecords(rows, { roster, productByPackage }) {
  const match = rosterMatcher(roster);
  const records = [];
  for (const cells of rows.slice(1)) {
    const bookingId = String(cells[COL.BOOKING_ID] ?? "").trim();
    if (!bookingId) continue;
    const packageCode = String(cells[COL.PACKAGE_CODE] ?? "").trim();
    const crewNames = String(cells[COL.CREW] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
    const listedBy = String(cells[COL.LISTED_BY] ?? "").trim();
    const photographer = match(listedBy);
    const crew = [...new Set([...crewNames.map(match), photographer].filter(Boolean))];
    const uploadDate = dateOnly(cells[COL.UPLOADED_AT_IG]) ?? dateOnly(cells[COL.UPLOADED_AT_FB]);
    const bookingRef = sha(`jvto-trip:${bookingId}`).slice(0, 12);

    parsePhotos(cells[COL.LINKS]).forEach((photo, position) => {
      const fromFile = classify(photo.url);
      const fromLabel = labelStage(photo.label);
      const labelMismatch =
        fromFile.stage !== null &&
        (fromFile.stage !== fromLabel.stage ||
          (fromFile.stage === "destination" && fromLabel.slug !== null && fromLabel.slug !== fromFile.destinationSlug));
      records.push({
        id: `tp-${sha(photo.url).slice(0, 12)}`,
        bookingRef,
        position,
        sourceUrl: photo.url,
        sourceHost: new URL(photo.url).host,
        stage: fromFile.stage ?? fromLabel.stage,
        destinationSlug: fromFile.stage ? fromFile.destinationSlug : fromLabel.slug,
        sheetLabel: photo.label,
        labelMismatch,
        packageCode: packageCode && packageCode !== "-" ? packageCode : null,
        productSlug: productByPackage.get(packageCode) ?? null,
        photographer,
        photographerUnmatched: photographer ? null : listedBy || null,
        crew,
        uploadDate,
        fetch: { status: null, contentType: null, bytes: null },
        width: null,
        height: null,
        sha256: null,
        duplicateOf: null,
        curation: { status: "candidate", caption: null, reason: null },
      });
    });
  }
  return records;
}

async function fetchOne(record, cacheDir) {
  // A cached original is the same bytes: re-runs only fetch what is missing, which matters because the
  // crew portal answers 429 under any burst and a full re-fetch of 600 photos would hit it again.
  const cached = cacheDir && path.join(cacheDir, `${record.id}${path.extname(new URL(record.sourceUrl).pathname) || ".jpg"}`);
  if (cached && existsSync(cached)) {
    const buf = await readFile(cached);
    Object.assign(record.fetch, { status: 200, contentType: "cached", bytes: buf.length });
    record.sha256 = sha(buf);
    Object.assign(record, imageSize(buf));
    return;
  }
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const res = await fetch(record.sourceUrl, {
        headers: { "User-Agent": "facebookexternalhit/1.1" },
        signal: AbortSignal.timeout(30_000),
      });
      record.fetch.status = res.status;
      record.fetch.contentType = res.headers.get("content-type");
      if (res.status === 429) { await new Promise((r) => setTimeout(r, 15_000 * (attempt + 1))); continue; }
      if (!res.ok) return;
      const buf = Buffer.from(await res.arrayBuffer());
      record.fetch.bytes = buf.length;
      record.sha256 = sha(buf);
      Object.assign(record, imageSize(buf));
      if (cacheDir) await writeFile(path.join(cacheDir, `${record.id}${path.extname(new URL(record.sourceUrl).pathname) || ".jpg"}`), buf);
      return;
    } catch (error) {
      record.fetch.status = `error: ${error.name}`;
    }
  }
}

// ---------------------------------------------------------------- main

async function loadContext() {
  const people = JSON.parse(await readFile(PEOPLE_PATH, "utf8"));
  const roster = people.crew.roster.filter((r) => r.public !== false && r.rendered !== false);
  const productByPackage = new Map();
  const { readdir } = await import("node:fs/promises");
  for (const file of (await readdir(CONTRACTS_DIR)).filter((f) => f.endsWith(".product-contract.json"))) {
    const c = JSON.parse(await readFile(path.join(CONTRACTS_DIR, file), "utf8"));
    const text = JSON.stringify(c);
    // Some contracts carry the bare id (SUB-3D2N-005); the sheet always writes
    // the catalog retailer_id form (package-SUB-3D2N-005).
    const ids = [...text.matchAll(/"(?:packageId|internalPackageId|canonical_id)":\s*"(?:package-)?([A-Z]+-\d+D\d+N-\d+)"/g)].map((m) => m[1]);
    for (const id of ids) productByPackage.set(`package-${id}`, file.replace(".product-contract.json", ""));
  }
  return { roster, productByPackage };
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(name); return i === -1 ? null : args[i + 1]; };
  const csvPath = opt("--csv");
  if (!csvPath) { console.error("usage: --csv <sheet.csv> [--cache <dir>] [--dry-run] [--no-fetch]"); process.exit(2); }
  const dryRun = args.includes("--dry-run");
  const noFetch = args.includes("--no-fetch");
  const cacheDir = opt("--cache");
  const pace = Number(opt("--pace") ?? 3000);
  if (cacheDir) await mkdir(cacheDir, { recursive: true });

  const rows = parseCsv(await readFile(csvPath, "utf8"));
  const records = buildRecords(rows, await loadContext());

  // Keep curation decisions already recorded for the same photo.
  if (existsSync(INVENTORY_PATH)) {
    const previous = new Map(JSON.parse(await readFile(INVENTORY_PATH, "utf8")).photos.map((p) => [p.id, p]));
    for (const r of records) if (previous.has(r.id)) r.curation = previous.get(r.id).curation;
    // Without a fetch the hashes come from the previous run, keyed by the same id.
    if (noFetch) for (const r of records) if (previous.has(r.id)) {
      const p = previous.get(r.id);
      Object.assign(r, { fetch: p.fetch, width: p.width, height: p.height, sha256: p.sha256, duplicateOf: p.duplicateOf });
    }
  }

  if (!noFetch) {
    for (const [i, r] of records.entries()) {
      const wasCached = cacheDir && existsSync(path.join(cacheDir, `${r.id}${path.extname(new URL(r.sourceUrl).pathname) || ".jpg"}`));
      await fetchOne(r, cacheDir);
      // Steady pacing keeps the crew portal under its burst limit; cached reads need none.
      if (!wasCached) await new Promise((res) => setTimeout(res, pace));
      if ((i + 1) % 25 === 0) console.log(`fetched ${i + 1}/${records.length}`);
    }
    const firstBySha = new Map();
    for (const r of records) {
      if (!r.sha256) continue;
      if (firstBySha.has(r.sha256)) r.duplicateOf = firstBySha.get(r.sha256);
      else firstBySha.set(r.sha256, r.id);
    }
  }

  const count = (key) => records.reduce((m, r) => ((m[r[key] ?? "null"] = (m[r[key] ?? "null"] ?? 0) + 1), m), {});
  const summary = {
    trips: new Set(records.map((r) => r.bookingRef)).size,
    photos: records.length,
    byStage: count("stage"),
    byDestination: count("destinationSlug"),
    byProduct: count("productSlug"),
    byPhotographer: count("photographer"),
    labelMismatches: records.filter((r) => r.labelMismatch).length,
    fetched: records.filter((r) => r.sha256).length,
    unreachable: records.filter((r) => r.fetch.status !== null && !r.sha256).length,
    duplicates: records.filter((r) => r.duplicateOf).length,
  };

  // The source URL carries the booking id in its file name (jvto-3777-dest...): it is used to fetch and then
  // dropped, so the committed inventory holds only the one-way bookingRef. The sheet is the URL's home.
  const stored = records.map(({ sourceUrl, ...rest }) => rest);

  const out = {
    _comment:
      "Crew trip photos from the Instagram posting queue (Upload Instagram Lists sheet). Written by scripts/harvest-trip-photos.mjs; curation.* is the only hand-edited part. No guest-identifying data: bookingRef is a one-way hash. Photographer = Listed By crew (decision guest-trip-photos-consented); null when not a published roster member.",
    generated_at: new Date().toISOString(),
    source: { kind: "google-sheet", title: "Upload Instagram Lists", contract: "sosmed-studio src/lib/sheet.ts COL" },
    summary,
    photos: stored,
  };

  console.log(JSON.stringify(summary, null, 2));
  if (dryRun) return;
  await mkdir(path.dirname(INVENTORY_PATH), { recursive: true });
  await writeFile(INVENTORY_PATH, JSON.stringify(out, null, 2) + "\n");
  console.log(`wrote ${path.relative(REPO_ROOT, INVENTORY_PATH)}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
