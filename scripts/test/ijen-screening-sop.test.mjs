import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sop = JSON.parse(
  fs.readFileSync(path.join(ROOT, "1-knowledge-and-evidence-core/health-and-safety-rules/ijen-screening-sop.json"), "utf8"),
);

// identity + evidence file
{
  assert.equal(sop.id, "IHS-SOP-001");
  assert.equal(sop.version, "0.3");
  assert.match(sop.source_document.sha256, /^[0-9a-f]{64}$/);
  const doc = fs.readFileSync(path.join(ROOT, sop.source_document.path));
  assert.equal(crypto.createHash("sha256").update(doc).digest("hex"), sop.source_document.sha256, "docx hash must match the stored file");
  assert.equal(doc.length, sop.source_document.bytes);
  assert.equal(sop.responsible_physician.str, "QN00001073380217");
  assert.equal(sop.status, "owner_confirmed_physician_validated");
  assert.equal(sop.validity.operational_status, "valid");
  assert.equal(sop.validity.physician_review_status, "approved");
  assert.equal(sop.validity.signed_copy_is_publication_blocker, false);
  assert.equal(sop.publication.route_profile_status, "withheld_pending_canonical_route_reconciliation");
}

// content completeness (mirrors SOP section 6 / 12 / reference list)
{
  assert.equal(sop.parameters.length, 6);
  for (const p of sop.parameters) {
    for (const k of ["parameter", "baseline_range", "needs_remeasurement", "priority_finding", "action"]) assert.ok(p[k], `${p.parameter}: ${k}`);
  }
  assert.equal(sop.references.length, 18);
  assert.deepEqual(sop.references.map((r) => r.n), Array.from({ length: 18 }, (_, i) => i + 1));
  assert.equal(sop.action_summary.length, 6);
}

// publish gate: true only when the physician has approved with a date
{
  if (sop.publish === true) {
    assert.ok(sop.approval.approved_by, "publish:true requires approval.approved_by");
    assert.match(String(sop.approval.approved_date), /^\d{4}-\d{2}-\d{2}$/, "publish:true requires approval.approved_date");
  } else {
    assert.equal(sop.status, "draft_pending_physician_approval");
    assert.equal(sop.approval.approved_by, null);
  }
  assert.equal(sop.route_profile.status, "third_party_track_unreconciled", "GPX figures stay unpublished until reconciled");
}

// GPX route figures are never public (unreconciled); SOP thresholds are public only once published
{
  const gpxMarkers = ["Kawah_Ijen_Volcano", "9,30 km", "1.876 m", "2.380 m", "1,876 m", "2,380 m"];
  const thresholdMarkers = ["IHS-SOP-001", "≥95% dan stabil", "92–94% terkonfirmasi", "≤91% menetap", "101–119 persisten"];
  const markers = sop.publish === true ? gpxMarkers : [...gpxMarkers, ...thresholdMarkers];
  const targets = [];
  const walk = (d) => {
    if (!fs.existsSync(d)) return;
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(json|md|txt)$/.test(e.name)) targets.push(p);
    }
  };
  for (const d of ["1-knowledge-and-evidence-core", "2-product-and-commercial-core", "3-booking-and-journey-core", "4-operations-core", "5-experience-engine"]) walk(path.join(ROOT, d));
  targets.push(path.join(ROOT, "public/llms.txt"));
  for (const f of targets) {
    if (!fs.existsSync(f)) continue;
    if (/ijen-screening-sop\.json$/.test(f)) continue; // the SOP data file itself
    const t = fs.readFileSync(f, "utf8");
    for (const m of markers) assert.ok(!t.includes(m), `${path.relative(ROOT, f)} leaks unpublished SOP content: ${m}`);
  }
  if (sop.publish === true) {
    const page = fs.readFileSync(path.join(ROOT, "1-knowledge-and-evidence-core/travel-guide/ijen-health-screening.source.json"), "utf8");
    assert.ok(page.includes("≥95% and stable"), "published SpO2 range must appear on the Ijen page");
    assert.ok(page.includes("IHS-SOP-001"), "published SOP must be cited on the Ijen page");
  }
  assert.ok(targets.length > 500, "scan must cover the source and output trees (saw " + targets.length + ")");
}

console.log("ijen-screening-sop.test.mjs: all assertions passed");
