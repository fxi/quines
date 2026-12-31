// A running quine, centred and scaled in the box it is given.

const PAD = 0.06;
// Bigger than this, the characters stop reading as pixels
const MAX_W = 480, MAX_H = 360;

/** Where the characters are, in the quine's own pixels. */
function measure(doc) {
  const pre = doc.querySelector("pre");
  if (!pre?.textContent.trim()) return null;
  const range = doc.createRange();
  range.selectNodeContents(pre);
  const r = range.getBoundingClientRect();
  return r.width && r.height ? r : null;
}

export function createStage(box, url, title) {
  let frame = null, poll = 0;

  function fit() {
    const doc = frame?.contentDocument, r = doc && measure(doc);
    if (!r || !box.clientWidth) return false;
    const { clientWidth: W, clientHeight: H } = box, pad = Math.min(W, H) * PAD;
    const scale = Math.min(Math.min(W - 2 * pad, MAX_W) / r.width, Math.min(H - 2 * pad, MAX_H) / r.height);
    frame.style.transform = `translate(${W / 2 - scale * (r.left + r.width / 2)}px, ${H / 2 - scale * (r.top + r.height / 2)}px) scale(${scale})`;
    // The page around the quine continues to the edges of the box
    box.style.background = doc.defaultView.getComputedStyle(doc.body).backgroundColor.replace("rgba(0, 0, 0, 0)", "#fff");
    frame.style.visibility = "visible";
    return true;
  }

  const observer = new ResizeObserver(fit);

  return {
    fit,
    get running() { return !!frame; },
    /** still: draw one frame, then stop the clock */
    start({ still = false } = {}) {
      this.stop();
      frame = document.createElement("iframe");
      Object.assign(frame, { src: url, title, tabIndex: -1 });
      frame.setAttribute("scrolling", "no");
      box.append(frame);
      observer.observe(box);
      const mine = frame;
      // The first picture comes one tick after load
      poll = setInterval(() => {
        if (mine !== frame || !fit()) return;
        clearInterval(poll);
        if (still) {
          const w = frame.contentWindow;
          for (let id = w.setTimeout("0"); id > 0; id--) w.clearInterval(id);
        }
      }, 40);
    },
    stop() {
      clearInterval(poll);
      observer.disconnect();
      frame?.remove();
      frame = null;
    },
  };
}
