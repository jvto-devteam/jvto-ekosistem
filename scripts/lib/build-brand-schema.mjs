/**
 * Page-level evidence for the brand pages, built from records the repo already holds and only for what the page's own
 * text says. /why-jvto/our-story tells the history in prose and names the Stefan Loose guidebook; its graph used to say
 * nothing of it. The scans themselves live on /verify-jvto/history-artifacts, so this page points there instead of
 * claiming media it does not show.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { emitEntity } from "./external-entities.mjs";
import { ORIGIN, payloadText } from "./schema-evidence-helpers.mjs";

const ORGANIZATION_PATH = "1-knowledge-and-evidence-core/organization-identity/organization.json";
const ARTIFACTS_URL = `${ORIGIN}/verify-jvto/history-artifacts`;

export async function buildOurStoryExtras(root, { source, registry, route }) {
  const organization = JSON.parse(await readFile(path.join(root, ORGANIZATION_PATH), "utf8"));
  const text = payloadText(source);
  // A work is cited only when the page text names it: the first two words of its title are the test.
  const books = (organization.subjectOf ?? []).filter(
    (subject) => subject.type === "Book" && subject.name && text.includes(subject.name.split(" ").slice(0, 2).join(" ")),
  );
  const citation = books.map((book) => ({
    "@type": "Book",
    name: book.name,
    ...(book.isbn ? { isbn: book.isbn } : {}),
    ...(book.datePublished ? { datePublished: book.datePublished } : {}),
    ...(book.publisherName
      ? { publisher: emitEntity(registry, book.publisherName, route) ?? { "@type": "Organization", name: book.publisherName } }
      : {}),
  }));
  return {
    ...(citation.length ? { citation } : {}),
    significantLink: [ARTIFACTS_URL],
  };
}
