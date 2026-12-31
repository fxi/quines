// Address -> what to show. Pure, so it can be tested without a browser.

/** /quines/skull_2022/ or /quines/?skull_2022 -> "skull_2022" */
export function queryFrom({ pathname, search }, base) {
  const path = pathname.startsWith(base) ? pathname.slice(base.length) : "";
  const raw = search.length > 1 ? search.slice(1).split("&")[0] : path.replace(/^index\.html$/, "");
  let q = raw;
  try { q = decodeURIComponent(raw.replace(/\+/g, " ")); } catch { /* keep it as typed */ }
  return q.replace(/^\/+|[/=]+$/g, "").trim().toLowerCase().replace(/[\s-]+/g, "_").slice(0, 60);
}

/**
 * Exact name or alias first: the only way to reach an unlisted quine.
 * Otherwise any listed name with a part starting like the query.
 */
export function resolve(query, all) {
  const listed = all.filter(q => q.listed);
  if (!query) return { items: listed };
  const exact = all.find(q => q.id === query || q.aliases.includes(query));
  if (exact) return { quine: exact };
  const items = listed.filter(q => `_${q.id}`.includes(`_${query}`));
  if (items.length === 1) return { quine: items[0] };
  return items.length ? { items, filter: query } : { items: listed, unknown: query };
}
