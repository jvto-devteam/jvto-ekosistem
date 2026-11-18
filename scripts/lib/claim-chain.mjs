// The claim chain (brief v1.3, G4): how a claim works, what the guest gets, and where it stops.
// Every part is a sentence the owner already wrote: the narrative claim's mechanism and guest wording,
// and a boundary sentence named by file and key in governance.claimLimitations.
// One resolver for the claim registry and for llms.txt, so neither depends on the other's output.
import { readFileSync } from "node:fs";
import path from "node:path";

export function resolveClaimChain(root, governance, narrativeClaim, claimId) {
  const ref = (governance.claimLimitations ?? {})[claimId];
  let limitation = null;
  if (ref) {
    limitation = ref.path.reduce((node, key) => node?.[key], JSON.parse(readFileSync(path.join(root, ref.file), "utf8")));
    if (typeof limitation !== "string") {
      throw new Error(`claimLimitations.${claimId} resolves to no sentence (${ref.file} ${ref.path.join(".")})`);
    }
  }
  return {
    ...(narrativeClaim?.mechanism?.length ? { mechanism: narrativeClaim.mechanism } : {}),
    ...(narrativeClaim?.nlp_variants?.customer_friendly?.[0] ? { benefit: narrativeClaim.nlp_variants.customer_friendly[0] } : {}),
    ...(limitation ? { limitation } : {}),
  };
}
