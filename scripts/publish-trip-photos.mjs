#!/usr/bin/env node
// Publish the APPROVED crew trip photos (trip-photo-inventory.json, curation.status "approved") into the shapes
// the website already renders:
//   destination:<slug>  -> destination-knowledge/<slug>.content.json gallery[]
//   tour:<contract>     -> tour-products/<contract>.product-contract.json fieldGallery[]
//   guide:<slug>        -> travel-guide/<slug>.source.json first section.gallery.items[]
// Item shape = the live destination gallery item (src, caption, creator, credit, uploadDate, width, height,
// sha256); build-destination-schema galleryImageNodes turns each into a credited ImageObject.
//
// Each photo is converted once to webp in jvto-web public/images/trips/<id>.webp: the crew portal's 4:5 letterbox
// bars are trimmed off (they are padding added for Instagram, not part of the photo), the long edge capped at 1200,
// metadata stripped. sha256/width/height describe THAT file, the one the page serves.
//
// Entries this script owns are recognised by their /images/trips/ src and replaced on every run; hand-placed
// gallery items (the 2026-12-02 field photos) are never touched. A run with nothing changed writes zero bytes.
//
// Usage: node scripts/publish-trip-photos.mjs --originals <dir> --web <jvto-web path> [--dry-run]

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { imageSize } from "./harvest-trip-photos.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const INVENTORY = "1-knowledge-and-evidence-core/media/trip-photo-inventory.json";
const PEOPLE = "1-knowledge-and-evidence-core/people-and-crew/people.json";
const OWN_PREFIX = "/images/trips/";

const sha = (buf) => createHash("sha256").update(buf).digest("hex");

/** Visible credit, in the wording of the live field photos: "Photo: <Name>, JVTO guide|driver". */
export function creditFor(member) {
  const name = String(member.name).replace(/\s*\(.*\)\s*$/, "").trim();
  return `Photo: ${name}, JVTO ${member.role === "driver" ? "driver" : "guide"}`;
}

export function galleryItem(photo, member, file) {
  return {
    src: `${OWN_PREFIX}${photo.id}.webp`,
    caption: photo.curation.caption.trim(),
    creator: photo.photographer,
    credit: creditFor(member),
    ...(photo.uploadDate ? { uploadDate: photo.uploadDate } : {}),
    width: file.width,
    height: file.height,
    sha256: file.sha256,
  };
}

/** Replace this script's items in a gallery array, keep every hand-placed item in place and order. */
export function mergeGallery(existing, ours) {
  const kept = (Array.isArray(existing) ? existing : []).filter((p) => !String(p?.src ?? "").startsWith(OWN_PREFIX));
  return [...kept, ...ours];
}

function convert(original, target) {
  // -trim with a fuzz removes the pure-black letterbox bars; +repage resets the canvas after the trim.
  execFileSync("convert", [original, "-auto-orient", "-fuzz", "4%", "-bordercolor", "black", "-border", "1", "-trim", "+repage", "-resize", "1200x1200>", "-strip", "-quality", "82", `webp:${target}`]);
}

async function writeJsonIfChanged(file, value, dryRun, changed) {
  const next = `${JSON.stringify(value, null, 2)}\n`;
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

  const inv = JSON.parse(await readFile(path.join(REPO_ROOT, INVENTORY), "utf8"));
  const people = JSON.parse(await readFile(path.join(REPO_ROOT, PEOPLE), "utf8"));
  const roster = new Map(people.crew.roster.map((r) => [r.code, r]));
  const approved = inv.photos.filter((p) => p.curation.status === "approved");

  const outDir = path.join(web, "public", OWN_PREFIX);
  await mkdir(outDir, { recursive: true });
  const originalFiles = new Map((await readdir(originals)).map((f) => [f.replace(/\.[^.]+$/, ""), path.join(originals, f)]));

  const byTarget = new Map();
  const changed = [];
  for (const photo of approved) {
    const member = roster.get(photo.photographer);
    if (!member) throw new Error(`${photo.id}: photographer ${photo.photographer} is not published crew`);
    const target = path.join(outDir, `${photo.id}.webp`);
    if (!existsSync(target)) {
      const original = originalFiles.get(photo.id);
      if (!original) throw new Error(`${photo.id}: original not in ${originals} (run harvest-trip-photos with --cache)`);
      if (!dryRun) convert(original, target);
      changed.push(path.relative(web, target));
    }
    const buf = dryRun && !existsSync(target) ? null : await readFile(target);
    const file = buf ? { sha256: sha(buf), ...imageSize(buf) } : { sha256: null, width: null, height: null };
    const item = galleryItem(photo, member, file);
    for (const t of photo.curation.targets ?? []) {
      if (!byTarget.has(t)) byTarget.set(t, []);
      byTarget.get(t).push(item);
    }
    photo.curation.publishedSrc = item.src;
  }

  // Every target family is rewritten, so an un-approved photo also leaves the page.
  const destDir = path.join(REPO_ROOT, "1-knowledge-and-evidence-core/destination-knowledge");
  for (const f of (await readdir(destDir)).filter((f) => f.endsWith(".content.json"))) {
    const slug = f.replace(".content.json", "");
    const file = path.join(destDir, f);
    const json = JSON.parse(await readFile(file, "utf8"));
    const next = mergeGallery(json.gallery, byTarget.get(`destination:${slug}`) ?? []);
    if (next.length || "gallery" in json) json.gallery = next;
    await writeJsonIfChanged(file, json, dryRun, changed);
  }
  const tourDir = path.join(REPO_ROOT, "2-product-and-commercial-core/tour-products");
  for (const f of (await readdir(tourDir)).filter((f) => f.endsWith(".product-contract.json"))) {
    const slug = f.replace(".product-contract.json", "");
    const file = path.join(tourDir, f);
    const json = JSON.parse(await readFile(file, "utf8"));
    const items = byTarget.get(`tour:${slug}`) ?? [];
    if (items.length) json.fieldGallery = items;
    else delete json.fieldGallery;
    await writeJsonIfChanged(file, json, dryRun, changed);
  }
  // Every guide that is a target now OR still holds items from an earlier run, so withdrawing a guide's last
  // approved photo also takes it off the page.
  const guideDir = path.join(REPO_ROOT, "1-knowledge-and-evidence-core/travel-guide");
  const sectionsOf = (json) => json.content?.payload?.sections ?? json.content?.payload?.pageContent?.sections ?? [];
  for (const f of (await readdir(guideDir)).filter((f) => f.endsWith(".source.json"))) {
    const slug = f.replace(".source.json", "");
    const items = byTarget.get(`guide:${slug}`) ?? [];
    const file = path.join(guideDir, f);
    const json = JSON.parse(await readFile(file, "utf8"));
    const section = sectionsOf(json).find((s) => s?.gallery);
    const holdsOurs = (section?.gallery?.items ?? []).some((p) => String(p?.src ?? "").startsWith(OWN_PREFIX));
    if (!items.length && !holdsOurs) continue;
    if (!section) throw new Error(`guide:${slug}: no section with a gallery to extend`);
    section.gallery.items = mergeGallery(section.gallery.items, items.map(({ src, caption, creator, credit }) => ({ src, caption, creator, credit })));
    await writeJsonIfChanged(file, json, dryRun, changed);
  }

  await writeJsonIfChanged(path.join(REPO_ROOT, INVENTORY), inv, dryRun, changed);
  console.log(`${approved.length} approved; ${changed.length} file(s) ${dryRun ? "would change" : "changed"}`);
  for (const c of changed) console.log(`  ${c}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((e) => { console.error(e.message); process.exit(1); });
}
