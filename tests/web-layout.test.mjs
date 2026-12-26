import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";

const read = (file) => readFile(new URL(`../${file}`, import.meta.url), "utf8");
const tokens = await read("src/styles/tokens.css");
const base = await read("src/styles/base.css");
const MOTION_QUERY = "@media screen and (prefers-reduced-motion: no-preference)";

function pair(name) {
  const match = tokens.match(new RegExp(`--${name}:\\s*light-dark\\((#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})\\)`, "i"));
  assert.ok(match, `--${name} must define a light and a dark value`);
  return { light: match[1], dark: match[2] };
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(first, second) {
  const [high, low] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (high + 0.05) / (low + 0.05);
}

test("text and area colors meet WCAG AA on every surface of both themes", () => {
  for (const text of ["ink", "muted", "area-rag", "area-dl", "area-auto", "area-full"]) {
    for (const surface of ["page", "surface", "surface-alt"]) {
      for (const theme of ["light", "dark"]) {
        const ratio = contrast(pair(text)[theme], pair(surface)[theme]);
        assert.ok(ratio >= 4.5, `${text} on ${surface} (${theme}): ${ratio.toFixed(2)}`);
      }
    }
  }
});

test("header, sections and footer share one container", async () => {
  assert.match(tokens, /--container:\s*1520px/);
  assert.match(tokens, /--gutter:\s*clamp\(1\.25rem, 4vw, 4rem\)/);
  for (const component of ["StickyHeader", "HomeHero", "PageFooter"]) {
    assert.match(await read(`src/components/${component}.astro`), /class="[^"]*\bcontainer\b/);
  }
});

test("anchors and keyboard focus clear the sticky header", () => {
  assert.match(base, /html\s*\{[^}]*scroll-padding-top:\s*calc\(var\(--header-height\) \+ 1rem\)/);
  assert.doesNotMatch(base, /scroll-margin-top/);
});

test("the shared layout provides sharing metadata, skip link and canonical URL", async () => {
  const layout = await read("src/layouts/BaseLayout.astro");
  for (const property of ["og:title", "og:description", "og:image", "og:url", "og:type", "og:locale"]) {
    assert.ok(layout.includes(`property="${property}"`), property);
  }
  assert.match(layout, /name="twitter:card" content="summary_large_image"/);
  assert.match(layout, /class="skip-link" href="#contenido"/);
  assert.match(layout, /rel="canonical"/);
});

test("the mobile menu opens without JavaScript", async () => {
  const header = await read("src/components/StickyHeader.astro");
  assert.match(header, /popovertarget="site-menu"/);
  assert.match(header, /id="site-menu"[^>]*popover/);
});

test("motion is opt-in for people who accept it", () => {
  assert.ok(base.includes(MOTION_QUERY));
  const outside = base.split(MOTION_QUERY)[0];
  assert.doesNotMatch(outside, /animation(?:-timeline|-name)?:|@view-transition|transition:[^;]*\btransform\b/);
});

test("the hero image stays under 150 kB", async () => {
  const { size } = await stat(new URL("../public/assets/plates/monolith-mesh.webp", import.meta.url));
  assert.ok(size <= 150 * 1024, `${size} B`);
});

test("page transitions last 250 to 400 ms", () => {
  const motion = base.split(MOTION_QUERY)[1];
  assert.match(motion, /@view-transition\s*\{\s*navigation:\s*auto;/);
  const duration = Number(motion.match(/::view-transition-group\(\*\)[^{]*\{[^}]*animation-duration:\s*(\d+)ms/)?.[1]);
  assert.ok(duration >= 250 && duration <= 400, `${duration} ms`);
});

test("scroll motion covers entry and exit and spares open cards", () => {
  const [outside, motion] = base.split(MOTION_QUERY);
  const supported = motion.slice(motion.indexOf("@supports ((animation-timeline: view())"));
  assert.match(supported, /\[data-reveal\]\s*\{[^}]*animation:\s*reveal 1ms linear backwards,\s*leave 1ms linear forwards;[^}]*animation-timeline:\s*view\(block 0px\);[^}]*animation-range:\s*entry 0% entry 60%,\s*exit 50% exit 100%;/);
  assert.match(supported, /\[data-reveal\]:has\(details\[open\]\)\s*\{[^}]*animation-name:\s*reveal, none;/);
  assert.match(motion, /@keyframes reveal\s*\{\s*from\s*\{\s*opacity:\s*0;\s*transform:\s*translateY\(3rem\);/);
  assert.match(motion, /@keyframes leave\s*\{\s*to\s*\{\s*transform:\s*translateY\(-2rem\);\s*\}/);
  assert.match(motion, /@keyframes fade\s*\{\s*to\s*\{\s*opacity:\s*0\.25;\s*\}/);
  assert.match(supported, /\.card-media\s*\{[^}]*animation-name:\s*grow, fade;[^}]*animation-range:\s*entry 0% entry 60%, exit 50% exit 100%;/);
  assert.match(supported, /\[data-reveal\]:has\(details\[open\]\) \.card-media\s*\{[^}]*animation-name:\s*grow, none;/);
  assert.doesNotMatch(outside, /opacity:\s*0;|data-reveal/);
});

test("disclosures animate their height only for people who accept motion", async () => {
  const [outside, motion] = base.split(MOTION_QUERY);
  assert.match(motion, /interpolate-size:\s*allow-keywords/);
  assert.match(motion, /\.disclosure::details-content\s*\{[^}]*block-size:\s*0;[^}]*transition:[^}]*320ms/);
  assert.match(motion, /\.disclosure\[open\]::details-content\s*\{[^}]*block-size:\s*auto;/);
  assert.doesNotMatch(outside, /details-content|interpolate-size/);
  assert.doesNotMatch(await read("src/styles/disclosure.css"), /transition|animation/);
});

test("card images zoom inside their frame without creating a scroll container", async () => {
  assert.match(await read("src/styles/cards.css"), /\.card-media\s*\{[^}]*overflow:\s*clip;/);
});
