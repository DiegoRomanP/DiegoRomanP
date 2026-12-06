import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import {
  formatCount,
  formatUtcTimestamp,
  renderLanguageChart,
  renderTelemetryCard,
  validateSnapshot,
} from "./github-stats.mjs";
import { validateProfileData } from "./check-profile-data.mjs";
import { validateReadmeMarkdown } from "./markdown-safety.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function resolveHeroBadgeUrl(badge, stats) {
  if (badge.dynamicRepoCount) {
    const count = stats.metrics.publicOwnedRepositories;
    return `https://img.shields.io/badge/Repositorios-${count}_p%C3%BAblicos-1E293B?style=for-the-badge&logo=github&logoColor=white`;
  }
  return badge.badgeUrl;
}

function renderHeroSection(showcase, stats) {
  const hero = showcase.hero;
  const badgesHtml = hero.badges
    .map((badge) => {
      const badgeSrc = resolveHeroBadgeUrl(badge, stats);
      return `    <a href="${escapeHtml(badge.url)}"><img src="${escapeHtml(badgeSrc)}" alt="${escapeHtml(badge.alt)}" /></a>`;
    })
    .join("\n");

  return [
    '<div align="center">',
    "  <picture>",
    `    <source media="(prefers-color-scheme: dark)" srcset="${escapeHtml(hero.darkAsset)}" />`,
    `    <source media="(prefers-color-scheme: light)" srcset="${escapeHtml(hero.lightAsset)}" />`,
    `    <img src="${escapeHtml(hero.lightAsset)}" alt="${escapeHtml(hero.alt)}" width="${hero.width}" />`,
    "  </picture>",
    "  <p>",
    badgesHtml,
    "  </p>",
    "</div>",
  ].join("\n");
}

function renderPillarsSection(pillars) {
  const widths = ["33%", "33%", "34%"];
  const cells = pillars
    .map((pillar, index) =>
      [
        `      <td width="${widths[index]}" valign="top">`,
        `        <strong>${escapeHtml(pillar.number)} · ${escapeHtml(pillar.title)}</strong><br /><br />`,
        `        ${escapeHtml(pillar.summary)}`,
        "      </td>",
      ].join("\n"),
    )
    .join("\n");

  return ["<table>", "  <tbody>", "    <tr>", cells, "    </tr>", "  </tbody>", "</table>"].join("\n");
}

function renderFeaturedProjectCell(project) {
  const stackCodes = project.stack.map((tech) => `<code>${escapeHtml(tech)}</code>`).join(" · ");
  const lines = [
    '      <td width="50%" valign="top">',
    `        <strong><a href="${escapeHtml(project.url)}">${escapeHtml(project.name)}</a></strong> · <sub>${escapeHtml(project.period)} · ${escapeHtml(project.category)}</sub><br />`,
    `        <em>${escapeHtml(project.subtitle)}</em><br /><br />`,
    `        ${escapeHtml(project.summary)}<br /><br />`,
    `        <strong>Clave:</strong> ${escapeHtml(project.highlight)}<br />`,
    `        <strong>Stack:</strong> ${stackCodes}`,
  ];
  if (project.liveUrl) {
    lines[lines.length - 1] += "<br />";
    lines.push(
      `        <strong>Demo:</strong> <a href="${escapeHtml(project.liveUrl)}">${escapeHtml(project.liveLabel)}</a>`,
    );
  }
  lines.push("      </td>");
  return lines.join("\n");
}

function renderFeaturedProjectsGrid(projects) {
  const rows = [];
  for (let index = 0; index < projects.length; index += 2) {
    const pair = projects.slice(index, index + 2);
    const cells = pair.map(renderFeaturedProjectCell).join("\n");
    rows.push(["    <tr>", cells, "    </tr>"].join("\n"));
  }
  return ["<table>", "  <tbody>", ...rows, "  </tbody>", "</table>"].join("\n");
}

function renderVisualTraceDetails(trace) {
  return [
    "<details>",
    `  <summary><strong>${escapeHtml(trace.summary)}</strong></summary>`,
    '  <div align="center">',
    `    <p><img src="${escapeHtml(trace.asset)}" alt="${escapeHtml(trace.alt)}" width="320" /></p>`,
    `    <p><sub>${escapeHtml(trace.caption)}</sub></p>`,
    "  </div>",
    "</details>",
  ].join("\n");
}

function renderEcosystemTable(projects) {
  const rows = projects
    .map((project) => {
      const stackCodes = project.stack.map((tech) => `<code>${escapeHtml(tech)}</code>`).join(" · ");
      const releasePart = project.release
        ? ` · <a href="${escapeHtml(project.release.url)}">${escapeHtml(project.release.label)}</a>`
        : "";
      return [
        "    <tr>",
        `      <td width="28%" valign="top"><strong><a href="${escapeHtml(project.url)}">${escapeHtml(project.name)}</a></strong><br /><sub>${escapeHtml(project.category)}</sub></td>`,
        `      <td width="48%" valign="top">${escapeHtml(project.summary)}${releasePart}</td>`,
        `      <td width="24%" valign="top">${stackCodes}</td>`,
        "    </tr>",
      ].join("\n");
    })
    .join("\n");

  return [
    "<table>",
    "  <thead>",
    "    <tr>",
    '      <th align="left">Proyecto</th>',
    '      <th align="left">Alcance verificable</th>',
    '      <th align="left">Stack</th>',
    "    </tr>",
    "  </thead>",
    "  <tbody>",
    rows,
    "  </tbody>",
    "</table>",
  ].join("\n");
}

function renderTelemetrySection(stats) {
  const repoCount = stats.metrics.publicOwnedRepositories;
  const stars = stats.metrics.stars;
  const followers = stats.metrics.followers;
  const starWord = stars === 1 ? "estrella" : "estrellas";
  const followerWord = followers === 1 ? "seguidor" : "seguidores";
  const languageCounts = stats.metrics.languages.length
    ? `**Conteos por repositorio:** ${stats.metrics.languages.map(({ name, count }) => `${name}: ${formatCount(count)}`).join(" · ")}.`
    : "El endpoint no informa lenguajes principales para los repositorios incluidos.";

  return [
    '<div align="center">',
    "  <picture>",
    '    <source media="(prefers-color-scheme: dark)" srcset="public/assets/github-telemetry-dark.svg" />',
    '    <source media="(prefers-color-scheme: light)" srcset="public/assets/github-telemetry-light.svg" />',
    '    <img src="public/assets/github-telemetry-light.svg" alt="Telemetría pública de GitHub de Diego Román: repositorios propios sin forks, seguidores, estrellas y distribución de lenguajes principales" width="920" />',
    "  </picture>",
    "</div>",
    "",
    `Actualizado: **${formatUtcTimestamp(stats.generatedAt)}**. Snapshot verificable desde el [perfil público](${stats.sources.profile}) y los [repositorios propios](${stats.sources.repositories}) en la API de GitHub: **${formatCount(repoCount)}** repositorios propios públicos (sin forks) · **${formatCount(stars)}** ${starWord} · **${formatCount(followers)}** ${followerWord}.`,
    "",
    "El lenguaje principal declarado se cuenta una vez por repositorio; los que no informan lenguaje quedan fuera del denominador. No representa bytes de código ni nivel de dominio.",
    "",
    languageCounts,
  ].join("\n");
}

function renderStackBadgesTable(groups) {
  const rows = groups
    .map((group) => {
      const badges = group.badges
        .map(
          (badge) =>
            `<img src="${escapeHtml(badge.badgeUrl)}" alt="${escapeHtml(badge.alt)}" />`,
        )
        .join(" ");
      return [
        "    <tr>",
        `      <td width="26%" valign="middle"><strong>${escapeHtml(group.label)}</strong></td>`,
        `      <td width="74%" valign="middle">${badges}</td>`,
        "    </tr>",
      ].join("\n");
    })
    .join("\n");

  return ["<table>", "  <tbody>", rows, "  </tbody>", "</table>"].join("\n");
}

function renderEducationBento(education) {
  const courses = education.courses.map((course) => `<code>${escapeHtml(course)}</code>`).join(" · ");
  const languages = education.languages
    .map(({ name, level, note }) => `${escapeHtml(name)} ${escapeHtml(level)}${note ? `, ${escapeHtml(note)}` : ""}`)
    .join(" · ");
  const complementaryItems = education.complementary
    .map(({ name, institution, period }) => {
      const periodText = period ? ` · ${escapeHtml(period)}` : "";
      return `<strong>${escapeHtml(name)}</strong> — ${escapeHtml(institution)}${periodText}`;
    })
    .join("<br />");

  return [
    "<table>",
    "  <tbody>",
    "    <tr>",
    '      <td width="50%" valign="top">',
    "        <strong>Formación Universitaria</strong><br /><br />",
    `        <strong>${escapeHtml(education.degree)}</strong> — ${escapeHtml(education.institution)}<br />`,
    `        <sub>${escapeHtml(education.status)} · ${escapeHtml(education.period)}</sub><br /><br />`,
    `        <strong>Cursos clave:</strong> ${courses}<br /><br />`,
    `        <strong>Idiomas:</strong> ${languages}.`,
    "      </td>",
    '      <td width="50%" valign="top">',
    "        <strong>Certificaciones &amp; Formación Complementaria</strong><br /><br />",
    `        ${complementaryItems}`,
    "      </td>",
    "    </tr>",
    "  </tbody>",
    "</table>",
  ].join("\n");
}

function renderFooterLinks(links) {
  return [
    "<hr />",
    '<div align="center">',
    `  <p><a href="${escapeHtml(links.portfolio)}"><strong>Portafolio web</strong></a> · <a href="${escapeHtml(links.github)}"><strong>GitHub</strong></a> · <a href="${escapeHtml(links.repositories)}"><strong>Repositorios públicos</strong></a> · <a href="${escapeHtml(links.linkedin)}"><strong>LinkedIn</strong></a></p>`,
    "</div>",
  ].join("\n");
}

export function renderReadme(profileSource, statsSource) {
  const stats = validateSnapshot(statsSource);
  validateProfileData(profileSource, stats);
  const showcase = profileSource.readmeShowcase;

  const markdown = [
    renderHeroSection(showcase, stats),
    "",
    `# ${profileSource.name} — Ciencia de la Computación (UNI)`,
    "",
    showcase.hero.lead,
    "",
    "## Pilares de Ingeniería",
    "",
    renderPillarsSection(showcase.pillars),
    "",
    "## Proyectos Destacados",
    "",
    renderFeaturedProjectsGrid(showcase.featuredProjects),
    "",
    renderVisualTraceDetails(showcase.visualTrace),
    "",
    "## Ecosistema, Plugins & Machine Learning",
    "",
    renderEcosystemTable(showcase.ecosystemProjects),
    "",
    "## Telemetría Pública en GitHub",
    "",
    renderTelemetrySection(stats),
    "",
    "## Stack Tecnológico",
    "",
    renderStackBadgesTable(showcase.stackBadgeGroups),
    "",
    "## Formación, Certificaciones e Idiomas",
    "",
    renderEducationBento(profileSource.education),
    "",
    renderFooterLinks(profileSource.links),
    "",
  ].join("\n");

  return validateReadmeMarkdown(markdown);
}

async function readSources(root = ROOT) {
  const [profileText, statsText] = await Promise.all([
    readFile(resolve(root, "data/profile.json"), "utf8"),
    readFile(resolve(root, "data/github-stats.json"), "utf8"),
  ]);
  return {
    profile: JSON.parse(profileText),
    stats: JSON.parse(statsText),
  };
}

export async function renderReadmeFromFiles(root = ROOT) {
  const { profile, stats } = await readSources(root);
  return renderReadme(profile, stats);
}

export async function renderLanguageChartFromFiles(root = ROOT) {
  const { stats } = await readSources(root);
  return renderLanguageChart(stats);
}

export async function renderTelemetryCardsFromFiles(root = ROOT) {
  const { stats } = await readSources(root);
  return {
    dark: renderTelemetryCard(stats, "dark"),
    light: renderTelemetryCard(stats, "light"),
  };
}

async function main() {
  try {
    const [content, chart, telemetry] = await Promise.all([
      renderReadmeFromFiles(),
      renderLanguageChartFromFiles(),
      renderTelemetryCardsFromFiles(),
    ]);
    const readmePath = resolve(ROOT, "README.md");
    const chartPath = resolve(ROOT, "public/assets/github-languages.svg");
    const telemetryDarkPath = resolve(ROOT, "public/assets/github-telemetry-dark.svg");
    const telemetryLightPath = resolve(ROOT, "public/assets/github-telemetry-light.svg");

    if (process.argv.includes("--check")) {
      const [currentReadme, currentChart, currentDark, currentLight] = await Promise.all([
        readFile(readmePath, "utf8"),
        readFile(chartPath, "utf8"),
        readFile(telemetryDarkPath, "utf8"),
        readFile(telemetryLightPath, "utf8"),
      ]);
      if (
        currentReadme !== content ||
        currentChart !== chart ||
        currentDark !== telemetry.dark ||
        currentLight !== telemetry.light
      ) {
        throw new Error("README.md o los SVG de estadísticas están desactualizados; ejecuta npm run readme:generate.");
      }
      console.log("README.md y los SVG de estadísticas coinciden con las fuentes de datos.");
      return;
    }

    await Promise.all([
      writeFile(readmePath, content, "utf8"),
      writeFile(chartPath, chart, "utf8"),
      writeFile(telemetryDarkPath, telemetry.dark, "utf8"),
      writeFile(telemetryLightPath, telemetry.light, "utf8"),
    ]);
    console.log("README.md y los SVG de estadísticas generados desde las fuentes de datos.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : "No se pudo generar README.md.");
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
