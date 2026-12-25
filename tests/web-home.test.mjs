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

const linksIn = (markup) => [...markup.matchAll(/<a\b[^>]*\bhref="([^"]*)"/g)].map(([, href]) => href);
const blocks = (markup, tag) => markup.match(new RegExp(`<${tag}\\b[\\s\\S]*?</${tag}>`, "g")) ?? [];
const textOf = (markup) => markup.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const outsideDetails = (markup) => markup.replace(/<details\b[\s\S]*?<\/details>/g, "");
const projectCards = () => [
  ...blocks(html.CaseStudies, "article").map((card, index) => ({ card, project: web.caseStudies[index] })),
  ...blocks(html.MoreProjects, "article").map((card, index) => ({ card, project: web.moreProjects[index] })),
];

before(async () => {
  const config = await getViteConfig({ logLevel: "silent" }, { logLevel: "silent" })({ mode: "test", command: "serve" });
  server = await createServer({ ...config, server: { ...config.server, middlewareMode: true, ws: false, watch: null } });
  const { experimental_AstroContainer } = await server.ssrLoadModule("astro/container");
  const container = await experimental_AstroContainer.create();
  for (const name of ["CaseStudies", "MoreProjects", "Capabilities", "Trajectory", "Contact"]) {
    const { default: component } = await server.ssrLoadModule(`/src/components/home/${name}.astro`);
    html[name] = await container.renderToString(component, { props: { web, baseUrl } });
  }
});

after(() => server?.close());

test("every section exposes its anchor and one h2", () => {
  const anchors = {
    CaseStudies: "proyectos",
    MoreProjects: "mas-proyectos",
    Capabilities: "capacidades",
    Trajectory: "trayectoria",
    Contact: "contacto",
  };
  for (const [name, id] of Object.entries(anchors)) {
    assert.match(html[name], new RegExp(`<section\\b[^>]*\\bid="${id}"`));
    assert.equal(blocks(html[name], "h2").length, 1, name);
  }
});

test("the three case studies link to their page and repository and show a sized image", () => {
  const cases = blocks(html.CaseStudies, "article");
  assert.equal(cases.length, 3);
  web.caseStudies.forEach(({ slug, repoUrl, image }, index) => {
    assert.deepEqual(linksIn(cases[index]), [`${baseUrl}proyectos/${slug}/`, repoUrl]);
    const [img] = cases[index].match(/<img\b[^>]*>/);
    assert.ok(img.includes(`alt="${image.alt}"`));
    assert.match(img, /\bwidth="\d+"/);
    assert.match(img, /\bheight="\d+"/);
    assert.match(img, /\bsrcset="[^"]+"/);
    assert.match(img, new RegExp(`view-transition-name:\\s*case-${slug}\\b`));
  });
});

test("the seven additional projects link to their repository and available demos", () => {
  const cards = blocks(html.MoreProjects, "article");
  assert.equal(cards.length, 7);
  web.moreProjects.forEach(({ url, liveUrl }, index) => {
    assert.deepEqual(linksIn(cards[index]), liveUrl ? [url, liveUrl] : [url]);
  });
});

test("every project card shows its name, image, tagline, stack and links while closed", () => {
  const cards = projectCards();
  assert.equal(cards.length, 10);
  for (const { card, project } of cards) {
    const visible = outsideDetails(card);
    assert.match(card, new RegExp(`^<article\\b[^>]*\\bdata-area="${project.area}"[^>]*\\bdata-reveal`), project.name);
    assert.equal(textOf(blocks(visible, "h3")[0]), project.name);
    assert.ok(textOf(visible).includes(project.tagline), project.tagline);

    const [img] = visible.match(/<img\b[^>]*>/);
    assert.ok(img.includes(`alt="${project.image.alt}"`), project.name);
    for (const attribute of [/\bwidth="\d+"/, /\bheight="\d+"/, /\bsrcset="[^"]+"/, /\bsizes="[^"]+"/]) {
      assert.match(img, attribute, project.name);
    }

    const [stack] = visible.match(/<ul\b[^>]*class="tech-stack"[\s\S]*?<\/ul>/);
    assert.deepEqual(blocks(stack, "li").map(textOf), project.stack);

    assert.deepEqual(linksIn(visible), linksIn(card));
    for (const [link] of visible.matchAll(/<a\b[^>]*>/g)) {
      assert.match(link, new RegExp(`aria-label="[^"]*${project.name}`));
    }
  }
});

test("every project card explains itself in a closed native disclosure named after the project", () => {
  for (const { card, project } of projectCards()) {
    const details = blocks(card, "details");
    assert.equal(details.length, 1, project.name);
    assert.doesNotMatch(details[0], /^<details\b[^>]*\sopen\b/);
    assert.doesNotMatch(card, /<(script|button)\b|\shidden\b/);

    const [summary] = blocks(details[0], "summary");
    assert.doesNotMatch(summary, /<h\d/);
    assert.match(textOf(summary), /^Cómo funciona/);
    assert.ok(textOf(summary).includes(project.name));

    const explanations = project.summary ? [project.summary] : [project.problem, project.solution, project.result];
    for (const explanation of explanations) {
      assert.ok(textOf(details[0]).includes(explanation), explanation);
      assert.ok(!textOf(outsideDetails(card)).includes(explanation), explanation);
    }
  }
});

test("team projects, and only those, say so while closed", () => {
  const team = projectCards().filter(({ card }) => textOf(outsideDetails(card)).includes("En equipo"));
  assert.deepEqual(team.map(({ project }) => project.name), ["Difusión desde cero", "Save a Life", "Operación Tigre"]);
});

test("each capability has an anchor and links to its evidence", () => {
  const areas = blocks(html.Capabilities, "article");
  assert.equal(areas.length, 4);
  web.capabilities.forEach(({ area, evidence }, index) => {
    assert.match(areas[index], new RegExp(`\\bid="capacidad-${area}"`));
    assert.deepEqual(
      linksIn(areas[index]),
      evidence.map(({ href }) => (href.startsWith("https://") ? href : baseUrl + href)),
    );
  });
});

test("the trajectory presents practice, education and every certificate", () => {
  const text = textOf(html.Trajectory);
  assert.match(text, /Experiencia práctica/);
  assert.doesNotMatch(text, /experiencia (laboral|profesional)/i);
  assert.ok(text.includes(profile.education.degree));
  for (const { name } of web.certificates) assert.ok(text.includes(name), name);
});

test("contact offers email, CV and profiles", () => {
  const links = linksIn(html.Contact);
  for (const href of [`mailto:${web.contact.email}`, baseUrl + web.contact.cv, profile.links.github, profile.links.linkedin]) {
    assert.ok(links.includes(href), href);
  }
  assert.match(html.Contact, /<a\b[^>]*cv-diego-roman\.pdf"[^>]*\bdownload\b/);
  assert.match(textOf(html.Contact), /\d+ repositorios públicos/);
});

test("no section shows star or follower counters", () => {
  assert.doesNotMatch(textOf(Object.values(html).join(" ")), /estrellas?|stars?\b|seguidores|followers/i);
});
