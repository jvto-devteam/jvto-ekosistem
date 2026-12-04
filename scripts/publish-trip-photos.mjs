#!/usr/bin/env node
// Publish every crew trip photo the inventory marks approved (trip-photo-inventory.json) into the galleries the website
// already renders, one ImageObject per file (decision trip-photos-to-web, owner 2026-12-03: filters are scripted facts,
// not taste). Everything below is derived from data; nothing is chosen per photo:
//   targets   destination:<slug>  every destination-stage photo whose frame shows that place (curation.placeMismatch off)
//             tour:<contract>     every photo from a trip on that tour (packageCode -> productSlug), any stage
//             guide:ijen-health-screening   every medical-stage photo
//   creator   Listed By crew if published; else the published crew the Instagram post was made with (sheet Crew);
//             else JVTO (organization). An unpublished roster member is never named (G2).
//   caption   curation.caption (written from the pixels) or a template from stage, place and tour name
//   location  destination -> that pillar's #attraction; pickup/drop -> the tour's own start/end point from its itinerary
//             (airport or harbour when the photo shows one, else the city/hotel zone, never a guest's hotel);
//             medical -> Bondowoso, where every tour runs the screening. Coordinates come from tomtom-geotag-index.
//   files     /images/trips/<id>.webp: letterbox trimmed, cut to 4:3 around the detail-energy focus written to
//             curation.focusX/focusY: the detected faces when curation.focusBy is "faces", else the most edge detail
//             (a portrait is never cut blind through the middle), 1200x900 at most and never
//             upscaled, metadata stripped, at most 120 KB (quality 80 down to the q68 floor, then 960 down to 480 wide);
//             and <id>-480.webp, the same frame at 480x360 for the grid.
//             sha256/width/height describe the full file the ImageObject names.
//   near-duplicates  two approved frames of one trip whose 16x16 dHash differ by <= NEAR_DUPLICATE_BITS are one shot:
//             the larger original stays, the other is rejected with the measured distance as its reason.
// (image-publishing skill, owner 2026-12-04: hard size budget, focus crop, dHash; rules 4 and 5.)
//
// Entries this script owns are recognised by their /images/trips/ src and replaced on every run; hand-placed gallery
// items are never touched. A run with nothing changed writes zero bytes.
//
// Usage: node scripts/publish-trip-photos.mjs --originals <dir> --web <jvto-web path> [--dry-run]

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, rmSync, statSync } from "node:fs";
import os from "node:os";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { imageSize } from "./harvest-trip-photos.mjs";
import { GEOTAGS, nodeKeyFor, placeOf } from "./lib/geotag-place.mjs";
import { NEAR_DUPLICATE_BITS, cropBox, dHash, focusOf, grayPixels, hashDistance } from "./lib/image-measure.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const INVENTORY = "1-knowledge-and-evidence-core/media/trip-photo-inventory.json";
const PEOPLE = "1-knowledge-and-evidence-core/people-and-crew/people.json";
const DEST_DIR = "1-knowledge-and-evidence-core/destination-knowledge";
const TOUR_DIR = "2-product-and-commercial-core/tour-products";
const GUIDE_DIR = "1-knowledge-and-evidence-core/travel-guide";
const SCREENING_GUIDE = "ijen-health-screening";
const OWN_PREFIX = "/images/trips/";
const THUMB_WIDTH = 480;
const THUMB_HEIGHT = 360;
const MAX_BYTES = 120 * 1024;
const MAX_WIDTH = 1200;
const QUALITIES = [80, 76, 72, 68];
const FALLBACK_WIDTHS = [960, 800, 720, 640, 560, 480];

const sha = (buf) => createHash("sha256").update(buf).digest("hex");
const readJson = async (rel) => JSON.parse(await readFile(path.join(REPO_ROOT, rel), "utf8"));
const firstName = (member) => String(member.name).replace(/\s*\(.*\)\s*$/, "").trim();

/** Visible credit, in the wording of the live field photos ("Photo: Kiki, JVTO guide"). */
export function creditFor(members) {
  if (!members.length) return "Photo: JVTO crew";
  if (members.length === 1) return `Photo: ${firstName(members[0])}, JVTO ${members[0].role === "driver" ? "driver" : "guide"}`;
  return `Photo: ${members.map(firstName).join(" and ")}, JVTO crew`;
}

/** Published crew credited for a photo: the photographer, else the crew the post was made with. */
export function creditedCrew(photo, roster) {
  if (photo.photographer && roster.has(photo.photographer)) return [roster.get(photo.photographer)];
  return (photo.crew ?? []).filter((code) => roster.has(code)).map((code) => roster.get(code));
}

/** Where a pickup or drop photo was taken, from the tour's own itinerary and what the photo shows (placeType). */
export function transferLocation(photo, contract, nodes) {
  if (!contract) return null;
  const acts = (contract.itineraryDays ?? []).flatMap((d) => d.activities ?? []);
  const isPickup = photo.stage === "pickup";
  const endpoint = isPickup ? acts[0]?.fromLocation : acts[acts.length - 1]?.toLocation;
  const city = isPickup ? contract.originCity : contract.endCity;
  const type = photo.curation?.placeType ?? null;
  let key = null;
  if (type === "airport") key = nodeKeyFor(`${/bali/i.test(city) ? "Bali" : "Surabaya"} Airport`);
  else if (type === "harbour") {
    const harbours = acts.flatMap((a) => [a.fromLocation, a.toLocation]).filter((l) => /harbou?r/i.test(String(l ?? "")));
    key = nodeKeyFor(isPickup ? harbours[0] : harbours[harbours.length - 1]);
  }
  return placeOf(nodes, key ?? nodeKeyFor(endpoint, city));
}

/** Caption from the data when no caption was written from the pixels. */
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const longDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };

/**
 * Caption from data for a photo with no caption written from its pixels. Several photos of one trip share stage, place
 * and tour, so the sentence ends with the posting date (or, undated, the trip reference) and the photo's place in its trip's set (`seq` = [n, of]): each
 * caption names one photo, and a page's graph never repeats a caption.
 */
export function templateCaption(photo, { place, tourName, location, seq = null }) {
  const on = tourName ? `the ${tourName}` : "a JVTO private tour";
  const at = location && photo.curation?.placeType && photo.curation.placeType !== "hotel" ? ` at ${location.name}` : "";
  const head =
    photo.stage === "destination" ? (photo.curation?.placeMismatch || !place ? `Guests on ${on}` : `Guests at ${place} on ${on}`)
    : photo.stage === "pickup" ? `Pickup${at} at the start of ${on}`
    : photo.stage === "drop" ? `Drop-off${at} at the end of ${on}`
    : photo.stage === "medical" ? `Pre-Ijen health screening for guests on ${on}`
    : `Guests on ${on}`;
  // Undated postings (no posting date in the sheet) are told apart by their trip reference, the hashed booking id.
  const tail = [photo.uploadDate ? `posted ${longDate(photo.uploadDate)}` : `trip ${String(photo.bookingRef).slice(0, 6)}`, seq && seq[1] > 1 ? `photo ${seq[0]} of ${seq[1]}` : ""].filter(Boolean);
  return tail.length ? `${head} (${tail.join(", ")}).` : `${head}.`;
}

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

/** Indonesian caption (i18n.id) for a screening photo, the same facts as templateCaption; the tour keeps its product name. */
export function templateCaptionId(photo, { tourName, seq = null }) {
  const head = `Pemeriksaan kesehatan pra-Ijen untuk tamu ${tourName ? `paket ${tourName}` : "tur privat JVTO"}`;
  const [y, m, d] = String(photo.uploadDate ?? "").split("-").map(Number);
  const tail = [photo.uploadDate ? `diunggah ${d} ${BULAN[m - 1]} ${y}` : `trip ${String(photo.bookingRef).slice(0, 6)}`, seq && seq[1] > 1 ? `foto ${seq[0]} dari ${seq[1]}` : ""].filter(Boolean);
  return `${head} (${tail.join(", ")}).`;
}

/** Replace this script's items in a gallery array, keep every hand-placed item in place and order. */
export function mergeGallery(existing, ours) {
  const kept = (Array.isArray(existing) ? existing : []).filter((p) => !String(p?.src ?? "").startsWith(OWN_PREFIX));
  return [...kept, ...ours];
}

/** Letterbox-trimmed lossless copy of an original: the one frame every measurement and encode starts from. */
function trimmed(original, tmp) {
  // -trim with a fuzz removes the pure-black letterbox bars the crew portal adds for Instagram's 4:5 frame.
  execFileSync("convert", [original, "-auto-orient", "-fuzz", "4%", "-bordercolor", "black", "-border", "1", "-trim", "+repage", "-strip", `png:${tmp}`]);
  const [w, h] = execFileSync("identify", ["-format", "%w %h", tmp]).toString().split(" ").map(Number);
  return { w, h };
}

/** Full file at most MAX_BYTES: lower quality first, then a smaller width; never upscaled; throws when nothing fits. */
function encodeFull(tmp, w, full) {
  for (const width of [w, ...FALLBACK_WIDTHS.filter((x) => x < w)]) {
    for (const q of QUALITIES) {
      const resize = width < w ? ["-resize", `${width}x${Math.round((width * 3) / 4)}!`] : [];
      execFileSync("convert", [tmp, ...resize, "-quality", String(q), "-define", "webp:method=6", `webp:${full}`]);
      if (statSync(full).size <= MAX_BYTES) return;
    }
  }
  throw new Error(`${path.basename(full)}: over ${MAX_BYTES} bytes at q${QUALITIES.at(-1)} and ${FALLBACK_WIDTHS.at(-1)} wide`);
}

/** Focus of the trimmed frame, measured on a 96-px-wide grey copy. */
function focusFor(tmp, w, h) {
  const gw = 96;
  const gh = Math.max(1, Math.round((gw * h) / w));
  return focusOf(grayPixels(tmp, gw, gh), gw, gh);
}

function convert(original, full, thumb, curation) {
  const tmp = path.join(os.tmpdir(), `${path.basename(full, ".webp")}.png`);
  const crop = path.join(os.tmpdir(), `${path.basename(full, ".webp")}-43.png`);
  try {
    const { w, h } = trimmed(original, tmp);
    // A focus measured on the people in the frame (focusBy "faces", written beside the inventory by a face detector)
    // wins; otherwise the detail-energy window is measured here.
    const tall = w / h < 4 / 3 - 0.01;
    const wide = w / h > 4 / 3 + 0.01;
    let axis, focus;
    if (curation.focusBy === "faces" && (curation.focusY ?? curation.focusX) !== undefined) {
      axis = tall ? "y" : wide ? "x" : null;
      focus = tall ? curation.focusY ?? 0.5 : wide ? curation.focusX ?? 0.5 : 0.5;
    } else {
      ({ axis, focus } = focusFor(tmp, w, h));
      curation.focusBy = "detail";
    }
    delete curation.focusX;
    delete curation.focusY;
    // A frame already 4:3 is not cropped; focusY 0.5 records that it was measured.
    curation[axis === "x" ? "focusX" : "focusY"] = focus;
    // Owner spec 2026-12-04: every published file is 4:3 (1200x900 at most, never upscaled), cut around the focus.
    const box = cropBox(w, h, axis, focus);
    const cap = box.w > MAX_WIDTH ? ["-resize", `${MAX_WIDTH}x${Math.round((MAX_WIDTH * 3) / 4)}!`] : [];
    execFileSync("convert", [tmp, "-crop", `${box.w}x${box.h}+${box.x}+${box.y}`, "+repage", ...cap, `png:${crop}`]);
    encodeFull(crop, Math.min(box.w, MAX_WIDTH), full);
    execFileSync("convert", [crop, "-resize", `${THUMB_WIDTH}x${THUMB_HEIGHT}!`, "-quality", "70", `webp:${thumb}`]);
  } finally {
    rmSync(tmp, { force: true });
    rmSync(crop, { force: true });
  }
}

const isFourThree = (file) => {
  const { width, height } = imageSize(readFileSync(file));
  return Math.abs(width / height - 4 / 3) < 0.01;
};

/** A published pair that predates the size budget, the 4:3 frame or the focus crop is rendered again. */
function needsRender(full, thumb, curation) {
  if (!existsSync(full) || !existsSync(thumb)) return true;
  if (statSync(full).size > MAX_BYTES || !isFourThree(full)) return true;
  return curation.focusY === undefined && curation.focusX === undefined;
}

/**
 * Near-duplicate frames among approved photos of the same trip: union of pairs at most NEAR_DUPLICATE_BITS apart; per group the
 * largest original stays (then the earlier post position, then id). Returns [{ drop, keep, bits }].
 */
export function nearDuplicates(photos, hashOf) {
  const parent = new Map(photos.map((p) => [p.id, p.id]));
  const find = (id) => (parent.get(id) === id ? id : find(parent.get(id)));
  const bitsTo = new Map();
  for (let i = 0; i < photos.length; i++) {
    for (let j = i + 1; j < photos.length; j++) {
      if (photos[i].bookingRef !== photos[j].bookingRef) continue;
      const bits = hashDistance(hashOf(photos[i]), hashOf(photos[j]));
      if (bits > NEAR_DUPLICATE_BITS) continue;
      parent.set(find(photos[j].id), find(photos[i].id));
      bitsTo.set(`${photos[i].id}|${photos[j].id}`, bits);
      bitsTo.set(`${photos[j].id}|${photos[i].id}`, bits);
    }
  }
  const groups = new Map();
  for (const p of photos) { const r = find(p.id); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(p); }
  const out = [];
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const [keep, ...rest] = [...group].sort((a, b) => (b.width ?? 0) * (b.height ?? 0) - (a.width ?? 0) * (a.height ?? 0) || a.position - b.position || a.id.localeCompare(b.id));
    for (const p of rest) out.push({ drop: p.id, keep: keep.id, bits: bitsTo.get(`${p.id}|${keep.id}`) ?? hashDistance(hashOf(p), hashOf(keep)) });
  }
  return out;
}

async function writeJsonIfChanged(file, value, dryRun, changed) {
  // An i18n _sourceHash stays on one line, as scripts/stamp-i18n-hash.mjs writes it.
  const next = `${JSON.stringify(value, null, 2)}\n`.replace(/^(\s*)"_sourceHash": (\{[^{}]*\})/gm, (_, indent, obj) => `${indent}"_sourceHash": ${JSON.stringify(JSON.parse(obj))}`);
  const prev = existsSync(file) ? await readFile(file, "utf8") : null;
  if (prev === next) return;
  changed.push(path.relative(REPO_ROOT, file));
  if (!dryRun) await writeFile(file, next);
}

async function main() {
  const args = process.argv.slice(2);
  const opt = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1]; };
  const originals = opt("--originals");
  const web = opt("--web");
  const dryRun = args.includes("--dry-run");
  if (!originals || !web) throw new Error("usage: --originals <dir> --web <jvto-web path> [--dry-run]");

  const inv = await readJson(INVENTORY);
  const people = await readJson(PEOPLE);
  const roster = new Map(people.crew.roster.filter((r) => r.public !== false && r.rendered !== false).map((r) => [r.code, r]));
  const nodes = new Map((await readJson(GEOTAGS))[0].nodes.map((n) => [n.node_id, n]));
  const destNames = new Map();
  for (const f of (await readdir(path.join(REPO_ROOT, DEST_DIR))).filter((f) => f.endsWith(".content.json"))) {
    destNames.set(f.replace(".content.json", ""), (await readJson(`${DEST_DIR}/${f}`)).name);
  }
  const contracts = new Map();
  for (const f of (await readdir(path.join(REPO_ROOT, TOUR_DIR))).filter((f) => f.endsWith(".product-contract.json"))) {
    contracts.set(f.replace(".product-contract.json", ""), await readJson(`${TOUR_DIR}/${f}`));
  }
  const screening = placeOf(nodes, "bondowoso");

  const outDir = path.join(web, "public", OWN_PREFIX);
  await mkdir(outDir, { recursive: true });
  const originalFiles = new Map((await readdir(originals)).map((f) => [f.replace(/\.[^.]+$/, ""), path.join(originals, f)]));

  // Near-duplicates first, measured on the whole trimmed original (the published 4:3 cut would move the hash).
  const candidates = inv.photos.filter((p) => p.curation.status === "approved");
  const hashes = new Map();
  const hashOf = (p) => {
    if (!hashes.has(p.id)) {
      const src = originalFiles.get(p.id);
      if (!src) throw new Error(`${p.id}: original not in ${originals}`);
      hashes.set(p.id, dHash(src));
    }
    return hashes.get(p.id);
  };
  for (const { drop, keep, bits } of nearDuplicates(candidates, hashOf)) {
    const photo = inv.photos.find((p) => p.id === drop);
    photo.curation.status = "rejected";
    photo.curation.reason = `Near-duplicate of ${keep} (16x16 dHash, ${bits} of 256 bits differ; rule <= ${NEAR_DUPLICATE_BITS}).`;
    delete photo.curation.publishedSrc;
  }

  const approved = inv.photos
    .filter((p) => p.curation.status === "approved")
    .sort((a, b) => String(b.uploadDate).localeCompare(String(a.uploadDate)) || a.position - b.position || a.id.localeCompare(b.id));
  const byTarget = new Map();
  const add = (t, item) => { if (!byTarget.has(t)) byTarget.set(t, []); byTarget.get(t).push(item); };
  const changed = [];
  const captionsId = new Map(); // src -> Indonesian caption, for guide sections whose i18n.id overlay lists captions by position
  // A photo's place in its trip's set of the same stage and place, by its position in the posting.
  const setKey = (p) => `${p.bookingRef}|${p.stage}|${p.curation.placeMismatch ? "" : p.destinationSlug ?? ""}`;
  const sets = new Map();
  for (const p of [...approved].sort((a, b) => a.position - b.position)) {
    if (!sets.has(setKey(p))) sets.set(setKey(p), []);
    sets.get(setKey(p)).push(p.id);
  }
  const seqOf = (p) => { const ids = sets.get(setKey(p)); return [ids.indexOf(p.id) + 1, ids.length]; };
  for (const photo of approved) {
    const full = path.join(outDir, `${photo.id}.webp`);
    const thumb = path.join(outDir, `${photo.id}-${THUMB_WIDTH}.webp`);
    if (needsRender(full, thumb, photo.curation)) {
      const original = originalFiles.get(photo.id);
      if (!original) throw new Error(`${photo.id}: original not in ${originals} (run harvest-trip-photos with --cache)`);
      if (!dryRun) convert(original, full, thumb, photo.curation);
      changed.push(path.relative(web, full));
    }
    const buf = existsSync(full) ? await readFile(full) : null;
    const file = buf ? { sha256: sha(buf), ...imageSize(buf) } : { sha256: null, width: null, height: null };

    const contract = photo.productSlug ? contracts.get(photo.productSlug) : null;
    const place = photo.stage === "destination" && !photo.curation.placeMismatch ? destNames.get(photo.destinationSlug) ?? null : null;
    const location = place
      ? { ref: `/destinations/${photo.destinationSlug}#attraction` }
      : photo.stage === "medical" ? screening
      : photo.stage === "pickup" || photo.stage === "drop" ? transferLocation(photo, contract, nodes)
      : null;
    const members = creditedCrew(photo, roster);
    const codes = members.map((m) => m.code);
    const item = {
      src: `${OWN_PREFIX}${photo.id}.webp`,
      thumbnail: `${OWN_PREFIX}${photo.id}-${THUMB_WIDTH}.webp`,
      caption: (photo.curation.caption ?? templateCaption(photo, { place, tourName: contract?.name, location, seq: seqOf(photo) })).trim(),
      ...(codes.length ? { creator: codes.length === 1 ? codes[0] : codes } : {}),
      credit: creditFor(members),
      ...(photo.uploadDate ? { uploadDate: photo.uploadDate } : {}),
      width: file.width,
      height: file.height,
      sha256: file.sha256,
      ...(location ? { location } : {}),
    };
    if (place) add(`destination:${photo.destinationSlug}`, item);
    if (contract) add(`tour:${photo.productSlug}`, item);
    if (photo.stage === "medical") {
      add(`guide:${SCREENING_GUIDE}`, item);
      captionsId.set(item.src, photo.curation.captionId ?? templateCaptionId(photo, { tourName: contract?.name, seq: seqOf(photo) }));
    }
    photo.curation.publishedSrc = item.src;
  }

  // Every target family is rewritten, so a photo that leaves the inventory also leaves the page.
  for (const slug of destNames.keys()) {
    const file = path.join(REPO_ROOT, DEST_DIR, `${slug}.content.json`);
    const json = JSON.parse(await readFile(file, "utf8"));
    const next = mergeGallery(json.gallery, byTarget.get(`destination:${slug}`) ?? []);
    if (next.length || "gallery" in json) json.gallery = next;
    await writeJsonIfChanged(file, json, dryRun, changed);
  }
  for (const slug of contracts.keys()) {
    const file = path.join(REPO_ROOT, TOUR_DIR, `${slug}.product-contract.json`);
    const json = JSON.parse(await readFile(file, "utf8"));
    const items = byTarget.get(`tour:${slug}`) ?? [];
    if (items.length) json.fieldGallery = items;
    else delete json.fieldGallery;
    await writeJsonIfChanged(file, json, dryRun, changed);
  }
  // Every guide that is a target now OR still holds items from an earlier run.
  const sectionsOf = (json) => json.content?.payload?.sections ?? json.content?.payload?.pageContent?.sections ?? [];
  for (const f of (await readdir(path.join(REPO_ROOT, GUIDE_DIR))).filter((f) => f.endsWith(".source.json"))) {
    const slug = f.replace(".source.json", "");
    const items = byTarget.get(`guide:${slug}`) ?? [];
    const file = path.join(REPO_ROOT, GUIDE_DIR, f);
    const json = JSON.parse(await readFile(file, "utf8"));
    const section = sectionsOf(json).find((s) => s?.gallery);
    const holdsOurs = (section?.gallery?.items ?? []).some((p) => String(p?.src ?? "").startsWith(OWN_PREFIX));
    if (!items.length && !holdsOurs) continue;
    if (!section) throw new Error(`guide:${slug}: no section with a gallery to extend`);
    const kept = (section.gallery.items ?? []).filter((p) => !String(p?.src ?? "").startsWith(OWN_PREFIX)).length;
    section.gallery.items = mergeGallery(section.gallery.items, items);
    // The Indonesian overlay names the same photos in the same order: hand-placed captions stay, ours follow.
    const overlay = (json.i18n?.id?.sections ?? []).find((s) => s.id === section.id);
    if (overlay && Array.isArray(overlay.captions)) {
      overlay.captions = [...overlay.captions.slice(0, kept), ...items.map((i) => captionsId.get(i.src))];
    }
    await writeJsonIfChanged(file, json, dryRun, changed);
  }

  // A file this script wrote for a photo that is no longer approved leaves the web folder too.
  const keep = new Set(approved.flatMap((p) => [`${p.id}.webp`, `${p.id}-${THUMB_WIDTH}.webp`]));
  for (const f of (await readdir(outDir)).filter((f) => /^tp-[0-9a-f]+(-\d+)?\.webp$/.test(f) && !keep.has(f))) {
    changed.push(path.relative(web, path.join(outDir, f)));
    if (!dryRun) rmSync(path.join(outDir, f));
  }

  await writeJsonIfChanged(path.join(REPO_ROOT, INVENTORY), inv, dryRun, changed);
  const summary = [...byTarget].map(([t, items]) => `${t}=${items.length}`).join(" ");
  console.log(`${approved.length} approved; ${changed.length} file(s) ${dryRun ? "would change" : "changed"}`);
  console.log(summary);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
