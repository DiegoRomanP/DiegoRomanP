import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import { validateProfileData } from "../scripts/check-profile-data.mjs";

const profile = JSON.parse(await readFile(new URL("../data/profile.json", import.meta.url), "utf8"));
const stats = JSON.parse(await readFile(new URL("../data/github-stats.json", import.meta.url), "utf8"));

function rejects(mutate, message) {
  const copy = structuredClone(profile);
  mutate(copy);
  assert.throws(() => validateProfileData(copy, stats), message);
}

test("web content passes the shared profile validation", () => {
  assert.equal(validateProfileData(profile, stats), true);
});

test("the hero states the student role and both target tracks", () => {
  for (const phrase of ["Estudiante de Ciencia de la Computación", "AI Engineering", "Software Engineering"]) {
    assert.ok(profile.web.hero.role.includes(phrase), phrase);
  }
});

test("the case studies keep the approved order and credit teamwork", () => {
  assert.deepEqual(profile.web.caseStudies.map(({ slug }) => slug), ["lexitrace", "studyai", "difusion"]);
  assert.ok(profile.web.caseStudies[2].team);
  rejects(({ web }) => web.caseStudies.reverse(), /orden aprobado/);
  rejects(({ web }) => { web.caseStudies[2].team = null; }, /equipo/);
});

test("each area has one capability backed by evidence", () => {
  assert.deepEqual(profile.web.capabilities.map(({ area }) => area).sort(), ["auto", "dl", "full", "rag"]);
  rejects(({ web }) => { web.capabilities[0].evidence = []; }, /evidencia/);
});

test("the main certificates are the approved six", () => {
  assert.deepEqual(
    profile.web.certificates.filter(({ tier }) => tier === "main").map(({ name }) => name).sort(),
    [
      "AI Foundations Associate",
      "AWS Cloud Technology and Services Concepts",
      "AWS Concepts",
      "Claude Code 101",
      "Claude Code in Action",
      "Diplomado en Ciencia de Datos Avanzada",
    ],
  );
});

test("repositories outside the own GitHub account are rejected", () => {
  rejects(({ web }) => { web.caseStudies[0].repoUrl = "https://github.com/otra/cuenta"; }, /DiegoRomanP/);
  rejects(({ web }) => { web.moreProjects[0].url = "https://example.com/x"; }, /DiegoRomanP/);
});

test("only the approved contact email and public CV path are accepted", () => {
  rejects((copy) => { copy.email = "a@example.com"; }, /sensible/);
  rejects(({ web }) => { web.caseStudies[0].email = "a@example.com"; }, /sensible/);
  rejects(({ web }) => { web.contact.phone = "000"; }, /sensible/);
  rejects(({ web }) => { web.contact.email = "sin-arroba"; }, /correo/);
  rejects(({ web }) => { web.contact.cv = "assets/otro.pdf"; }, /CV/);
});

test("phone numbers and other emails are rejected anywhere in the profile texts", () => {
  for (const leak of ["Llámame al 900 000 000", "900000000", "+51 900-000-000", "Escribe a otro@example.com"]) {
    rejects((copy) => { copy.web.caseStudies[0].limits = leak; }, /teléfono|correo/);
    rejects((copy) => { copy.intro = leak; }, /teléfono|correo/);
  }
});

const PROJECTS = [
  ["LexiTrace", "Respuestas legales con su fuente", null],
  ["StudyAI", "De tus apuntes a un plan de estudio", null],
  ["Difusión desde cero", "Del ruido a una imagen", null],
  ["What-AI-Do", "Mira qué hacen tus agentes", ["TypeScript", "MCP", "SQLite"], "what-ai-do"],
  ["Save a Life", "Conecta hospitales y donantes", ["React", "Node.js", "Express", "Supabase", "PostgreSQL"], "save-a-life"],
  ["Jaqaru Aprende", "Aprende jaqaru sin conexión", ["Python", "FastAPI", "Preact", "TypeScript", "PostgreSQL"], "jaqaru-aprende"],
  ["Context IA Obsidian", "IA dentro de tus notas", ["TypeScript", "Obsidian"], "context-ia-obsidian"],
  ["LegalHub PE", "Claude Code para derecho peruano", ["Claude Code", "Bash"], "legalhub-pe"],
  ["Give me some Credit", "Predice el riesgo crediticio", ["Python", "XGBoost", "FastAPI", "Streamlit", "Docker"], "give-me-some-credit"],
  ["Operación Tigre", "Videojuego 3D y 2D", ["Python", "Pygame", "OpenGL"], "operacion-tigre"],
];

test("every project has its approved tagline, stack and slug", () => {
  const projects = [...profile.web.caseStudies, ...profile.web.moreProjects];
  assert.equal(projects.length, PROJECTS.length);
  PROJECTS.forEach(([name, tagline, stack, slug], index) => {
    assert.equal(projects[index].name, name);
    assert.equal(projects[index].tagline, tagline);
    if (stack) assert.deepEqual(projects[index].stack, stack, name);
    if (slug) assert.equal(projects[index].slug, slug);
  });
});

test("every additional project has a described image under 150 kB", async () => {
  for (const { slug, image } of profile.web.moreProjects) {
    assert.equal(image.src, `${slug}.webp`);
    assert.ok(image.alt.trim(), slug);
    const { size } = await stat(new URL(`../src/assets/projects/${image.src}`, import.meta.url));
    assert.ok(size <= 150 * 1024, `${slug}: ${size} B`);
  }
});

test("projects and capabilities without the visual fields are rejected", () => {
  for (const field of ["slug", "tagline", "stack", "image"]) {
    rejects(({ web }) => { delete web.moreProjects[0][field]; }, new RegExp(field));
  }
  rejects(({ web }) => { web.capabilities[0].stack = []; }, /stack/);
  rejects(({ web }) => { web.moreProjects[0].tagline = "Una frase de más de ocho palabras no cabe"; }, /ocho palabras/);
});
