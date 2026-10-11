import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const core = "1-knowledge-and-evidence-core";

// Migration left each *.source.json pointing at the file it was built from, with the note
// "Original files are retained during transition". Render reads only *.source.json, so a
// retained original is a stale second copy of the text: every edit had to be made twice and
// a retired phrase could live on in the copy. None may come back.
//
// KEEP lists an original that is still read by code. Each entry names its reader, and the
// reader must still mention the file, so an entry cannot outlive its use.
const KEEP = new Map([
  [
    "1-knowledge-and-evidence-core/credentials-and-public-evidence/police-authority.json",
    "scripts/lib/build-police-authority.mjs",
  ],
]);

const sourceFiles = [];
const walk = (dir) => {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".source.json")) sourceFiles.push(full);
  }
};
walk(path.join(root, core));
assert.ok(sourceFiles.length > 0, "no *.source.json found: the guard would pass vacuously");

// Only numbered repo paths are checkable. "jvto-web:...", absolute macOS paths and URLs
// record where text came from in other places and are history, not files here.
const REPO_PATH = /^[1-5]-[a-z-]+\//;

{
  const retained = new Set();
  for (const file of sourceFiles) {
    const trace = JSON.parse(readFileSync(file, "utf8")).source_trace;
    for (const listed of trace?.source_files ?? []) {
      if (!REPO_PATH.test(listed)) continue;
      if (listed.endsWith(".source.json") || KEEP.has(listed)) continue;
      if (existsSync(path.join(root, listed))) retained.add(listed);
    }
  }
  assert.deepEqual(
    [...retained].sort(),
    [],
    `migration originals still in the repo (delete with git rm, edit the *.source.json instead):\n${[...retained].sort().join("\n")}`,
  );
}

{
  for (const [kept, reader] of KEEP) {
    assert.ok(existsSync(path.join(root, kept)), `KEEP entry no longer exists, remove it: ${kept}`);
    const readerText = readFileSync(path.join(root, reader), "utf8");
    assert.ok(
      readerText.includes(path.basename(kept)),
      `${reader} no longer mentions ${path.basename(kept)}: drop it from KEEP and delete the file`,
    );
  }
}

// destination-knowledge/<slug>.content.json is the one file jvto-web reads for a destination page.
// An older <slug>.json twin (short meta title, description, summary and a Trustpilot rating that no
// longer matches) was publicly served through the /api/file allowlist while nothing read it.
{
  const dir = path.join(root, core, "destination-knowledge");
  const names = new Set(readdirSync(dir));
  const twins = [...names]
    .filter((n) => n.endsWith(".content.json"))
    .map((n) => n.slice(0, -".content.json".length) + ".json")
    .filter((n) => names.has(n));
  assert.deepEqual(twins, [], `stale twins of destination-knowledge/*.content.json (git rm them): ${twins.join(", ")}`);
}

// archive/public-content-snapshot is the frozen copy of the pre-migration pages. A byte-identical file in
// the live tree is a second copy that nothing reads (the travel-guide .md pages answered 404 on the site
// and one of them still carried the retired "travel credit" wording); history already lives in the archive.
{
  const archiveDir = path.join(root, "archive", "public-content-snapshot");
  const hashesOf = (dir, out = new Map()) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) hashesOf(full, out);
      else out.set(createHash("sha1").update(readFileSync(full)).digest("hex"), path.relative(root, full));
    }
    return out;
  };
  const archived = hashesOf(archiveDir);
  const live = [];
  for (const top of readdirSync(root).filter((n) => /^[1-5]-/.test(n))) {
    for (const [hash, rel] of hashesOf(path.join(root, top))) if (archived.has(hash)) live.push(`${rel} == ${archived.get(hash)}`);
  }
  assert.deepEqual(live, [], `live files that are byte-identical to the archive snapshot (git rm the live copy): ${live.join("; ")}`);
}

// A source that still says its originals "are retained" tells readers of the public website-output a
// falsehood and sends editors to files that no longer exist.
{
  const stale = sourceFiles
    .filter((file) => /retained during transition/i.test(JSON.parse(readFileSync(file, "utf8")).source_trace?.migration_note ?? ""))
    .map((file) => path.relative(root, file));
  assert.deepEqual(stale, [], `source_trace.migration_note claims originals are retained: ${stale.join(", ")}`);
}

console.log("no-retained-originals.test.mjs: all assertions passed");
