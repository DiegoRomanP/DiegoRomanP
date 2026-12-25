import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test, { after, before } from "node:test";
import { getViteConfig } from "astro/config";
import { createServer } from "vite";

const { web } = JSON.parse(await readFile(new URL("../data/profile.json", import.meta.url), "utf8"));
const WITHOUT_ICON = ["ChromaDB", "DDPM/DDIM", "Pygame", "SDEdit", "XGBoost"];
let server;
let techIcon;
let render;

before(async () => {
  const config = await getViteConfig({ logLevel: "silent" }, { logLevel: "silent" })({ mode: "test", command: "serve" });
  server = await createServer({ ...config, server: { ...config.server, middlewareMode: true, ws: false, watch: null } });
  ({ techIcon } = await server.ssrLoadModule("/src/lib/tech-icons.ts"));
  const { experimental_AstroContainer } = await server.ssrLoadModule("astro/container");
  const container = await experimental_AstroContainer.create();
  const { default: TechStack } = await server.ssrLoadModule("/src/components/TechStack.astro");
  render = (items) => container.renderToString(TechStack, { props: { items, label: "Tecnologías" } });
});

after(() => server?.close());

const stacks = [...web.caseStudies, ...web.moreProjects, ...web.capabilities].map(({ stack }) => stack);

test("only brands missing from the icon set lack an icon", () => {
  assert.match(techIcon("FastAPI").path, /^M/i);
  assert.match(techIcon("React").path, /^M/i);
  assert.equal(techIcon("SDEdit"), undefined);
  const missing = [...new Set(stacks.flat())].filter((name) => !techIcon(name)).sort();
  assert.deepEqual(missing, WITHOUT_ICON);
});

test("every technology is written next to its decorative icon", async () => {
  for (const stack of stacks) {
    const html = await render(stack);
    for (const name of stack) assert.ok(html.includes(`<span>${name}</span>`), name);
    const icons = html.match(/<svg\b[^>]*>/g) ?? [];
    assert.equal(icons.length, stack.filter((name) => techIcon(name)).length);
    for (const icon of icons) assert.match(icon, /aria-hidden="true"/);
  }
});

test("a technology without icon shows only its name", async () => {
  assert.doesNotMatch(await render(["SDEdit"]), /<svg/);
});
