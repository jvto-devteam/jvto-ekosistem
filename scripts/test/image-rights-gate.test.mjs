// GATE-IMG (trust-fortress F3, 2026-12-05): every ImageObject JVTO emits carries the five licensable-image fields.
// Exempt, by role and never by page: a guest's photo inside a Review (the guest's, not JVTO's, to license) and an
// organisation's own logo. The gate is proven with injected defects, then run over every rendered page graph.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { IMAGE_RIGHTS, jvtoImageRights } from "../lib/image-rights.mjs";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
export const FIVE = ["creator", "creditText", "copyrightNotice", "license", "acquireLicensePage"];

/** Returns "<where>: <missing fields>" for each non-exempt ImageObject with a contentUrl or url lacking a field. */
export function imageRightsDefects(graph, where = "graph") {
  const out = [];
  const walk = (n, inReview, viaLogo) => {
    if (Array.isArray(n)) return n.forEach((x) => walk(x, inReview, viaLogo));
    if (!n || typeof n !== "object") return;
    const types = [].concat(n["@type"] ?? []);
    const src = n.contentUrl || n.url;
    if (types.includes("ImageObject") && src && !inReview && !viaLogo) {
      // Third-party evidence (authority document, press clipping) is attributed to its issuer, not licensed by JVTO.
      const attributed = /^(Document|Article) ©/.test(n.copyrightNotice ?? "") && n.creditText && !n.license;
      const miss = attributed ? [] : FIVE.filter((k) => !n[k] || (typeof n[k] === "object" && !Object.keys(n[k]).length));
      if (miss.length) out.push(`${where}: ${src} lacks ${miss.join(",")}`);
    }
    const review = inReview || types.includes("Review");
    for (const [k, v] of Object.entries(n)) walk(v, review, k === "logo");
  };
  walk(graph, false, false);
  return out;
}

// Defect injectors: the gate must catch each one and pass the exempt roles.
{
  const ok = { "@type": "ImageObject", contentUrl: "https://x/a.jpg", ...jvtoImageRights({ year: "2026" }) };
  assert.deepEqual(imageRightsDefects({ "@graph": [ok] }), []);
  for (const f of FIVE) {
    const bad = { ...ok };
    delete bad[f];
    assert.equal(imageRightsDefects({ "@graph": [bad] }).length, 1, `missing ${f} is caught`);
  }
  assert.equal(imageRightsDefects({ "@graph": [{ "@type": "ImageObject", contentUrl: "https://x/b.jpg" }] })[0].includes("creator,creditText"), true);
  const authority = { "@type": "ImageObject", contentUrl: "https://x/d.webp", creditText: "Authority document", copyrightNotice: "Document © issuing authority" };
  assert.deepEqual(imageRightsDefects({ "@graph": [authority] }), [], "attributed authority document passes");
  assert.equal(imageRightsDefects({ "@graph": [{ ...authority, copyrightNotice: "© PT JVR" }] }).length, 1, "unattributed copy is caught");
  assert.equal(imageRightsDefects({ "@graph": [{ ...authority, creditText: undefined }] }).length, 1, "attribution needs a credit");
  const guestPhoto = { "@type": "Review", image: { "@type": "ImageObject", contentUrl: "https://lh3/x" } };
  assert.deepEqual(imageRightsDefects({ "@graph": [guestPhoto] }), [], "guest photo in a Review is exempt");
  const logo = { "@type": "Organization", logo: { "@type": "ImageObject", url: "https://x/l.png" } };
  assert.deepEqual(imageRightsDefects({ "@graph": [logo] }), [], "organisation logo is exempt");
  const notReview = { "@type": "Person", image: { "@type": "ImageObject", contentUrl: "https://x/p.jpg" } };
  assert.equal(imageRightsDefects({ "@graph": [notReview] }).length, 1, "a portrait outside a Review is not exempt");
  // A url-only portrait (no contentUrl) is what build-person.mjs once emitted for 11 crew pages; it must be caught.
  const urlOnlyPortrait = { "@type": "Person", image: [{ "@type": "ImageObject", url: "https://x/crew.png", caption: "guide" }] };
  assert.equal(imageRightsDefects({ "@graph": [urlOnlyPortrait] }).length, 1, "a url-only portrait is caught");
  const urlOnlyLicensed = { "@type": "Person", image: { "@type": "ImageObject", url: "https://x/crew.png", ...jvtoImageRights() } };
  assert.deepEqual(imageRightsDefects({ "@graph": [urlOnlyLicensed] }), [], "a url-only portrait with the five fields passes");
}

// The helper's constants equal the hub's imageRights (one licence page everywhere).
{
  const hub = JSON.parse(readFileSync(path.join(ROOT, "1-knowledge-and-evidence-core/destinations/index.source.json"), "utf8"));
  const r = hub.content.payload.pageContent.detailCopy.imageRights;
  assert.equal(r.licensePath, IMAGE_RIGHTS.licensePath);
  assert.equal(r.acquireLicensePath, IMAGE_RIGHTS.acquireLicensePath);
  assert.equal(r.copyrightHolder, IMAGE_RIGHTS.copyrightHolder);
  assert.equal(jvtoImageRights().license, "https://javavolcano-touroperator.com/policy/image-license");
  assert.ok(!jvtoImageRights().copyrightNotice.includes("undefined"));
}

// Every rendered page graph.
{
  const dir = path.join(ROOT, "5-experience-engine/json-ld/pages");
  const files = readdirSync(dir).filter((f) => f.endsWith(".schema-output.json"));
  assert.ok(files.length > 300, "page graphs found (sanity)");
  let images = 0;
  const defects = [];
  for (const f of files) {
    const g = JSON.parse(readFileSync(path.join(dir, f), "utf8"));
    defects.push(...imageRightsDefects(g, f));
    images += JSON.stringify(g).split('"ImageObject"').length - 1;
  }
  // Sanity floor. 2026-12-07 the page photo cap (24 per pillar/PDP) took the count from ~1,300 to ~600.
  assert.ok(images > 400, `ImageObjects scanned (${images})`);
  assert.deepEqual(defects.slice(0, 5), [], `ImageObjects without the five fields: ${defects.length}`);
}

console.log("image-rights-gate.test.mjs: all assertions passed");
