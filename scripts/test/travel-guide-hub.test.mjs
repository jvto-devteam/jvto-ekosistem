import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// The hub's guide list is built from the guide sources, in three places that must agree:
// the cards on the page (pageContent.articles), the count stat, and the ItemList in the hub's schema.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), "utf8"));
const ORIGIN = "https://javavolcano-touroperator.com";

const dir = "1-knowledge-and-evidence-core/travel-guide";
const guides = readdirSync(path.join(root, dir))
  .filter((name) => name.endsWith(".source.json") && name !== "index.source.json")
  .map((name) => readJson(`${dir}/${name}`))
  .filter((source) => source.meta?.status === "published")
  .map((source) => ({ route: source.route, slug: source.slug, title: source.meta.title }))
  .sort((a, b) => a.route.localeCompare(b.route));

const hub = readJson(`${dir}/index.source.json`);
const pageContent = hub.content.payload.pageContent;

// 1. Cards: one per guide, none for a page that does not exist, each once.
{
  const cardSlugs = pageContent.articles.map((card) => card.slug);
  assert.equal(new Set(cardSlugs).size, cardSlugs.length, "a guide card appears twice");
  assert.deepEqual([...cardSlugs].sort(), guides.map((g) => g.slug).sort(), "hub cards must match the guide sources");
  for (const card of pageContent.articles) {
    assert.ok(card.desc?.trim(), `${card.slug} card needs a description (its name is the guide's navLabel)`);
  }
}

// 2. The typed guide count equals the cards shown.
{
  const stat = pageContent.heroStats.find((s) => s.label === "Guide articles");
  assert.equal(stat?.value, String(guides.length), "Guide articles stat must equal the number of guides");
}

// 3. Every heading the hub shows comes from the source, so the page file holds no sentence of its own.
{
  const { hero, headings, cta } = pageContent;
  for (const key of ["eyebrow", "meta", "heading", "accent", "lede"]) assert.ok(hero?.[key]?.trim(), `hero.${key} is missing`);
  assert.ok(hero.heading.includes(hero.accent), "hero.accent must be a word of hero.heading");
  for (const key of ["rulebook", "destinations", "practical", "checklist", "articles", "faq", "official"]) {
    assert.ok(headings?.[key]?.title?.trim() && headings[key].accent?.trim(), `headings.${key} needs title and accent`);
  }
  assert.ok(cta?.title?.trim() && cta.accent?.trim(), "cta needs title and accent");
}

// 4. The hub's schema lists the same guides, and the collection page points at the list.
{
  const graph = readJson("5-experience-engine/json-ld/pages/travel-guide.schema-output.json").json_ld["@graph"];
  const list = graph.find((node) => node["@id"] === `${ORIGIN}/travel-guide#sub-pages`);
  assert.ok(list, "hub schema has the #sub-pages ItemList");
  assert.equal(list["@type"], "ItemList");
  assert.equal(list.numberOfItems, guides.length);
  assert.deepEqual(
    list.itemListElement.map((item) => item.url),
    guides.map((g) => `${ORIGIN}${g.route}`),
    "ItemList urls must be the guide pages, in route order",
  );
  assert.deepEqual(
    list.itemListElement.map((item) => item.name),
    guides.map((g) => g.title),
    "ItemList names are each page's own title",
  );
  assert.deepEqual(list.itemListElement.map((item) => item.position), guides.map((_, i) => i + 1));
  const page = graph.find((node) => node["@id"] === `${ORIGIN}/travel-guide#webpage`);
  assert.deepEqual(page.mainEntity, { "@id": list["@id"] }, "the collection page's mainEntity is the list");
}

console.log("travel-guide-hub.test.mjs: all assertions passed");
