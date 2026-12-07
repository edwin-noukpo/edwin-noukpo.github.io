/**
 * Read-only diagram viewer (see Diagram.astro). Plain TypeScript.
 *
 * - Zoom: Ctrl/⌘ + wheel (plain wheel keeps scrolling the page), pinch,
 *   double-click, + / − buttons and keys. Zoom is centred on the pointer.
 * - Pan: drag with mouse or one finger once zoomed in; arrow keys.
 * - Fit (0) resets the view; F toggles fullscreen.
 * - At scale 1 one-finger vertical swipes still scroll the page
 *   (touch-action: pan-y); pinch is handled here.
 * - Click (not drag) on an element: it is highlighted with its links and
 *   linked elements, the rest is dimmed. Click on empty space or Escape to
 *   clear. Needs the graph computed at build time (data-diagram-graph).
 */

const MIN_SCALE = 1;
const MAX_SCALE = 8;
const STEP = 1.4;
const KEY_PAN = 40;

const DIMMED_OPACITY = "0.15";
const CLICK_TOLERANCE = 5;

interface Graph {
  top: Record<string, string>;
  related: Record<string, string[]>;
}

interface View {
  scale: number;
  x: number;
  y: number;
}

export function initDiagramViewers(): void {
  for (const figure of document.querySelectorAll<HTMLElement>(
    "[data-diagram]",
  )) {
    if (figure.dataset["diagramReady"]) continue;
    figure.dataset["diagramReady"] = "true";
    setup(figure);
  }
}

function setup(figure: HTMLElement): void {
  const viewport = figure.querySelector<HTMLElement>("[data-diagram-viewport]");
  const content = figure.querySelector<HTMLElement>("[data-diagram-content]");
  const toolbar = figure.querySelector<HTMLElement>("[data-diagram-toolbar]");
  const hint = figure.querySelector<HTMLElement>("[data-diagram-hint]");
  if (!viewport || !content) return;
  const area: HTMLElement = viewport;
  const layer: HTMLElement = content;

  const view: View = { scale: 1, x: 0, y: 0 };
  const pointers = new Map<number, { x: number; y: number }>();
  let pinchDistance = 0;
  let downAt: { x: number; y: number } | undefined;
  const highlighter = createHighlighter(area, layer);

  area.tabIndex = 0;
  area.style.touchAction = "pan-y";
  area.style.cursor = "grab";
  if (toolbar) toolbar.hidden = false;
  hint?.classList.remove("hidden");

  function apply(): void {
    const box = area.getBoundingClientRect();
    // Keep the diagram inside the frame: no empty space when zoomed in.
    const maxX = 0;
    const minX = box.width - box.width * view.scale;
    const maxY = 0;
    const minY = box.height - box.height * view.scale;
    view.x = Math.min(maxX, Math.max(minX, view.x));
    view.y = Math.min(maxY, Math.max(minY, view.y));
    layer.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`;
    // Zoomed in: one finger pans the diagram instead of scrolling the page.
    area.style.touchAction = view.scale > 1 ? "none" : "pan-y";
  }

  /** Zoom by `factor` keeping the point (cx, cy), in viewport pixels, fixed. */
  function zoomAt(factor: number, cx: number, cy: number): void {
    const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, view.scale * factor));
    const ratio = next / view.scale;
    view.x = cx - (cx - view.x) * ratio;
    view.y = cy - (cy - view.y) * ratio;
    view.scale = next;
    apply();
  }

  function zoomCentre(factor: number): void {
    const box = area.getBoundingClientRect();
    zoomAt(factor, box.width / 2, box.height / 2);
  }

  function fit(): void {
    view.scale = 1;
    view.x = 0;
    view.y = 0;
    apply();
  }

  function local(event: { clientX: number; clientY: number }) {
    const box = area.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  }

  function toggleFullscreen(): void {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void figure.requestFullscreen?.();
  }

  // Wheel: zoom only with Ctrl/⌘ (or in fullscreen), so the page still scrolls.
  area.addEventListener(
    "wheel",
    (event) => {
      if (!(event.ctrlKey || event.metaKey || document.fullscreenElement)) {
        return;
      }
      event.preventDefault();
      const p = local(event);
      zoomAt(event.deltaY < 0 ? 1.15 : 1 / 1.15, p.x, p.y);
    },
    { passive: false },
  );

  area.addEventListener("dblclick", (event) => {
    const p = local(event);
    zoomAt(event.shiftKey ? 1 / STEP : STEP, p.x, p.y);
  });

  area.addEventListener("pointerdown", (event) => {
    if (pointers.size === 0) downAt = { x: event.clientX, y: event.clientY };
    pointers.set(event.pointerId, local(event));
    area.setPointerCapture(event.pointerId);
    if (pointers.size === 2) pinchDistance = distance();
    area.style.cursor = "grabbing";
  });

  area.addEventListener("pointermove", (event) => {
    const previous = pointers.get(event.pointerId);
    if (!previous) return;
    const current = local(event);
    pointers.set(event.pointerId, current);

    if (pointers.size === 2) {
      const d = distance();
      if (pinchDistance > 0) {
        const c = centre();
        zoomAt(d / pinchDistance, c.x, c.y);
      }
      pinchDistance = d;
    } else if (pointers.size === 1 && view.scale > 1) {
      view.x += current.x - previous.x;
      view.y += current.y - previous.y;
      apply();
    }
  });

  const release = (event: PointerEvent) => {
    const wasSingle = pointers.size === 1;
    pointers.delete(event.pointerId);
    // A click, not a drag or a pinch: highlight what is under the pointer.
    if (
      event.type === "pointerup" &&
      wasSingle &&
      downAt &&
      Math.hypot(event.clientX - downAt.x, event.clientY - downAt.y) <
        CLICK_TOLERANCE
    ) {
      highlighter?.select(
        document.elementFromPoint(event.clientX, event.clientY),
      );
    }
    if (pointers.size === 0) downAt = undefined;
    if (pointers.size < 2) pinchDistance = 0;
    if (pointers.size === 0) area.style.cursor = "grab";
  };
  area.addEventListener("pointerup", release);
  area.addEventListener("pointercancel", release);

  area.addEventListener("keydown", (event) => {
    const actions: Record<string, () => void> = {
      "+": () => zoomCentre(STEP),
      "=": () => zoomCentre(STEP),
      "-": () => zoomCentre(1 / STEP),
      "0": fit,
      Escape: () => highlighter?.clear(),
      f: toggleFullscreen,
      ArrowLeft: () => pan(KEY_PAN, 0),
      ArrowRight: () => pan(-KEY_PAN, 0),
      ArrowUp: () => pan(0, KEY_PAN),
      ArrowDown: () => pan(0, -KEY_PAN),
    };
    const action = actions[event.key];
    // Arrows only pan once zoomed in; otherwise they scroll the page.
    if (!action || (event.key.startsWith("Arrow") && view.scale === 1)) return;
    event.preventDefault();
    action();
  });

  toolbar?.addEventListener("click", (event) => {
    const button = (event.target as Element).closest<HTMLElement>(
      "[data-diagram-action]",
    );
    switch (button?.dataset["diagramAction"]) {
      case "zoom-in":
        zoomCentre(STEP);
        break;
      case "zoom-out":
        zoomCentre(1 / STEP);
        break;
      case "fit":
        fit();
        break;
      case "fullscreen":
        toggleFullscreen();
        break;
    }
  });

  // Entering/leaving fullscreen changes the frame size: start from a clean view.
  document.addEventListener("fullscreenchange", fit);
  window.addEventListener("resize", apply);

  function pan(dx: number, dy: number): void {
    view.x += dx;
    view.y += dy;
    apply();
  }

  function distance(): number {
    const [a, b] = [...pointers.values()];
    return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 0;
  }

  function centre(): { x: number; y: number } {
    const [a, b] = [...pointers.values()];
    return a && b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } : { x: 0, y: 0 };
  }
}

/** Click-to-highlight, if the build found the links of the diagram. */
function createHighlighter(area: HTMLElement, layer: HTMLElement) {
  let graph: Graph;
  try {
    graph = JSON.parse(area.dataset["diagramGraph"] ?? "") as Graph;
  } catch {
    return undefined;
  }

  // Top-level elements (classes, boxes, edges) are the ones dimmed or shown.
  const elements = new Map<string, SVGElement>();
  for (const id of new Set(Object.values(graph.top))) {
    const element = layer.querySelector<SVGElement>(
      `[data-cell-id="${CSS.escape(id)}"]`,
    );
    if (element) {
      element.style.transition = "opacity 150ms";
      element.style.cursor = "pointer";
      elements.set(id, element);
    }
  }
  let active: string | undefined;

  function clear(): void {
    active = undefined;
    for (const element of elements.values()) element.style.opacity = "";
  }

  function select(target: Element | null): void {
    const cell = target
      ?.closest("[data-cell-id]")
      ?.getAttribute("data-cell-id");
    const top = cell ? graph.top[cell] : undefined;
    if (!top || top === active) {
      clear();
      return;
    }
    active = top;
    const shown = new Set(graph.related[top] ?? [top]);
    for (const [id, element] of elements) {
      element.style.opacity = shown.has(id) ? "" : DIMMED_OPACITY;
    }
  }

  return { select, clear };
}
