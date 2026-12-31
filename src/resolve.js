// Address -> what to show. Pure, so it can be tested without a browser.

/** /quines/2022_skull/ or /quines/?2022_skull -> "2022_skull" */
export function queryFrom({ pathname, search }, base) {
  const path = pathname.startsWith(base) ? pathname.slice(base.length) : "";
  const raw = search.length > 1 ? search.slice(1).split("&")[0] : path.replace(/^index\.html$/, "");
  let q = raw;
  try { q = decodeURIComponent(raw.replace(/\+/g, " ")); } catch { /* keep it as typed */ }
  return q.replace(/^\/+|[/=]+$/g, "").trim().toLowerCase().replace(/[\s-]+/g, "_").slice(0, 60);
}

const parts = name => name.split("_");
const sorted = name => parts(name).sort().join("_");

/**
 * Exact name or alias first: the only way to reach an unlisted quine.
 * Otherwise the listed names that have every part of the query. Order is free: skull_2022 is 2022_skull.
 */
export function resolve(query, all) {
  const listed = all.filter(q => q.listed);
  if (!query) return { items: listed };
  const exact = all.find(q => q.id === query || q.aliases.includes(query))
    ?? all.find(q => sorted(q.id) === sorted(query));
  if (exact) return { quine: exact };
  const items = listed.filter(q => parts(query).every(p => parts(q.id).some(n => n.startsWith(p))));
  if (items.length === 1) return { quine: items[0] };
  return items.length ? { items, filter: query } : { items: listed, unknown: query };
}
