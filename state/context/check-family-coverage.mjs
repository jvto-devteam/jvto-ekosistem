// Measures state/context/families.md coverage: every route in route-output-index.json
// must belong to exactly one family. Run: node state/context/check-family-coverage.mjs
// Exits 1 when a route matches zero or several families (update FAMILIES and families.md together).
import { readFileSync } from "node:fs";

const FAMILIES = [
  ["home", (r) => r === "/"],
  ["contact", (r) => r === "/contact"],
  ["isic-markets", (r) => /^\/(isic|markets)\//.test(r)],
  ["why-jvto-static", (r) => /^\/why-jvto(\/(the-jvto-difference|reviews|our-story|our-team|community-standards))?$/.test(r)],
  ["review-detail", (r) => /^\/why-jvto\/reviews\/\d+$/.test(r)],
  ["crew-detail", (r) => /^\/why-jvto\/our-team\/[^/]+$/.test(r)],
  ["verify-jvto", (r) => /^\/verify-jvto(\/|$)/.test(r)],
  ["travel-guide", (r) => /^\/travel-guide(\/|$)/.test(r)],
  ["policy", (r) => /^\/policy(\/|$)/.test(r)],
  ["destinations-index", (r) => r === "/destinations"],
  ["tours-index", (r) => /^\/tours(\/from-(bali|surabaya))?$/.test(r)],
  ["tour-detail", (r) => /^\/tours\/from-(bali|surabaya)\/[^/]+$/.test(r)],
  ["blog", (r) => /^\/blog(\/|$)/.test(r)],
];

const index = JSON.parse(
  readFileSync(new URL("../../5-experience-engine/manifests/route-output-index.json", import.meta.url), "utf8"),
);
const counts = {};
const bad = [];
for (const { route } of index.routes) {
  const hits = FAMILIES.filter(([, match]) => match(route));
  if (hits.length !== 1) bad.push(`${route} (${hits.length})`);
  else counts[hits[0][0]] = (counts[hits[0][0]] ?? 0) + 1;
}
console.log(counts);
console.log(`routes ${index.routes.length}, without exactly one family: ${bad.length}`);
if (bad.length) {
  console.log(bad.join("\n"));
  process.exit(1);
}
