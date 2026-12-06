import { ORG_ID } from "./build-organization.mjs";
import { emitEntity } from "./external-entities.mjs";
import { reviewArchiveUrl } from "./review-archive.mjs";
import { withImageRights } from "./image-rights.mjs";

const ORIGIN = "https://javavolcano-touroperator.com";

/** Profile photos are stored as site-relative paths; a graph must carry absolute URLs. */
function absoluteUrl(url) {
  return typeof url === "string" && url.startsWith("/") ? `${ORIGIN}${url}` : url;
}

/** A portrait JVTO publishes: url + contentUrl, plus the five licensable-image fields (GATE-IMG, trust-fortress F3). */
function portraitImage(item) {
  const src = absoluteUrl(item.url || item.src);
  return withImageRights({
    "@type": "ImageObject",
    url: src,
    contentUrl: src,
    ...(item.caption || item.alt ? { caption: item.caption || item.alt } : {}),
  });
}

function normalizeImage(image) {
  if (!image) return [];
  if (Array.isArray(image)) return image.filter((item) => item?.url || item?.src).map(portraitImage);
  if (image.url || image.src) return [portraitImage(image)];
  return [];
}

function credentialToSchema(credential, registry, route) {
  return {
    "@type": "EducationalOccupationalCredential",
    name: credential.name,
    ...(credential.credentialCategory ? { credentialCategory: credential.credentialCategory } : {}),
    // schema.org has no dateIssued on a credential; it is a CreativeWork, whose issue date is datePublished.
    ...(credential.dateIssued ? { datePublished: credential.dateIssued } : {}),
    ...(credential.documentUrl || credential.verifyUrl ? { url: credential.documentUrl || credential.verifyUrl } : {}),
    ...(credential.recognizedBy
      ? {
          recognizedBy:
            emitEntity(registry, credential.recognizedBy, route) ?? {
              "@type": "Organization",
              name: credential.recognizedBy,
            },
        }
      : {}),
    ...(credential.sha256
      ? {
          identifier: {
            "@type": "PropertyValue",
            propertyID: "SHA-256",
            name: `${credential.name} document SHA-256`,
            value: credential.sha256,
          },
        }
      : {}),
  };
}

/**
 * The KTA card scan, when the inventory holds one for this person (slug kta-<code>): its URL, and the scan
 * itself as the ledger's ImageObject, which carries the scan's own hash. additionalProperty used to hold the
 * hash, but schema.org does not define it on a credential (a CreativeWork); the image does take an identifier.
 */
function ktaScan(record, ledger) {
  const entry = ledger && record?.code ? ledger.get(`kta-${record.code}`) : null;
  if (!entry?.imageUrl) return {};
  const image = ledger.imageObject(`kta-${record.code}`);
  return {
    url: entry.imageUrl,
    ...(image ? { image } : {}),
  };
}

function ktaToCredential(record, registry, route, ledger) {
  if (!record?.kta?.id) return null;
  return {
    ...ktaScan(record, ledger),
    "@type": "EducationalOccupationalCredential",
    name: `HPWKI licence ${record.kta.id}`,
    credentialCategory: record.kta.credentialType || "HPWKI licence",
    recognizedBy:
      emitEntity(registry, record.kta.issuer || "HPWKI", route) ?? {
        "@type": "Organization",
        name: record.kta.issuer || "HPWKI",
      },
    identifier: {
      "@type": "PropertyValue",
      propertyID: "KTA",
      value: record.kta.id,
    },
  };
}

/**
 * A training a crew member took part in (people.json training[], S-CREW 2026-11-09), as the credential the page
 * shows. The BBKSDA guide training has no certificate of its own: the KTA licence is its proof, so the node names the
 * training and links the BBKSDA report, and the licence stays its own credential beside it.
 */
function trainingToCredential(training, registry, route) {
  if (!training?.name) return null;
  const report = (training.sourceRefs ?? []).find((r) => typeof r?.url === "string" && /^https:\/\//.test(r.url));
  return {
    "@type": "EducationalOccupationalCredential",
    name: training.name,
    credentialCategory: "training",
    ...(report ? { url: report.url } : {}),
    ...(training.provider
      ? { recognizedBy: emitEntity(registry, training.provider, route) ?? { "@type": "Organization", name: training.provider } }
      : {}),
  };
}

function subjectToSchema(subject) {
  return {
    "@type": subject.type,
    ...(subject.headline ? { headline: subject.headline } : {}),
    ...(subject.datePublished ? { datePublished: subject.datePublished } : {}),
    ...(subject.url ? { url: subject.url } : {}),
    ...(subject.publisherName ? { publisher: { "@type": "Organization", name: subject.publisherName } } : {}),
  };
}

/**
 * Guest reviews that name this person, as top-level Review nodes whose itemReviewed is the Person (schema.org has no
 * Person.review; the reviewed thing is named by the Review, which is how the review pages already state it).
 *
 * The crew pages render these quotes for readers, but the graph carried only
 * the Person — so the most-praised asset on the site was invisible to anything
 * reading structured data. jvto-web tried attaching them to a runtime
 * ProfilePage, which was correctly dropped: this file already emits a
 * ProfilePage on #webpage, and a second one is a duplicate singleton. They
 * belong on the Person node instead, which is the thing being reviewed.
 */
export function crewReviewNodes(code, reviews, baseUrl, itemReviewedId = null) {
  // The guest photo a review carries, stated as the review's image with the label the review page shows.
  const photoOf = (r) => {
    const photo = Array.isArray(r.photos?.items) ? r.photos.items.find((p) => p?.thumbnailUrl) : null;
    return photo
      ? { "@type": "ImageObject", contentUrl: photo.thumbnailUrl, ...(photo.thumbnailLabel ? { caption: photo.thumbnailLabel } : {}) }
      : null;
  };
  if (!code || !Array.isArray(reviews)) return [];
  return reviews
    .filter((r) => Array.isArray(r.crewCodes) && r.crewCodes.includes(code))
    .filter((r) => typeof r.review === "string" && r.review.trim())
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .map((r) => ({
      "@type": "Review",
      "@id": `${baseUrl}/why-jvto/reviews/${r.id}#crew-${code}`,
      url: reviewArchiveUrl(r.id, baseUrl),
      ...(itemReviewedId ? { itemReviewed: { "@id": itemReviewedId } } : {}),
      author: { "@type": "Person", name: r.customerName },
      datePublished: String(r.date).slice(0, 10),
      reviewBody: r.review,
      ...(photoOf(r) ? { image: photoOf(r) } : {}),
      reviewRating: {
        "@type": "Rating",
        ratingValue: Number(r.star ?? 5),
        bestRating: 5,
        worstRating: 1,
      },
    }));
}

const ROLE_TITLES = { guide: "Tour Guide", driver: "Tour Driver" };

/** people.json stores the bare role ("guide"); schema.org wants a title. */
function displayRole(role) {
  if (!role) return undefined;
  return ROLE_TITLES[String(role).toLowerCase()] ?? role;
}

export function buildPersonNode(record, pageUrl, registry, route, reviews, { ledger } = {}) {
  if (!record) return null;

  const explicitCredentials = (record.hasCredential ?? []).map((c) => credentialToSchema(c, registry, route));
  const ktaCredential = ktaToCredential(record, registry, route, ledger);
  const trainingCredentials = (Array.isArray(record.training) ? record.training : [])
    .map((t) => trainingToCredential(t, registry, route))
    .filter(Boolean);
  const credentials = (ktaCredential ? explicitCredentials.concat(ktaCredential) : explicitCredentials).concat(trainingCredentials);
  const images = normalizeImage(record.image);
  const aliases = record.alternateNames || record.aliases || [];
  const jobTitle = record.jobTitle || record.roles || displayRole(record.role);
  // Both lists are rendered on the profile ("Working languages", specialties),
  // so the graph states what the page already shows. The crew social profiles are
  // shown on the page on purpose (owner decision 2026-10-14), so they are sameAs.
  const languages = Array.isArray(record.languages) ? record.languages.filter(Boolean) : [];
  const knowsAbout = record.knowsAbout?.length
    ? record.knowsAbout
    : Array.isArray(record.specialties)
      ? record.specialties.filter(Boolean)
      : [];

  const reviewNodes = crewReviewNodes(record.code, reviews, ORIGIN);
  // A crew member is a member of the association that issued their KTA: the same entity the credential
  // names, stated as a relation and not only inside the credential.
  const membership = record.kta?.id ? emitEntity(registry, record.kta.issuer || "HPWKI", route) : null;

  return {
    "@id": `${pageUrl}#person`,
    "@type": "Person",
    name: record.name,
    url: pageUrl,
    ...(aliases.length ? { alternateName: aliases } : {}),
    ...(jobTitle ? { jobTitle } : {}),
    // worksFor is the edge that distinguishes an employed crew member from a
    // freelancer, and it was missing from every Person node: guides and drivers
    // rendered as unaffiliated people who happened to appear on the site. The
    // reviews name them as JVTO's own crew and each carries a JVTO-registered
    // HPWKI KTA credential, so the employment relation is exactly what the
    // evidence shows — it just was not stated in the graph.
    worksFor: { "@id": ORG_ID },
    ...(images.length ? { image: images } : {}),
    ...(record.sameAs?.length ? { sameAs: record.sameAs } : {}),
    ...(languages.length ? { knowsLanguage: languages } : {}),
    ...(knowsAbout.length ? { knowsAbout } : {}),
    ...(membership ? { memberOf: membership } : {}),
    ...(credentials.length ? { hasCredential: credentials } : {}),
    ...(reviewNodes.length
      ? {
          // The same count as the Review nodes: a number, not a rating (no per-person aggregateRating).
          interactionStatistic: {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/ReviewAction",
            userInteractionCount: reviewNodes.length,
          },
        }
      : {}),
    ...(record.subjectOf?.length ? { subjectOf: record.subjectOf.map(subjectToSchema) } : {}),
  };
}
