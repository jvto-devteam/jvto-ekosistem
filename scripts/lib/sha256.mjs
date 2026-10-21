/** Lowercase 64-hex SHA-256, or a thrown error naming `label`. Keeps a missing hash from rendering as "undefined" or vanishing from the graph. */
export function requireSha256(value, label) {
  const hash = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (!/^[0-9a-f]{64}$/.test(hash)) throw new Error(`${label}: SHA-256 is missing or not 64 hex characters`);
  return hash;
}
