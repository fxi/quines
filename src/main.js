import quines from "virtual:quines";
import { queryFrom, resolve } from "./resolve.js";
import { createStage } from "./stage.js";

const BASE = import.meta.env.BASE_URL;
const $ = id => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const el = (tag, props = {}, ...children) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...children);
  return e;
};
const src = id => `${BASE}q/${id}.html`;

let stages = new Map(), open = null, scroll = 0, last = null;

// Only the quines on screen run
const visible = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    const stage = stages.get(target);
    if (!stage) continue;
    if (!isIntersecting) stage.stop();
    else if (!stage.running) stage.start({ still: calm.matches });
  }
}, { rootMargin: "80px" });

function card(q) {
  const box = el("div", { className: "stage" });
  const link = el("a", { href: `${BASE}${q.id}/` }, q.id);
  const li = el("li", {}, box, el("p", {}, link, el("span", {}, `${q.bytes} B`)));
  box.inert = true;
  const stage = createStage(box, src(q.id), q.id);
  stages.set(box, stage);
  visible.observe(box);
  // With reduced motion, a quine moves only while you point at it
  const play = () => calm.matches && stage.start();
  const rest = () => calm.matches && stage.start({ still: true });
  li.onpointerenter = link.onfocus = play;
  li.onpointerleave = link.onblur = rest;
  return li;
}

function closeGallery() {
  visible.disconnect();
  for (const s of stages.values()) s.stop();
  stages = new Map();
  $("list").replaceChildren();
}

function showGallery({ items, filter, unknown }) {
  document.title = filter ?? "quines";
  $("note").replaceChildren(...unknown ? [`No quine is called “${unknown}”. Here are the others.`]
    : filter ? [el("a", { href: BASE }, "all")] : []);
  $("list").replaceChildren(...items.map(card));
}

function showQuine(q) {
  document.title = q.id;
  open = createStage($("full"), src(q.id), q.id);
  open.start();
  $("name").textContent = q.id;
  $("bytes").textContent = `${q.bytes} B`;
  $("info").hidden = !q.info;
}

function showInfo(q) {
  const on = !!q?.info && location.hash === "#info", panel = $("panel");
  $("info").textContent = on ? "quine" : "info";
  $("info").href = on ? "#" : "#info";
  $("full").hidden = on;
  panel.hidden = !on;
  if (on && !panel.firstChild) {
    const frame = el("iframe", { src: `${BASE}q/${q.id}.info.html`, title: `How ${q.id} works` });
    // Keys pressed in the explanation do not reach this page
    frame.onload = () => frame.contentWindow.addEventListener("keydown", onKey);
    panel.append(frame);
  } else if (!on) {
    panel.replaceChildren();
    open?.fit();
  }
}

function render() {
  const query = queryFrom(location, BASE), found = resolve(query, quines), key = found.quine?.id ?? `?${query}`;
  if (key !== last) {
    if (last?.startsWith("?")) scroll = scrollY;
    open?.stop();
    open = null;
    $("panel").replaceChildren();
    closeGallery();
    $("gallery").hidden = !!found.quine;
    $("viewer").hidden = !found.quine;
    if (found.quine) showQuine(found.quine);
    else { showGallery(found); scrollTo(0, scroll); }
    last = key;
  }
  showInfo(found.quine);
}

// `up`: the previous history entry is the page one level above, so closing can go back to it
function go(url, up = false) {
  history.pushState({ up }, "", url);
  render();
}

function close() {
  if ($("viewer").hidden) return;
  if (history.state?.up) return history.back();
  history.replaceState(null, "", location.hash === "#info" ? location.pathname + location.search : BASE);
  render();
}

function onKey(e) {
  if (e.key === "Escape") close();
}

addEventListener("click", e => {
  const a = e.target.closest("a");
  if (!a || a.target || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const url = new URL(a.href);
  if (url.origin !== location.origin || !url.pathname.startsWith(BASE)) return;
  e.preventDefault();
  if (a === $("info")) return location.hash === "#info" ? close() : go("#info", true);
  go(url.pathname + url.search, !!a.closest("#list"));
  if (!$("viewer").hidden) $("all").focus({ preventScroll: true });
});
addEventListener("keydown", onKey);
addEventListener("popstate", render);
history.scrollRestoration = "manual";
render();
