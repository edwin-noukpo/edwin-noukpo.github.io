// Export every page of the .drawio files under src/content to SVG, next to
// the .drawio file, for <Diagram> (see src/components/projects/drawio.ts).
//
//   pnpm diagrams                 # all .drawio files under src/content
//   pnpm diagrams path/to/x.drawio
//
// Each page becomes <page-name-slug>.svg, exported with a copy of the
// diagram (needed for click-to-highlight) and without the PNG fallbacks
// draw.io adds after each label (they can weigh megabytes).
// Needs draw.io Desktop: set DRAWIO=/path/to/draw.io if it is not found.
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";

const candidates = [
  process.env.DRAWIO,
  "/mnt/c/Program Files/draw.io/draw.io.exe", // Windows install, from WSL
  "C:\\Program Files\\draw.io\\draw.io.exe",
  "/Applications/draw.io.app/Contents/MacOS/draw.io",
  "/usr/bin/drawio",
  "/snap/bin/drawio",
].filter(Boolean);
const drawio = candidates.find((path) => existsSync(path));
if (!drawio) {
  console.error(
    "draw.io Desktop not found. Install it or set DRAWIO=/path/to/draw.io.",
  );
  process.exit(1);
}
const isWslToWindows = drawio.startsWith("/mnt/") && drawio.endsWith(".exe");
// A Windows app cannot write into WSL's /tmp reliably: use a Windows temp dir.
const workRoot = isWslToWindows
  ? execFileSync(
      "wslpath",
      [
        "-u",
        execFileSync("cmd.exe", ["/c", "echo %TEMP%"], {
          encoding: "utf8",
          cwd: "/mnt/c",
        }).trim(),
      ],
      { encoding: "utf8" },
    ).trim()
  : tmpdir();
const toNative = (path) =>
  isWslToWindows
    ? execFileSync("wslpath", ["-w", path], { encoding: "utf8" }).trim()
    : path;

const files =
  process.argv.slice(2).length > 0
    ? process.argv.slice(2)
    : findDrawio("src/content");
if (files.length === 0) console.log("No .drawio file found under src/content.");

for (const file of files) {
  const pages = [
    ...readFileSync(file, "utf8").matchAll(/<diagram\b[^>]*\bname="([^"]*)"/g),
  ].map((m) => m[1]);
  const work = mkdtempSync(join(workRoot, "drawio-export-"));
  const input = join(work, basename(file));
  writeFileSync(input, readFileSync(file));
  console.log(`${file}: ${pages.length} page(s)`);
  pages.forEach((name, i) => {
    const output = join(work, `page-${i + 1}.svg`);
    // draw.io ≥ 27.0.2 numbers pages from 1 (0-based before).
    for (const index of [i + 1, i]) {
      try {
        execFileSync(
          drawio,
          [
            "--export",
            "--format",
            "svg",
            "--embed-diagram",
            "--page-index",
            String(index),
            "--output",
            toNative(output),
            toNative(input),
          ],
          { stdio: "ignore" },
        );
        if (existsSync(output)) break;
      } catch {
        /* try the other numbering */
      }
    }
    if (!existsSync(output)) {
      console.error(`  ✗ ${name}: export failed`);
      return;
    }
    const svg = readFileSync(output, "utf8").replace(
      /(<\/foreignObject>)\s*<image\b[^>]*?(?:\/>|>\s*<\/image>)/g,
      "$1",
    );
    const target = join(dirname(file), `${slug(name)}.svg`);
    writeFileSync(target, svg);
    console.log(
      `  ✓ ${name} → ${target} (${Math.round(svg.length / 1024)} KB)`,
    );
  });
  rmSync(work, { recursive: true, force: true });
}

function findDrawio(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return findDrawio(path);
    return entry.name.endsWith(".drawio") ? [path] : [];
  });
}

function slug(name) {
  return (
    name
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "page"
  );
}
