import { readFile } from "node:fs/promises";
import path from "node:path";
import { withImageRights } from "./image-rights.mjs";

const ORIGIN = "https://javavolcano-touroperator.com";
const HUB_SOURCE = "1-knowledge-and-evidence-core/why-jvto/our-team.source.json";
const ROLE_TITLES = { guide: "Tour Guide", driver: "Tour Driver" };

/** The one @id of a crew member: the profile page's own Person node. */
export function crewPersonId(code) {
  return `${ORIGIN}/why-jvto/our-team/${code}#person`;
}

export function crewTitle(role) {
  return ROLE_TITLES[String(role ?? "").toLowerCase()] ?? role;
}

/**
 * The social profiles each crew member shows on their profile, read from the hub source's crew cards
 * (owner decision 2026-10-14: the links are shown on purpose, so the graph states them as sameAs).
 * Keyed by roster code, matched on the card's first name; only https URLs are kept.
 */
export async function loadCrewSocialLinks(root) {
  const source = JSON.parse(await readFile(path.join(root, HUB_SOURCE), "utf8"));
  const links = new Map();
  (function walk(x) {
    if (Array.isArray(x)) return x.forEach(walk);
    if (!x || typeof x !== "object") return;
    if (x.name && x.role && (x.instagram !== undefined || x.facebook !== undefined)) {
      const urls = [x.instagram, x.facebook].filter((u) => typeof u === "string" && /^https:\/\//.test(u));
      links.set(String(x.name).toLowerCase(), urls);
    }
    Object.values(x).forEach(walk);
  })(source);
  return links;
}

/** A crew member as a compact Person node: enough to resolve a reference without repeating the profile. */
export function crewPersonSummary(member, socialLinks, { image = false } = {}) {
  const sameAs = socialLinks?.get(member.code) ?? [];
  const src = member.image?.src ?? member.image?.url;
  const portrait =
    image && src
      ? withImageRights({ "@type": "ImageObject", contentUrl: src.startsWith("/") ? `${ORIGIN}${src}` : src, ...(member.image.alt ? { caption: member.image.alt } : {}) })
      : null;
  return {
    "@id": crewPersonId(member.code),
    "@type": "Person",
    name: member.name,
    ...(member.role ? { jobTitle: crewTitle(member.role) } : {}),
    url: `${ORIGIN}/why-jvto/our-team/${member.code}`,
    ...(portrait ? { image: portrait } : {}),
    ...(sameAs.length ? { sameAs } : {}),
  };
}
