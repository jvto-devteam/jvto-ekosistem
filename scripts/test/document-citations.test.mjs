import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadEvidenceLedger } from "../lib/evidence-ledger.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const ledger = await loadEvidenceLedger(root);
const SITE = "https://javavolcano-touroperator.com";

// A page that talks about a licence, a permit or a regulation cites the document itself, hashed, in its own graph.
// Pages list the evidence in meta.evidenceDocumentSlugs; the node is the ledger's (same @id as on /verify-jvto).
const EXPECTED = {
  "/travel-guide/ijen-health-screening": ["sip-dr-ahmad-irwandanu-2026", "bbksda-surat-edaran-se-1658-ksa-9-2024", "print-surat-sehat"],
  "/blog/2026-06-11-ijen-medical-checkup-requirement": ["sip-dr-ahmad-irwandanu-2026", "bbksda-surat-edaran-se-1658-ksa-9-2024"],
  "/blog/2026-06-11-kawah-ijen-guide": ["sip-dr-ahmad-irwandanu-2026", "bbksda-surat-edaran-se-1658-ksa-9-2024"],
  "/blog/why-not-unlicensed-ijen-operator": ["nib-1102230032918", "tdup-1102230032918", "hpwki-approval", "ahu-ptjvr-2023"],
  "/travel-guide/police-escort-for-groups": ["sprin-polpar", "sprin-wal-travel-2024-02-12"],
  "/travel-guide/safety-on-tours": ["sprin-polpar", "hpwki-approval"],
  "/why-jvto/the-jvto-difference": ["sip-dr-ahmad-irwandanu-2026", "sprin-polpar", "hpwki-approval"],
  "/verify-jvto/legal": ["ahu-ptjvr-2023", "npwp-ptjvr"],
  "/markets/malaysia": ["nib-1102230032918", "tdup-1102230032918"],
  "/markets/singapore": ["nib-1102230032918", "tdup-1102230032918"],
  "/isic/student-package": ["nib-1102230032918", "tdup-1102230032918"],
  "/contact": ["nib-1102230032918", "tdup-1102230032918", "ahu-ptjvr-2023"],
  "/blog": ["nib-1102230032918", "tdup-1102230032918"],
  "/travel-guide/rijik-monthly-closure": ["bbksda-surat-edaran-se-1658-ksa-9-2024"],
  "/travel-guide/weather-and-closures": ["bbksda-surat-edaran-se-1658-ksa-9-2024"],
  "/travel-guide/mount-bromo-logistics": ["nib-1102230032918", "tdup-1102230032918"],
  "/travel-guide/tumpak-sewu-logistics": ["nib-1102230032918", "tdup-1102230032918"],
  "/travel-guide/best-time-to-visit": ["nib-1102230032918", "tdup-1102230032918"],
  "/travel-guide/packing-and-fitness": ["nib-1102230032918", "tdup-1102230032918"],
  "/travel-guide/booking-information": ["nib-1102230032918", "tdup-1102230032918", "ahu-ptjvr-2023"],
  "/travel-guide/faq": ["nib-1102230032918", "tdup-1102230032918", "ahu-ptjvr-2023"],
  "/travel-guide": ["nib-1102230032918", "tdup-1102230032918", "ahu-ptjvr-2023"],
  "/policy/booking-payment-cancellation": ["nib-1102230032918", "tdup-1102230032918"],
  "/policy/inclusions-exclusions": ["nib-1102230032918", "tdup-1102230032918"],
  "/policy": ["nib-1102230032918", "tdup-1102230032918"],
  "/policy/privacy": ["nib-1102230032918", "tdup-1102230032918"],
};

for (const [route, slugs] of Object.entries(EXPECTED)) {
  const file = route.replace(/^[/]+/, "").replace(/[/]/g, "__");
  const graph = readJson(`5-experience-engine/json-ld/pages/${file}.schema-output.json`).json_ld["@graph"];
  const page = graph.find((n) => n["@id"] === `${SITE}${route}#webpage`);
  assert.ok(page, `${route}: page node`);
  const cited = new Map([].concat(page.citation ?? []).map((c) => [c["@id"], c]));
  for (const slug of slugs) {
    const expected = ledger.digitalDocument(slug);
    assert.ok(expected, `${slug}: the ledger holds this document`);
    const node = cited.get(expected["@id"]);
    assert.ok(node, `${route}: cites ${slug}`);
    assert.equal(node.identifier?.value, expected.identifier?.value, `${route}: ${slug} carries the document's own SHA-256`);
    assert.equal(node.url, expected.url);
  }
}

console.log("document-citations.test.mjs: all assertions passed");
