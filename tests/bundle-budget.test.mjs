import assert from "node:assert/strict";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { budgetFor, collectPageScripts } from "../scripts/check-bundle-budget.mjs";

test("only the interactive case pages get the React budget", () => {
  assert.equal(budgetFor("index.html"), 35 * 1024);
  assert.equal(budgetFor("proyectos/studyai/index.html"), 35 * 1024);
  assert.equal(budgetFor("proyectos/lexitrace/index.html"), 100 * 1024);
  assert.equal(budgetFor("proyectos/difusion/index.html"), 100 * 1024);
});

test("page scripts include islands and shared imports exactly once", async (t) => {
  const dist = await mkdtemp(path.join(tmpdir(), "budget-"));
  t.after(() => rm(dist, { recursive: true }));
  await mkdir(path.join(dist, "_astro"));
  await writeFile(path.join(dist, "_astro/site.js"), 'import{a}from"./shared.js";a()');
  await writeFile(path.join(dist, "_astro/demo.js"), 'import"./shared.js";export default 1');
  await writeFile(path.join(dist, "_astro/client.js"), 'const l=()=>import("./lazy.js");export{l}');
  await writeFile(path.join(dist, "_astro/shared.js"), "export const a=()=>{}");
  await writeFile(path.join(dist, "_astro/lazy.js"), "export{}");
  await writeFile(path.join(dist, "_astro/unused.js"), "export{}");
  const html =
    '<script type="module" src="/DiegoRomanP/_astro/site.js"></script>' +
    '<astro-island component-url="/DiegoRomanP/_astro/demo.js" renderer-url="/DiegoRomanP/_astro/client.js"></astro-island>';

  const scripts = await collectPageScripts(html, dist);

  assert.deepEqual(
    scripts.map((file) => path.basename(file)).sort(),
    ["client.js", "demo.js", "lazy.js", "shared.js", "site.js"],
  );
});
