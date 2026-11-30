// Locale staleness guard (master plan Wave 2, G7). `i18n.id._sourceHash` records a short hash of each
// English field a translation was made from. When the English text changes, the hash no longer matches
// and scripts/test/i18n-source-hash.test.mjs fails, so a stale Indonesian text cannot ship: re-translate
// the field, then run `node scripts/stamp-i18n-hash.mjs` to record the new source.
import { createHash } from "node:crypto";

const FIELDS = ["name", "answerFirst", "meta_title_override", "meta_description_override"];
const h = (v) => createHash("sha256").update(JSON.stringify(v ?? null)).digest("hex").slice(0, 12);

/** The hashes the overlay should carry, for the fields and answer blocks it translates. */
export function expectedSourceHash(dest, overlay) {
  const out = {};
  for (const f of FIELDS) if (overlay[f] !== undefined) out[f] = h(dest[f]);
  if (Array.isArray(overlay.answerBlocks)) {
    const en = new Map((dest.answerBlocks ?? []).map((b) => [b.id, b]));
    out.answerBlocks = Object.fromEntries(
      overlay.answerBlocks.map((b) => {
        const s = en.get(b.id);
        return [b.id, h(s ? { question: s.question, answer: s.answer, body_md: s.body_md ?? null } : null)];
      }),
    );
  }
  return out;
}

/** Fields whose English source changed since the translation (or that carry no hash at all). */
export function staleFields(dest, overlay) {
  const want = expectedSourceHash(dest, overlay);
  const have = overlay._sourceHash ?? {};
  const stale = [];
  for (const f of FIELDS) if (want[f] && want[f] !== have[f]) stale.push(f);
  for (const [id, v] of Object.entries(want.answerBlocks ?? {})) if (v !== have.answerBlocks?.[id]) stale.push(`answerBlocks#${id}`);
  return stale;
}
