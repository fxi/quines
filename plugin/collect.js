// Reads projects/: the files are the only source of truth, there is no list to maintain.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ID = /^[a-z0-9]+(_[a-z0-9]+)*$/;
const YEAR = /^(19|20)\d\d$/;
const RESERVED = ["q", "assets", "404", "index"];

/** "---\nalias: a, b\n---\ntext" -> { aliases, body } */
export function frontMatter(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  const alias = m?.[1].match(/^alias:(.*)$/m)?.[1] ?? "";
  return { aliases: alias.split(",").map(a => a.trim()).filter(Boolean), body: m ? text.slice(m[0].length) : text };
}

export function collect(root) {
  const items = [], names = new Map();
  const claim = (name, file) => {
    if (!ID.test(name)) throw new Error(`${file}: "${name}" must be lowercase letters, digits and single underscores.`);
    if (RESERVED.includes(name)) throw new Error(`${file}: "${name}" is reserved.`);
    if (names.has(name)) throw new Error(`${file}: "${name}" is already used by ${names.get(name)}.`);
    names.set(name, file);
  };
  for (const kind of ["public", "unlisted"]) {
    const dir = join(root, kind);
    if (!existsSync(dir)) continue;
    const files = readdirSync(dir).filter(f => !f.startsWith("."));
    for (const f of files.filter(f => f.endsWith(".html") && !f.endsWith(".info.html"))) {
      const id = f.slice(0, -5), path = join(dir, f), label = `projects/${kind}/${f}`;
      claim(id, label);
      const year = id.split("_").find(s => YEAR.test(s));
      if (!year) throw new Error(`${label}: the name needs a year, for example ${id}_2027.html.`);
      const md = files.includes(`${id}.md`), page = files.includes(`${id}.info.html`);
      if (md && page) throw new Error(`${label}: keep either ${id}.md or ${id}.info.html, not both.`);
      const { aliases, body } = md ? frontMatter(readFileSync(join(dir, `${id}.md`), "utf8")) : { aliases: [], body: "" };
      aliases.forEach(a => claim(a, label));
      items.push({
        id, aliases, year: +year, listed: kind === "public", path,
        // vim ends files with a newline: it is not part of the quine
        bytes: Buffer.byteLength(readFileSync(path, "utf8").trimEnd()),
        info: page ? { page: join(dir, `${id}.info.html`) } : body.trim() ? { md: body } : null,
      });
    }
    for (const f of files) {
      const id = f.replace(/\.(info\.html|html|md)$/, "");
      if (f === id) throw new Error(`projects/${kind}/${f}: only .html, .md and .info.html files belong here.`);
      if (!items.some(q => q.id === id)) throw new Error(`projects/${kind}/${f}: there is no ${id}.html next to it.`);
    }
  }
  return items.sort((a, b) => b.year - a.year || a.id.localeCompare(b.id));
}
