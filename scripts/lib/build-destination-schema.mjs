// Destination pillar JSON-LD (master plan Wave 2, owner decision OD-D 2026-11-30: destination-detail
// schema moves to ekosistem). Pure functions over the destination source, the destinations hub
// detailCopy and the product contracts; no I/O here. The graph is the one jvto-web built in
// src/lib/schemas/buildDestinationsSchemas.ts + destinations/[slug]/page.tsx until Wave 2, moved
// node for node: WebPage, TouristAttraction (+ the authored schema_json @type and sameAs),
// TouristDestination, ItemList #tours-including and FAQPage.
//
// Not here, by design:
//  - WebSite and BreadcrumbList: jvto-web owns both on every page (schema-route-groups.json).
//  - The PVMBG #status / #pvmbg-report nodes: they change daily from jvto-web's
//    public/ops/volcanic-status.json and must not need an ekosistem deploy, so jvto-web adds them at
//    runtime. They are the only runtime nodes on a destination page.

export const SITE = "https://javavolcano-touroperator.com";
export const DESTINATION_ROUTE_RE = /^\/destinations\/[^/]+$/;
const DISPLAY_PAX = 2; // the tier shown as the tour price everywhere (jvto-web tourPrice.ts DEFAULT_DISPLAY_PAX)

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

/** Center of a [minLng, minLat, maxLng, maxLat] bbox, 4 decimals (the precision the page always used). */
export function centerFromBbox(bbox) {
  if (!Array.isArray(bbox) || bbox.length !== 4 || bbox.some((n) => typeof n !== "number")) return null;
  const [minLng, minLat, maxLng, maxLat] = bbox;
  return { lat: ((minLat + maxLat) / 2).toFixed(4), lng: ((minLng + maxLng) / 2).toFixed(4) };
}

/** Per-person price of the 2-traveller tier; paxMax 0 means open-ended. */
export function displayPrice(tiers) {
  if (!Array.isArray(tiers)) return null;
  const tier = tiers.find((t) => DISPLAY_PAX >= t.paxMin && (t.paxMax === 0 || DISPLAY_PAX <= t.paxMax));
  return tier ? tier.pricePerPerson : null;
}

/** Answer blocks that can render: id, question and answer all present (jvto-web usableAnswerBlocks). */
export function usableAnswerBlocks(blocks) {
  return (Array.isArray(blocks) ? blocks : []).filter((b) => text(b?.id) && text(b?.question) && text(b?.answer));
}

/**
 * Tours that include a destination: contract destinationModules contains the pillar's pdpModule.id.
 * Order = jvto-web toursByDestination.ts sortToursForDestination: fewest modules (closest route fit),
 * then fewer days, then the cheaper 2-traveller price (no price sorts last), then slug.
 */
export function toursForModule(contracts, moduleId) {
  if (!moduleId) return [];
  const MAX = Number.MAX_SAFE_INTEGER;
  return contracts
    // Only published (status active) contracts: the same set the pillar's visible tour cards list.
    .filter((c) => c.status === "active" && Array.isArray(c.destinationModules) && c.destinationModules.includes(moduleId) && text(c.slug) && text(c.name))
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      modules: c.destinationModules.length,
      days: Number(c.duration?.days) || 0,
      price: displayPrice(c.offers?.tiers) || MAX,
    }))
    .sort((a, b) => a.modules - b.modules || a.days - b.days || a.price - b.price || a.slug.localeCompare(b.slug));
}

function touristAttractionNode(slug, dest, place) {
  const facts = dest.tourist_attraction_facts;
  if (!text(facts?.name)) return null;
  const url = `${SITE}/destinations/${slug}`;
  const center = centerFromBbox(dest.route_bbox);
  const locality = text(dest.hub_region);
  const authoredType = dest.schema_json?.["@type"];
  const node = {
    "@type": typeof authoredType === "string" && authoredType && authoredType !== "TouristAttraction"
      ? ["TouristAttraction", authoredType]
      : "TouristAttraction",
    "@id": `${url}#attraction`,
    name: facts.name,
    ...(Array.isArray(facts.alternate_name) && facts.alternate_name.length ? { alternateName: facts.alternate_name } : {}),
    url,
    ...(text(facts.description) ? { description: facts.description } : {}),
    ...(center
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: center.lat,
            longitude: center.lng,
            ...(dest.altitude ? { elevation: `${dest.altitude} m` } : {}),
          },
        }
      : {}),
    ...(locality || place?.addressRegion || place?.addressCountry
      ? {
          address: {
            "@type": "PostalAddress",
            ...(locality ? { addressLocality: locality } : {}),
            ...(place?.addressRegion ? { addressRegion: place.addressRegion } : {}),
            ...(place?.addressCountry ? { addressCountry: place.addressCountry } : {}),
          },
        }
      : {}),
    isAccessibleForFree: false,
    ...(place?.containedInPlaceName
      ? {
          containedInPlace: facts.part_of_geopark?.name
            ? [{ "@type": "AdministrativeArea", name: place.containedInPlaceName }, { "@type": "Place", name: facts.part_of_geopark.name }]
            : { "@type": "AdministrativeArea", name: place.containedInPlaceName },
        }
      : {}),
  };
  if (Array.isArray(facts.additional_props) && facts.additional_props.length) {
    node.additionalProperty = facts.additional_props.map((p) => ({
      "@type": "PropertyValue",
      name: p.name,
      value: p.value,
      ...(p.unit_text ? { unitText: p.unit_text } : {}),
    }));
  }
  if (facts.estimated_cost) {
    node.estimatedCost = {
      "@type": "MonetaryAmount",
      currency: facts.estimated_cost.currency,
      value: facts.estimated_cost.value,
      ...(facts.estimated_cost.name ? { name: facts.estimated_cost.name } : {}),
    };
  }
  if (Array.isArray(facts.amenity_features)) {
    node.amenityFeature = facts.amenity_features.map((f) => ({ "@type": "LocationFeatureSpecification", name: f.name, value: f.value }));
  }
  const sameAs = dest.schema_json?.sameAs;
  if (Array.isArray(sameAs) && sameAs.length) node.sameAs = sameAs.filter((u) => typeof u === "string");
  return node;
}

/**
 * The pillar's graph for /destinations/<slug>, without Organization (the caller adds the lean
 * reference), WebSite, BreadcrumbList and the runtime volcano-status nodes.
 */
export function buildDestinationGraphNodes({ slug, dest, detailCopy, contracts, regulatory }) {
  const url = `${SITE}/destinations/${slug}`;
  const name = text(dest.name) || slug;
  const blocks = usableAnswerBlocks(dest.answerBlocks);
  const suffix = text(detailCopy?.titleSuffix);
  const attraction = touristAttractionNode(slug, dest, detailCopy?.place);

  const requirements = safetyRequirements(regulatory?.safety, slug);
  if (attraction && requirements.length) {
    attraction.additionalProperty = [
      ...(Array.isArray(attraction.additionalProperty) ? attraction.additionalProperty : []),
      ...requirements.map((r) => ({
        "@type": "PropertyValue",
        name: r.label,
        value: text(r.value) || text(r.appliesTo),
        ...(text(r.note) ? { description: r.note } : {}),
      })),
    ];
  }
  const legislationNodes = [];
  for (const key of new Set(requirements.map((r) => text(r.legalBasis)).filter(Boolean))) {
    const node = legislationNode(key, regulatory?.legislationByKey?.[key], regulatory?.entitiesByKey);
    if (node) legislationNodes.push(node);
  }

  const webPage = {
    "@type": "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: text(dest.meta_title_override) || (suffix ? `${name} ${suffix}` : name),
    description: text(dest.meta_description_override) || text(dest.summary) || text(dest.highlight) || "",
    inLanguage: "en",
    isPartOf: { "@id": `${SITE}/#website` },
    about: { "@id": `${url}#attraction` },
    publisher: { "@id": `${SITE}/#organization` },
    ...(text(dest.lastReviewed) ? { dateModified: dest.lastReviewed, lastReviewed: dest.lastReviewed } : {}),
    ...(text(dest.travel_guide_link?.href).startsWith("/") ? { relatedLink: [`${SITE}${dest.travel_guide_link.href}`] } : {}),
    ...(blocks.length
      ? {
          // The question text lives once, on the FAQPage Question; the element only anchors the passage.
          hasPart: blocks.map((b) => ({ "@type": "WebPageElement", "@id": `${url}#${b.id}`, cssSelector: `#${b.id}` })),
        }
      : {}),
    breadcrumb: { "@id": `${url}#breadcrumb` },
  };

  const destination = attraction
    ? {
        "@type": "TouristDestination",
        "@id": `${url}#destination`,
        name: attraction.name,
        // The description is the attraction's own; stated once there (schema-size-budget noise rule).
        url,
        includesAttraction: { "@id": `${url}#attraction` },
      }
    : null;

  const tours = toursForModule(contracts, dest.pdpModule?.id);
  const itemList = tours.length
    ? {
        "@type": "ItemList",
        "@id": `${url}#tours-including`,
        name: `JVTO Tours including ${name}`,
        numberOfItems: tours.length,
        itemListElement: tours.map((t, i) => {
          const tourUrl = `${SITE}/${t.slug}`;
          return { "@type": "ListItem", position: i + 1, item: { "@type": "TouristTrip", "@id": `${tourUrl}#tour`, name: t.name, url: tourUrl } };
        }),
      }
    : null;

  // The visible Q&A is the answer blocks (Wave 3: all 5 pillars have them; the legacy faqs[] array has no
  // reader any more), so the FAQPage never states a question the page does not show.
  const qa = blocks.map((b) => ({ question: b.question, answer: b.answer }));
  const faq = qa.length
    ? {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: qa.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
      }
    : null;

  // Field photos (owner 2026-12-02, decision guest-trip-photos-consented): one ImageObject per gallery photo,
  // credited to the crew member who shot it (the uploader in the crew photo group), so the visible credit and
  // the graph name the same #person. The attraction lists them as its images; the hero is the primary image
  // when it is one of them.
  const images = galleryImageNodes(capPagePhotos(dest.gallery), attraction ? `${url}#attraction` : null, detailCopy?.imageRights);
  if (attraction && images.length) attraction.image = images.map((n) => ({ "@id": n["@id"] }));
  const hero = text(dest.hero_image_url);
  const primary = images.find((n) => n.contentUrl === `${SITE}${hero}`);
  if (primary) webPage.primaryImageOfPage = { "@id": primary["@id"] };

  return [webPage, attraction, destination, itemList, faq, ...legislationNodes, ...images].filter(Boolean);
}

const ENCODING = { webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png" };

/** creator of a gallery photo: one crew code, several (the crew an Instagram post was made with), or none = JVTO. */
function creatorRefs(creator) {
  const codes = (Array.isArray(creator) ? creator : [creator]).map(text).filter(Boolean);
  if (!codes.length) return { "@id": `${SITE}/#organization` };
  const refs = codes.map((c) => ({ "@id": `${SITE}/why-jvto/our-team/${c}#person` }));
  return refs.length === 1 ? refs[0] : refs;
}

/** Where the photo was taken: a pillar's #attraction by reference, or a named Place with coordinates. */
function contentLocation(loc) {
  if (!loc || typeof loc !== "object") return null;
  if (text(loc.ref)) {
    const id = loc.ref.startsWith("/") ? `${SITE}${loc.ref}` : loc.ref;
    // A pillar attraction is defined on its own page only: elsewhere (tour, guide) the reference carries its type and
    // url, the same self-contained shape the itinerary stops use (build-tourist-trip containedInPlace), so it never dangles.
    return id.endsWith("#attraction") ? { "@type": "TouristAttraction", "@id": id, url: id.replace(/#attraction$/, "") } : { "@id": id };
  }
  if (!text(loc.name) || !Number.isFinite(Number(loc.lat)) || !Number.isFinite(Number(loc.lng))) return null;
  return {
    "@type": "Place",
    ...(text(loc.id) ? { "@id": `${SITE}/#place-${loc.id}` } : {}),
    name: loc.name,
    geo: { "@type": "GeoCoordinates", latitude: Number(loc.lat), longitude: Number(loc.lng) },
  };
}

/**
 * ImageObject nodes for a gallery (destination pillar, tour fieldGallery, travel-guide gallery). One @id per file,
 * so a photo shown on several pages is one node in the site graph. A photo without src, caption, or a creator or
 * credit is not emitted (G3), the same test the page applies before it shows the photo (DOM parity).
 */
export function galleryImageNodes(gallery, aboutId, rights) {
  const license = text(rights?.licensePath).startsWith("/") ? `${SITE}${rights.licensePath}` : null;
  const acquire = text(rights?.acquireLicensePath).startsWith("/") ? `${SITE}${rights.acquireLicensePath}` : null;
  const holder = text(rights?.copyrightHolder) || null;
  return (Array.isArray(gallery) ? gallery : [])
    .filter(isRenderableGalleryItem)
    .map((p) => ({
      "@type": "ImageObject",
      "@id": `${SITE}${p.src}#image`,
      contentUrl: `${SITE}${p.src}`,
      url: `${SITE}${p.src}`,
      ...(ENCODING[p.src.split(".").pop().toLowerCase()] ? { encodingFormat: ENCODING[p.src.split(".").pop().toLowerCase()] } : {}),
      ...(text(p.thumbnail).startsWith("/") ? { thumbnailUrl: `${SITE}${p.thumbnail}` } : {}),
      caption: p.caption,
      creator: creatorRefs(p.creator),
      ...(contentLocation(p.location) ? { contentLocation: contentLocation(p.location) } : {}),
      ...(text(p.credit) ? { creditText: p.credit } : {}),
      copyrightHolder: { "@id": `${SITE}/#organization` },
      // Fifth of Google's licensable-image properties; year from the photo's own upload date, holder from imageRights.
      ...(holder ? { copyrightNotice: `© ${text(p.uploadDate) ? `${p.uploadDate.slice(0, 4)} ` : ""}${holder}` } : {}),
      // Image licence page (owner 2026-12-02); Google reads license + acquireLicensePage for licensable images.
      ...(license ? { license } : {}),
      ...(acquire ? { acquireLicensePage: acquire } : {}),
      ...(text(p.uploadDate) ? { uploadDate: p.uploadDate } : {}),
      ...(Number(p.width) ? { width: Number(p.width) } : {}),
      ...(Number(p.height) ? { height: Number(p.height) } : {}),
      ...(text(p.sha256) ? { sha256: p.sha256 } : {}),
      ...(aboutId ? { about: { "@id": aboutId } } : {}),
    }));
}

/** Matrix rows that apply to this destination (destination-knowledge/safety-permit-matrix.json). */
export function safetyRequirements(safety, slug) {
  const rows = safety?.destinations?.[slug]?.requirements;
  return Array.isArray(rows) ? rows.filter((r) => text(r?.key) && text(r?.label)) : [];
}

/**
 * One Legislation node per circular a pillar cites, defined on that pillar's own page.
 * The authority is emitted as a cross-page reference carrying @type + name (the same
 * shape build-tourist-trip.mjs uses), never a bare @id pointer.
 */
export function legislationNode(key, record, entitiesByKey) {
  if (!record || !text(key) || !text(record.legislationIdentifier)) return null;
  const authority = text(record.passedByKey) ? entitiesByKey?.[record.passedByKey] : null;
  return {
    "@type": "Legislation",
    "@id": `${SITE}/entity/#legislation-${key}`,
    legislationIdentifier: record.legislationIdentifier,
    name: text(record.name) || record.legislationIdentifier,
    ...(text(record.dateIssued) ? { legislationDate: record.dateIssued } : {}),
    ...(text(record.description) ? { description: record.description } : {}),
    ...(authority
      ? {
          legislationPassedBy: {
            "@id": authority.id,
            "@type": authority.schemaType || "GovernmentOrganization",
            name: authority.canonicalName,
            ...(Array.isArray(authority.sameAs) && authority.sameAs.length ? { sameAs: authority.sameAs } : {}),
          },
        }
      : {}),
    ...(Array.isArray(record.citation) && record.citation.length
      ? { citation: record.citation.filter((u) => typeof u === "string" && u) }
      : {}),
    ...(text(record.documentUrl)
      ? {
          isBasedOn: {
            "@type": ["DigitalDocument", "MediaObject"],
            contentUrl: record.documentUrl,
            ...(text(record.sha256) ? { sha256: record.sha256 } : {}),
          },
        }
      : {}),
  };
}

/**
 * Most field photos one page shows and lists in its graph (owner decision 2026-12-07, plan item 2.3, "batasi 24 foto
 * tanpa arsip"): the first PAGE_PHOTO_CAP renderable photos in source order. jvto-web applies the same cap
 * (src/lib/evidence/galleryItem.ts PAGE_PHOTO_CAP) before any reordering, so DOM and graph list the same photos.
 * Applies to destination pillars and tour PDPs; travel-guide galleries are not capped.
 */
export const PAGE_PHOTO_CAP = 24;

/** Photos of the pre-Ijen health screening keep a place under the cap: it is the step every Ijen guest goes through. */
export const SCREENING_PHOTO_RE = /health (worker|screening)|blood pressure/i;
export const SCREENING_PHOTOS_KEPT = 3;

export function capPagePhotos(gallery) {
  const ok = (Array.isArray(gallery) ? gallery : []).filter(isRenderableGalleryItem);
  if (ok.length <= PAGE_PHOTO_CAP) return ok;
  const keep = ok.filter((p) => SCREENING_PHOTO_RE.test(p.caption)).slice(0, SCREENING_PHOTOS_KEPT);
  const rest = ok.filter((p) => !keep.includes(p)).slice(0, PAGE_PHOTO_CAP - keep.length);
  const chosen = new Set([...keep, ...rest]);
  return ok.filter((p) => chosen.has(p));
}

/** The one rule for "this gallery photo is shown": jvto-web applies the same test before rendering it. */
export function isRenderableGalleryItem(p) {
  const creator = Array.isArray(p?.creator) ? p.creator.some((c) => text(c)) : text(p?.creator);
  return text(p?.src).startsWith("/") && Boolean(text(p?.caption)) && Boolean(creator || text(p?.credit));
}
