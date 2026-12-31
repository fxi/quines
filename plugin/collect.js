// Reads projects/<public|unlisted>/<name>/: index.html, info.md or info.html. Other files are ignored.
// The folders are the only source of truth, there is no list to maintain.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ID = /^[a-z0-9]+(_[a-z0-9]+)*$/;
const YEAR = /^(19|20)\d\d_/;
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
    if (!existsSync(join(root, kind))) continue;
    for (const f of readdirSync(join(root, kind), { withFileTypes: true })) {
      if (f.name.startsWith(".")) continue;
      const id = f.name, dir = join(root, kind, id), label = `projects/${kind}/${id}`;
      if (!f.isDirectory()) throw new Error(`${label}: each quine has its own folder, for example 2028_skull/index.html.`);
      claim(id, label);
      if (!YEAR.test(id)) throw new Error(`${label}: the name starts with a year, for example 2028_skull.`);
      const at = name => join(dir, name), path = at("index.html");
      if (!existsSync(path)) throw new Error(`${label}: there is no index.html.`);
      const md = existsSync(at("info.md")), page = existsSync(at("info.html"));
      if (md && page) throw new Error(`${label}: keep either info.md or info.html, not both.`);
      const { aliases, body } = md ? frontMatter(readFileSync(at("info.md"), "utf8")) : { aliases: [], body: "" };
      aliases.forEach(a => claim(a, label));
      items.push({
        id, aliases, year: parseInt(id), listed: kind === "public", path,
        // vim ends files with a newline: it is not part of the quine
        bytes: Buffer.byteLength(readFileSync(path, "utf8").trimEnd()),
        info: page ? { page: at("info.html") } : body.trim() ? { md: body } : null,
      });
    }
  }
  return items.sort((a, b) => b.year - a.year || a.id.localeCompare(b.id));
}
