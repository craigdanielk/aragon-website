// Talks to the Aurelix Studio while it frames this page: reports the page's
// height and section boxes, lets the Studio pick an element, and edits plain
// text in place. Started only after framingStudio() names the parent, and every
// message, both ways, is tied to that exact origin.

type Rect = { x: number; y: number; width: number; height: number };

const SEMANTIC = new Set(["h1", "h2", "h3", "h4", "h5", "h6", "p", "a", "button", "li", "img", "section", "figure"]);
const INLINE = new Set(["span", "em", "strong", "b", "i", "small", "mark", "sup", "sub", "br", "abbr", "time", "code", "svg", "path", "use", "g"]);

function pageRect(el: Element): Rect {
  const r = el.getBoundingClientRect();
  return { x: r.x + window.scrollX, y: r.y + window.scrollY, width: r.width, height: r.height };
}

/** Where the content ends. scrollHeight never drops below the frame's own height, so a short page would never shrink. */
function contentHeight(): number {
  let bottom = 0;
  for (const el of document.body.children) {
    if (["fixed", "absolute"].includes(getComputedStyle(el).position)) continue;
    const r = pageRect(el);
    bottom = Math.max(bottom, r.y + r.height);
  }
  return Math.ceil(bottom);
}

/** Clicking a word inside a heading means the heading. Alt takes the exact element. */
function pickTarget(e: MouseEvent): HTMLElement | null {
  if (!(e.target instanceof Element)) return null;
  // Source tags exist only in development; elsewhere any element will do.
  const selector = document.querySelector("[data-src]") ? "[data-src]" : "body *";
  const el = e.target.closest<HTMLElement>(selector);
  if (!el || e.altKey) return el;
  for (let cur: HTMLElement | null = el; cur; cur = cur.parentElement?.closest<HTMLElement>(selector) ?? null) {
    const tag = cur.tagName.toLowerCase();
    if (SEMANTIC.has(tag)) return cur;
    if (!INLINE.has(tag)) break;
  }
  return el;
}

/** textContent, because innerText would report CSS capitals as if they were the source. */
const textOf = (el: HTMLElement) => (el.textContent ?? "").replace(/\s+/g, " ").trim();
const ownTextOnly = (el: HTMLElement) => el.childNodes.length > 0 && [...el.childNodes].every((n) => n.nodeType === Node.TEXT_NODE);

export function startBridge(studio: string): () => void {
  const root = document.documentElement;
  const stopped = new AbortController();
  const { signal } = stopped;
  const send = (message: { type: string; [field: string]: unknown }) => window.parent.postMessage(message, studio);

  // Size and sections.
  const report = () => {
    root.dataset.framed = "studio"; // React may have redrawn <html> without it.
    // Lazy images wait for the Studio's viewport, which shows only part of this frame.
    for (const img of document.querySelectorAll<HTMLImageElement>('img[loading="lazy"]')) img.loading = "eager";
    const sections = [...document.querySelectorAll<HTMLElement>("[data-aurelix-section-key]")].map((el) => ({
      sectionKey: el.dataset.aurelixSectionKey,
      ...pageRect(el),
    }));
    send({ type: "AURELIX_GEOMETRY", height: contentHeight(), sections });
  };
  let timer: ReturnType<typeof setTimeout>;
  const reportSoon = () => {
    clearTimeout(timer);
    timer = setTimeout(report, 150);
  };
  const resized = new ResizeObserver(reportSoon);
  resized.observe(document.body);
  // Moving to another page can leave the height unchanged and still change every section.
  const changed = new MutationObserver(reportSoon);
  changed.observe(document.body, { childList: true, subtree: true });
  window.addEventListener("load", report, { signal });
  report();

  // Picking and text edits.
  const outline = document.createElement("div");
  outline.setAttribute("aria-hidden", "true");
  outline.style.cssText = "position:absolute;z-index:2147483647;pointer-events:none;outline:2px solid Highlight;border-radius:2px";
  let picking = false;
  let editing: { el: HTMLElement; original: string } | null = null;
  const unconfirmed = new Map<string, { el: HTMLElement; original: string }>();

  const stopEditing = (commit: boolean) => {
    if (!editing) return;
    const { el, original } = editing;
    editing = null;
    el.removeAttribute("contenteditable");
    const value = textOf(el);
    if (!commit || !el.dataset.src || value === original.replace(/\s+/g, " ").trim()) {
      el.textContent = original;
      return;
    }
    // The new text stays on screen until hot reload brings the real one, or the Studio refuses it.
    unconfirmed.set(el.dataset.src, { el, original });
    send({ type: "AURELIX_EDIT_TEXT", src: el.dataset.src, value });
  };
  const setPicking = (on: boolean) => {
    picking = on;
    if (!on) stopEditing(false);
    outline.remove();
    root.style.cursor = on ? "crosshair" : "";
  };

  window.addEventListener("message", (e) => {
    if (e.source !== window.parent || e.origin !== studio) return;
    if (e.data?.type === "AURELIX_PICK_MODE") setPicking(e.data.on === true);
    if (e.data?.type === "AURELIX_EDIT_RESULT") {
      const edit = unconfirmed.get(e.data.src);
      if (edit && e.data.ok !== true) edit.el.textContent = edit.original;
      unconfirmed.delete(e.data.src);
    }
  }, { signal });

  const capture = { signal, capture: true };
  document.addEventListener("mousemove", (e) => {
    if (!picking || editing) return;
    const el = pickTarget(e);
    if (!el) return outline.remove();
    const r = pageRect(el);
    Object.assign(outline.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.width}px`, height: `${r.height}px` });
    if (!outline.isConnected) document.body.append(outline);
  }, capture);
  document.addEventListener("click", (e) => {
    if (!picking) return;
    if (editing && e.target instanceof Node && editing.el.contains(e.target)) return; // Placing the caret.
    e.preventDefault();
    e.stopPropagation();
    stopEditing(true);
    const el = pickTarget(e);
    if (!el) return;
    send({
      type: "AURELIX_SELECT",
      element: {
        src: el.dataset.src ?? null,
        tag: el.tagName.toLowerCase(),
        text: textOf(el).slice(0, 280),
        classes: el.getAttribute("class") ?? "",
        rect: pageRect(el),
        route: location.pathname,
      },
    });
  }, capture);
  document.addEventListener("dblclick", (e) => {
    if (!picking || editing) return;
    e.preventDefault();
    e.stopPropagation();
    const el = pickTarget(e);
    // Only text that is the element's own can be written back to its source.
    if (!el?.dataset.src || !ownTextOnly(el)) return;
    editing = { el, original: el.textContent ?? "" };
    outline.remove();
    el.setAttribute("contenteditable", "plaintext-only");
    el.focus();
    window.getSelection()?.selectAllChildren(el);
  }, capture);
  document.addEventListener("keydown", (e) => {
    if (editing) {
      if (e.key !== "Escape" && (e.key !== "Enter" || e.shiftKey)) return;
      e.preventDefault();
      e.stopPropagation();
      stopEditing(e.key === "Enter");
    } else if (picking && e.key === "Escape") {
      setPicking(false);
      send({ type: "AURELIX_PICK_MODE_OFF" });
    }
  }, capture);

  return () => {
    stopped.abort();
    clearTimeout(timer);
    resized.disconnect();
    changed.disconnect();
    setPicking(false);
    delete root.dataset.framed;
  };
}
