import assert from "node:assert/strict";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const server = await createServer({
  root: fileURLToPath(new URL("..", import.meta.url)),
  configFile: false,
  appType: "custom",
  logLevel: "error",
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
});
after(() => server.close());

const load = (file) => server.ssrLoadModule(`/src/${file}`);
const render = async (file, props) =>
  renderToString(createElement((await load(file)).default, props)).replaceAll("<!-- -->", "");
const frames = Array.from({ length: 6 }, (_, index) => ({ src: `/noise-${index}.webp`, alt: `Imagen ${index}` }));

test("clampStep keeps every step inside the available range", async () => {
  const { clampStep } = await load("lib/demo-steps.ts");
  assert.equal(clampStep(-1, 4), 0);
  assert.equal(clampStep(2, 4), 2);
  assert.equal(clampStep(9, 4), 3);
  assert.equal(clampStep(NaN, 4), 0);
});

test("the RAG trace follows the four stages of LexiTrace", async () => {
  const { ragStages } = await load("lib/demo-steps.ts");
  assert.deepEqual(ragStages.map(({ id }) => id), ["pdf", "chunks", "search", "answer"]);
});

test("the cited fragment passes the threshold and the abstention has no evidence", async () => {
  const { ragQuestions, ragThreshold } = await load("lib/demo-steps.ts");
  const [answered, abstained] = ragQuestions;
  assert.ok(answered.scores[answered.cited] >= ragThreshold);
  assert.equal(abstained.cited, null);
  assert.ok(abstained.scores.every((score) => score < ragThreshold));
});

test("the server renders the RAG trace finished, with both outcomes", async () => {
  const { ragStages, ragFragments, ragQuestions } = await load("lib/demo-steps.ts");
  const html = await render("islands/RagTraceDemo.tsx");
  const text = html.replace(/<[^>]+>/g, "");
  for (const copy of [
    "Simulación con datos de ejemplo",
    ...ragStages.flatMap((stage) => [stage.title, stage.text]),
    ...ragFragments.map((fragment) => fragment.text),
    ...ragQuestions.flatMap((question) => [question.text, question.answer]),
    "Modelo no consultado",
    "Etapa 4 de 4",
  ]) {
    assert.ok(text.includes(copy), copy);
  }
  assert.match(html, /data-stage="answer"/);
  assert.match(html, /data-area="rag"/);
});

test("the server renders the diffusion demo on its last frame", async () => {
  const html = await render("islands/DiffusionDemo.tsx", { frames });
  assert.match(html, /data-area="dl"/);
  assert.match(html, /<input[^>]*type="range"/);
  assert.match(html, /<input[^>]*value="5"/);
  assert.match(html, /aria-valuetext="Momento 6 de 6: [^"]+"/);
  assert.match(html, /<img[^>]*data-active="true"[^>]*alt="Imagen 5"/);
  assert.equal(html.match(/data-active="true"/g).length, 1);
  assert.match(html, /Reproducir/);
  for (const frame of frames) assert.ok(html.includes(frame.src), frame.src);
});
