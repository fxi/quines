import test from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import vm from "node:vm";
import { collect, frontMatter } from "../plugin/collect.js";
import { queryFrom, resolve } from "../src/resolve.js";

const real = collect(new URL("../projects", import.meta.url).pathname);

function withFiles(files, fn) {
  const root = mkdtempSync(join(tmpdir(), "quines-"));
  try {
    for (const kind of ["public", "unlisted"]) mkdirSync(join(root, kind));
    for (const [name, text] of Object.entries(files)) writeFileSync(join(root, name), text);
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
  { "public/a_2022.html": "abc\n", "public/b_2027.html": "é", "unlisted/c_2030_x.html": "x", "unlisted/c_2030_x.md": "---\nalias: cc, c30\n---\nhi" },
  root => {
    const list = collect(root);
    assert.deepEqual(list.map(q => q.id), ["c_2030_x", "b_2027", "a_2022"]);
    assert.deepEqual(list.map(q => q.bytes), [1, 2, 3]);
    assert.deepEqual([list[0].aliases, list[0].listed, list[1].info], [["cc", "c30"], false, null]);
  }));

test("bad files stop the build and say why", () => {
  rejects({ "public/Skull_2022.html": "" }, /lowercase/);
  rejects({ "public/skull.html": "" }, /needs a year/);
  rejects({ "public/a_2022.html": "", "unlisted/a_2022.html": "" }, /already used/);
  rejects({ "public/a_2022.html": "", "unlisted/b_2022.html": "", "unlisted/b_2022.md": "---\nalias: a_2022\n---" }, /already used/);
  rejects({ "public/a_2022.md": "" }, /no a_2022\.html/);
  rejects({ "public/a_2022.html": "", "public/a_2022.md": "", "public/a_2022.info.html": "" }, /not both/);
  rejects({ "public/a_2022.html": "", "public/a.mov": "" }, /only \.html/);
  withFiles({ "public/a_2022.html": "", "public/.a_2022.html.swp": "" }, root => assert.equal(collect(root).length, 1));
});

test("front matter", () => {
  assert.deepEqual(frontMatter("text"), { aliases: [], body: "text" });
  assert.deepEqual(frontMatter("---\r\nalias: x\r\n---\r\ntext"), { aliases: ["x"], body: "text" });
});

test("addresses", () => {
  const q = (pathname, search = "") => queryFrom({ pathname, search }, "/quines/");
  assert.equal(q("/quines/"), "");
  assert.equal(q("/quines/index.html"), "");
  assert.equal(q("/quines/skull_2022/"), "skull_2022");
  assert.equal(q("/quines/", "?Skull-2022="), "skull_2022");
  assert.equal(q("/quines/", "?2027&utm=x"), "2027");
  assert.equal(q("/quines/%E0%A4%A"), "%e0%a4%a");
});

test("finding a quine", () => {
  const all = [
    { id: "ny_2027_a", aliases: [], listed: true }, { id: "ny_2027_b", aliases: [], listed: true },
    { id: "skull_2022", aliases: [], listed: true }, { id: "juju_2027_ny", aliases: ["juju27"], listed: false },
  ];
  const ids = r => r.items?.map(q => q.id);
  assert.equal(resolve("skull", all).quine.id, "skull_2022");
  assert.deepEqual(ids(resolve("2027", all)), ["ny_2027_a", "ny_2027_b"]);
  assert.equal(ids(resolve("", all)).length, 3);
  assert.equal(resolve("juju27", all).quine.id, "juju_2027_ny");
  assert.equal(resolve("juju_2027_ny", all).quine.id, "juju_2027_ny");
  for (const hidden of ["juju", "juju_2027", "juju2"]) assert.equal(resolve(hidden, all).unknown, hidden);
});
