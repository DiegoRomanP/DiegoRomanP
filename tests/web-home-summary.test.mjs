import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test, { after, before } from "node:test";
import { getViteConfig } from "astro/config";
import { createServer } from "vite";

const baseUrl = "/DiegoRomanP/";
const profile = JSON.parse(await readFile(new URL("../data/profile.json", import.meta.url), "utf8"));
const { web } = profile;
const html = {};
let server;

const blocks = (markup, tag) => markup.match(new RegExp(`<${tag}\\b[\\s\\S]*?</${tag}>`, "g")) ?? [];
const textOf = (markup) => markup.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const withoutDetails = (markup) => markup.replace(/<details\b[\s\S]*?<\/details>/g, " ");
const summaryOf = (details) => textOf(blocks(details, "summary")[0]).replace(" :", ":");
const visibleWords = (markup) =>
  textOf(
    withoutDetails(markup)
      .replace(/<ul class="tech-stack"[\s\S]*?<\/ul>/g, " ")
      .replace(/<span class="visually-hidden"[\s\S]*?<\/span>/g, " "),
  )
    .split(" ")
    .filter((word) => /[\p{L}\p{N}]/u.test(word));

before(async () => {
  const config = await getViteConfig({ logLevel: "silent" }, { logLevel: "silent" })({ mode: "test", command: "serve" });
  server = await createServer({ ...config, server: { ...config.server, middlewareMode: true, ws: false, watch: null } });
  const { experimental_AstroContainer } = await server.ssrLoadModule("astro/container");
  const container = await experimental_AstroContainer.create();
  for (const name of ["HomeHero", "home/Capabilities", "home/Trajectory", "home/Contact"]) {
    const { default: component } = await server.ssrLoadModule(`/src/components/${name}.astro`);
    html[name.replace("home/", "")] = await container.renderToString(component, {
      props: { name: profile.name, web, baseUrl },
    });
  }
});

after(() => server?.close());

test("each capability shows its stack and evidence and folds its summary", () => {
  const areas = blocks(html.Capabilities, "article");
  assert.equal(areas.length, web.capabilities.length);
  web.capabilities.forEach(({ area, title, summary, stack, evidence }, index) => {
    const markup = areas[index];
    const visible = withoutDetails(markup);
    const details = blocks(markup, "details");
    assert.match(markup, new RegExp(`<article\\b[^>]*\\bdata-area="${area}"[^>]*>\\s*<div data-reveal`));
    assert.match(visible, /<ul class="tech-stack"/);
    for (const text of [title, ...stack, ...evidence.map(({ label }) => label)]) {
      assert.ok(textOf(visible).includes(text), text);
    }
    assert.ok(!textOf(visible).includes(summary), title);
    assert.equal(details.length, 1);
    assert.ok(textOf(details[0]).includes(summary), title);
    assert.equal(summaryOf(details[0]), `Detalles: ${title}`);
  });
});

test("education and experience titles stay visible while their detail is folded", () => {
  const visible = textOf(withoutDetails(html.Trajectory));
  const details = blocks(html.Trajectory, "details");
  for (const text of [profile.education.degree, profile.education.institution, "Experiencia práctica", "Certificados"]) {
    assert.ok(visible.includes(text), text);
  }
  web.practice.forEach(({ title, period, summary }, index) => {
    assert.ok(visible.includes(`${period} ${title}`), title);
    assert.ok(!visible.includes(summary), title);
    assert.equal(summaryOf(details[index]), `Detalles: ${title}`);
    assert.ok(textOf(details[index]).includes(summary), title);
  });
});

test("every certificate is folded under a single counted summary", () => {
  const details = blocks(html.Trajectory, "details").filter((block) => summaryOf(block).includes("certificados"));
  assert.equal(details.length, 1);
  assert.equal(summaryOf(details[0]), `${web.certificates.length} certificados: Anthropic, Oracle, DataCamp y más`);
  assert.equal(blocks(details[0], "li").length, web.certificates.length);
  for (const { name } of web.certificates) assert.ok(textOf(details[0]).includes(name), name);
});

test("every trajectory block takes part in the scroll reveal", () => {
  assert.equal(html.Trajectory.match(/\bdata-reveal\b/g)?.length, 3);
});

test("the hero keeps the name, studies, tracks, actions and area links", () => {
  const text = textOf(html.HomeHero);
  for (const phrase of [profile.name, "Ciencia de la Computación", "AI Engineering", "Software Engineering"]) {
    assert.ok(text.includes(phrase), phrase);
  }
  const hrefs = ["#proyectos", baseUrl + web.contact.cv, "#contacto", ...web.capabilities.map(({ area }) => `#capacidad-${area}`)];
  for (const href of hrefs) assert.ok(html.HomeHero.includes(`href="${href}"`), href);
});

test("no disclosure starts open", () => {
  assert.doesNotMatch(Object.values(html).join(" "), /<details\b[^>]*\bopen\b/);
});

test("the hero, capabilities, trajectory and contact read in 140 words or fewer", () => {
  const words = Object.values(html).flatMap(visibleWords);
  assert.ok(words.length <= 140, `${words.length} words`);
});

test("anchor targets are never the element that moves on scroll", () => {
  for (const markup of Object.values(html)) assert.doesNotMatch(markup, /<[^>]*(?:\bid="[^>]*data-reveal|data-reveal[^>]*\bid=")/);
});
