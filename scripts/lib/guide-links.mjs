// Travel-guide edges (master plan Wave 2, travel-guide contract §4; R §8.2 "one edge source").
// A guide names WHICH products its rule applies to in `meta.appliesTo`; the product list is derived here
// from the contracts' destinationModules and the destinations' pdpModule, never typed in the guide:
//   { "destinationModule": "dest:ijen" }                   tours that visit that destination
//   { "requiredDocument": "ijen_health_certificate" }      tours visiting a destination that requires it
//   { "operationalFlag": "medical_screening" }             tours visiting a destination with that flag
// The renderer copies the result into the guide's website output as `page.applicableTours`, and
// `meta.scope.notHere` as `page.notHere`; jvto-web only renders both (web-renders-never-authors).
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { toursForModule } from "./build-destination-schema.mjs";

const DK = "1-knowledge-and-evidence-core/destination-knowledge";
const TP = "2-product-and-commercial-core/tour-products";

export function loadLinkInputs(root) {
  const read = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
  const contracts = readdirSync(path.join(root, TP)).filter((f) => f.endsWith(".product-contract.json")).sort().map((f) => read(`${TP}/${f}`));
  const modules = readdirSync(path.join(root, DK))
    .filter((f) => f.endsWith(".content.json"))
    .sort()
    .map((f) => ({ slug: f.slice(0, -".content.json".length), module: read(`${DK}/${f}`).pdpModule }))
    .filter((d) => d.module?.id);
  return { contracts, modules };
}

/** Destination module ids an appliesTo selector matches. */
export function modulesFor(appliesTo, modules) {
  if (!appliesTo || typeof appliesTo !== "object") return [];
  return modules
    .filter(({ module: m }) =>
      (appliesTo.destinationModule && m.id === appliesTo.destinationModule) ||
      (appliesTo.requiredDocument && (m.requiredDocuments ?? []).includes(appliesTo.requiredDocument)) ||
      (appliesTo.operationalFlag && (m.operationalFlags ?? []).includes(appliesTo.operationalFlag)))
    .map(({ module: m }) => m.id);
}

/** Active tours the guide's rule applies to: { name, url } in the pillar order, each tour once. */
export function applicableTours(appliesTo, { contracts, modules }) {
  const seen = new Set();
  const out = [];
  for (const id of modulesFor(appliesTo, modules)) {
    for (const t of toursForModule(contracts, id)) {
      if (seen.has(t.slug)) continue;
      seen.add(t.slug);
      out.push({ name: t.name, url: `/${t.slug}` });
    }
  }
  return out;
}

/** The "covered elsewhere" pointers a reader sees: meta.scope.notHere entries with a topic and a home. */
export function notHerePointers(source) {
  return (source.meta?.scope?.notHere ?? [])
    .filter((e) => typeof e?.topic === "string" && e.topic.trim() && typeof e?.home === "string" && e.home.startsWith("/"))
    .map((e) => ({ topic: e.topic, href: e.home }));
}

/** Section labels for the two guide edge blocks, authored once on the /travel-guide hub source. */
export function loadEdgeCopy(root) {
  const hub = JSON.parse(readFileSync(path.join(root, "1-knowledge-and-evidence-core/travel-guide/index.source.json"), "utf8"));
  return hub.content?.payload?.pageContent?.headings?.guideEdges ?? null;
}
