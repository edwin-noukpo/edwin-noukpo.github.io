/**
 * Build-time processing of draw.io SVG exports for <Diagram>.
 *
 * - Removes what the page does not need: XML prolog, DOCTYPE, comments,
 *   scripts, the embedded diagram copy (`content` attribute) and the PNG
 *   fallbacks draw.io adds after each HTML label (browsers render the
 *   label itself; the PNGs can weigh megabytes).
 * - Reads the embedded diagram copy, when present ("Include a copy of my
 *   diagram" when exporting), to know which elements are linked: this
 *   powers the click-to-highlight of the viewer. Without it, zoom and pan
 *   still work.
 */

export interface DiagramGraph {
  /** Any cell id → its top-level element (class, box, edge…). */
  top: Record<string, string>;
  /** Top-level element → elements to highlight with it. */
  related: Record<string, string[]>;
}

export interface CleanDiagram {
  markup: string;
  width: number;
  height: number;
  graph: DiagramGraph | undefined;
}

export async function cleanDiagram(source: string): Promise<CleanDiagram> {
  const content = source.match(/<svg\b[^>]*?\scontent="([^"]*)"/i)?.[1];
  const graph = content ? await readGraph(decodeEntities(content)) : undefined;

  let markup = source
    .replace(/<\?xml[\s\S]*?\?>/g, "")
    .replace(/<!DOCTYPE[^>]*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    // PNG fallback right after an HTML label, inside <switch>.
    .replace(/(<\/foreignObject>)\s*<image\b[^>]*?(?:\/>|>\s*<\/image>)/g, "$1")
    .trim();

  const open = markup.match(/<svg\b[^>]*>/i)?.[0];
  if (!open) throw new Error("<Diagram>: the file is not an SVG.");
  const attribute = (name: string) =>
    open.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
  const viewBox = attribute("viewBox");
  const [, , vbWidth, vbHeight] = (viewBox ?? "").split(/[\s,]+/).map(Number);
  const width = Number.parseFloat(attribute("width") ?? "") || vbWidth || 800;
  const height =
    Number.parseFloat(attribute("height") ?? "") || vbHeight || 600;
  const tag = open
    .replace(/\s(content|width|height|style|id)="[^"]*"/g, "")
    .replace(
      /<svg/i,
      `<svg width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false"${viewBox ? "" : ` viewBox="0 0 ${width} ${height}"`}`,
    );
  markup = markup.replace(open, tag);
  return { markup, width, height, graph };
}

interface Cell {
  id: string;
  parent: string | undefined;
  source: string | undefined;
  target: string | undefined;
  edge: boolean;
}

async function readGraph(mxfile: string): Promise<DiagramGraph | undefined> {
  // The XML may start with encoded line breaks (&#10;) before the first tag.
  let model = mxfile
    .match(/<diagram\b[^>]*>([\s\S]*?)<\/diagram>/)?.[1]
    ?.replace(/^(?:\s|&#10;|&#xa;)+/i, "")
    .trim();
  if (!model) return undefined;
  if (!model.startsWith("<")) model = await inflate(model);

  const cells = new Map<string, Cell>();
  // Cells with custom properties are wrapped: <UserObject id="…"><mxCell …>.
  const pattern =
    /(?:<(?:UserObject|object)\b([^>]*)>\s*)?<mxCell\b([^>]*?)\/?>/g;
  for (const match of model.matchAll(pattern)) {
    const attrs = {
      ...parseAttributes(match[2] ?? ""),
      ...parseAttributes(match[1] ?? ""),
    };
    if (!attrs["id"]) continue;
    cells.set(attrs["id"], {
      id: attrs["id"],
      parent: attrs["parent"],
      source: attrs["source"],
      target: attrs["target"],
      edge: attrs["edge"] === "1",
    });
  }
  if (cells.size === 0) return undefined;

  // Layers are the children of the root cell (the one without a parent).
  const root = [...cells.values()].find((c) => !c.parent)?.id;
  const isLayer = (id: string | undefined) =>
    id !== undefined && (id === root || cells.get(id)?.parent === root);

  const top: Record<string, string> = {};
  const topOf = (id: string): string => {
    let current = id;
    for (let guard = 0; guard < 100; guard += 1) {
      const parent = cells.get(current)?.parent;
      if (!parent || isLayer(parent)) return current;
      current = parent;
    }
    return current;
  };
  for (const id of cells.keys()) if (!isLayer(id)) top[id] = topOf(id);

  const related: Record<string, Set<string>> = {};
  const link = (a: string, b: string) => (related[a] ??= new Set([a])).add(b);
  for (const cell of cells.values()) {
    if (!cell.edge || isLayer(cell.id)) continue;
    const edge = top[cell.id] ?? cell.id;
    const ends = [cell.source, cell.target]
      .filter((id): id is string => id !== undefined && id in top)
      .map((id) => top[id] as string);
    link(edge, edge);
    for (const end of ends) {
      link(edge, end);
      link(end, edge);
      for (const other of ends) link(end, other);
    }
  }

  return {
    top,
    related: Object.fromEntries(
      Object.entries(related).map(([id, set]) => [id, [...set]]),
    ),
  };
}

function parseAttributes(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [, name, value] of text.matchAll(/([\w:-]+)="([^"]*)"/g)) {
    if (name && value !== undefined) out[name] = value;
  }
  return out;
}

function decodeEntities(text: string): string {
  return text
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#10;/g, "\n")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex: string) =>
      String.fromCodePoint(Number.parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, dec: string) =>
      String.fromCodePoint(Number.parseInt(dec, 10)),
    )
    .replace(/&amp;/g, "&");
}

/** Compressed diagrams: base64 → raw deflate → URL-encoded XML. */
async function inflate(data: string): Promise<string> {
  const bytes = Uint8Array.from(atob(data), (c) => c.charCodeAt(0));
  const stream = new Blob([bytes])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
  return decodeURIComponent(await new Response(stream).text());
}
