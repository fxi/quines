import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { marked } from "marked";
import { collect } from "./collect.js";

const VIRTUAL = "virtual:quines";
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

function infoPage(q, root) {
  if (q.info.page) return readFileSync(q.info.page, "utf8");
  const css = readFileSync(join(root, "plugin/info.css"), "utf8");
  return `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${q.id}</title>${q.listed ? "" : '\n<meta name="robots" content="noindex">'}
<style>${css}</style>
<main>
<h1>${q.id}</h1>
<pre class="source"><code>${esc(readFileSync(q.path, "utf8").trimEnd())}</code></pre>
${marked.parse(q.info.md)}</main>
</html>
`;
}

/** Quines are served and published as they are: Vite never touches their HTML. */
export default function quines() {
  let config, dir;
  const load = () => collect(dir);
  return {
    name: "quines",
    configResolved(c) { config = c; dir = resolve(c.root, "projects"); },
    resolveId: id => (id === VIRTUAL ? "\0" + VIRTUAL : null),
    load(id) {
      if (id !== "\0" + VIRTUAL) return;
      const list = load().map(({ id, aliases, listed, bytes, info }) => ({ id, aliases, listed, bytes, info: !!info }));
      return `export default ${JSON.stringify(list)}`;
    },
    configureServer(server) {
      server.watcher.add(dir);
      server.watcher.on("all", (_, file) => {
        if (!file.startsWith(dir) || file.endsWith(".swp") || file.endsWith("~")) return;
        const m = server.moduleGraph.getModuleById("\0" + VIRTUAL);
        if (m) server.moduleGraph.invalidateModule(m);
        server.ws.send({ type: "full-reload" });
      });
      server.middlewares.use((req, res, next) => {
        const m = req.url.split("?")[0].match(/\/q\/(\w+)(\.info)?\.html$/);
        const q = m && load().find(q => q.id === m[1]);
        if (!q || (m[2] && !q.info)) return next();
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.end(m[2] ? infoPage(q, config.root) : readFileSync(q.path));
      });
    },
    generateBundle() {
      for (const q of load()) {
        this.emitFile({ type: "asset", fileName: `q/${q.id}.html`, source: readFileSync(q.path) });
        if (q.info) this.emitFile({ type: "asset", fileName: `q/${q.id}.info.html`, source: infoPage(q, config.root) });
      }
    },
    // One real page per address, so links answer 200 on GitHub Pages
    writeBundle({ dir: out }) {
      const shell = readFileSync(join(out, "index.html"), "utf8"), items = load();
      const page = (name, title, listed) => {
        mkdirSync(join(out, name), { recursive: true });
        const html = shell.replace(/<title>.*?<\/title>/, `<title>${title}</title>`);
        writeFileSync(join(out, name, "index.html"), listed ? html : html.replace("</title>", '</title>\n    <meta name="robots" content="noindex" />'));
      };
      const parts = new Set(items.filter(q => q.listed).flatMap(q => q.id.split("_")));
      for (const p of parts) page(p, p, true);
      for (const q of items) for (const name of [q.id, ...q.aliases]) page(name, q.id, q.listed);
      writeFileSync(join(out, "404.html"), shell);
    },
  };
}
