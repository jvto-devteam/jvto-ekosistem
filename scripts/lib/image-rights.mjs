/**
 * The five licensable-image fields (creator, creditText, copyrightNotice, license, acquireLicensePage) for an
 * ImageObject JVTO holds. One home for the constants, so every emitter states the same rights and GATE-IMG
 * (scripts/test/image-rights-gate.test.mjs) can check them. Values equal destinations/index.source.json
 * detailCopy.imageRights; the gate test fails if they drift apart.
 *
 * Not for third-party material: an organisation's own logo and a guest's review photo are not JVTO's to license,
 * so those two roles are exempt in the gate (see its EXEMPT list) rather than stamped with a false claim.
 */
const SITE = "https://javavolcano-touroperator.com";
export const IMAGE_RIGHTS = Object.freeze({
  licensePath: "/policy/image-license",
  acquireLicensePath: "/policy/image-license",
  copyrightHolder: "PT Java Volcano Rendezvous",
  creditText: "Java Volcano Tour Operator",
});

/** `year` is the photo's own year when known; without it the notice carries the holder only (no invented year). */
export function jvtoImageRights({ year, creator, creditText, copyrightNotice } = {}) {
  return {
    creator: creator ?? { "@id": `${SITE}/#organization` },
    creditText: creditText ?? IMAGE_RIGHTS.creditText,
    copyrightNotice: copyrightNotice ?? `© ${year ? `${year} ` : ""}${IMAGE_RIGHTS.copyrightHolder}`,
    license: `${SITE}${IMAGE_RIGHTS.licensePath}`,
    acquireLicensePage: `${SITE}${IMAGE_RIGHTS.acquireLicensePath}`,
  };
}

/** Add the five fields to a node without overwriting any a caller already set. */
export function withImageRights(node, opts) {
  const r = jvtoImageRights(opts);
  for (const [k, v] of Object.entries(r)) if (node[k] === undefined || node[k] === null || node[k] === "") node[k] = v;
  return node;
}
