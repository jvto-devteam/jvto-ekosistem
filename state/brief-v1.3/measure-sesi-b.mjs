// Brief v1.3 session B: counts that tell before from after on a base URL.
// usage: node state/brief-v1.3/measure-sesi-b.mjs <outFile> [baseUrl]
import { writeFileSync } from "node:fs";
const [out, base = "https://javavolcano-touroperator.com"] = process.argv.slice(2);
const strip = (html) => html.replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/<style\b[\s\S]*?<\/style>/gi, "");
const count = (text, needle) => text.split(needle).length - 1;
const get = async (route) => { const res = await fetch(base + route, { headers: { "cache-control": "no-cache" } }); return { status: res.status, text: await res.text() }; };
const result = { base, measuredAt: new Date().toISOString(), pages: {} };
const llms = await get("/llms.txt");
result.llms = { status: llms.status, bytes: llms.text.length };
for (const needle of ["How: ", "Boundary: ", "Meeting point, ", "Road and Access Conditions", "Guest countries in booking records", "package code ", "gear to bring: ", "featured guest reviews: ", "Deaths on the Kawah Ijen trail reported in the press", "Meals, "]) result.llms[needle.trim()] = count(llms.text, needle);
const visible = {
  "/travel-guide/safety-on-tours": ["Road and Access Conditions We Plan Around", "Waterfall access road"],
  "/travel-guide/ijen-health-screening": ["Deaths on the Kawah Ijen trail reported in the press", "7 reported; 5 confirmed"],
  "/travel-guide/booking-information": ["How Your Crew Meets You", "Meeters and greeters area", "Evening before pickup"],
  "/why-jvto/our-story": [],
};
for (const [route, needles] of Object.entries(visible)) {
  const page = await get(route); const body = strip(page.text);
  result.pages[route] = { status: page.status, visibleChars: body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").length };
  for (const needle of needles) result.pages[route][needle] = count(body, needle);
}
const pdp = await get("/tours/from-surabaya/ijen-2d1n");
result.pages["/tours/from-surabaya/ijen-2d1n"] = { status: pdp.status, "Journey stage: (all, incl. JSON-LD)": count(pdp.text, "Journey stage: ") };
writeFileSync(out, JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify(result, null, 1));
