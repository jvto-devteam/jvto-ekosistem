import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { resolveGeneratedAt } from "./lib/generated-at.mjs";
import { resolveClaimChain } from "./lib/claim-chain.mjs";

const ROOT = process.cwd();
const GENERATED_AT = resolveGeneratedAt(ROOT);
const OUT = path.join(ROOT, "5-experience-engine", "evidence-amplification");
const readJson = async (relative) => JSON.parse(await readFile(path.join(ROOT, relative), "utf8"));
const sha = (value) => createHash("sha256").update(value).digest("hex");

const inventory = await readJson("1-knowledge-and-evidence-core/credentials-and-public-evidence/verify-jvto-assets-inventory.json");
const trust = await readJson("1-knowledge-and-evidence-core/credentials-and-public-evidence/trust-claims.json");
const narrative = await readJson("1-knowledge-and-evidence-core/narrative-claims/narrative-claims.json");
const governance = await readJson("1-knowledge-and-evidence-core/evidence-amplification/governance.json");
const people = await readJson("1-knowledge-and-evidence-core/people-and-crew/people.json");
const sop = await readJson("1-knowledge-and-evidence-core/health-and-safety-rules/ijen-screening-sop.json");

const proofToClaims = new Map();
for (const claim of trust.claims ?? []) {
  for (const evidence of claim.evidence ?? []) {
    for (const proofId of evidence.proof_ids ?? []) {
      if (!proofToClaims.has(proofId)) proofToClaims.set(proofId, new Set());
      proofToClaims.get(proofId).add(claim.id);
    }
  }
}

function sourceType(asset) {
  const category = String(asset.category ?? "").toLowerCase();
  const evidenceClass = String(asset.evidenceClass ?? "").toLowerCase();
  if (category.includes("review")) return "guest_review";
  if (category.includes("history") || category.includes("award")) return "historical_artifact";
  if (category.includes("medical") || category.includes("doctor") || category.includes("screen")) return "professional_medical";
  if (evidenceClass.includes("official") || /business|police|government|license|legal/.test(category)) return "government_legal";
  if (category.includes("press")) return "historical_artifact";
  if (category.includes("policy")) return "commercial_policy";
  if (category.includes("crew") || category.includes("guide")) return "person_experience";
  return "first_party_field_record";
}

function disposition(asset, type) {
  const text = `${asset.slug} ${asset.caption} ${asset.geo_context}`.toLowerCase();
  if (/guest.*certificate|screening.*sample|surat-sehat-sample/.test(text)) return "internal_only_privacy";
  if (type === "historical_artifact") return "cite_as_historical";
  if (type === "government_legal" || type === "professional_medical") return asset.file_url || asset.preview ? "link_to_proof" : "publish_with_context";
  if (type === "guest_review") return "publish_with_context";
  return asset.is_show === false ? "derive_and_show" : "publish_directly";
}

const evidenceRecords = (inventory.assets_inventory ?? []).map((asset) => {
  const type = sourceType(asset);
  const publicDisposition = disposition(asset, type);
  const sourceRef = asset.file_url || asset.preview || `inventory:${asset.slug}`;
  return {
    evidenceId: asset.slug,
    claimIds: [...(proofToClaims.get(asset.slug) ?? [])].sort(),
    title: asset.caption || asset.filename || asset.slug,
    sourceType: type,
    sourceRef,
    issuerOrOwner: type === "government_legal" ? "Issuing authority named in the evidence record" : "JVTO evidence owner",
    issuedAt: null,
    reviewedAt: String(asset.last_verified_iso ?? "").slice(0, 10) || null,
    validFrom: null,
    validUntil: null,
    status: publicDisposition === "cite_as_historical" ? "historical" : "verified",
    publicDisposition,
    publicSummary: asset.geo_context || asset.caption || "",
    supersedes: [],
    privacyClass: publicDisposition === "internal_only_privacy" ? "contains_personal_data" : publicDisposition === "publish_with_context" ? "public_with_context" : "public",
    approvedForPublicUse: publicDisposition !== "internal_only_privacy",
    contentHash: String(asset.sha256).toLowerCase(),
  };
});

// A claim may cite a press URL, public review profile, structured dataset or
// private medical sample that is intentionally not part of the downloadable
// asset inventory. Keep those references in the registry as contextual
// records instead of silently dropping them or pretending they are files.
const recordedEvidenceIds = new Set(evidenceRecords.map((record) => record.evidenceId));
for (const claim of trust.claims ?? []) {
  for (const evidence of claim.evidence ?? []) {
    for (const proofId of evidence.proof_ids ?? []) {
      if (recordedEvidenceIds.has(proofId)) continue;
      const privateRecord = /private|pii|surat-sehat-sample|guest screening/i.test(`${proofId} ${evidence.description} ${evidence.document_status ?? ""}`);
      const sourceType = evidence.type === "customer_review"
        ? "guest_review"
        : evidence.type === "official_authority"
          ? "government_legal"
          : evidence.type === "reputable_media"
            ? "historical_artifact"
            : "first_party_field_record";
      evidenceRecords.push({
        evidenceId: proofId,
        claimIds: [...(proofToClaims.get(proofId) ?? [])].sort(),
        title: evidence.description || proofId,
        sourceType,
        sourceRef: evidence.source_file || `trust-claim:${claim.id}`,
        issuerOrOwner: evidence.type === "reputable_media" ? "Third-party publisher named in the source record" : evidence.type === "official_authority" ? "Issuing authority named in the source record" : "JVTO evidence owner",
        issuedAt: null,
        reviewedAt: claim.last_verified || null,
        validFrom: null,
        validUntil: null,
        status: "verified",
        publicDisposition: privateRecord ? "internal_only_privacy" : evidence.type === "customer_review" ? "link_to_proof" : "publish_with_context",
        publicSummary: privateRecord ? "Evidence retained internally because the source contains guest personal data." : evidence.description || "",
        supersedes: [],
        privacyClass: privateRecord ? "contains_personal_data" : "public_with_context",
        approvedForPublicUse: !privateRecord,
        contentHash: sha(JSON.stringify(evidence)),
      });
      recordedEvidenceIds.add(proofId);
    }
  }
}

// Document cards need the issuer, number and issue date of each document.
// credentials.json carries them per file hash, and the inventory's
// verification_credentials carry the public registry a reader can check
// independently. Join both into the record; a field with no source stays null.
const credentials = await readJson("1-knowledge-and-evidence-core/credentials-and-public-evidence/credentials.json");
const credentialByHash = new Map(
  (credentials.credentials ?? []).filter((c) => c.sha256).map((c) => [String(c.sha256).toLowerCase(), c]),
);
const verifyUrlBySlug = new Map();
// Press groups carry the publisher and publication date (audit pack T30); credentials win when both exist.
const publisherBySlug = new Map();
for (const group of inventory.verification_credentials ?? []) {
  const ids = group.identifiers ?? {};
  for (const slug of group.evidence_asset_slugs ?? []) {
    if (ids.registry_url) verifyUrlBySlug.set(slug, ids.registry_url);
    if (ids.publisher) publisherBySlug.set(slug, { issuer: ids.publisher, issuedAt: ids.published_date ?? null });
  }
}
for (const record of evidenceRecords) {
  const credential = credentialByHash.get(record.contentHash);
  const press = publisherBySlug.get(record.evidenceId);
  record.issuer = credential?.recognizedBy ?? press?.issuer ?? null;
  record.issuedAt = credential?.dateIssued ?? press?.issuedAt ?? record.issuedAt;
  record.documentNumber = credential?.value ?? null;
  record.documentUrl = /^(https?:\/\/|\/)/.test(record.sourceRef) ? record.sourceRef : null;
  record.verifyUrl = verifyUrlBySlug.get(record.evidenceId) ?? null;
}

// Published policy pages are evidence for the policy claims they state
// (governance.json `policyEvidence`), and the live review profiles carry the
// public URL a reader opens (governance.json `liveProfiles`, from the
// organization's sameAs). Without these the records have no link and no card.
for (const policy of governance.policyEvidence ?? []) {
  if (recordedEvidenceIds.has(policy.evidenceId)) continue;
  evidenceRecords.push({
    evidenceId: policy.evidenceId,
    claimIds: [],
    title: policy.title,
    sourceType: "commercial_policy",
    sourceRef: policy.documentUrl,
    issuerOrOwner: policy.issuer,
    issuedAt: null,
    reviewedAt: policy.reviewedAt ?? null,
    validFrom: null,
    validUntil: null,
    status: "verified",
    publicDisposition: "publish_directly",
    publicSummary: policy.title,
    supersedes: [],
    privacyClass: "public",
    approvedForPublicUse: true,
    contentHash: sha(JSON.stringify(policy)),
    issuer: policy.issuer,
    documentNumber: policy.documentNumber ?? null,
    documentUrl: policy.documentUrl,
    verifyUrl: null,
  });
  recordedEvidenceIds.add(policy.evidenceId);
}
for (const record of evidenceRecords) {
  const profile = (governance.liveProfiles ?? {})[record.evidenceId];
  if (!profile) continue;
  record.title = profile.title;
  record.verifyUrl = profile.verifyUrl;
}

const narrativeById = new Map((narrative.claims ?? []).map((claim) => [claim.id, claim]));
const claimChain = (claimId) => resolveClaimChain(ROOT, governance, narrativeById.get(claimId), claimId);
const claimRecords = (trust.claims ?? []).map((claim) => {
  const evidenceIds = [...new Set((claim.evidence ?? []).flatMap((e) => e.proof_ids ?? []))];
  const narrativeClaim = narrativeById.get(claim.id);
  return {
    claimId: claim.id,
    claimText: claim.canonical_text,
    claimCategory: claim.category,
    riskLevel: governance.criticalClaimIds.includes(claim.id) ? "critical" : governance.highRiskClaimIds.includes(claim.id) ? "high" : "standard",
    evidenceIds,
    approvedWording: claim.canonical_text,
    prohibitedWording: governance.prohibitedWording[claim.id] ?? [],
    applicablePages: governance.defaultApplicablePages[claim.id] ?? [narrativeClaim?.primary_page].filter(Boolean),
    reviewOwner: claim.domain,
    lastVerifiedAt: claim.last_verified,
  };
});

// Policy claims (narrative-claims POL-*) cite the published policy page that
// states them; operational claims are authored in governance.json with their
// evidence. Both sit in the same registry so a page section can carry their ids.
for (const policy of governance.policyEvidence ?? []) {
  for (const claim of narrative.claims ?? []) {
    if (!claim.id.startsWith(policy.narrativePrefix)) continue;
    claimRecords.push({
      claimId: claim.id,
      claimText: claim.core_claim,
      claimCategory: "commercial-policy",
      riskLevel: "high",
      evidenceIds: [policy.evidenceId],
      approvedWording: claim.core_claim,
      prohibitedWording: [],
      applicablePages: [claim.primary_page].filter(Boolean),
      reviewOwner: "policy",
      lastVerifiedAt: policy.reviewedAt ?? null,
    });
  }
}
for (const record of claimRecords) Object.assign(record, claimChain(record.claimId));
for (const claim of governance.operationalClaims ?? []) {
  claimRecords.push({
    ...claimChain(claim.claimId),
    claimId: claim.claimId,
    claimText: claim.claimText,
    claimCategory: claim.claimCategory,
    riskLevel: governance.criticalClaimIds.includes(claim.claimId) ? "critical" : governance.highRiskClaimIds.includes(claim.claimId) ? "high" : "standard",
    evidenceIds: claim.evidenceIds,
    approvedWording: claim.claimText,
    prohibitedWording: governance.prohibitedWording[claim.claimId] ?? [],
    applicablePages: claim.applicablePages ?? [],
    reviewOwner: claim.reviewOwner,
    lastVerifiedAt: claim.lastVerifiedAt,
  });
}
// Back-link: every evidence record lists every claim that cites it.
const evidenceById = new Map(evidenceRecords.map((record) => [record.evidenceId, record]));
for (const claim of claimRecords) {
  for (const id of claim.evidenceIds) {
    const record = evidenceById.get(id);
    if (record && !record.claimIds.includes(claim.claimId)) record.claimIds = [...record.claimIds, claim.claimId].sort();
  }
}

const productsDir = path.join(ROOT, "2-product-and-commercial-core", "tour-products");
const productFiles = (await readdir(productsDir)).filter((name) => name.endsWith(".product-contract.json")).sort();
const products = await Promise.all(productFiles.map(async (name) => JSON.parse(await readFile(path.join(productsDir, name), "utf8"))));
const routeIndex = await readJson("5-experience-engine/manifests/route-output-index.json");
const searchRecords = [];
for (const route of routeIndex.routes ?? []) {
  if (route.route.startsWith("/why-jvto/reviews/")) continue;
  const websitePath = route.websiteOutput ? path.join(ROOT, route.websiteOutput) : null;
  if (!websitePath) continue;
  try {
    const page = JSON.parse(await readFile(websitePath, "utf8"));
    // website-output carries the visible title/summary under `page` and the SEO copy under `seo`;
    // the earlier `meta` read matched nothing, so every page was indexed as its bare route.
    const payload = page.content?.payload ?? page.payload ?? {};
    const meta = page.page ?? page.meta ?? payload.meta ?? {};
    const seo = page.seo ?? {};
    searchRecords.push({
      id: `page:${route.route}`,
      type: route.domain === "policy" ? "policy" : route.domain === "destinations" ? "destination" : ["why-jvto", "verify-jvto"].includes(route.domain) ? "trust" : "page",
      title: meta.navLabel || meta.title || seo.title || route.route,
      summary: meta.answerFirst || meta.summary || seo.description || meta.description || "",
      route: route.route,
      keywords: [route.domain, route.slug, meta.section, meta.title, seo.title].filter(Boolean),
    });
  } catch {}
}
for (const pkg of products) {
  searchRecords.push({
    id: `tour:${pkg.slug}`,
    type: "tour",
    title: pkg.name,
    summary: pkg.answerFirst || pkg.description || "",
    route: `/${pkg.slug}`,
    keywords: [...(pkg.route ?? []), ...(pkg.audienceFit ?? []).map((entry) => entry.label), pkg.originCity, pkg.endCity].filter(Boolean),
    image: pkg.imageUrl || pkg.gallery?.[0] || null,
    durationDays: pkg.duration?.days ?? pkg.itineraryDays?.length ?? null,
    durationNights: pkg.duration?.nights ?? Math.max(0, (pkg.itineraryDays?.length ?? 1) - 1),
    startFrom: pkg.offers?.aggregateOffer?.lowPrice ?? null,
    startDestination: pkg.originCity ?? null,
    endDestination: pkg.endCity ?? null,
  });
}

const organization = await readJson("1-knowledge-and-evidence-core/organization-identity/organization.json");
const org = organization.organization ?? organization;
const externalProfiles = {
  schema_version: "jvto/output/external-profile-copy/v1",
  generatedAt: GENERATED_AT,
  sourceOfTruth: [
    "1-knowledge-and-evidence-core/organization-identity/organization.json",
    "1-knowledge-and-evidence-core/credentials-and-public-evidence/trust-claims.json",
  ],
  criticalFacts: {
    brand: org.name || "Java Volcano Tour Operator (JVTO)",
    legalEntity: org.legalName || "PT Java Volcano Rendezvous",
    website: org.url || "https://javavolcano-touroperator.com",
    serviceArea: "East Java, Indonesia",
    proofLibrary: "https://javavolcano-touroperator.com/verify-jvto",
  },
  descriptions: {
    short: "JVTO manages private East Java journeys as one operating sequence: pickup, transport, guides, destination timing, required preparation, changed conditions and final handover.",
    standard: "Java Volcano Tour Operator (JVTO), operated by PT Java Volcano Rendezvous in Bondowoso, coordinates private East Java journeys from pickup through final handover. Travelers can verify the company, operating team, Ijen health-screening governance, written policies and supporting documents in JVTO's public Proof Library.",
  },
  prohibited: ["incorporated in 2016", "guaranteed safe", "Google verified operator", "100% KYC guaranteed"],
};

const baseline = {
  schema_version: "jvto/output/evidence-baseline/v1",
  generatedAt: GENERATED_AT,
  sourcePageCount: (routeIndex.routes ?? []).filter((r) => r.websiteOutput).length,
  productCount: products.length,
  evidenceAssetCount: evidenceRecords.length,
  claimCount: claimRecords.length,
  publicCrewCount: (people.crew?.roster ?? []).filter((person) => person.public !== false && person.rendered !== false).length,
  sop: {
    id: sop.id,
    version: sop.version,
    status: sop.status,
    physicianApproved: Boolean(sop.approval?.approved_by && sop.approval?.approved_date),
    signedArchiveCopyPresent: Boolean(sop.approval?.signed_document),
    routeProfilePublicationStatus: sop.route_profile?.status,
  },
};

await mkdir(OUT, { recursive: true });
const outputs = {
  "evidence-registry.output.json": { schema_version: "jvto/output/evidence-registry/v1", labels: governance.documentCardLabels ?? null, records: evidenceRecords },
  "claim-registry.output.json": {
    schema_version: "jvto/output/claim-registry/v1",
    travelerQuestions: {
      heading: governance.travelerQuestionsHeading ?? null,
      readLabel: governance.travelerQuestionsReadLabel ?? null,
      hereLabel: governance.travelerQuestionsHereLabel ?? null,
      routes: governance.travelerQuestionsRoutes ?? [],
      questions: governance.travelerQuestions ?? [],
    },
    records: claimRecords,
  },
  "search-index.output.json": { schema_version: "jvto/output/search-index/v1", records: searchRecords },
  "external-profile-copy.output.json": externalProfiles,
  "baseline-inventory.output.json": baseline,
};
// Public projections: the only registry files served on /api/file (server.mjs). The full
// registries keep every record, including internal-only ones and their wiki/raw source paths;
// the public files drop records not approved for public use, their sourceRef, and the
// prohibited-wording lists (a machine reader could lift "incorporated in 2016" out of context).
// Review finding 2026-11-09.
const publicEvidence = evidenceRecords
  .filter((record) => record.approvedForPublicUse === true && record.publicDisposition !== "internal_only_privacy")
  .map(({ sourceRef, ...rest }) => rest);
outputs["evidence-registry.public.output.json"] = { ...outputs["evidence-registry.output.json"], records: publicEvidence };
outputs["claim-registry.public.output.json"] = {
  ...outputs["claim-registry.output.json"],
  records: claimRecords.map(({ prohibitedWording, ...rest }) => rest),
};
for (const [name, value] of Object.entries(outputs)) await writeFile(path.join(OUT, name), `${JSON.stringify(value, null, 2)}\n`);
console.log(JSON.stringify({ outputDir: path.relative(ROOT, OUT), counts: baseline, outputHash: sha(JSON.stringify(outputs)) }, null, 2));
