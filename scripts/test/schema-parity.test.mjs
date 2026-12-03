import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The gate is only worth wiring into CI if it actually fails on a defect. Each case copies the
// real generated pages, injects one defect, and runs the CLI against the copy.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SCRIPT = path.join(root, "scripts/check-schema-parity.mjs");
const PAGES = path.join(root, "5-experience-engine/json-ld/pages");
const IJEN = "destinations__ijen-crater.schema-output.json";

function run(pagesDir) {
  try {
    const stdout = execFileSync(process.execPath, [SCRIPT], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, PARITY_PAGES_DIR: pagesDir, PARITY_SKIP_STATUS: "1" },
    });
    return { code: 0, stdout };
  } catch (err) {
    return { code: err.status ?? 1, stdout: `${err.stdout ?? ""}${err.stderr ?? ""}` };
  }
}

function withMutatedCopy(mutate) {
  const root = mkdtempSync(path.join(tmpdir(), "parity-"));
  const pages = path.join(root, "pages");
  cpSync(PAGES, pages, { recursive: true });
  const file = path.join(pages, IJEN);
  const doc = JSON.parse(readFileSync(file, "utf8"));
  mutate(doc.json_ld["@graph"]);
  writeFileSync(file, JSON.stringify(doc, null, 2));
  return { root, pages };
}

const clean = run(PAGES);
assert.equal(clean.code, 0, `clean fixture must pass\n${clean.stdout}`);

{
  const { root: tmp, pages: mutated } = withMutatedCopy((graph) => {
    const org = graph.find((n) => [].concat(n["@type"]).includes("Organization"));
    org.aggregateRating = { "@type": "AggregateRating", ratingValue: 4.9, reviewCount: 206 };
  });
  const res = run(mutated);
  rmSync(tmp, { recursive: true, force: true });
  assert.equal(res.code, 1, "aggregateRating on Organization must fail");
  assert.match(res.stdout, /R2 rating eligibility/);
}

{
  const { root: tmp, pages: mutated } = withMutatedCopy((graph) => {
    const page = graph.find((n) => [].concat(n["@type"]).includes("WebPage"));
    page.dateModified = "2026-12-03T02:00:00.000Z";
  });
  const res = run(mutated);
  rmSync(tmp, { recursive: true, force: true });
  assert.equal(res.code, 1, "a build timestamp in dateModified must fail");
  assert.match(res.stdout, /R4 date honesty/);
}

{
  const { root: tmp, pages: mutated } = withMutatedCopy((graph) => {
    graph.push({ "@id": "https://javavolcano-touroperator.com/destinations/ijen-crater#nowhere" });
  });
  const res = run(mutated);
  rmSync(tmp, { recursive: true, force: true });
  assert.equal(res.code, 1, "a bare @id with no definition must fail");
  assert.match(res.stdout, /R1 @id resolution/);
}

{
  const { root: tmp, pages: mutated } = withMutatedCopy((graph) => {
    graph.push({ "@type": "MedicalProcedure", name: "Health certificate", "@id": "https://javavolcano-touroperator.com/x#medical" });
  });
  const res = run(mutated);
  rmSync(tmp, { recursive: true, force: true });
  assert.equal(res.code, 1, "MedicalProcedure must fail");
  assert.match(res.stdout, /R7 type discipline/);
}

console.log("schema-parity.test.mjs: all assertions passed");
