import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { gzipSync } from "node:zlib";

const DIST_DIRECTORY = path.resolve("dist");
const BASE_PATH = "/DiegoRomanP/";
const STATIC_PAGE_BYTES = 35 * 1024;
const INTERACTIVE_PAGE_BYTES = 100 * 1024;
const INTERACTIVE_PAGES = new Set(["proyectos/lexitrace/index.html", "proyectos/difusion/index.html"]);
const HTML_SCRIPT_PATTERN = /(?:<script[^>]*\ssrc|component-url|renderer-url|before-hydration-url)="([^"]+\.js)"/g;
const IMPORT_PATTERN = /(?:\bimport\s*\(?|\bfrom)\s*["'`](\.{1,2}\/[^"'`]+\.js)["'`]/g;

export function budgetFor(pagePath) {
  return INTERACTIVE_PAGES.has(pagePath) ? INTERACTIVE_PAGE_BYTES : STATIC_PAGE_BYTES;
}

export async function collectPageScripts(html, distDir) {
  const pending = Array.from(html.matchAll(HTML_SCRIPT_PATTERN), ([, url]) =>
    path.join(distDir, url.replace(BASE_PATH, "")),
  );
  const seen = new Set();
  while (pending.length > 0) {
    const file = pending.pop();
    if (seen.has(file)) continue;
    seen.add(file);
    const source = await readFile(file, "utf8");
    for (const [, specifier] of source.matchAll(IMPORT_PATTERN)) {
      pending.push(path.resolve(path.dirname(file), specifier));
    }
  }
  return [...seen];
}

async function main() {
  try {
    const entries = await readdir(DIST_DIRECTORY, { recursive: true });
    const pages = entries.filter((entry) => entry.endsWith(".html"));
    if (pages.length === 0) throw new Error("No se encontraron páginas en dist.");
    const failures = [];
    for (const page of pages) {
      const html = await readFile(path.join(DIST_DIRECTORY, page), "utf8");
      const scripts = await collectPageScripts(html, DIST_DIRECTORY);
      const sizes = await Promise.all(scripts.map(async (file) => gzipSync(await readFile(file)).byteLength));
      const total = sizes.reduce((sum, size) => sum + size, 0);
      const limit = budgetFor(page);
      console.log(`${page}: ${total} B gzip (límite ${limit} B).`);
      if (total > limit) failures.push(page);
    }
    if (failures.length > 0) throw new Error(`Superan el presupuesto gzip: ${failures.join(", ")}.`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : "No se pudo medir el JavaScript de primera parte.");
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
