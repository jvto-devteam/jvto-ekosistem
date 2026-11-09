// Shared rules for the text a guest reads on a tour detail page (PDP).
// Used by scripts/audit-pdp-matrix.mjs and scripts/test/route-scope.test.mjs so the
// audit and the guard can never disagree about what "in scope" or "superlative" means.

// Principal destinations a contract `route` may name. `match` finds a mention in prose.
export const DESTINATIONS = [
  { name: "Ijen Crater", match: /\bijen\b/i },
  { name: "Mount Bromo", match: /\bbromo\b/i },
  { name: "Madakaripura Waterfall", match: /\bmadakaripura\b/i },
  { name: "Tumpak Sewu Waterfall", match: /\btumpak sewu\b/i },
  { name: "Papuma Beach", match: /\bpapuma\b/i },
  { name: "Malang City", match: /\b(malang|batu)\b/i },
  { name: "Taman Safari Prigen", match: /\b(taman safari|prigen)\b/i },
];

export function destinationOf(routeStop) {
  return DESTINATIONS.find((d) => d.match.test(routeStop))?.name ?? null;
}

export function routeDestinations(pkg) {
  return new Set((pkg.route ?? []).map(destinationOf).filter(Boolean));
}

export function mentionedDestinations(text) {
  return DESTINATIONS.filter((d) => d.match.test(text)).map((d) => d.name);
}

export function climbsIjen(pkg) {
  return routeDestinations(pkg).has("Ijen Crater");
}

// Trip-specific text: what the trip includes, who is responsible, the safety line and
// the audience fit. Every destination named here must be on the contract route.
export function tripSpecificText(pkg) {
  return {
    inclusions: (pkg.inclusions ?? []).join("\n"),
    journeyResponsibility: JSON.stringify(pkg.journeyResponsibility ?? {}),
    safetyPositioning: pkg.marketing?.safetyPositioning ?? "",
    audienceFit: JSON.stringify(pkg.audienceFit ?? []),
    highlights: [...(pkg.marketing?.highlightsBullets ?? []), ...(pkg.marketing?.uniqueSellingPoints ?? [])].join("\n"),
  };
}

// Words that praise instead of stating a checkable fact. "medical professional" names a
// role, not a quality, so it is excluded.
export const SUPERLATIVE_RX =
  /\b(best|perfect(ly)?|maximum|maximi[sz]e|ultimate|unforgettable|world[- ]class|guarantee(d)?|safest|highest|tallest|most|top[- ]rated|number one|premier|unrivall?ed|unmatched|breathtaking|stunning|magical|once[- ]in[- ]a[- ]lifetime|must[- ]see|iconic|legendary|spectacular|amazing|incredible|finest|greatest|seamless(ly)?|hassle[- ]free|stress[- ]free|experienced|expert|quality|highly recommended|premium|exclusive|epic|majestic|awe[- ]inspiring)\b|(?<!medical )\bprofessional\b/gi;

// Contract keys whose strings are not printed as prose on the PDP.
const NON_VISIBLE_KEYS = new Set([
  "source_trace", "contract_refs", "gallery", "imageUrl", "dayImages", "vehicleImages", "pricing", "offers",
  "channelMetadata", "featuredReviews", "ratings", "reviewDistribution", "pickup", "provider",
  "effective_date_basis", "sourceRefs", "evidenceRefs", "requirement_ref", "rule_ref", "road_situation_ref",
  "source_ref", "source", "ref", "locationImage", "locationGeo", "pdpLayout", "publicationBlockers",
]);

export function superlativeHits(pkg) {
  const hits = [];
  const walk = (value, at) => {
    if (typeof value === "string") {
      if (/^(https?:|\/)/.test(value)) return;
      for (const m of value.matchAll(SUPERLATIVE_RX)) {
        hits.push({ at, word: m[0], text: value.slice(Math.max(0, m.index - 40), m.index + 50) });
      }
    } else if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${at}[${i}]`));
    else if (value && typeof value === "object") {
      for (const [k, v] of Object.entries(value)) if (!NON_VISIBLE_KEYS.has(k)) walk(v, at ? `${at}.${k}` : k);
    }
  };
  walk(pkg, "");
  return hits;
}

// "HH:MM" earlier than 05:00 is a pre-dawn start the guest must be told about.
export function earlyStarts(pkg) {
  const out = [];
  for (const day of pkg.itineraryDays ?? []) {
    const times = (day.activities ?? [])
      .map((a) => a.timeWindow)
      .filter((t) => /^\d{2}:\d{2}$/.test(t ?? "") && Number(t.slice(0, 2)) < 5)
      .sort();
    if (times.length) out.push({ day: day.day, time: times[0] });
  }
  return out;
}

export function earlyStartSentence(starts) {
  return starts.length ? `Pre-dawn starts: ${starts.map((s) => `Day ${s.day} at ${s.time}`).join(", ")}.` : "";
}
