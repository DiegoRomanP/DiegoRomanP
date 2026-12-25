import assert from "node:assert/strict";
import { access, mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import test, { after, before } from "node:test";
import { fileURLToPath } from "node:url";
import { build } from "astro";

const root = fileURLToPath(new URL("..", import.meta.url));
const base = "/DiegoRomanP/";
const { web } = JSON.parse(await readFile(join(root, "data/profile.json"), "utf8"));
const pages = new Map();
let outDir;

const textOf = (html) => html.replace(/<(script|style)\b.*?<\/\1>/gs, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const hrefs = (html) => [...html.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)].map(([, href]) => href);
const mainOf = (html) => html.match(/<main\b.*<\/main>/s)[0];

before(async () => {
  outDir = await mkdtemp(join(root, "node_modules", ".case-pages-"));
  await build({ root, outDir, logLevel: "error" });
  for (const { slug } of web.caseStudies) {
    pages.set(slug, await readFile(join(outDir, "proyectos", slug, "index.html"), "utf8"));
  }
});

after(() => rm(outDir, { recursive: true, force: true }));

test("there is exactly one page per case study, each with a single h1", async () => {
  assert.deepEqual((await readdir(join(outDir, "proyectos"))).sort(), ["difusion", "lexitrace", "studyai"]);
  for (const { slug, name } of web.caseStudies) {
    const headings = [...pages.get(slug).matchAll(/<h1\b[^>]*>(.*?)<\/h1>/gs)];
    assert.equal(headings.length, 1, slug);
    assert.equal(textOf(headings[0][1]).trim(), name);
    assert.ok(pages.get(slug).includes(`<title>${name} · Diego Román</title>`), slug);
  }
});

test("each case tells the whole story in order", () => {
  for (const study of web.caseStudies) {
    const text = textOf(mainOf(pages.get(study.slug)));
    const story = [
      study.tagline,
      ...study.stack,
      study.problem,
      study.solution,
      ...study.decisions.flatMap(({ title, reason }) => [title, reason]),
      study.result,
      study.limits,
    ];
    let position = 0;
    for (const part of story) {
      const found = text.indexOf(part, position);
      assert.notEqual(found, -1, `${study.slug}: ${part}`);
      position = found + part.length;
    }
    const sections = [...mainOf(pages.get(study.slug)).matchAll(/<h2\b[^>]*>(.*?)<\/h2>/gs)].map(([, title]) => title.trim());
    assert.deepEqual(sections, ["Problema", "Solución", "Decisiones", "Resultado", "Límites"]);
  }
});

test("the stack stays visible in the header next to the tagline", () => {
  for (const { slug, tagline, stack } of web.caseStudies) {
    const main = mainOf(pages.get(slug));
    const [header] = main.match(/<header\b.*?<\/header>/s);
    assert.ok(header.includes(tagline), slug);
    assert.doesNotMatch(header, /<details\b/);
    assert.equal(main.match(/<ul class="tech-stack"/g).length, 1, slug);
    const [, list] = header.match(/<ul class="tech-stack"[^>]*>(.*?)<\/ul>/s);
    assert.deepEqual([...list.matchAll(/<span\b[^>]*>(.*?)<\/span>/gs)].map(([, name]) => name), stack);
    assert.match(list, /<svg\b[^>]*aria-hidden="true"/);
  }
});

test("each decision shows its title and folds its reason", () => {
  for (const { slug, decisions } of web.caseStudies) {
    const [list] = mainOf(pages.get(slug)).match(/<ol class="case-decisions".*?<\/ol>/s);
    const folds = [...list.matchAll(/<details\b([^>]*)>\s*<summary\b[^>]*>(.*?)<\/summary>(.*?)<\/details>/gs)];
    assert.deepEqual(
      folds.map(([, , title, reason]) => ({ title: textOf(title).trim(), reason: textOf(reason).trim() })),
      decisions,
    );
    for (const [, attributes] of folds) assert.doesNotMatch(attributes, /\bopen\b/);
    assert.doesNotMatch(list, /<h[1-6]\b/);
  }
});

test("each case links to its repository, the next case, the home page and contact", () => {
  web.caseStudies.forEach(({ slug, repoUrl }, index) => {
    const next = web.caseStudies[(index + 1) % web.caseStudies.length].slug;
    const links = hrefs(mainOf(pages.get(slug)));
    for (const href of [repoUrl, `${base}proyectos/${next}/`, base, `${base}#proyectos`, `${base}#contacto`]) {
      assert.ok(links.includes(href), `${slug}: ${href}`);
    }
  });
});

test("team work is credited only where it applies", () => {
  for (const { slug, team } of web.caseStudies) {
    assert.equal(/en equipo/.test(textOf(mainOf(pages.get(slug)))), team !== null, slug);
  }
});

test("the main image is prioritized, sized, described and served locally", async () => {
  for (const { slug, image } of web.caseStudies) {
    const [main] = mainOf(pages.get(slug)).match(/<img\b[^>]*>/);
    assert.ok(main.includes(`alt="${image.alt}"`), slug);
    assert.match(main, /fetchpriority="high"/);
    assert.match(main, /\bwidth="\d+"/);
    assert.match(main, /\bheight="\d+"/);
    assert.ok(main.includes(`view-transition-name: case-${slug}`), slug);
    const [, src] = main.match(/\bsrc="([^"]+)"/);
    assert.ok(src.startsWith(base), src);
    await access(join(outDir, src.slice(base.length)));
  }
});

test("an unused demo slot leaves nothing behind", () => {
  assert.match(pages.get("studyai"), /<div class="case-demo[^>]*><\/div>/);
});

test("LexiTrace and Difusión mount their demo and StudyAI ships no island", () => {
  assert.match(pages.get("lexitrace"), /<astro-island\b.*Simulación con datos de ejemplo/s);
  assert.match(pages.get("difusion"), /<astro-island\b.*Del ruido a un rostro/s);
  assert.doesNotMatch(pages.get("studyai"), /<astro-island\b/);
});

test("the home image and the case header share one view transition name", async () => {
  const home = await readFile(join(outDir, "index.html"), "utf8");
  for (const { slug } of web.caseStudies) {
    for (const html of [home, pages.get(slug)]) {
      assert.equal(html.split(`view-transition-name: case-${slug}`).length, 2, slug);
    }
  }
});

test("Diego speaks in first person when inviting contact", () => {
  for (const html of pages.values()) assert.match(textOf(html), /Escríbeme/);
});

test("page styles win over base styles whatever the stylesheet order", async () => {
  const files = (await readdir(join(outDir, "_astro"))).filter((file) => file.startsWith("BaseLayout") && file.endsWith(".css"));
  assert.equal(files.length, 1);
  const css = await readFile(join(outDir, "_astro", files[0]), "utf8");
  assert.ok(css.indexOf("@layer base{") !== -1 && css.indexOf("@layer base{") < css.indexOf(".button{"));
});

test("the compiled scroll animations keep a duration", async () => {
  const [file] = (await readdir(join(outDir, "_astro"))).filter((name) => name.startsWith("BaseLayout") && name.endsWith(".css"));
  const css = await readFile(join(outDir, "_astro", file), "utf8");
  const [, rule] = css.match(/\[data-reveal\]\{([^}]*)\}/);
  assert.match(rule, /reveal/);
  assert.match(rule, /leave/);
  assert.doesNotMatch(rule, /(?<![\d.])0s,0s;animation-timing|animation-duration:0s/);
  assert.doesNotMatch(css, /animation:[^;}]*(?:view|scroll)\(/);
});
