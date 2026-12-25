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
const blockWith = (markup, tag, text) => {
  const match = blocks(markup, tag).find((block) => textOf(block).includes(text));
  assert.ok(match, `${text} must be rendered`);
  return match;
};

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
  const items = blocks(html.MoreProjects, "li");
  assert.equal(items.length, 7);
  web.moreProjects.forEach(({ url, liveUrl }, index) => {
    assert.deepEqual(linksIn(items[index]), liveUrl ? [url, liveUrl] : [url]);
  });
});

test("team projects say so", () => {
  assert.match(textOf(blockWith(html.CaseStudies, "article", "Difusión desde cero")), /en equipo/i);
  assert.match(textOf(blockWith(html.MoreProjects, "li", "Save a Life")), /en equipo/i);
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
