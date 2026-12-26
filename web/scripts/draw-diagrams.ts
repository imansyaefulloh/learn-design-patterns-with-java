// Draws content/patterns/<slug>/diagram.svg from diagram.json, and content/guide/*.svg from its .json files, so all diagrams share one style.
// Each one also gets a dark version, <name>-dark.svg.
// Usage: npm run draw:diagrams
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

type Box = { id: string; col: number; row: number; title: string; kind?: "interface" | "abstract"; lines?: string[] };
/** "implements" also stands for "extends". The two boxes decide which one is drawn. */
type Arrow = { from: string; to: string; type: "implements" | "uses"; label?: string };
type Diagram = { boxes: Box[]; arrows: Arrow[] };

const themes = {
  light: {
    box: { fill: "#ffffff", outline: "#13233a", divider: "#b9c7d6" },
    general: { fill: "#eaf1fb", outline: "#13233a", divider: "#b9c7d6" },
    ink: "#13233a", soft: "#51627a", line: "#51627a", page: "#f4f7fa",
  },
  // Boxes are lighter than the page, so they stand out without bright outlines.
  dark: {
    box: { fill: "#1e2f49", outline: "#4b6489", divider: "#3a5072" },
    general: { fill: "#1d4a80", outline: "#5f9fe6", divider: "#3f73b3" },
    ink: "#e8eef7", soft: "#b7c6da", line: "#8ea4c2", page: "#0b1523",
  },
};
type Theme = (typeof themes)["light"];

const BOX_WIDTH = 164;
const COLUMN = 184;
const ROW = 118;
const MARGIN = 12;

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function place(box: Box) {
  const lines = box.lines ?? [];
  const height = 34 + (box.kind ? 14 : 0) + (lines.length > 0 ? 8 + lines.length * 16 : 0);
  return { ...box, lines, x: MARGIN + box.col * COLUMN, y: MARGIN + box.row * ROW, width: BOX_WIDTH, height };
}

type Placed = ReturnType<typeof place>;

/** The point where a line between two box centers leaves the first box. */
function edge(from: Placed, to: Placed) {
  const x = from.x + from.width / 2;
  const y = from.y + from.height / 2;
  const dx = to.x + to.width / 2 - x;
  const dy = to.y + to.height / 2 - y;
  const scale = Math.min(from.width / 2 / Math.abs(dx || 0.001), from.height / 2 / Math.abs(dy || 0.001));
  return { x: Math.round(x + dx * scale), y: Math.round(y + dy * scale) };
}

function drawBox(box: Placed, theme: Theme) {
  const center = box.x + box.width / 2;
  const { fill, outline, divider } = box.kind ? theme.general : theme.box;
  let y = box.y + 22;
  const parts = [
    `<rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" rx="6" fill="${fill}" stroke="${outline}" stroke-width="1.5"/>`,
  ];
  if (box.kind) {
    parts.push(`<text x="${center}" y="${box.y + 16}" text-anchor="middle" font-size="11" fill="${theme.soft}">${box.kind}</text>`);
    y += 12;
  }
  parts.push(`<text x="${center}" y="${y}" text-anchor="middle" font-size="13" font-weight="600" fill="${theme.ink}">${escape(box.title)}</text>`);
  if (box.lines.length > 0) {
    parts.push(`<path d="M${box.x} ${y + 10}h${box.width}" stroke="${divider}"/>`);
    box.lines.forEach((line, i) => {
      parts.push(`<text x="${box.x + 10}" y="${y + 27 + i * 16}" font-family="ui-monospace, monospace" font-size="11" fill="${theme.ink}">${escape(line)}</text>`);
    });
  }
  return parts.join("");
}

export function draw(diagram: Diagram, name: keyof typeof themes = "light"): string {
  const theme = themes[name];
  const boxes = new Map(diagram.boxes.map((box) => [box.id, place(box)]));
  const find = (id: string) => {
    const box = boxes.get(id);
    if (!box) throw new Error(`Unknown box "${id}"`);
    return box;
  };
  const arrows = diagram.arrows.map((arrow) => {
    const from = find(arrow.from);
    const to = find(arrow.to);
    const start = edge(from, to);
    const end = edge(to, from);
    // As in UML: a class implements an interface, everything else is "extends".
    const isDashed = arrow.type === "implements" && to.kind === "interface" && from.kind !== "interface";
    const dashed = isDashed ? ' stroke-dasharray="5 4"' : "";
    const label = arrow.label
      ? `<text x="${(start.x + end.x) / 2}" y="${(start.y + end.y) / 2 - 5}" text-anchor="middle" font-size="11" fill="${theme.soft}" stroke="${theme.page}" stroke-width="4" paint-order="stroke">${escape(arrow.label)}</text>`
      : "";
    return `<path d="M${start.x} ${start.y}L${end.x} ${end.y}" stroke="${theme.line}" stroke-width="1.5" fill="none"${dashed} marker-end="url(#${arrow.type})"/>${label}`;
  });
  const all = [...boxes.values()];
  const width = Math.max(...all.map((box) => box.x + box.width)) + MARGIN;
  const height = Math.max(...all.map((box) => box.y + box.height)) + MARGIN;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" font-family="system-ui, sans-serif">`,
    `<defs><marker id="uses" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="${theme.line}" stroke-width="1.5"/></marker>`,
    `<marker id="implements" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="11" markerHeight="11" orient="auto"><path d="M1 1L11 6L1 11Z" fill="${theme.box.fill}" stroke="${theme.line}"/></marker></defs>`,
    ...arrows,
    ...all.map((box) => drawBox(box, theme)),
    "</svg>\n",
  ].join("\n");
}

if (import.meta.main) {
  const content = join(import.meta.dirname, "../../content");
  const lessons = readdirSync(join(content, "patterns")).map((slug) => join(content, "patterns", slug, "diagram.json"));
  const guide = readdirSync(join(content, "guide")).map((file) => join(content, "guide", file));
  for (const source of [...lessons, ...guide].filter((file) => file.endsWith(".json") && existsSync(file))) {
    const diagram = JSON.parse(readFileSync(source, "utf8")) as Diagram;
    writeFileSync(source.replace(/\.json$/, ".svg"), draw(diagram));
    writeFileSync(source.replace(/\.json$/, "-dark.svg"), draw(diagram, "dark"));
  }
}
