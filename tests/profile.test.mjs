import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { validateProfileData } from "../scripts/check-profile-data.mjs";
import { validateReadmeMarkdown } from "../scripts/markdown-safety.mjs";
import { renderReadme } from "../scripts/render-readme.mjs";
import * as githubStats from "../scripts/github-stats.mjs";

const { renderLanguageChart, validateSnapshot } = githubStats;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(ROOT, relativePath), "utf8"));
}

function cssVariables(block) {
  return Object.fromEntries(
    [...block.matchAll(/--([a-z-]+):\s*(#[\da-f]{6})/gi)].map(([, name, value]) => [name, value]),
  );
}

function contrastRatio(firstColor, secondColor) {
  const luminance = (color) => {
    const channels = [1, 3, 5].map((offset) => Number.parseInt(color.slice(offset, offset + 2), 16) / 255);
    const linear = channels.map((channel) =>
      channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4,
    );
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  const first = luminance(firstColor);
  const second = luminance(secondColor);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}

test("the profile facts are complete, approved and free of private contact data", async () => {
  const profile = await readJson("data/profile.json");
  const stats = await readJson("data/github-stats.json");
  assert.equal(validateProfileData(profile, stats), true);
  assert.deepEqual(profile.projects.map(({ id }) => id), [
    "lexitrace",
    "studyai",
    "contextia",
    "give-me-some-credit",
  ]);
  assert.equal(profile.links.github, "https://github.com/DiegoRomanP");
  assert.match(profile.intro, /Universidad Nacional de Ingeniería \(UNI\) desde 2022/);
  assert.match(profile.education.languages[1].level, /C1/);
  assert.doesNotMatch(
    JSON.stringify(profile).replace(profile.web.contact.email, ""),
    /main_fullstack_ia|@|\+\d{6,}/i,
  );
  assert.ok(profile.readmeShowcase, "data/profile.json must include readmeShowcase");
  assert.equal(profile.readmeShowcase.pillars.length, 3);
  assert.equal(profile.readmeShowcase.featuredProjects.length, 6);
  assert.equal(profile.readmeShowcase.ecosystemProjects.length, 3);
  assert.ok(profile.readmeShowcase.stackBadgeGroups.length >= 3);

  assert.throws(
    () => validateProfileData({ ...profile, readmeShowcase: null }, stats),
    /readmeShowcase/,
  );
  assert.throws(
    () =>
      validateProfileData(
        {
          ...profile,
          readmeShowcase: {
            ...profile.readmeShowcase,
            hero: { ...profile.readmeShowcase.hero, lead: "TODO completar después" },
          },
        },
        stats,
      ),
    /placeholder|provisional|TODO/i,
  );
  assert.throws(
    () =>
      validateProfileData(
        {
          ...profile,
          readmeShowcase: {
            ...profile.readmeShowcase,
            featuredProjects: profile.readmeShowcase.featuredProjects.map((project, index) =>
              index === 0 ? { ...project, url: "http://example.com/unsafe" } : project,
            ),
          },
        },
        stats,
      ),
    /HTTPS|GitHub/i,
  );
});

test("the local language chart and telemetry SVGs are regenerated from the same validated public snapshot", async () => {
  const stats = validateSnapshot(await readJson("data/github-stats.json"));
  const svg = await readFile(path.join(ROOT, "public/assets/github-languages.svg"), "utf8");
  assert.equal(svg, renderLanguageChart(stats));

  assert.equal(typeof githubStats.renderTelemetryCard, "function");
  const telemetryDark = await readFile(path.join(ROOT, "public/assets/github-telemetry-dark.svg"), "utf8");
  const telemetryLight = await readFile(path.join(ROOT, "public/assets/github-telemetry-light.svg"), "utf8");
  assert.equal(telemetryDark, githubStats.renderTelemetryCard(stats, "dark"));
  assert.equal(telemetryLight, githubStats.renderTelemetryCard(stats, "light"));

  for (const heroPath of ["public/assets/profile-hero-dark.svg", "public/assets/profile-hero-light.svg"]) {
    const heroSvg = await readFile(path.join(ROOT, heroPath), "utf8");
    assert.match(heroSvg, /width="920"\s+height="280"\s+viewBox="0 0 920 280"/);
  }
});

test("the generated README is GFM with allowlisted HTML, Spanish, synchronized and accessible", async () => {
  const profile = await readJson("data/profile.json");
  const stats = validateSnapshot(await readJson("data/github-stats.json"));
  const readme = await readFile(path.join(ROOT, "README.md"), "utf8");

  assert.equal(readme, renderReadme(profile, stats));
  assert.equal((readme.match(/^#\s/gm) ?? []).length, 1);
  assert.match(readme, /<div align="center">/);
  assert.match(readme, /<picture>[\s\S]*profile-hero-dark\.svg[\s\S]*profile-hero-light\.svg[\s\S]*<\/picture>/);
  assert.match(
    readme,
    /<picture>[\s\S]*github-telemetry-dark\.svg[\s\S]*github-telemetry-light\.svg[\s\S]*<\/picture>/,
  );
  assert.match(readme, /https:\/\/img\.shields\.io\/badge\//);
  assert.match(readme, /01 · IA Aplicada &amp; RAG Trazable/);
  assert.match(readme, /02 · Productos Full Stack con Restricciones Reales/);
  assert.match(readme, /03 · Deep Learning &amp; Gráficos desde Cero/);

  const requiredProjectUrls = [
    "https://github.com/DiegoRomanP/Jaqaru-Education-System",
    "https://github.com/DiegoRomanP/StudyAI",
    "https://github.com/DiegoRomanP/Safe-a-Life",
    "https://safe-a-life-frontend.vercel.app",
    "https://github.com/DiegoRomanP/lexitrace-legal-evidence-rag",
    "https://github.com/DiegoRomanP/Difusion-Y-SDEdit",
    "https://github.com/DiegoRomanP/Game-Jam-3Personas-hacen-un-Tigre",
    "https://github.com/DiegoRomanP/legalhub-pe",
    "https://github.com/DiegoRomanP/context-ia-obsidian",
    "https://github.com/DiegoRomanP/context-ia-obsidian/releases/tag/v0.1.0",
    "https://github.com/DiegoRomanP/Give-me-some-Credit",
  ];
  for (const url of requiredProjectUrls) {
    assert.ok(readme.includes(`href="${url}"`), `README must link to ${url}`);
  }

  for (const snippet of [
    "Jaqaru Aprende",
    "StudyAI",
    "Save a Life",
    "LexiTrace",
    "FID 10.10",
    "KID 0.0039",
    "Operación Tigre",
    "OpenGL 3.3",
    "GLSL 330",
    "LegalHub PE",
    "Context IA Obsidian",
    "Give me some Credit",
  ]) {
    assert.ok(readme.includes(snippet), `README must include ${snippet}`);
  }

  assert.match(readme, /<details>[\s\S]*<summary>[\s\S]*lexitrace-flow-mobile\.svg[\s\S]*<\/details>/);
  assert.match(readme, new RegExp(`${stats.generatedAt.slice(0, 10)} \\d{2}:\\d{2} UTC`));
  assert.ok(readme.includes(String(stats.metrics.publicOwnedRepositories)));
  assert.ok(readme.includes(String(stats.metrics.stars)));
  assert.ok(readme.includes(String(stats.metrics.followers)));
  assert.match(readme, /no representa bytes de código ni nivel de dominio/i);
  assert.match(readme, /Ciencia de la Computación.*Universidad Nacional de Ingeniería/s);
  assert.match(readme, /Diplomado en Ciencia de Datos Avanzada/);
  assert.match(readme, /AI Foundations Associate/);
  assert.match(readme, /Claude Code in Action/);
  assert.match(readme, /Claude Code 101/);
  assert.match(readme, /formación en ICPNA/);
  assert.doesNotMatch(readme, /github-readme-stats|komarev|visitor.?count|contribution.?graph/i);
  assert.doesNotMatch(readme, /main_fullstack_ia|GITHUB_TOKEN|Bearer\s/i);
  assert.doesNotMatch(readme, /<[A-Za-z][^>]*\s(?:style|class|on[a-z]+)\s*=/i);
  assert.doesNotMatch(readme, /<!--|<\s*\/?\s*(?:script|iframe|style|object|embed|svg|form|input)\b/i);

  const tableCells = [...readme.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(([, content]) => content);
  assert.ok(tableCells.length >= 9, "README must render Bento tables");
  for (const cell of tableCells) {
    assert.doesNotMatch(cell, /\*\*[^*\n]+\*\*/, `Unparsed bold Markdown inside HTML cell: ${cell}`);
    assert.doesNotMatch(cell, /!?\[[^\]]+\]\([^)]+\)/, `Unparsed Markdown link inside HTML cell: ${cell}`);
  }

  const localAssets = [
    ...[...readme.matchAll(/\b(?:src|srcset)="(public\/assets\/[^"]+)"/g)].map(([, asset]) => asset),
  ];
  assert.ok(localAssets.includes("public/assets/profile-hero-dark.svg"));
  assert.ok(localAssets.includes("public/assets/profile-hero-light.svg"));
  assert.ok(localAssets.includes("public/assets/github-telemetry-dark.svg"));
  assert.ok(localAssets.includes("public/assets/github-telemetry-light.svg"));
  assert.ok(localAssets.includes("public/assets/lexitrace-flow-mobile.svg"));
  for (const relativePath of new Set(localAssets)) {
    await assert.doesNotReject(readFile(path.join(ROOT, relativePath)));
  }

  const imgTags = [...readme.matchAll(/<img\b[^>]*>/gi)].map(([tag]) => tag);
  assert.ok(imgTags.length >= 8);
  for (const tag of imgTags) {
    const altMatch = tag.match(/\balt="([^"]+)"/i);
    assert.ok(altMatch && altMatch[1].trim(), `img tag must have non-empty alt: ${tag}`);
  }
});

test("GFM and sanitized HTML guard allows safe GitHub markup and rejects unsafe tags, attributes and URLs", () => {
  assert.equal(validateReadmeMarkdown("JavaScript: 1"), "JavaScript: 1");
  assert.equal(validateReadmeMarkdown("PWA offline-first (< 15 kB) y (<15 kB)"), "PWA offline-first (< 15 kB) y (<15 kB)");
  assert.equal(
    validateReadmeMarkdown("[Perfil](https://github.com/DiegoRomanP) · ![Marca](public/assets/favicon.svg)"),
    "[Perfil](https://github.com/DiegoRomanP) · ![Marca](public/assets/favicon.svg)",
  );
  assert.equal(
    validateReadmeMarkdown("[Perfil][github]\n\n[github]: https://github.com/DiegoRomanP"),
    "[Perfil][github]\n\n[github]: https://github.com/DiegoRomanP",
  );
  assert.equal(
    validateReadmeMarkdown("[Perfil](<https://github.com/DiegoRomanP>)"),
    "[Perfil](<https://github.com/DiegoRomanP>)",
  );

  const validGfmHtml = [
    '<div align="center">',
    '  <picture>',
    '    <source media="(prefers-color-scheme: dark)" srcset="public/assets/profile-hero-dark.svg" />',
    '    <source media="(prefers-color-scheme: light)" srcset="public/assets/profile-hero-light.svg" />',
    '    <img src="public/assets/profile-hero-light.svg" alt="Hero" width="920" height="280" />',
    '  </picture>',
    '  <p><a href="https://diegoromanp.github.io/DiegoRomanP/"><img src="https://img.shields.io/badge/Portafolio-Web-0F766E?style=for-the-badge&amp;logo=astro&amp;logoColor=white" alt="Portafolio" /></a></p>',
    '</div>',
    '<table><thead><tr><th colspan="2">Proyectos</th></tr></thead><tbody><tr><td width="50%" valign="top"><strong>LexiTrace</strong><br /><em>RAG</em> · <code>Qdrant</code> · <sup>1</sup><sub>a</sub></td><td width="50%" valign="top">OK</td></tr></tbody></table>',
    '<hr />',
    '<details><summary>Detalle</summary><p>Contenido</p></details>',
  ].join("\n");
  assert.equal(validateReadmeMarkdown(validGfmHtml), validGfmHtml);

  const unsafeInputs = [
    "[x](javascript:alert(1))",
    "![x](javascript:alert(1))",
    "[x](<JaVaScRiPt:alert(1)>)",
    "[x](java\nscript:alert(1))",
    "[x](java\\:script:alert(1))",
    "![x](javascript&#58;alert(1))",
    "[x](javascript%3Aalert(1))",
    "[x][bad]\n\n[bad]: javascript:alert(1)",
    "![x](public/assets/../private.svg)",
    '<a href="javascript:alert(1)">x</a>',
    '<a href="javascript&#58;alert(1)">x</a>',
    '<a href="vbscript:msgbox(1)">x</a>',
    '<a href="http://example.com">x</a>',
    '<a href="https://user:pass@example.com">x</a>',
    '<img src="javascript:alert(1)" alt="x" />',
    '<img src="data:image/svg+xml,<svg/>" alt="x" />',
    '<img src="public/assets/../secret.svg" alt="x" />',
    '<img src="public/assets/profile-hero-light.svg" />',
    '<img src="public/assets/profile-hero-light.svg" alt="   " />',
    '<source srcset="javascript:alert(1)" />',
    '<source srcset="data:image/svg+xml,abc" />',
    '<source srcset="public/assets/../secret.svg" />',
    "<script>alert(1)</script>",
    "<style>body{display:none}</style>",
    '<iframe src="https://example.com"></iframe>',
    "<svg></svg>",
    "<object></object>",
    "<embed />",
    "<form></form>",
    "<input />",
    '<link href="https://example.com" />',
    "<meta />",
    "<span>unknown</span>",
    "<!-- secret comment -->",
    '<div onclick="alert(1)">x</div>',
    '<div style="color:red">x</div>',
    '<div class="evil">x</div>',
    "<div>unclosed",
    "<div><p>mismatched</div></p>",
  ];
  for (const unsafe of unsafeInputs) {
    assert.throws(() => validateReadmeMarkdown(unsafe), undefined, unsafe);
  }
});

test("Astro uses one shared profile, static Pages base, system theme and reduced-motion support", async () => {
  const page = await readFile(path.join(ROOT, "src/pages/index.astro"), "utf8");
  const preview = await readFile(path.join(ROOT, "src/pages/landing-preview.astro"), "utf8");
  const hero = await readFile(path.join(ROOT, "src/components/ExhibitionHero.astro"), "utf8");
  const pillarsBand = await readFile(path.join(ROOT, "src/components/PillarsBand.astro"), "utf8");
  const projectsGallery = await readFile(path.join(ROOT, "src/components/ProjectsGallery.astro"), "utf8");
  const pluginsShowcase = await readFile(path.join(ROOT, "src/components/PluginsShowcase.astro"), "utf8");
  const telemetryRoom = await readFile(path.join(ROOT, "src/components/TelemetryRoom.astro"), "utf8");
  const stackMatrix = await readFile(path.join(ROOT, "src/components/StackMatrix.astro"), "utf8");
  const credentialsRoom = await readFile(path.join(ROOT, "src/components/CredentialsRoom.astro"), "utf8");
  const siteFooter = await readFile(path.join(ROOT, "src/components/SiteFooter.astro"), "utf8");
  const config = await readFile(path.join(ROOT, "astro.config.mjs"), "utf8");
  const css = await readFile(path.join(ROOT, "src/styles/exhibition.css"), "utf8");
  const script = await readFile(path.join(ROOT, "src/scripts/site.ts"), "utf8");

  assert.match(page, /import profile from ["']\.\.\/\.\.\/data\/profile\.json["']/);
  assert.match(page, /import stats from ["']\.\.\/\.\.\/data\/github-stats\.json["']/);
  assert.match(page, /import ["']\.\.\/styles\/exhibition\.css["']/);
  assert.doesNotMatch(page, /styles\/(?:global|portfolio)\.css/);
  for (const componentName of [
    "ExhibitionHero",
    "PillarsBand",
    "ProjectsGallery",
    "PluginsShowcase",
    "TelemetryRoom",
    "StackMatrix",
    "CredentialsRoom",
    "SiteFooter",
  ]) {
    assert.match(page, new RegExp(`import ${componentName} from ["']\\.\\.\\/components\\/${componentName}\\.astro["']`));
    assert.match(page, new RegExp(`<${componentName}\\b`));
  }

  const allHomeSources = [
    page,
    hero,
    pillarsBand,
    projectsGallery,
    pluginsShowcase,
    telemetryRoom,
    stackMatrix,
    credentialsRoom,
    siteFooter,
  ].join("\n");
  assert.equal((allHomeSources.match(/<h1\b/g) ?? []).length, 1);
  assert.equal((hero.match(/<h1\b/g) ?? []).length, 1);
  assert.match(page, /<html lang="es"[^>]*class="portfolio-home"/);
  assert.match(page, /href=\{`\$\{baseUrl\}assets\/fonts\/inria-serif-400-latin\.woff2`\}/);
  assert.match(page, /href=\{`\$\{baseUrl\}assets\/fonts\/gothic-a1-400-latin\.woff2`\}/);
  assert.match(page, /class="skip-link" href="#contenido"/);
  assert.doesNotMatch(preview, /exhibition\.css|portfolio-home/);
  assert.doesNotMatch(allHomeSources, /img\.shields\.io/i);

  assert.match(hero, /data-theme-controls/);
  assert.match(hero, /assets\/plates\/monolith-mesh\.png/);
  for (const fragment of ["#inicio", "#proyectos", "#plugins", "#github-stats", "#formacion"]) {
    assert.ok(hero.includes(`href="${fragment}"`), `ExhibitionHero must link to ${fragment}`);
  }
  assert.match(pillarsBand, /pillars\.map/);
  assert.match(projectsGallery, /class="project-descriptor"/);
  assert.match(projectsGallery, /class="project-name"/);
  assert.match(projectsGallery, /data-project-filters/);
  assert.match(projectsGallery, /data-projects-grid/);
  assert.match(projectsGallery, /assets\/lexitrace-flow\.svg/);
  assert.match(projectsGallery, /assets\/lexitrace-flow-mobile\.svg/);
  assert.match(pluginsShowcase, /id="plugins"/);
  assert.match(pluginsShowcase, /class="project-name"/);
  assert.match(telemetryRoom, /id="github-stats"/);
  assert.match(telemetryRoom, /aria-label="Conteo textual de repositorios por lenguaje principal"/);
  assert.match(telemetryRoom, /sources\.profile/);
  assert.match(telemetryRoom, /assets\/github-telemetry-dark\.svg/);
  assert.match(telemetryRoom, /assets\/github-telemetry-light\.svg/);
  assert.match(telemetryRoom, /assets\/github-languages\.svg/);
  assert.match(stackMatrix, /class="local-badge"/);
  assert.match(credentialsRoom, /id="formacion"/);
  assert.match(siteFooter, /buildRevision/);

  assert.match(config, /output:\s*["']static["']/);
  assert.match(config, /base:\s*["']\/DiegoRomanP\/["']/);
  assert.match(config, /site:\s*["']https:\/\/diegoromanp\.github\.io["']/);

  assert.match(css, /--page:\s*#f5f2eb/i);
  assert.match(css, /--ink:\s*#101418/i);
  assert.match(css, /--accent:\s*#0e5756/i);
  assert.match(css, /--container:\s*1280px/);
  assert.match(css, /font-family:\s*"Inria Serif"/);
  assert.match(css, /font-family:\s*"Gothic A1"/);
  assert.match(css, /font-family:\s*"JetBrains Mono"/);
  assert.match(css, /:root\[data-theme="dark"\]/);
  assert.match(css, /prefers-color-scheme:\s*dark/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /contain:\s*layout style/);
  assert.match(css, /@media \(max-width: 920px\)/);
  assert.match(css, /@media \(max-width: 700px\)/);
  assert.match(css, /@media \(max-width: 380px\)/);
  assert.match(css, /\.theme-btn\s*\{[^}]*min-width:\s*44px;[^}]*min-height:\s*44px;/s);
  assert.match(css, /@supports \(animation-timeline:\s*scroll\(\)\)/);
  assert.match(css, /@supports \(\(animation-timeline:\s*view\(\)\) and \(animation-range:\s*entry\)\)/);
  assert.match(script, /motion\/mini/);
  assert.match(script, /localStorage/);
  assert.match(script, /REDUCED_MOTION_QUERY/);
  assert.match(script, /controls\.stop\(\)/);
  assert.match(script, /IntersectionObserver/);
  assert.doesNotMatch(script, /setInterval|requestAnimationFrame|canvas/i);
  assert.doesNotMatch(`${css}\n${script}`, /https?:\/\//i);
});

test("sampled body, metadata, link and SVG text colors meet WCAG AA contrast", async () => {
  const css = await readFile(path.join(ROOT, "src/styles/exhibition.css"), "utf8");
  const lightBlock = css.match(/:root\s*\{([^}]+)\}/)?.[1];
  const darkBlock = css.match(/:root\[data-theme="dark"\]\s*\{([^}]+)\}/)?.[1];
  const primaryButtonBlock = css.match(/\.btn-primary\s*\{([^}]+)\}/)?.[1];
  assert.ok(lightBlock);
  assert.ok(darkBlock);
  assert.ok(primaryButtonBlock);
  const lightTokens = cssVariables(lightBlock);
  const darkTokens = cssVariables(darkBlock);
  const themes = [lightTokens, darkTokens];

  for (const [themeIndex, theme] of themes.entries()) {
    const pairs = [
      ["body text", theme.ink, theme.page],
      ["muted text", theme.muted, theme.page],
      ["metadata text on page", theme.quiet, theme.page],
      ["metadata text on surface", theme.quiet, theme.surface],
      ["metadata text on secondary surface", theme.quiet, theme["surface-alt"]],
      ["link text", theme["accent-strong"], theme.page],
      ["ochre accent on page", theme["accent-ochre"], theme.page],
      ["ochre accent on surface", theme["accent-ochre"], theme.surface],
      ["primary button text", theme.page, theme["accent-strong"]],
    ];
    if (themeIndex === 1) pairs.push(["dark hover link", theme.page, theme.accent]);
    for (const [label, foreground, background] of pairs) {
      assert.ok(contrastRatio(foreground, background) >= 4.5, `${label} contrast is below 4.5:1`);
    }
  }

  const ctaBg = primaryButtonBlock.match(/background-color:\s*(#[\da-f]{6})/i)?.[1];
  const ctaFg = primaryButtonBlock.match(/(?:^|[;\s])color:\s*(#[\da-f]{6})/i)?.[1];
  assert.equal(ctaBg?.toLowerCase(), "#a8863a");
  assert.equal(ctaFg?.toLowerCase(), "#0d1114");
  assert.ok(contrastRatio(ctaFg, ctaBg) >= 4.5, "primary CTA contrast is below 4.5:1");

  for (const [label, foreground, background] of [
    ["hero title on obsidian", lightTokens["hero-ink"], lightTokens.obsidian],
    ["hero muted on obsidian", lightTokens["hero-muted"], lightTokens.obsidian],
    ["parchment ink on parchment", lightTokens["parchment-ink"], lightTokens.parchment],
    ["room tile 01", "#ffffff", lightTokens["ink-room"]],
    ["room tile 02", "#ffffff", lightTokens["slate-room"]],
    ["room tile 03", "#ffffff", lightTokens.teal],
    ["room tile 04", "#ffffff", lightTokens["ochre-deep"]],
  ]) {
    assert.ok(contrastRatio(foreground, background) >= 4.5, `${label} contrast is below 4.5:1`);
  }

  for (const foreground of ["#151515", "#62625b", "#14746d"]) {
    assert.ok(contrastRatio(foreground, "#faf9f6") >= 4.5, `${foreground} SVG text contrast is below 4.5:1`);
  }
});

test("the old docs HTML/CSS website is retired rather than maintained as a second site", async () => {
  const docsReadme = await readFile(path.join(ROOT, "docs/README.md"), "utf8");
  await assert.rejects(readFile(path.join(ROOT, "docs/index.html")), { code: "ENOENT" });
  await assert.rejects(readFile(path.join(ROOT, "docs/styles.css")), { code: "ENOENT" });
  assert.match(docsReadme, /reemplazado por el sitio Astro estático/);
  assert.match(docsReadme, /MAINTENANCE\.md/);
});

test("Pages and weekly stats automation use scoped permissions and pinned actions", async () => {
  const workflow = await readFile(path.join(ROOT, ".github/workflows/profile-pages.yml"), "utf8");
  assert.match(workflow, /branches:\s*\n\s+- main/);
  assert.match(workflow, /cron: "17 8 \* \* 1"/);
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /cancel-in-progress:\s*false/);
  assert.match(workflow, /contents:\s*write/);
  assert.match(workflow, /pages:\s*write/);
  assert.match(workflow, /id-token:\s*write/);
  assert.match(workflow, /GITHUB_TOKEN:\s*\$\{\{ secrets\.GITHUB_TOKEN \}\}/);
  assert.match(
    workflow,
    /git add -- README\.md data\/github-stats\.json public\/assets\/github-languages\.svg public\/assets\/github-telemetry-dark\.svg public\/assets\/github-telemetry-light\.svg/,
  );
  assert.match(workflow, /ref:\s*\$\{\{ github\.event_name == 'push' && github\.sha \|\| 'main' \}\}/);
  assert.match(workflow, /ref:\s*\$\{\{ needs\.prepare\.outputs\.revision \}\}/);
  assert.doesNotMatch(workflow, /git add\s+(?:\.\s|--all|-A)/);
  const actionRefs = [...workflow.matchAll(/^\s+uses:\s+[^@]+@([a-f0-9]+)$/gm)];
  assert.ok(actionRefs.length >= 4);
  assert.ok(actionRefs.every(([, sha]) => sha.length === 40));
  assert.doesNotMatch(workflow, /\b(?:PERSONAL_ACCESS_TOKEN|PAT|GH_TOKEN)\b/);

  const prepareStart = workflow.indexOf("\n  prepare:");
  const deployStart = workflow.indexOf("\n  build-and-deploy:");
  assert.ok(prepareStart >= 0 && deployStart > prepareStart);
  const prepare = workflow.slice(prepareStart, deployStart);
  const collectStart = prepare.indexOf("- name: Collect public GitHub statistics");
  const validateStart = prepare.indexOf("- name: Validate refreshed profile before bot commit");
  const commitStart = prepare.indexOf("- name: Commit only generated profile data when it changed");
  assert.ok(collectStart >= 0 && validateStart > collectStart && commitStart > validateStart);

  const collectStep = prepare.slice(collectStart, validateStart);
  const validationStep = prepare.slice(validateStart, commitStart);
  const validationCondition = /if: github\.event_name == 'schedule' \|\| github\.event_name == 'workflow_dispatch'/;
  assert.match(collectStep, validationCondition);
  assert.match(validationStep, validationCondition);
  const precommitCommands = ["npm run check", "npm run build", "npm test", "npm run check:budget"];
  const commandIndexes = precommitCommands.map((command) => validationStep.indexOf(command));
  assert.ok(commandIndexes.every((index) => index >= 0));
  assert.deepEqual(commandIndexes, [...commandIndexes].sort((first, second) => first - second));
  assert.doesNotMatch(validationStep, /PUBLIC_BUILD_REVISION|upload-pages-artifact/);

  const deploy = workflow.slice(deployStart);
  const deployCommands = ["run: npm run check", "run: npm run build", "run: npm test", "run: npm run check:budget"];
  const deployIndexes = deployCommands.map((command) => deploy.indexOf(command));
  assert.ok(deployIndexes.every((index) => index >= 0));
  assert.deepEqual(deployIndexes, [...deployIndexes].sort((first, second) => first - second));
  assert.match(deploy, /PUBLIC_BUILD_REVISION: \$\{\{ needs\.prepare\.outputs\.revision \}\}/);
});
