import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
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
