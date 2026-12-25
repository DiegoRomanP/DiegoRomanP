import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { dirname, resolve } from "node:path";
import { renderLanguageChart, renderTelemetryCard, validateSnapshot } from "./github-stats.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const EXPECTED_PROJECT_IDS = ["lexitrace", "studyai", "contextia", "give-me-some-credit"];
const LOCAL_SVG_ASSET_PATTERN = /^public\/assets\/[A-Za-z0-9._-]+\.svg$/;
const CASE_STUDY_SLUGS = ["lexitrace", "studyai", "difusion"];
const AREAS = ["rag", "dl", "auto", "full"];
const PUBLIC_CV_PATH = "assets/cv-diego-roman.pdf";
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ANY_EMAIL_PATTERN = /[^\s@"]+@[^\s@"]+\.[^\s@"]+/;
const PHONE_PATTERN = /(?<!\d)9\d{2}[\s-]?\d{3}[\s-]?\d{3}(?!\d)|\+\d{6,}/;
const PLACEHOLDER_PATTERN = /\b(?:placeholder|TODO|FIXME|your name)\b/i;

function fail(message) {
  throw new Error(message);
}

function assertNonEmptyString(value, label) {
  if (typeof value !== "string" || !value.trim()) {
    fail(`${label} debe ser texto no vacío.`);
  }
}

function assertHttpsUrl(value, label) {
  assertNonEmptyString(value, label);
  let parsed;
  try {
    parsed = new URL(value);
  } catch {
    fail(`${label} debe ser una URL HTTPS válida.`);
  }
  if (parsed.protocol !== "https:" || !parsed.hostname || parsed.username || parsed.password) {
    fail(`${label} debe usar HTTPS válido sin credenciales.`);
  }
  return parsed;
}

function assertOwnGitHubUrl(value, username, label) {
  const parsed = assertHttpsUrl(value, label);
  if (parsed.hostname !== "github.com" || parsed.pathname.split("/")[1] !== username) {
    fail(`${label} debe apuntar a un repositorio público de GitHub de ${username}.`);
  }
}

function assertShieldsBadgeUrl(value, label) {
  const parsed = assertHttpsUrl(value, label);
  if (parsed.hostname !== "img.shields.io" || !parsed.pathname.startsWith("/badge/")) {
    fail(`${label} debe usar un badge estático HTTPS de https://img.shields.io/badge/.`);
  }
}

function validateReadmeShowcase(showcase, username) {
  if (!showcase || typeof showcase !== "object" || Array.isArray(showcase)) {
    fail("data/profile.json debe incluir el objeto readmeShowcase.");
  }
  if (PLACEHOLDER_PATTERN.test(JSON.stringify(showcase))) {
    fail("readmeShowcase no puede contener texto provisional o placeholders.");
  }

  const hero = showcase.hero;
  if (!hero || typeof hero !== "object") {
    fail("readmeShowcase.hero es obligatorio.");
  }
  if (!LOCAL_SVG_ASSET_PATTERN.test(hero.darkAsset ?? "") || !LOCAL_SVG_ASSET_PATTERN.test(hero.lightAsset ?? "")) {
    fail("readmeShowcase.hero debe declarar rutas SVG locales válidas para modo oscuro y claro.");
  }
  assertNonEmptyString(hero.alt, "readmeShowcase.hero.alt");
  if (!Number.isInteger(hero.width) || hero.width <= 0) {
    fail("readmeShowcase.hero.width debe ser un entero positivo.");
  }
  assertNonEmptyString(hero.lead, "readmeShowcase.hero.lead");
  if (!Array.isArray(hero.badges) || hero.badges.length === 0) {
    fail("readmeShowcase.hero.badges debe incluir al menos un badge.");
  }
  for (const badge of hero.badges) {
    assertNonEmptyString(badge?.label, "readmeShowcase.hero.badges[].label");
    assertNonEmptyString(badge?.alt, `alt del badge ${badge?.label}`);
    assertHttpsUrl(badge?.url, `url del badge ${badge?.label}`);
    assertShieldsBadgeUrl(badge?.badgeUrl, `badgeUrl del badge ${badge?.label}`);
  }

  if (!Array.isArray(showcase.pillars) || showcase.pillars.length !== 3) {
    fail("readmeShowcase.pillars debe incluir exactamente 3 pilares de ingeniería.");
  }
  for (const pillar of showcase.pillars) {
    assertNonEmptyString(pillar?.number, "readmeShowcase.pillars[].number");
    assertNonEmptyString(pillar?.title, "readmeShowcase.pillars[].title");
    assertNonEmptyString(pillar?.summary, "readmeShowcase.pillars[].summary");
  }

  if (!Array.isArray(showcase.featuredProjects) || showcase.featuredProjects.length !== 6) {
    fail("readmeShowcase.featuredProjects debe incluir exactamente 6 proyectos principales.");
  }
  for (const project of showcase.featuredProjects) {
    assertNonEmptyString(project?.id, "readmeShowcase.featuredProjects[].id");
    assertNonEmptyString(project?.name, `name de ${project?.id}`);
    assertNonEmptyString(project?.subtitle, `subtitle de ${project?.name}`);
    assertNonEmptyString(project?.period, `period de ${project?.name}`);
    assertNonEmptyString(project?.category, `category de ${project?.name}`);
    assertNonEmptyString(project?.summary, `summary de ${project?.name}`);
    assertNonEmptyString(project?.highlight, `highlight de ${project?.name}`);
    assertOwnGitHubUrl(project?.url, username, `url de ${project?.name}`);
    if (!Array.isArray(project?.stack) || project.stack.length === 0) {
      fail(`stack de ${project?.name} debe ser una lista no vacía.`);
    }
    for (const tech of project.stack) {
      assertNonEmptyString(tech, `stack[] de ${project.name}`);
    }
    if (project.liveUrl !== undefined) {
      assertHttpsUrl(project.liveUrl, `liveUrl de ${project.name}`);
      assertNonEmptyString(project.liveLabel, `liveLabel de ${project.name}`);
    }
  }

  if (!Array.isArray(showcase.ecosystemProjects) || showcase.ecosystemProjects.length !== 3) {
    fail("readmeShowcase.ecosystemProjects debe incluir exactamente 3 proyectos de ecosistema/ML.");
  }
  for (const project of showcase.ecosystemProjects) {
    assertNonEmptyString(project?.id, "readmeShowcase.ecosystemProjects[].id");
    assertNonEmptyString(project?.name, `name de ${project?.id}`);
    assertNonEmptyString(project?.category, `category de ${project?.name}`);
    assertNonEmptyString(project?.summary, `summary de ${project?.name}`);
    assertOwnGitHubUrl(project?.url, username, `url de ${project?.name}`);
    if (!Array.isArray(project?.stack) || project.stack.length === 0) {
      fail(`stack de ${project?.name} debe ser una lista no vacía.`);
    }
    for (const tech of project.stack) {
      assertNonEmptyString(tech, `stack[] de ${project.name}`);
    }
    if (project.release !== undefined) {
      assertNonEmptyString(project.release?.label, `release.label de ${project.name}`);
      assertOwnGitHubUrl(project.release?.url, username, `release.url de ${project.name}`);
    }
  }

  const trace = showcase.visualTrace;
  if (!trace || typeof trace !== "object") {
    fail("readmeShowcase.visualTrace es obligatorio.");
  }
  assertNonEmptyString(trace.summary, "readmeShowcase.visualTrace.summary");
  if (!LOCAL_SVG_ASSET_PATTERN.test(trace.asset ?? "")) {
    fail("readmeShowcase.visualTrace.asset debe apuntar a un SVG local bajo public/assets/.");
  }
  assertNonEmptyString(trace.alt, "readmeShowcase.visualTrace.alt");
  assertNonEmptyString(trace.caption, "readmeShowcase.visualTrace.caption");

  if (!Array.isArray(showcase.stackBadgeGroups) || showcase.stackBadgeGroups.length === 0) {
    fail("readmeShowcase.stackBadgeGroups debe incluir al menos un grupo de badges.");
  }
  for (const group of showcase.stackBadgeGroups) {
    assertNonEmptyString(group?.label, "readmeShowcase.stackBadgeGroups[].label");
    if (!Array.isArray(group?.badges) || group.badges.length === 0) {
      fail(`readmeShowcase.stackBadgeGroups[${group?.label}].badges no puede estar vacío.`);
    }
    for (const badge of group.badges) {
      assertNonEmptyString(badge?.name, `name del badge en ${group.label}`);
      assertNonEmptyString(badge?.alt, `alt del badge ${badge?.name}`);
      assertShieldsBadgeUrl(badge?.badgeUrl, `badgeUrl de ${badge?.name}`);
    }
  }
}

function assertStack(stack, label) {
  if (!Array.isArray(stack) || stack.length === 0) fail(`stack de ${label} debe incluir tecnologías.`);
  for (const name of stack) assertNonEmptyString(name, `stack de ${label}`);
}

function assertTagline(tagline, label) {
  assertNonEmptyString(tagline, `tagline de ${label}`);
  if (tagline.split(/\s+/).length > 8) fail(`tagline de ${label} no puede superar ocho palabras.`);
}

function assertArea(value, label) {
  if (!AREAS.includes(value)) {
    fail(`${label} debe ser una de estas áreas: ${AREAS.join(", ")}.`);
  }
}

export function validateWebContent(web, username) {
  if (!web || typeof web !== "object" || Array.isArray(web)) {
    fail("data/profile.json debe incluir el objeto web.");
  }
  assertNonEmptyString(web.hero?.role, "web.hero.role");
  assertNonEmptyString(web.hero?.pitch, "web.hero.pitch");

  if (JSON.stringify(web.caseStudies?.map(({ slug }) => slug)) !== JSON.stringify(CASE_STUDY_SLUGS)) {
    fail("web.caseStudies debe mantener los casos en el orden aprobado.");
  }
  for (const study of web.caseStudies) {
    for (const key of ["name", "problem", "solution", "result", "limits"]) {
      assertNonEmptyString(study[key], `${key} de ${study.slug}`);
    }
    assertTagline(study.tagline, study.slug);
    assertStack(study.stack, study.slug);
    assertArea(study.area, `area de ${study.slug}`);
    assertOwnGitHubUrl(study.repoUrl, username, `repoUrl de ${study.slug}`);
    assertNonEmptyString(study.image?.src, `image.src de ${study.slug}`);
    assertNonEmptyString(study.image?.alt, `image.alt de ${study.slug}`);
    if (!study.decisions?.length) {
      fail(`${study.slug} debe incluir decisiones.`);
    }
    for (const decision of study.decisions) {
      assertNonEmptyString(decision.title, `decisión de ${study.slug}`);
      assertNonEmptyString(decision.reason, `motivo de ${study.slug}`);
    }
  }
  if (!web.caseStudies[2].team) {
    fail("El caso difusion debe reconocer el trabajo en equipo.");
  }

  for (const project of web.moreProjects) {
    assertNonEmptyString(project.name, "web.moreProjects[].name");
    if (!/^[a-z0-9-]+$/.test(project.slug ?? "")) fail(`slug de ${project.name} no es válido.`);
    assertTagline(project.tagline, project.name);
    assertStack(project.stack, project.name);
    assertNonEmptyString(project.image?.src, `image.src de ${project.name}`);
    assertNonEmptyString(project.image?.alt, `image.alt de ${project.name}`);
    assertNonEmptyString(project.summary, `summary de ${project.name}`);
    assertArea(project.area, `area de ${project.name}`);
    assertOwnGitHubUrl(project.url, username, `url de ${project.name}`);
    if (project.liveUrl !== undefined) assertHttpsUrl(project.liveUrl, `liveUrl de ${project.name}`);
  }

  if (JSON.stringify(web.capabilities?.map(({ area }) => area).sort()) !== JSON.stringify([...AREAS].sort())) {
    fail("web.capabilities debe incluir una capacidad por área.");
  }
  for (const capability of web.capabilities) {
    assertNonEmptyString(capability.title, "web.capabilities[].title");
    assertStack(capability.stack, capability.title);
    assertNonEmptyString(capability.summary, `summary de ${capability.title}`);
    if (!capability.evidence?.length) fail(`${capability.title} debe enlazar al menos una evidencia.`);
    for (const { label, href } of capability.evidence) {
      assertNonEmptyString(label, `evidencia de ${capability.title}`);
      if (!CASE_STUDY_SLUGS.some((slug) => href === `proyectos/${slug}/`)) {
        assertOwnGitHubUrl(href, username, `evidencia ${label}`);
      }
    }
  }

  for (const item of web.practice) {
    assertNonEmptyString(item.title, "web.practice[].title");
    assertNonEmptyString(item.summary, `summary de ${item.title}`);
    assertOwnGitHubUrl(item.href, username, `href de ${item.title}`);
  }
  for (const certificate of web.certificates) {
    assertNonEmptyString(certificate.name, "web.certificates[].name");
    assertNonEmptyString(certificate.issuer, `issuer de ${certificate.name}`);
    if (!["main", "secondary"].includes(certificate.tier)) fail(`tier no válido en ${certificate.name}.`);
  }

  if (!EMAIL_PATTERN.test(web.contact?.email ?? "")) fail("web.contact.email debe ser un correo válido.");
  if (web.contact.cv !== PUBLIC_CV_PATH) fail(`El CV público debe ser ${PUBLIC_CV_PATH}.`);
}

export function validateProfileData(profile, stats) {
  if (!profile || typeof profile !== "object" || Array.isArray(profile)) {
    fail("data/profile.json debe ser un objeto.");
  }
  if (profile.username !== "DiegoRomanP" || profile.name !== "Diego Román") {
    fail("La identidad del perfil no coincide con los datos aprobados.");
  }
  if (typeof profile.intro !== "string" || !profile.intro.trim()) {
    fail("El perfil debe tener una presentación en español.");
  }
  const projectIds = profile.projects?.map(({ id }) => id);
  if (JSON.stringify(projectIds) !== JSON.stringify(EXPECTED_PROJECT_IDS)) {
    fail("Los cuatro proyectos deben permanecer en el orden aprobado.");
  }
  for (const project of profile.projects) {
    const githubUrl = new URL(project.url);
    if (
      githubUrl.protocol !== "https:" ||
      githubUrl.hostname !== "github.com" ||
      githubUrl.pathname.split("/")[1] !== profile.username
    ) {
      fail(`El enlace del proyecto ${project.name} debe llevar a un repositorio público propio.`);
    }
    if (!project.summary?.trim() || !project.purpose?.trim() || !project.scope?.trim()) {
      fail(`Faltan propósito, resumen o alcance para ${project.name}.`);
    }
  }
  for (const key of ["github", "repositories", "linkedin", "portfolio"]) {
    const value = profile.links?.[key];
    if (typeof value !== "string" || !value.startsWith("https://")) {
      fail(`Falta el enlace aprobado ${key}.`);
    }
  }
  if (!Array.isArray(profile.technologyGroups) || profile.technologyGroups.length === 0) {
    fail("Las tecnologías deben agruparse por función.");
  }
  validateReadmeShowcase(profile.readmeShowcase, profile.username);
  validateWebContent(profile.web, profile.username);
  validateSnapshot(stats);

  const { email: _approvedEmail, ...contact } = profile.web.contact;
  const screened = { ...profile, web: { ...profile.web, contact } };
  const serialized = JSON.stringify({ profile: screened, stats }).toLowerCase();
  if (/"(?:email|phone|telephone|dni|token|authorization|secret|private)"\s*:/.test(serialized)) {
    fail("Los datos del perfil contienen un campo sensible no permitido.");
  }
  const profileText = JSON.stringify(screened);
  if (PHONE_PATTERN.test(profileText)) fail("El perfil no puede contener un número de teléfono.");
  if (ANY_EMAIL_PATTERN.test(profileText)) fail("El único correo permitido es web.contact.email.");
  if (serialized.includes("main_fullstack_ia")) {
    fail("No se debe incluir ni enlazar el CV local privado.");
  }
  return true;
}

async function main() {
  try {
    const [profileText, statsText, chartText, telemetryDarkText, telemetryLightText] = await Promise.all([
      readFile(resolve(ROOT, "data/profile.json"), "utf8"),
      readFile(resolve(ROOT, "data/github-stats.json"), "utf8"),
      readFile(resolve(ROOT, "public/assets/github-languages.svg"), "utf8"),
      readFile(resolve(ROOT, "public/assets/github-telemetry-dark.svg"), "utf8"),
      readFile(resolve(ROOT, "public/assets/github-telemetry-light.svg"), "utf8"),
    ]);
    const profile = JSON.parse(profileText);
    const stats = JSON.parse(statsText);
    validateProfileData(profile, stats);
    await Promise.all([
      readFile(resolve(ROOT, profile.readmeShowcase.hero.darkAsset), "utf8"),
      readFile(resolve(ROOT, profile.readmeShowcase.hero.lightAsset), "utf8"),
      readFile(resolve(ROOT, profile.readmeShowcase.visualTrace.asset), "utf8"),
    ]);
    if (
      chartText !== renderLanguageChart(stats) ||
      telemetryDarkText !== renderTelemetryCard(stats, "dark") ||
      telemetryLightText !== renderTelemetryCard(stats, "light")
    ) {
      throw new Error("Los SVG de estadísticas difieren del snapshot; ejecuta npm run stats:update.");
    }
    console.log("Contenido del perfil, showcase y snapshot público válidos.");
  } catch (error) {
    console.error(error instanceof Error ? error.message : "No se pudo validar el contenido del perfil.");
    process.exitCode = 1;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
