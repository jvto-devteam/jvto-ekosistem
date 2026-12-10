import { fileURLToPath } from "node:url";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { composeGraph } from "./lib/schema-contract.mjs";
import { buildLeanOrganizationReference } from "./lib/build-organization.mjs";
import { buildDestinationGraphNodes, DESTINATION_ROUTE_RE } from "./lib/build-destination-schema.mjs";
import { resolveGeneratedAt } from "./lib/generated-at.mjs";

// Master plan Wave 2 (owner decision OD-D, 2026-11-30): one JSON-LD output per destination pillar,
// /destinations/<slug>, from destination-knowledge/<slug>.content.json. Same shape as
// generate-tourist-trip-schema.mjs: it only ever writes and removes its own files and index entries.
// The site is English only since 2026-12-08 (decision english-only-no-id-locale): there is no /id/ graph;
// every /id/* address 301s to its English page in jvto-web. validate-schema requires one index entry per output file.
const DESTINATIONS_DIR = "1-knowledge-and-evidence-core/destination-knowledge";
const HUB_SOURCE = "1-knowledge-and-evidence-core/destinations/index.source.json";
const PRODUCTS_DIR = "2-product-and-commercial-core/tour-products";
// W1 (strategy delta 2026-12-03): the safety/permit matrix and the circulars it cites.
const SAFETY_PATH = "1-knowledge-and-evidence-core/destination-knowledge/safety-permit-matrix.json";
const LEGISLATION_PATH = "1-knowledge-and-evidence-core/policies/legislation.json";
const EXTERNAL_ENTITIES_PATH = "1-knowledge-and-evidence-core/organization-identity/external-entities.json";
const PAGES_DIR = "5-experience-engine/json-ld/pages";
const ROUTE_INDEX_PATH = "5-experience-engine/manifests/route-output-index.json";
// schema-types-index.json already lists the five pillars (hand-curated titles); this generator leaves it alone.
const FILE_PATTERN = /^destinations__[^_].*\.schema-output\.json$/;

async function readJson(root, relativePath) {
  return JSON.parse(await readFile(path.join(root, relativePath), "utf8"));
}

async function readJsonIfExists(root, relativePath, fallback) {
  try {
    return await readJson(root, relativePath);
  } catch (err) {
    if (err.code === "ENOENT") return fallback;
    throw err;
  }
}

async function listFiles(root, dir, suffix) {
  try {
    return (await readdir(path.join(root, dir))).filter((f) => f.endsWith(suffix)).sort();
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

export async function generateDestinationSchemaOutputs({
  archiveRoot = process.cwd(),
  generatedAt = resolveGeneratedAt(archiveRoot),
} = {}) {
  const destinationFiles = await listFiles(archiveRoot, DESTINATIONS_DIR, ".content.json");
  const contracts = await Promise.all(
    (await listFiles(archiveRoot, PRODUCTS_DIR, ".product-contract.json")).map((f) => readJson(archiveRoot, path.join(PRODUCTS_DIR, f))),
  );
  const hub = await readJsonIfExists(archiveRoot, HUB_SOURCE, null);
  const detailCopy = hub?.content?.payload?.pageContent?.detailCopy ?? null;
  const orgNode = await buildLeanOrganizationReference(archiveRoot);
  const safety = await readJsonIfExists(archiveRoot, SAFETY_PATH, null);
  const legislationFile = await readJsonIfExists(archiveRoot, LEGISLATION_PATH, { records: [] });
  const entitiesFile = await readJsonIfExists(archiveRoot, EXTERNAL_ENTITIES_PATH, { records: [] });
  const legislationByKey = Object.fromEntries((legislationFile.records ?? []).map((r) => [r.key, r]));
  const entitiesByKey = Object.fromEntries((entitiesFile.records ?? []).map((r) => [r.key, r]));

  const written = [];
  const routeEntries = [];
  const expected = new Set();

  for (const file of destinationFiles) {
    const slug = file.slice(0, -".content.json".length);
    const dest = await readJson(archiveRoot, path.join(DESTINATIONS_DIR, file));
    const route = `/destinations/${slug}`;
    const nodes = buildDestinationGraphNodes({
      slug,
      dest,
      detailCopy,
      contracts,
      regulatory: { legislationByKey, entitiesByKey, safety },
    });
    const base = `destinations__${slug}`;
    const outputPath = `${PAGES_DIR}/${base}.schema-output.json`;
    const document = {
      schema_version: "jvto/output/json-ld-page/v1",
      output_type: "json_ld_page",
      generated_at: generatedAt,
      route,
      domain: "destinations",
      slug,
      json_ld: composeGraph([orgNode, ...nodes]),
      source_trace: {
        generated_at: generatedAt,
        source_files: [
          `${DESTINATIONS_DIR}/${file}`,
          HUB_SOURCE,
          `${PRODUCTS_DIR}/*.product-contract.json`,
          SAFETY_PATH,
          LEGISLATION_PATH,
          EXTERNAL_ENTITIES_PATH,
        ],
        confidence: "verified",
        migration_note:
          "Destination pillar schema moved from jvto-web (buildDestinationsSchemas.ts + destinations/[slug]/page.tsx) " +
          "to ekosistem, master plan Wave 2, owner decision OD-D 2026-11-30. jvto-web adds WebSite, BreadcrumbList " +
          "and the runtime PVMBG status nodes through PageJsonLdCombined.",
      },
    };
    await mkdir(path.join(archiveRoot, PAGES_DIR), { recursive: true });
    await writeFile(path.join(archiveRoot, outputPath), `${JSON.stringify(document, null, 2)}\n`);
    written.push(outputPath);
    expected.add(`${base}.schema-output.json`);
    routeEntries.push({ route, domain: "destinations", slug, schemaOutput: outputPath });
  }

  for (const existing of await readdir(path.join(archiveRoot, PAGES_DIR)).catch(() => [])) {
    if (FILE_PATTERN.test(existing) && !expected.has(existing)) await rm(path.join(archiveRoot, PAGES_DIR, existing), { force: true });
  }

  const index = await readJsonIfExists(archiveRoot, ROUTE_INDEX_PATH, { routes: [] });
  const routes = [...(index.routes ?? []).filter((r) => !DESTINATION_ROUTE_RE.test(r.route)), ...routeEntries].sort((a, b) =>
    a.route.localeCompare(b.route),
  );
  await mkdir(path.join(archiveRoot, path.dirname(ROUTE_INDEX_PATH)), { recursive: true });
  await writeFile(path.join(archiveRoot, ROUTE_INDEX_PATH), `${JSON.stringify({ generated_at: generatedAt, routes }, null, 2)}\n`);

  return { written };
}

const isMainModule = path.resolve(process.argv[1] ?? "") === path.resolve(fileURLToPath(import.meta.url));
if (isMainModule) {
  const result = await generateDestinationSchemaOutputs({});
  console.log(JSON.stringify(result, null, 2));
}
