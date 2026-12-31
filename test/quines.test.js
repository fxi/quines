import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import vm from "node:vm";
import { collect, frontMatter } from "../plugin/collect.js";
import { queryFrom, resolve } from "../src/resolve.js";

const real = collect(new URL("../projects", import.meta.url).pathname);

function withFiles(files, fn) {
  const root = mkdtempSync(join(tmpdir(), "quines-"));
  try {
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(dirname(join(root, name)), { recursive: true });
      writeFileSync(join(root, name), text);
    }
    return fn(root);
  } finally { rmSync(root, { recursive: true }); }
}
const rejects = (files, re) => withFiles(files, root => assert.throws(() => collect(root), re));

test("every quine runs and prints its own code", () => {
  assert.ok(real.length);
  for (const q of real) {
    const html = readFileSync(q.path, "utf8"), code = html.match(/onload='([^']*)'/)?.[1];
    assert.ok(code, `${q.id}: no onload='…'`);
    const p = { innerHTML: "" };
    let tick;
    const id = html.match(/<body[^>]* id=([^\s>]+)/)?.[1] ?? "";
    vm.runInNewContext(code, { p, document: { body: { id } }, setInterval: f => { tick = f; } });
    for (let i = 0; i < 40; i++) tick();
    const text = p.innerHTML.replace(/<\/?(f|font|pre)\b[^>]*>/g, "").replace(/\n/g, "");
    assert.ok(text.includes("p.innerHTML=") || text.includes(".fontcolor("), `${q.id} prints: ${text.slice(0, 80)}`);
  }
});

test("newest first, sized without vim's final newline", () => withFiles(
  { "public/2022_a/index.html": "abc\n", "public/2027_b/index.html": "é", "public/2027_b/draft.js": "", "unlisted/2030_c/index.html": "x", "unlisted/2030_c/info.md": "---\nalias: cc, c30\n---\nhi" },
  root => {
    const list = collect(root);
    assert.deepEqual(list.map(q => q.id), ["2030_c", "2027_b", "2022_a"]);
    assert.deepEqual(list.map(q => q.bytes), [1, 2, 3]);
    assert.deepEqual([list[0].aliases, list[0].listed, list[1].info], [["cc", "c30"], false, null]);
  }));

test("bad files stop the build and say why", () => {
  const a = { "public/2022_a/index.html": "" };
  rejects({ "public/2022_Skull/index.html": "" }, /lowercase/);
  rejects({ "public/skull/index.html": "" }, /starts with a year/);
  rejects({ "public/2022_a.html": "" }, /its own folder/);
  rejects({ "public/2022_a/info.md": "" }, /no index\.html/);
  rejects({ ...a, "unlisted/2022_a/index.html": "" }, /already used/);
  rejects({ ...a, "unlisted/2022_b/index.html": "", "unlisted/2022_b/info.md": "---\nalias: 2022_a\n---" }, /already used/);
  rejects({ ...a, "public/2022_a/info.md": "", "public/2022_a/info.html": "" }, /not both/);
});

test("front matter", () => {
  assert.deepEqual(frontMatter("text"), { aliases: [], body: "text" });
  assert.deepEqual(frontMatter("---\r\nalias: x\r\n---\r\ntext"), { aliases: ["x"], body: "text" });
});

test("addresses", () => {
  const q = (pathname, search = "") => queryFrom({ pathname, search }, "/quines/");
  assert.equal(q("/quines/"), "");
  assert.equal(q("/quines/index.html"), "");
  assert.equal(q("/quines/2022_skull/"), "2022_skull");
  assert.equal(q("/quines/", "?2022-Skull="), "2022_skull");
  assert.equal(q("/quines/", "?2027&utm=x"), "2027");
  assert.equal(q("/quines/%E0%A4%A"), "%e0%a4%a");
});

test("finding a quine", () => {
  const all = [
    { id: "2027_ny_a", aliases: [], listed: true }, { id: "2027_ny_b", aliases: [], listed: true },
    { id: "2022_skull", aliases: [], listed: true }, { id: "2027_juju_ny", aliases: ["juju27"], listed: false },
  ];
  const ids = r => r.items?.map(q => q.id);
  assert.equal(resolve("skull", all).quine.id, "2022_skull");
  assert.equal(resolve("skull_2022", all).quine.id, "2022_skull");
  assert.equal(resolve("juju_2027_ny", all).quine.id, "2027_juju_ny");
  assert.deepEqual(ids(resolve("ny_2027", all)), ["2027_ny_a", "2027_ny_b"]);
  assert.deepEqual(ids(resolve("2027", all)), ["2027_ny_a", "2027_ny_b"]);
  assert.equal(ids(resolve("", all)).length, 3);
  assert.equal(resolve("juju27", all).quine.id, "2027_juju_ny");
  assert.equal(resolve("2027_juju_ny", all).quine.id, "2027_juju_ny");
  for (const hidden of ["juju", "2027_juju", "juju2"]) assert.equal(resolve(hidden, all).unknown, hidden);
});
