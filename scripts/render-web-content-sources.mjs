import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { composeGraph } from "./lib/schema-contract.mjs";
import { buildOrganizationNode, loadCredentialsByKey, ORG_ID, WEBSITE_ID } from "./lib/build-organization.mjs";
import { crewPersonSummary, loadCrewSocialLinks } from "./lib/build-crew-graph.mjs";
import { resolveCrewEvidence } from "./lib/build-crew-evidence.mjs";
import { resolveCrewOperations } from "./lib/build-crew-operations.mjs";
import { buildContactPoint, buildHomeOrganizationExtras, buildHomeWebPageExtras, buildProofLibrary, buildTourCatalogNode } from "./lib/build-home-schema.mjs";
import { buildPersonNode, crewReviewNodes } from "./lib/build-person.mjs";
import { emitEntity, entityReference, loadExternalEntities, resolveEntity } from "./lib/external-entities.mjs";
import { buildVerifyPageEvidence, loadEvidenceLedger } from "./lib/evidence-ledger.mjs";
import { buildGuideWebPageExtras } from "./lib/build-guide-schema.mjs";
import { buildArticleEeatExtras } from "./lib/build-article-eeat-schema.mjs";
import { loadContentReviews, pageReviewerId } from "./lib/content-reviews.mjs";
import { buildOurStoryExtras } from "./lib/build-brand-schema.mjs";
import { buildPoliceAuthorityNode, policeAuthorityReference } from "./lib/build-police-authority.mjs";
import { generateTouristTripSchemaOutputs } from "./generate-tourist-trip-schema.mjs";
import { generateDestinationSchemaOutputs } from "./generate-destination-schema.mjs";
import { resolveCrewTokens } from "./lib/crew-review-tokens.mjs";
import { normalizeFaqForOutput } from "./lib/faq-items.mjs";
import { resolveGeneratedAt } from "./lib/generated-at.mjs";
import { expandDataRefs, loadOperatingFacts } from "./lib/operating-facts.mjs";
import { applicableTours, loadEdgeCopy, loadLinkInputs, notHerePointers } from "./lib/guide-links.mjs";

const ROOT = process.cwd();
const OPERATING_FACTS = loadOperatingFacts(ROOT);
const LINK_INPUTS = loadLinkInputs(ROOT);
const EDGE_COPY = loadEdgeCopy(ROOT);
// Deterministic stamp: a render that changes no source changes no output. See
// scripts/lib/generated-at.mjs for the precedence and why the clock is not used.
const GENERATED_AT = resolveGeneratedAt(ROOT);
const SOURCE_DIRS = [
  "1-knowledge-and-evidence-core/travel-guide",
  "1-knowledge-and-evidence-core/why-jvto",
  "1-knowledge-and-evidence-core/policies",
  "1-knowledge-and-evidence-core/markets",
  "1-knowledge-and-evidence-core/blog",
  "1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-pages",
  "1-knowledge-and-evidence-core/destinations",
  "1-knowledge-and-evidence-core/contact",
  "1-knowledge-and-evidence-core/isic",
  "1-knowledge-and-evidence-core/tours",
  "1-knowledge-and-evidence-core/home"
];
let peopleCache = null;
let ledgerCache = null;
async function getLedger() {
  ledgerCache ??= await loadEvidenceLedger(ROOT);
  return ledgerCache;
}

function routeToOutputBase(route) {
  return route.split("/").filter(Boolean).join("__") || "home";
}

let reviewsCache = null;
/** The published review corpus, read once per render. */
async function loadPublishedReviews() {
  if (!reviewsCache) {
    try {
      const raw = await readFile(
        path.join(ROOT, "1-knowledge-and-evidence-core/credentials-and-public-evidence/reviews.json"),
        "utf8",
      );
      reviewsCache = JSON.parse(raw).reviews ?? [];
    } catch {
      reviewsCache = [];
    }
  }
  return reviewsCache;
}

async function loadPeople() {
  if (!peopleCache) {
    peopleCache = JSON.parse(
      await readFile(path.join(ROOT, "1-knowledge-and-evidence-core/people-and-crew/people.json"), "utf8")
    );
  }
  return peopleCache;
}

async function listSourceFiles(dir) {
  const absolute = path.join(ROOT, dir);
  const entries = await readdir(absolute, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".source.json"))
    .map((entry) => path.join(dir, entry.name));
}

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(ROOT, relativePath), "utf8"));
}

/** Published guide pages under the /travel-guide hub, in route order, named by their own titles. */
async function loadTravelGuideListing() {
  const dir = "1-knowledge-and-evidence-core/travel-guide";
  const pages = [];
  for (const file of await listSourceFiles(dir)) {
    const guide = await readJson(file);
    if (guide.route === "/travel-guide" || guide.meta?.status !== "published" || !guide.meta?.title) continue;
    pages.push({ route: guide.route, name: guide.meta.title });
  }
  return pages.sort((a, b) => a.route.localeCompare(b.route));
}

async function cleanGeneratedOutputs() {
  const targets = [
    "5-experience-engine/public-website/pages",
    "5-experience-engine/json-ld/pages"
  ];
  for (const target of targets) {
    await rm(path.join(ROOT, target), { recursive: true, force: true });
  }
}

// aggregateRating is NOT emitted on the Organization node (decision `org-rating-removed`,
// owner 2026-11-26). Google's review-snippet policy makes a rating on Organization /
// LocalBusiness ineligible when the business controls the reviews, and forbids ratings
// aggregated from other websites. The Google Maps figure stays visible as text on the
// pages; per-tour ratings come only from that tour's own reviews. validate-schema.mjs
// checkNoOrganizationRating enforces this on the output side.

// One field, one place: meta.description is the page's description. source.seo only OVERRIDES it
// (a different search-result wording); when seo.description is absent it is derived here, so the
// same sentence is never stored twice in a source. Key order is kept so outputs stay byte-stable.
function deriveSeo(source) {
  const fallback = {
    title: source.meta?.browserTitle || source.meta?.title || "",
    description: source.meta?.description || "",
    canonicalRoute: source.route,
    schemaTypes: source.meta?.schemaTypes || ["WebPage"]
  };
  if (!source.seo) return fallback;
  const { title, description, canonicalRoute, schemaTypes, ...rest } = source.seo;
  return {
    title,
    description: description ?? fallback.description,
    canonicalRoute,
    schemaTypes,
    ...rest
  };
}

const isPlainObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
/** Objects merge key by key; an overlay array or string replaces the English one whole. */
function deepMerge(en, id) {
  if (!isPlainObject(en) || !isPlainObject(id)) return id === undefined ? en : id;
  const out = { ...en };
  for (const [k, v] of Object.entries(id)) out[k] = deepMerge(en[k], v);
  return out;
}

/**
 * The Indonesian page of a guide or tour hub: the English page structure (section ids, claimIds, grid blocks
 * after dataRef expansion, gallery src, FAQ order, non-text keys) with the overlay's text in place. Coverage and
 * staleness are enforced by scripts/test/i18n-source-hash.test.mjs; a unit the overlay lacks keeps its English.
 */
function buildIdPage(source) {
  const id = source.i18n.id;
  const meta = id.meta ?? {};
  const common = {
    title: meta.title || "",
    ...(meta.summary ? { summary: meta.summary } : {}),
    ...(meta.answerFirst ? { answerFirst: meta.answerFirst } : {}),
    ...(meta.navLabel ? { navLabel: meta.navLabel } : {}),
    lastReviewed: source.meta?.lastReviewed || "",
    seo: {
      title: id.seo?.title || meta.browserTitle || meta.title || "",
      description: meta.description || "",
    },
  };
  const content = expandDataRefs(source.content, OPERATING_FACTS);
  if (Array.isArray(id.sections)) {
    const byId = new Map(id.sections.map((s) => [s.id, s]));
    const sections = (content?.payload?.sections ?? []).map((section) => {
      const t = byId.get(section.id);
      if (!t) return section;
      const gallery = section.gallery && Array.isArray(t.captions)
        ? { ...section.gallery, items: section.gallery.items.map((item, i) => ({ ...item, caption: t.captions[i] ?? item.caption })) }
        : section.gallery;
      return { ...section, title: t.title ?? section.title, body_md: t.body_md ?? section.body_md, ...(gallery ? { gallery } : {}) };
    });
    const enFaq = normalizeFaqForOutput(source.faq, source.content);
    const faq = enFaq && Array.isArray(id.faq)
      ? { ...enFaq, payload: { items: enFaq.payload.items.map((q, i) => ({ question: id.faq[i]?.question ?? q.question, answer: id.faq[i]?.answer ?? q.answer })) } }
      : enFaq;
    return { ...common, content: { ...content, payload: { ...content.payload, sections } }, faq };
  }
  const payload = { ...content?.payload };
  if (id.lede !== undefined) payload.lede = id.lede;
  if (id.pageContent) payload.pageContent = deepMerge(payload.pageContent ?? {}, id.pageContent);
  return { ...common, content: { ...content, payload } };
}

function buildWebsiteOutput(source) {
  return {
    schema_version: "jvto/output/public-website-page/v1",
    output_type: "public_website_page",
    generated_at: GENERATED_AT,
    route: source.route,
    domain: source.domain,
    slug: source.slug,
    status: source.meta?.status || "published",
    seo: deriveSeo(source),
    page: {
      title: source.meta?.title || "",
      summary: source.meta?.summary || "",
      ...(source.meta?.answerFirst ? { answerFirst: source.meta.answerFirst } : {}),
      owner: source.meta?.owner || "",
      lastReviewed: source.meta?.lastReviewed || "",
      ...(source.meta?.tags ? { tags: source.meta.tags } : {}),
      ...(source.meta?.estimatedReadMin ? { estimated_read_min: source.meta.estimatedReadMin } : {}),
      ...(source.meta?.bannerImage ? { banner_image: source.meta.bannerImage } : {}),
      ...(source.meta?.eeat ? { eeat: source.meta.eeat } : {}),
      // One short name and one menu position per page, read by the menu, the cards and the breadcrumb.
      ...(source.meta?.navLabel ? { navLabel: source.meta.navLabel } : {}),
      ...(Number.isInteger(source.meta?.navOrder) ? { navOrder: source.meta.navOrder } : {}),
      // Travel-guide edges (master plan Wave 2): "covered elsewhere" pointers and the tours the rule applies to.
      ...(source.domain === "travel-guide" && notHerePointers(source).length ? { notHere: notHerePointers(source) } : {}),
      ...(source.domain === "travel-guide" && source.meta?.appliesTo ? { applicableTours: applicableTours(source.meta.appliesTo, LINK_INPUTS) } : {}),
      ...(source.domain === "travel-guide" && source.route !== "/travel-guide" && EDGE_COPY ? { edgeCopy: EDGE_COPY } : {}),
      // A grid block may name a stored operating record (`dataRef`); its items are filled here, never typed in a source.
      content: expandDataRefs(source.content, OPERATING_FACTS),
      faq: normalizeFaqForOutput(source.faq, source.content),
      // Indonesian twin (Wave 4): the source's `i18n.id` overlay merged onto the English structure, so the web
      // never resolves raw sources. No /id/ route enters route-output-index (decision id-routes-outside-route-index).
      ...(source.i18n?.id ? { i18n: { id: buildIdPage(source) } } : {})
    },
    render_contract: {
      consumer: "jvto-web",
      route_level_payload: true,
      website_should_not_resolve_raw_sources: true
    },
    source_trace: source.source_trace
  };
}

async function buildSchemaOutput(source) {
  const schemaTypes = source.meta?.schemaTypes?.length ? source.meta.schemaTypes : ["WebPage"];
  const pageSchemaTypes = schemaTypes.filter((type) => type !== "Person" && type !== "FAQPage");
  const pageUrl = `https://javavolcano-touroperator.com${source.route}`;
  const nodes = [];

  const externalEntities = await loadExternalEntities(ROOT);
  const ledger = await getLedger();
  const orgNode = await buildOrganizationNode(ROOT, source.route);
  nodes.push(orgNode);

  if (source.route === "/verify-jvto/police-safety") {
    const policeNode = await buildPoliceAuthorityNode(ROOT, externalEntities, source.route);
    nodes.push(policeNode);
    orgNode.subjectOf = [...(orgNode.subjectOf ?? []), policeAuthorityReference()];
  }

  nodes.push({
    "@id": `${pageUrl}#webpage`,
    "@type": pageSchemaTypes.length ? pageSchemaTypes : ["WebPage"],
    name: source.meta?.title || "",
    description: source.meta?.description || "",
    url: pageUrl,
    // isPartOf takes a CreativeWork: the WebSite node (added by jvto-web), not the Organization.
    isPartOf: { "@id": WEBSITE_ID },
    // The shared page layer: every page says its language, who publishes it and when it was last checked.
    // All three are derived (the site is English, the publisher is the one Organization, lastReviewed is the
    // page source's own field); a page with no lastReviewed gets none rather than an invented date.
    inLanguage: "en",
    publisher: { "@id": ORG_ID },
    ...(source.meta?.lastReviewed ? { lastReviewed: source.meta.lastReviewed } : {}),
  });

  if (source.route === "/why-jvto/our-team") {
    // The hub lists the published crew once, here. jvto-web used to assemble this list with /#crew-<code> ids.
    const crew = ((await loadPeople()).crew?.roster ?? []).filter((m) => m.public !== false && m.rendered !== false);
    const socialLinks = await loadCrewSocialLinks(ROOT);
    const listId = `${pageUrl}#crew-index`;
    const hubPage = nodes.find((n) => n["@id"] === `${pageUrl}#webpage`);
    hubPage["@type"] = ["WebPage", "CollectionPage"];
    hubPage.mainEntity = { "@id": listId };
    nodes.push({
      "@id": listId,
      "@type": "ItemList",
      name: "JVTO guides and drivers",
      numberOfItems: crew.length,
      itemListElement: crew.map((member, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: crewPersonSummary(member, socialLinks, { image: true }),
      })),
    });
    // The page says crew licences are verified at the guide association; the association is a node here, and the page points at it.
    const association = emitEntity(externalEntities, "HPWKI", source.route);
    if (association?.["@id"]) {
      hubPage.about = [association];
    }
    if (source.meta?.lastReviewed) hubPage.lastReviewed = source.meta.lastReviewed;
  }

  if (source.route === "/destinations") {
    // T41 (audit pack 2026-12-08): the hub lists its five pillars once, pointing at each pillar's own
    // TouristAttraction node (#attraction, built by generate-destination-schema) so the entities join up.
    const order = source.content?.payload?.pageContent?.destinationOrder ?? [];
    const pillars = [];
    for (const slug of order) {
      const doc = await readJson(`1-knowledge-and-evidence-core/destination-knowledge/${slug}.content.json`);
      if (doc?.route && doc?.name) pillars.push(doc);
    }
    if (pillars.length) {
      const listId = `${pageUrl}#destination-index`;
      nodes.find((n) => n["@id"] === `${pageUrl}#webpage`).mainEntity = { "@id": listId };
      nodes.push({
        "@id": listId,
        "@type": "ItemList",
        name: source.content.payload.pageContent?.hero?.heading || source.meta?.title || "",
        numberOfItems: pillars.length,
        itemListElement: pillars.map((doc, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `https://javavolcano-touroperator.com${doc.route}`,
          name: doc.name,
          item: { "@type": "TouristAttraction", "@id": `https://javavolcano-touroperator.com${doc.route}#attraction`, name: doc.name, url: `https://javavolcano-touroperator.com${doc.route}` },
        })),
      });
    }
  }

  if (source.route === "/travel-guide") {
    // The hub lists its guides once, here, from the same sources that render them. jvto-web used to
    // assemble this list from its own typed slugs, which dropped three guides for months.
    const guides = await loadTravelGuideListing();
    if (guides.length) {
      const listId = `${pageUrl}#sub-pages`;
      nodes.find((n) => n["@id"] === `${pageUrl}#webpage`).mainEntity = { "@id": listId };
      nodes.push({
        "@id": listId,
        "@type": "ItemList",
        name: "JVTO Travel Guide — Pre-Trip Knowledge Base",
        numberOfItems: guides.length,
        itemListElement: guides.map((guide, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `https://javavolcano-touroperator.com${guide.route}`,
          name: guide.name,
        })),
      });
    }
  }

  if (source.route === "/travel-guide/ijen-health-screening") {
    // Image licence paths shared with the destination and tour galleries (destinations hub detailCopy.imageRights).
    const hub = await readJson("1-knowledge-and-evidence-core/destinations/index.source.json");
    const imageRights = hub?.content?.payload?.pageContent?.detailCopy?.imageRights ?? null;
    Object.assign(nodes.find((n) => n["@id"] === `${pageUrl}#webpage`), buildGuideWebPageExtras(source, ledger, { reviewerId: pageReviewerId(loadContentReviews(ROOT), source.route), imageRights }));
  } else if ((source.domain === "blog" && source.slug !== "index") || source.domain === "travel-guide") {
    // travel-guide includes its index hub: a collection page, but the founder still authors it.
    Object.assign(nodes.find((n) => n["@id"] === `${pageUrl}#webpage`), buildArticleEeatExtras(source, { ledger, orgNode, reviewerId: pageReviewerId(loadContentReviews(ROOT), source.route) }));
  }

  // Evidence documents a page talks about, cited in its own graph with the document's own hash. A slug the ledger
  // cannot resolve is an error, never a silent omission.
  if (source.meta?.evidenceDocumentSlugs?.length) {
    const credentialsByUrl = new Map([...(await loadCredentialsByKey(ROOT)).values()].filter((c) => c.documentUrl).map((c) => [c.documentUrl, c]));
    const documents = source.meta.evidenceDocumentSlugs.map((slug) => {
      const found = ledger.digitalDocument(slug);
      if (!found) throw new Error(`${source.route}: meta.evidenceDocumentSlugs names ${slug}, which the evidence ledger does not hold as a document`);
      // The issuer, where credentials.json records one for this very file.
      const issuerName = credentialsByUrl.get(found.url)?.recognizedBy;
      const issuer = issuerName ? emitEntity(externalEntities, issuerName, source.route) : null;
      return { ...found, ...(issuer ? { publisher: issuer } : {}) };
    });
    const page = nodes.find((n) => n["@id"] === `${pageUrl}#webpage`);
    // A long caption already stated elsewhere in this graph (e.g. on the photo of the same document) is not repeated:
    // the document is then named by its file, which says the same thing in fewer words.
    const others = JSON.stringify(nodes.filter((n) => n !== page));
    for (const document of documents) {
      if (document.name && document.name.length >= 60 && others.includes(JSON.stringify(document.name).slice(1, -1))) {
        document.name = decodeURIComponent(document.url.split("/").pop());
      }
    }
    const byId = new Map([...[].concat(page.citation ?? []), ...documents].map((c) => [c["@id"] ?? c.url, c]));
    page.citation = [...byId.values()];
  }

  // A /verify-jvto subpage states every file it shows (category group of verify-jvto-ssot.json), once, with its hash.
  {
    const page = nodes.find((n) => n["@id"] === `${pageUrl}#webpage`);
    const shown = await buildVerifyPageEvidence(ROOT, ledger, source.route, JSON.stringify(nodes));
    if (shown && page) {
      if (shown.documents.length) page.citation = [...[].concat(page.citation ?? []), ...shown.documents];
      if (shown.images.length) page.associatedMedia = [...[].concat(page.associatedMedia ?? []), ...shown.images];
    }
  }

  // Organisations a page is about, named in meta.aboutEntities and resolved from the registry (self-contained reference:
  // id, type, name, sameAs). A name the registry does not hold is an error, never a silent omission.
  if (source.meta?.aboutEntities?.length) {
    const page = nodes.find((n) => n["@id"] === `${pageUrl}#webpage`);
    const about = source.meta.aboutEntities.map((name) => {
      const record = resolveEntity(externalEntities, name);
      if (!record) throw new Error(`${source.route}: meta.aboutEntities names ${name}, which the entity registry does not hold`);
      return entityReference(record);
    });
    page.about = [...[].concat(page.about ?? []), ...about];
  }

  if (source.route === "/contact") {
    // The contact page is where the contact facts belong: its Organization carries them too.
    const contactPoint = await buildContactPoint(ROOT);
    if (contactPoint) orgNode.contactPoint = contactPoint;
  }

  if (source.route === "/why-jvto/our-story") {
    Object.assign(
      nodes.find((n) => n["@id"] === `${pageUrl}#webpage`),
      await buildOurStoryExtras(ROOT, { source, registry: externalEntities, route: source.route }),
    );
  }

  if (source.route === "/") {
    Object.assign(orgNode, await buildHomeOrganizationExtras(ROOT));
    Object.assign(nodes.find((n) => n["@id"] === `${pageUrl}#webpage`), buildHomeWebPageExtras(pageUrl, { source, ledger }));
    // The page states the photo beside the doctor section (webpage.associatedMedia) and the credential documents
    // (hasCredential): the library adds what the graph does not yet state.
    orgNode.subjectOf = [...(orgNode.subjectOf ?? []), ...buildProofLibrary(ledger, [orgNode, nodes.find((n) => n["@id"] === `${pageUrl}#webpage`)])];
    nodes.push(await buildTourCatalogNode(ROOT));
  }

  const faq = normalizeFaqForOutput(source.faq, source.content);
  if (faq) {
    nodes.push({
      "@id": `${pageUrl}#faq`,
      "@type": "FAQPage",
      mainEntity: faq.payload.items.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    });
  }

  const teamMatch = source.route.match(/^\/why-jvto\/our-team\/([^/]+)$/);
  if (teamMatch) {
    const people = await loadPeople();
    const leadership = Array.isArray(people.leadership) ? people.leadership : [];
    const crewRoster = Array.isArray(people.crew?.roster) ? people.crew.roster : [];
    const publicPeople = leadership.concat(crewRoster).filter((person) => person.public !== false && person.rendered !== false);
    const record = publicPeople.find((person) => {
      const candidateSlug = person.id || person.slug || person.code;
      return candidateSlug === teamMatch[1];
    });
    const socialLinks = (await loadCrewSocialLinks(ROOT)).get(record?.code) ?? [];
    const publishedReviews = await loadPublishedReviews();
    const personNode = buildPersonNode(
      record && socialLinks.length ? { ...record, sameAs: socialLinks } : record,
      pageUrl,
      externalEntities,
      source.route,
      publishedReviews,
      { ledger },
    );
    if (personNode) {
      nodes.push(personNode);
      // The guests' reviews of this person: Review nodes that name the Person they are about.
      nodes.push(...crewReviewNodes(record.code, publishedReviews, "https://javavolcano-touroperator.com", personNode["@id"]));
      // ProfilePage must say whose profile it is; without mainEntity the Person
      // sat in the graph unattached to the page that exists to describe them.
      const profilePage = nodes.find((n) => n["@id"] === `${pageUrl}#webpage`);
      if (profilePage) profilePage.mainEntity = { "@id": personNode["@id"] };
    }
  }

  return {
    schema_version: "jvto/output/json-ld-page/v1",
    output_type: "json_ld_page",
    generated_at: GENERATED_AT,
    route: source.route,
    domain: source.domain,
    slug: source.slug,
    json_ld: composeGraph(nodes),
    source_trace: source.source_trace
  };
}

function buildFeedRecord(source) {
  return {
    route: source.route,
    domain: source.domain,
    slug: source.slug,
    title: source.meta?.title || "",
    summary: source.meta?.summary || source.meta?.description || "",
    // answerFirst is the page's fact-dense one-liner (numbers, dates, rule
    // names). llms.txt quotes it verbatim so a crawler gets the fact itself,
    // not just a link to the page holding it.
    ...(source.meta?.answerFirst ? { answerFirst: source.meta.answerFirst } : {}),
    status: source.meta?.status || "published",
    owner: source.meta?.owner || "",
    lastReviewed: source.meta?.lastReviewed || "",
    outputTargets: source.output_targets || [],
    sourceFiles: source.source_trace?.source_files || []
  };
}

async function main() {
  const sourceFiles = (await Promise.all(SOURCE_DIRS.map(listSourceFiles))).flat().sort();
  const sources = [];

  await cleanGeneratedOutputs();
  await mkdir(path.join(ROOT, "5-experience-engine/public-website/pages"), { recursive: true });
  await mkdir(path.join(ROOT, "5-experience-engine/json-ld/pages"), { recursive: true });
  await mkdir(path.join(ROOT, "5-experience-engine/knowledge-feed"), { recursive: true });
  await mkdir(path.join(ROOT, "5-experience-engine/manifests"), { recursive: true });

  const routeIndex = [];
  const sourceOutputMap = [];
  const feedRecords = [];

  for (const sourceFile of sourceFiles) {
    const publishedReviews = await loadPublishedReviews();
    const publishedCrew = ((await loadPeople()).crew?.roster ?? []).filter((m) => m.public !== false && m.rendered !== false);
    const source = resolveCrewOperations(
      resolveCrewEvidence(resolveCrewTokens(await readJson(sourceFile), publishedReviews), publishedReviews, publishedCrew),
      publishedCrew,
    );
    sources.push(source);
    const base = routeToOutputBase(source.route);
    const websiteOutputPath = `5-experience-engine/public-website/pages/${base}.website-output.json`;
    const schemaOutputPath = `5-experience-engine/json-ld/pages/${base}.schema-output.json`;

    await writeFile(path.join(ROOT, websiteOutputPath), `${JSON.stringify(buildWebsiteOutput(source), null, 2)}\n`);
    await writeFile(path.join(ROOT, schemaOutputPath), `${JSON.stringify(await buildSchemaOutput(source), null, 2)}\n`);

    routeIndex.push({
      route: source.route,
      domain: source.domain,
      slug: source.slug,
      websiteOutput: websiteOutputPath,
      schemaOutput: schemaOutputPath
    });
    sourceOutputMap.push({
      source: sourceFile.split(path.sep).join("/"),
      outputs: [
        websiteOutputPath,
        schemaOutputPath,
        "5-experience-engine/knowledge-feed/public-web-content.feed-output.json"
      ]
    });
    feedRecords.push(buildFeedRecord(source));
  }

  const feed = {
    schema_version: "jvto/output/knowledge-feed/v1",
    output_type: "public_web_content_feed",
    generated_at: GENERATED_AT,
    record_count: feedRecords.length,
    records: feedRecords.sort((a, b) => a.route.localeCompare(b.route))
  };

  await writeFile(
    path.join(ROOT, "5-experience-engine/knowledge-feed/public-web-content.feed-output.json"),
    `${JSON.stringify(feed, null, 2)}\n`
  );
  await writeFile(
    path.join(ROOT, "5-experience-engine/manifests/route-output-index.json"),
    `${JSON.stringify({ generated_at: GENERATED_AT, routes: routeIndex.sort((a, b) => a.route.localeCompare(b.route)) }, null, 2)}\n`
  );
  await writeFile(
    path.join(ROOT, "5-experience-engine/manifests/source-output-map.json"),
    `${JSON.stringify({ generated_at: GENERATED_AT, mappings: sourceOutputMap.sort((a, b) => a.source.localeCompare(b.source)) }, null, 2)}\n`
  );

  const pdpResult = await generateTouristTripSchemaOutputs({ archiveRoot: ROOT });
  const destinationResult = await generateDestinationSchemaOutputs({ archiveRoot: ROOT });

  console.log(JSON.stringify({
    generatedAt: GENERATED_AT,
    sourceCount: sources.length,
    websiteOutputCount: routeIndex.length,
    schemaOutputCount: routeIndex.length,
    feedRecordCount: feedRecords.length,
    pdpSchemaOutputCount: pdpResult.written.length,
    destinationSchemaOutputCount: destinationResult.written.length
  }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
