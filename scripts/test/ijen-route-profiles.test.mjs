// F5 (trust-fortress 2026-12-05): the Ijen trail numbers and access status have ONE home, ijen-route-profiles.json.
// Public prose must agree with it, and the contradictions the forensic report found must not return.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const K = "1-knowledge-and-evidence-core";
const read = (rel) => readFileSync(path.join(ROOT, rel), "utf8");
const json = (rel) => JSON.parse(read(rel));
const rec = json(`${K}/destination-knowledge/ijen-route-profiles.json`);
const guest = rec.routeProfiles.find((r) => r.routeId === "paltuding-rim");
const gps = rec.routeProfiles.find((r) => r.routeId === "historical-gps-full");
const pillar = json(`${K}/destination-knowledge/ijen-crater.content.json`);
const pillarText = JSON.stringify(pillar, (k, v) => (k === "route_geojson" ? undefined : v));

{
  assert.equal(guest.guestRoute, true);
  assert.equal(gps.guestRoute, false);
  assert.equal(guest.distanceKmRoundTrip, guest.distanceKmOneWay * 2);
  assert.equal(pillar.route_length_m, gps.lengthM, "the GPS profile records the pillar's route_length_m");
  assert.equal(pillar.route_elev_min_m, gps.minAltitudeM);
  assert.equal(pillar.route_max_alt_m, gps.maxAltitudeM);
}

{
  // The guest-route figures are the ones the pillar prints.
  assert.equal(pillar.altitude, guest.maxAltitudeM);
  assert.ok(pillarText.includes(`${guest.startAltitudeM.toLocaleString("en-US")} m`), "gate altitude printed");
  assert.ok(pillarText.includes(`${guest.gainM} m`), "gain printed");
  assert.ok(pillarText.includes(`${guest.distanceKmOneWay} km`) || pillarText.includes(`${guest.distanceKmOneWay}km`));
  // The GPS track's own start/high point never appear as visitor text.
  assert.ok(!/1,?872 ?m|2,?379 ?m/.test(pillarText), "GPS-track altitudes must not be printed as trail facts");
}

{
  // Start time: the trail opens 02:00 WIB; 01:00 is not a start time anywhere visitors read.
  const prose = [
    read(`${K}/credentials-and-public-evidence/ijen-crater-tour-requirements.json`),
    read(`${K}/destination-knowledge/destinations-master.json`),
    read(`${K}/destinations/index.source.json`),
  ].join("\n");
  assert.ok(!/01:00 ?(AM)?/.test(prose.replace(/00:00–01:00 \| Pickup/g, "")), "no 01:00 start time in Ijen prose");
  assert.ok(!/Fully accessible/.test(prose), "the crater floor is closed (SE.2047): never 'Fully accessible'");
  assert.equal(rec.accessStatus.gateHours.trailOpens, "02:00 WIB");
  assert.ok(pillarText.includes("SE.2047"));
  assert.ok(!/01:00 crater night ascent/.test(read(`${K}/people-and-crew/people.json`) + read(`${K}/why-jvto/our-team-anjas.source.json`)));
}

{
  // Geopark: name is public and stated in the graph; date and geosites wait for a primary source.
  assert.equal(pillar.tourist_attraction_facts.part_of_geopark.name, rec.geopark.name);
  assert.ok(!pillarText.includes("21 geosite") && !pillarText.includes("2023-05-24"));
}

console.log("ijen-route-profiles.test.mjs: all assertions passed");
