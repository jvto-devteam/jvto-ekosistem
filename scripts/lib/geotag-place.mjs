// Itinerary location names ("Bali Hotel", "Surabaya City", "Gilimanuk Harbour") resolved to the nodes of the route
// geotag index. Shared by derivePickup (tour contract pickup.origin / destination) and publish-trip-photos (where a
// pickup or drop photo was taken), so the tour's start and end point is one answer everywhere.
import { readFileSync } from "node:fs";
import path from "node:path";

export const GEOTAGS = "2-product-and-commercial-core/routes-and-itineraries/tomtom-geotag-index.json";

/** node_id -> node of the geotag index. */
export function loadGeotagNodes(root) {
  const index = JSON.parse(readFileSync(path.join(root, GEOTAGS), "utf8"));
  return new Map(index[0].nodes.map((n) => [n.node_id, n]));
}

/** Clean public name of a geotag node ("Juanda Intl Airport (SUB)" -> "Juanda Intl Airport"). */
export const placeName = (node) => String(node.label).replace(/\s*\(.*\)\s*$/, "").replace(/ city \/ hotel zone$| hotel zone$/, "").trim();

/** A node as a place: id (dashes), public name and coordinates; null when the key is not in the index. */
export const placeOf = (nodes, key) =>
  nodes.has(key) ? { id: key.replace(/_/g, "-"), name: placeName(nodes.get(key)), lat: nodes.get(key).lat, lng: nodes.get(key).lng } : null;

/**
 * Geotag key for an itinerary location name. A hotel or accommodation is only ever resolved to its city zone
 * (fallbackCity), never to a street address.
 */
export function nodeKeyFor(locationName, fallbackCity) {
  const s = String(locationName ?? "").toLowerCase();
  if (/gilimanuk/.test(s)) return "gilimanuk_harbor";
  if (/ketapang/.test(s)) return "ketapang_harbor";
  if (/airport|juanda/.test(s)) return /bali|denpasar|ngurah/.test(s) ? "denpasar_airport" : "surabaya_airport";
  if (/bali/.test(s)) return "bali";
  if (/surabaya/.test(s)) return "surabaya";
  return fallbackCity ? nodeKeyFor(fallbackCity) : null;
}
