---
name: "Diego Román — Exhibition Portfolio"
description: "Architectural museum exhibition portfolio pairing a polarity-invariant obsidian monolith with dual-polarity ruled engineering galleries."
colors:
  ochre: "#b2863b"
  ochre-cta: "#a8863a"
  ochre-cta-hover: "#bd9845"
  ochre-deep: "#966b2b"
  ochre-bright: "#d4a657"
  ochre-ink: "#7c561d"
  teal: "#0e5756"
  teal-deep: "#0a4645"
  teal-bright: "#2a8a85"
  teal-dark-accent: "#38a8a2"
  teal-dark-strong: "#6fd3cd"
  ink-room: "#17191c"
  slate-room: "#445666"
  obsidian: "#0d1114"
  obsidian-elevated: "#141b21"
  hero-ink: "#e8e2d6"
  hero-muted: "#c2beb5"
  hero-hairline: "#575e63"
  hero-ghost-border: "#8b9094"
  footer-rule: "#26313a"
  parchment: "#e7e1d6"
  parchment-muted: "#262522"
  parchment-rule: "#9f988c"
  parchment-border: "#3c3a35"
  light-page: "#f5f2eb"
  light-surface: "#ece7dd"
  light-surface-alt: "#e3ddd1"
  light-ink: "#101418"
  light-muted: "#3d444b"
  light-quiet: "#525960"
  light-rule: "#c8c0b2"
  diagram-paper: "#faf9f6"
  dark-surface: "#131a20"
  dark-surface-alt: "#19232b"
  dark-ink: "#eee9df"
  dark-muted: "#b9c0c6"
  dark-quiet: "#96a0a8"
  dark-rule: "#28343e"
  tile-ink: "#ffffff"
typography:
  display:
    fontFamily: "\"Inria Serif\", Georgia, \"Times New Roman\", serif"
    fontSize: "clamp(2.8rem, 5.45vw, 4.8rem)"
    fontWeight: 400
    lineHeight: 1.03
    letterSpacing: "-0.018em"
  headline:
    fontFamily: "\"Inria Serif\", Georgia, \"Times New Roman\", serif"
    fontSize: "clamp(2rem, 3.6vw, 3.1rem)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-0.015em"
  title:
    fontFamily: "\"Inria Serif\", Georgia, \"Times New Roman\", serif"
    fontSize: "clamp(1.45rem, 2.15vw, 1.9rem)"
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: "0em"
  body:
    fontFamily: "\"Gothic A1\", system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "0em"
  label:
    fontFamily: "\"Gothic A1\", system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif"
    fontSize: "0.84rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "0.1em"
  mono:
    fontFamily: "\"JetBrains Mono\", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.82rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.08em"
rounded:
  none: "0px"
  xs: "2px"
  sm: "3px"
  full: "50%"
spacing:
  xs: "0.45rem"
  sm: "0.85rem"
  md: "1.5rem"
  plate: "clamp(1.6rem, 2.8vw, 2.35rem)"
  room-x: "clamp(1.25rem, 3.3vw, 2.75rem)"
  room-y: "clamp(3.5rem, 6.5vw, 5.75rem)"
  touch-min: "44px"
  container: "1280px"
components:
  button-primary:
    backgroundColor: "{colors.ochre-cta}"
    textColor: "{colors.obsidian}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 22px 0 28px"
    height: "48px"
  button-primary-hover:
    backgroundColor: "{colors.ochre-cta-hover}"
    textColor: "{colors.obsidian}"
    rounded: "{rounded.sm}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.hero-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 1.5rem"
    height: "48px"
  button-band:
    backgroundColor: "transparent"
    textColor: "{colors.obsidian}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "0 1.4rem"
    height: "56px"
  button-band-hover:
    backgroundColor: "{colors.obsidian}"
    textColor: "{colors.parchment}"
    rounded: "{rounded.xs}"
  filter-chip:
    backgroundColor: "transparent"
    textColor: "{colors.light-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "0 1rem"
    height: "44px"
  filter-chip-active:
    backgroundColor: "{colors.light-ink}"
    textColor: "{colors.light-page}"
    typography: "{typography.label}"
    rounded: "{rounded.xs}"
    padding: "0 1rem"
    height: "44px"
  stack-badge:
    backgroundColor: "{colors.light-page}"
    textColor: "{colors.light-ink}"
    typography: "{typography.mono}"
    rounded: "{rounded.none}"
    padding: "0.42rem 0.85rem"
  project-plate:
    backgroundColor: "{colors.light-page}"
    textColor: "{colors.light-ink}"
    rounded: "{rounded.none}"
    padding: "{spacing.plate}"
  project-plate-hover:
    backgroundColor: "{colors.light-surface}"
    textColor: "{colors.light-ink}"
    rounded: "{rounded.none}"
  theme-control:
    backgroundColor: "transparent"
    textColor: "{colors.hero-muted}"
    typography: "{typography.label}"
    padding: "0 0.35rem"
    height: "44px"
  room-tile-01:
    backgroundColor: "{colors.ink-room}"
    textColor: "{colors.tile-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 clamp(1.25rem, 3.05vw, 2.85rem)"
  room-tile-02:
    backgroundColor: "{colors.slate-room}"
    textColor: "{colors.tile-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 clamp(1.25rem, 3.05vw, 2.85rem)"
  room-tile-03:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.tile-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 clamp(1.25rem, 3.05vw, 2.85rem)"
  room-tile-04:
    backgroundColor: "{colors.ochre-deep}"
    textColor: "{colors.tile-ink}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0 clamp(1.25rem, 3.05vw, 2.85rem)"
  trace-disclosure:
    backgroundColor: "{colors.light-surface}"
    textColor: "{colors.light-ink}"
    rounded: "{rounded.none}"
    padding: "1rem 1.4rem"
    height: "54px"
---

# Design System: Diego Román — Exhibition Portfolio

## Overview

**Creative North Star: "The Architectural Monolith Gallery"**

This design system stages a technical engineering portfolio as a contemporary architectural and computational museum exhibition. Rather than floating bento cards, synthetic glow effects, or casual blog layouts, the visual world anchors on a full-bleed matte obsidian opening monolith paired with a warm mineral parchment institutional band and a four-room chromatic navigation strip. Below the fold, the exhibition unfolds across crisp, hairline-ruled rooms where verified engineering artifacts—code repositories, RAG traceability diagrams, reproducible ML metrics, and live GitHub telemetry—are presented as curated exhibition plates.

The system balances monumentality with technical restraint. High-contrast serif display typography (`Inria Serif`) gives every room and project title editorial gravitas, while clean neo-grotesque prose (`Gothic A1`) and tabular monospace indices (`JetBrains Mono`) enforce scannable precision. All assets are self-hosted locally with zero third-party network requests, full `system` / `light` / `dark` polarity coherence without flash of unstyled content, and progressive scroll choreography that honors `prefers-reduced-motion: reduce`.

**Key Characteristics:**
- Polarity-invariant matte obsidian opening monolith and closing footer framing dual-polarity exhibition rooms
- Zero drop shadows across the entire surface language; hierarchy relies exclusively on tonal surfaces and continuous 1px architectural rules
- Four chromatic room anchors (Deep Ink, Slate Room, Mineral Teal, Ochre Deep) linking the opening strip to numbered gallery rooms (`00` through `04`)
- Editorial serif headlines paired with neo-grotesque body copy and tabular monospace indices and telemetry counts
- Self-hosted WOFF2 typography, local SVG diagrams and telemetry charts, and progressive CSS scroll-driven motion with a `motion/mini` fallback

## Colors

The palette pairs a dark obsidian exhibition stage and warm stone parchment band with four muted architectural pigments extracted from the hero computational mesh sculpture, adapting its room surfaces cleanly between warm archival paper in light polarity and deep blue-slate obsidian in dark polarity.

### Primary
- **Exhibition Ochre** (`#b2863b`): Structural accent used for the fixed 3px scroll progress bar, text selection highlight, and light-mode keyboard focus rings.
- **Calibrated Ochre CTA** (`#a8863a`) and **Ochre CTA Hover** (`#bd9845`): Solid fill and border for the primary action buttons on dark obsidian surfaces (hero `EXPLORAR OBRA` and footer `Explorar repositorios`), paired with matte obsidian ink (`#0d1114`).
- **Deep Architectural Ochre** (`#966b2b`): Ground for the Room 04 navigation tile (`04 FORMACIÓN`) with pure white typography, and domain dot color for the third stack category.
- **Bright Ochre** (`#d4a657`): High-luminance ochre for dark-mode room indices, certification periods, focus rings, footer link hovers, and the active theme control underline on obsidian.
- **Archival Ochre Ink** (`#7c561d`): Darkened ochre tuned for WCAG AA legibility on warm light paper—used for room numbers, plate indices, highlight prefixes, and certification years in light polarity.

### Secondary
- **Mineral Teal** (`#0e5756`): Ground for the Room 03 navigation tile (`03 TELEMETRÍA`), light-mode base accent, and domain dot for the second stack category.
- **Deep Mineral Teal** (`#0a4645`): High-contrast light-mode interactive accent for pillar numbers, plate category labels, accented live-demo/release links, and telemetry source links.
- **Bright Mineral Teal** (`#2a8a85`): Reserved mid-tone teal highlight token defined in `:root`.
- **Luminous Slate Teal** (`#38a8a2`) and **Pale Mineral Cyan** (`#6fd3cd`): Dark-polarity counterparts for base accent (`--accent`) and strong link/category emphasis (`--accent-strong`) against dark slate surfaces.

### Tertiary
- **Gallery Ink Room** (`#17191c`): Matte charcoal ground for the Room 01 navigation tile (`01 PROYECTOS`) with pure white wayfinding text.
- **Architectural Slate Room** (`#445666`): Muted blue-slate ground for the Room 02 navigation tile (`02 PLUGINS IA`) and domain dot for the fourth stack category.

### Neutral
- **Matte Obsidian** (`#0d1114`) and **Elevated Obsidian** (`#141b21`): Polarity-invariant ground for the opening monolith stage and closing footer, primary ink on warm parchment, and page ground (`--page`) in dark polarity.
- **Hero Warm Ink** (`#e8e2d6`), **Hero Muted** (`#c2beb5`), **Hero Hairline** (`#575e63`), **Hero Ghost Border** (`#8b9094`), and **Footer Rule** (`#26313a`): Fixed light-on-dark typography and hairline tones reserved for the obsidian opening stage and footer.
- **Mineral Parchment** (`#e7e1d6`), **Parchment Muted** (`#262522`), **Parchment Rule** (`#9f988c`), and **Parchment Border** (`#3c3a35`): Fixed warm-stone institutional band palette and skip-link surface, invariant across light and dark modes.
- **Light Polarity Rooms — Warm Paper** (`#f5f2eb`), **Archival Stone** (`#ece7dd`), **Warm Sand Alt** (`#e3ddd1`), **Charcoal Ink** (`#101418`), **Graphite Muted** (`#3d444b`), **Slate Quiet** (`#525960`), and **Stone Hairline** (`#c8c0b2`): Default light-mode page, alternating room surface, hover tone, three-tier ink hierarchy, and 1px architectural rules.
- **Dark Polarity Rooms — Deep Slate Surface** (`#131a20`), **Slate Surface Alt** (`#19232b`), **Warm Chalk Ink** (`#eee9df`), **Silver Muted** (`#b9c0c6`), **Mist Quiet** (`#96a0a8`), and **Steel Hairline** (`#28343e`): Dark-mode alternating room surface, hover tone, three-tier ink hierarchy, and 1px architectural rules triggered by `[data-theme="dark"]` or `@media (prefers-color-scheme: dark)` under `system`.
- **Archival Diagram Paper** (`#faf9f6`) and **Tile Pure White** (`#ffffff`): Neutral bright paper mount keeping light-ground SVG technical diagrams legible in dark mode, and crisp white text on the four chromatic room tiles.

### Named Rules
**The Polarity-Invariant Frame Rule.** The opening monolith (`#0d1114`), warm mineral parchment band (`#e7e1d6`), four chromatic room tiles, and closing obsidian footer keep their fixed tones in both light and dark modes; only the exhibition rooms between them switch polarity via `[data-theme]` and `prefers-color-scheme`.

**The Dual-Calibration Accent Rule.** Ochre and teal accents never reuse a single hex across polarities: light paper pairs with darkened Archival Ochre Ink (`#7c561d`) and Deep Mineral Teal (`#0a4645`), while dark slate swaps to Bright Ochre (`#d4a657`) and Pale Mineral Cyan (`#6fd3cd`) so every label clears WCAG AA (`>= 4.5:1`).

**The Paper-Mounted Diagram Rule.** Light-background vector diagrams (LexiTrace architecture flow and GitHub languages bar chart) sit inside a fixed Archival Diagram Paper (`#faf9f6`) mount bordered by `--rule`, while dual-theme telemetry SVG cards swap between `-light.svg` and `-dark.svg` via CSS polarity rules.

## Typography

**Display Font:** Inria Serif (weights 400 and 700, self-hosted WOFF2 latin & latin-ext, fallback `Georgia, "Times New Roman", serif`)
**Body Font:** Gothic A1 (weights 400 and 700, self-hosted WOFF2 latin & latin-ext, fallback `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`)
**Label/Mono Font:** JetBrains Mono (variable weights 400–700, self-hosted WOFF2 latin & latin-ext, fallback `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`)

**Character:** Editorial serif regularity meets architectural utilitarianism. `Inria Serif` stays strictly at regular weight (`400`) across display, room, and plate headings so authority comes from scale and tight negative tracking rather than heavy bold strokes, while `Gothic A1` carries uppercase micro-labels (`700`) and calm prose (`400`), and `JetBrains Mono` anchors numbered indices, periods, stack tags, and telemetry counts with `tabular-nums`.

### Hierarchy
- **Display** (`400`, `clamp(2.8rem, 5.45vw, 4.8rem)` desktop / `clamp(2.35rem, 8.2vw, 3.5rem)` under `920px`, `line-height: 1.03`, `letter-spacing: -0.018em`): Reserved strictly for the single `<h1>` headline on the obsidian monolith stage (`Inria Serif`).
- **Headline** (`400`, `clamp(2rem, 3.6vw, 3.1rem)`, `line-height: 1.08`, `letter-spacing: -0.015em`): Exhibition room `<h2>` titles (paired inline on baseline with a monospace `.room-index`), footer CTA headline (`clamp(1.85rem, 3.2vw, 2.6rem)`), and telemetry KPI numerals (`clamp(2.1rem, 3.4vw, 3rem)`, `line-height: 1`, `tabular-nums`).
- **Title** (`400`, `clamp(1.45rem, 2.15vw, 1.9rem)`, `line-height: 1.15`): Project plate `<h3>` titles and credential panel headings (`clamp(1.45rem, 2.1vw, 1.85rem)`), stepping down to `clamp(1.2rem, 1.6vw, 1.5rem)` for pillar titles and stack group rows (`Inria Serif`).
- **Body** (`400`, `0.95rem`–`1rem`, `line-height: 1.55`–`1.62`): Gallery descriptions, project summaries, and pillar narratives in `Gothic A1`, constrained to comfortable measure (`max-width: 45ch` hero subtitle, `56ch` footer note, `62ch` diagram captions, `68ch` room subtitles).
- **Label** (`700` on filters, band actions, and plate links; `400` on hero buttons, theme controls, and room tiles; `0.84rem`–`1.06rem`, `letter-spacing: 0.08em`–`0.135em`, uppercase): Navigation controls, buttons, institutional band labels, and plate action links in `Gothic A1`.
- **Mono** (`600`–`700` on indices, `400` on stack tags and counts; `0.76rem`–`0.95rem`, `letter-spacing: 0.08em`–`0.14em`): Room indices (`00`–`04`), plate indices, categories, dates, stack tags, local stack badges, language repo counts, and build revision identifiers in `JetBrains Mono` with `font-variant-numeric: tabular-nums`.

### Named Rules
**The Unbolded Serif Rule.** `Inria Serif` headings always render at `font-weight: 400` with tight negative tracking (`-0.015em` to `-0.02em`); bold weight (`700`) is reserved for `Gothic A1` descriptors, controls, and uppercase wayfinding labels, plus `JetBrains Mono` plate indices.

**The Tabular Telemetry Rule.** Every numeric counter, date range, repository count, and room/plate index applies `font-variant-numeric: tabular-nums` so columns and metadata baselines never jitter across data snapshots.

**The Self-Hosted Zero-External-Font Rule.** All three typefaces preload and load exclusively from local `/DiegoRomanP/assets/fonts/*.woff2` files with `font-display: swap`; never load Google Fonts or third-party CDNs.

## Layout

The layout is an architectural vertical sequence composed of a full-bleed three-band opening monolith followed by centered, hairline-separated exhibition rooms inside a `1280px` container (`--container`).

### Spatial Architecture
- **Opening Monolith (`1440px` / desktop):** Full-bleed edge-to-edge header with `aspect-ratio: 1376 / 768` and `min-height: min(100svh, 768px)`, partitioned vertically into three exact rows: `74.74%` matte obsidian artwork & copy stage (mesh plate anchored at `left: 39.24%; width: 56.4%`, masthead at `left: 3.34%; top: 5.4%`, theme control at `right: 3.1%; top: 5.4%`, hero copy block at `left: 3.34%; top: 38.2%; width: 58%`), `14.97%` four-column ruled parchment telemetry band (`23.5% / 27.5% / 30.5% / 18.5%`), and `10.29%` four-column chromatic room navigation strip (`26.02% / 23.98% / 23.98% / 26.02%`).
- **Exhibition Rooms & Tonal Alternation:** Every `<section class="exhibition-room">` opens with a `1px solid var(--rule)` top seam and centers content in `width: min(100%, 1280px)` with fluid breathing room (`padding: clamp(3.5rem, 6.5vw, 5.75rem) clamp(1.25rem, 3.3vw, 2.75rem)`). Rooms alternate grounds to pace long reading: Pillars (`--page`), `01` Projects (`--page`), `02` Plugins (`--surface`), `03` Telemetry (`--page`), Stack Matrix (`--surface`), `04` Credentials (`--page`), closing with the obsidian footer (`#0d1114`).
- **Grid Geometries:** Three equal ruled columns for Pillars (`repeat(3, minmax(0, 1fr))`), two-column seamless plate grid for Projects (`repeat(2, minmax(0, 1fr))`), three-column plate grid for Plugins (`repeat(3, minmax(0, 1fr))`), four-column ruled strip for Telemetry KPIs (`repeat(4, minmax(0, 1fr))`), asymmetric two-column table rows for Stack Matrix (`minmax(220px, 0.36fr) minmax(0, 1fr)`), and two-column ruled panels for Credentials (`repeat(2, minmax(0, 1fr))`).
- **Rendering Performance:** Off-screen rooms (`projects`, `plugins`, `telemetry`, `stack`, `credentials`) apply `contain: layout style` to isolate layout/style recalculation without deferring paint or causing blank off-screen regions during fast jumps or printing.

### Responsive Breakpoints
- **`<= 1120px`:** Telemetry band rebalances to `22% 28% 30% 20%` and allows `.band-meta-value` line wrapping; Plugins grid drops from 3 columns to 2 columns.
- **`<= 920px`:** Opening monolith releases fixed aspect ratio into stacked auto rows; hero stage converts to a flex column (`min-height: 520px`, artwork shifts to `left: 25%; width: 75%; opacity: 0.42`) with masthead, theme control, and copy in natural document flow; telemetry band and room nav strip become 2-column grids (`room-tile` `min-height: 62px`); room headers, pillars, projects catalog, credentials grid, and stack rows collapse to 1 column; telemetry KPIs become a 2×2 ruled grid.
- **`<= 700px`:** Plugins grid, language ledger, and telemetry band collapse to 1 column; primary, ghost, and band buttons expand to `width: 100%; min-width: 0`.
- **`<= 640px` / `>= 641px`:** LexiTrace `<picture>` swaps between `lexitrace-flow-mobile.svg` and `lexitrace-flow.svg`.
- **`<= 420px`:** Chromatic room navigation strip stacks into 1 full-width column.
- **`<= 380px`:** Telemetry KPIs stack into 1 column separated by top rules; theme control font tightens to `0.75rem`.

### Motion Grammar & Accessibility Contract
- **Easing & Micro-Transitions:** Every interactive state transition shares `--ease-out-expo` (`cubic-bezier(0.16, 1, 0.3, 1)`), with `0.2s` for buttons, links, skip-link, and theme buttons, and `0.25s` for plate hovers, room background polarity shifts, disclosure markers, and inline SVG directional arrows (`.ui-arrow` shifts `translateX(3px)` on buttons/tiles and `translate(2px, -2px)` on plate/footer links). Scrollbars use `scrollbar-width: thin` tinted with `var(--rule)` over `var(--page)`.
- **Scroll Choreography:** A fixed `3px` ochre progress bar tracks document scroll via CSS `animation-timeline: scroll(root block)` (`scaleX(0)` → `scaleX(1)`). Rooms and plates marked `[data-reveal]` enter via CSS View Timelines (`animation-timeline: view(block)`, `animation-range: entry 0% entry 24%`, `opacity: 0.15 -> 1`, `translateY(22px -> 0)`). When View Timelines are unsupported, `src/scripts/site.ts` falls back to `IntersectionObserver` (`rootMargin: "-24px 0px"`) driving `motion/mini` (`opacity: [0, 1]`, `translateY(18px -> 0px)`, `0.48s easeOut`).
- **Filter View Transitions:** Switching project domain filters wraps DOM visibility updates in `document.startViewTransition()` when available and motion is permitted.
- **Reduced Motion & Keyboard/Touch Accessibility:** Under `@media (prefers-reduced-motion: reduce)`, `scroll-behavior` reverts to `auto`, all CSS transitions/animations collapse to `0.01ms !important`, and JS disconnects its observer and clears inline animation styles. All interactive controls enforce `>= 44×44px` hit targets, universal `:focus-visible` `2px solid var(--focus-ring)` outlines with `3px` offset, a top-left `.skip-link`, `aria-pressed` toggle states, FOUC-free inline theme bootstrapping in `<head>`, and strict `lang="es"` landmark semantics.

## Elevation & Depth

This system is strictly flat—zero `box-shadow` declarations exist anywhere in the stylesheet. Depth, separation, and spatial hierarchy are constructed through three architectural mechanisms instead of simulated drop shadows:

1. **Chromatic Band Framing:** High-contrast value jumps between the matte obsidian stage (`#0d1114`), warm mineral parchment band (`#e7e1d6`), four saturated room navigation blocks, and alternating room surfaces create unmistakable macro-hierarchy without shadows or blur.
2. **Tonal Surface Stepping:** Interactive plates hover smoothly across a single subtle tonal step (`--page` → `--surface` in primary rooms; `--page` → `--surface-alt` inside `--surface` rooms), signaling affordance through material shift rather than lift.
3. **Continuous 1px Hairline Architecture:** Catalog grids (`projects-catalog`, `plugins-grid`, `credentials-grid`) collapse adjacent borders by placing `border-top` and `border-left` on the container and `border-right` and `border-bottom` on each cell, yielding razor-sharp `1px` museum grid intersections with zero double-border seams.

### Named Rules
**The Zero-Shadow Architectural Rule.** Never add `box-shadow`, glassmorphism (`backdrop-filter`), or floating card elevation to rooms, plates, badges, or buttons; convey depth strictly through polarity contrast, tonal surface alternation (`--page` / `--surface` / `--surface-alt`), and `1px solid var(--rule)` hairlines.

**The Collapsed Hairline Grid Rule.** Multi-column exhibition plates must never float with outer gaps; apply `border-top` and `border-left` to the parent grid and `border-right` and `border-bottom` to each plate so every interior and perimeter seam measures exactly `1px`.

## Shapes

The form language is architectural, rectangular, and disciplined—favoring crisp 90-degree drafting edges across structural containers and reserving micro-rounding strictly for tactile action controls.

- **Zero-Radius Architecture (`0px`):** Exhibition rooms, project and plugin plates, credential panels, highlight callout boxes, traceability disclosure panels, stack tags, local stack badges, telemetry frames, diagram mounts, and the four chromatic room navigation tiles all carry sharp `0px` corners.
- **Utilitarian Control Micro-Rounding (`2px`–`3px`):** Hero and footer exhibition buttons use a tight `3px` radius (`--btn-exhibition`), while secondary institutional band buttons and domain filter buttons use an even crisper `2px` radius—just enough to distinguish clickable controls from structural cells without softening the museum geometry.
- **Circular Domain Markers (`50%`):** The sole circular geometry in the system is the `7px × 7px` `.badge-dot` inside local stack badges, color-coded across the four technical domain groups.

## Components

Components feel crisp, tactile, and unsentimental—behaving like brass-and-ink museum placards and drafting controls where every border, press state, and hover transition carries functional precision.

### Buttons
- **Shape:** Crisp rectangular with micro-rounded corners (`3px` on primary/ghost exhibition buttons; `2px` on parchment band action buttons).
- **Primary (`.btn-primary`):** Solid Calibrated Ochre CTA (`#a8863a`) with matching `1px` border and Matte Obsidian text (`#0d1114`), fixed `48px` height, `padding: 0 22px 0 28px`, `min-width: clamp(205px, 16.35vw, 226px)`, uppercase `Gothic A1` (`letter-spacing: 0.135em`), space-between label and arrow.
- **Hover / Focus / Active:** Hover shifts fill and border to `#bd9845`; active applies `translateY(1px)`; `:focus-visible` shows a `2px solid var(--focus-ring)` outline offset by `3px`.
- **Ghost (`.btn-ghost`):** Transparent fill on obsidian with `1px solid #8b9094` border and Hero Warm Ink (`#e8e2d6`) text (`height: 48px`, `padding: 0 1.5rem`, `min-width: clamp(138px, 10.68vw, 148px)`); hover brightens border to `#e8e2d6` with `rgba(232, 226, 214, 0.08)` wash.
- **Band Action (`.btn-band`):** Transparent fill on mineral parchment with `1px solid #3c3a35` border, bold uppercase obsidian text (`min-height: 56px`, `padding: 0 1.4rem`); hover inverts solidly to `#0d1114` background and `#e7e1d6` ink.

### Chips
- **Domain Filter Chips (`.filter-btn`):** Utilitarian toggle controls (`min-height: 44px`, `min-width: 44px`, `padding: 0 1rem`, `2px` radius, `1px solid var(--rule)`, transparent background, `--muted` uppercase bold text). Hover deepens border and ink to `--ink`; active (`aria-pressed="true"`) inverts to solid `--ink` fill with `--page` ink.
- **Stack Tags & Local Domain Badges (`.stack-tag`, `.local-badge`, `.course-tag`):** Sharp `0px` rectangular labels bordered by `1px solid var(--rule)`. Project stack tags use transparent fill and `0.76rem` `JetBrains Mono` (`padding: 0.26rem 0.62rem`); Stack Matrix badges sit on `--page` (`padding: 0.42rem 0.85rem`, `0.82rem` mono) prefixed with a `7px` circular `.badge-dot`; coursework tags use `--surface` fill and `0.86rem` body sans (`padding: 0.3rem 0.68rem`).

### Cards / Containers
- **Corner Style:** Strictly square (`0px` radius).
- **Background:** `--page` at rest on both `--page` and `--surface` rooms; hover steps smoothly to `--surface` (projects) or `--surface-alt` (plugins). Highlight callouts inside project plates sit on `--surface` with a `1px solid var(--rule)` border.
- **Shadow Strategy:** None (strictly flat per Elevation & Depth).
- **Border:** Collapsed `1px solid var(--rule)` seamless grid borders across catalog rows and columns.
- **Internal Padding:** Fluid architectural padding (`clamp(1.6rem, 2.8vw, 2.35rem)` on project plates, `clamp(1.5rem, 2.5vw, 2.1rem)` on plugin plates, `clamp(1.6rem, 2.8vw, 2.4rem)` on credential panels), with footer action rows pinned via `margin-top: auto` above a `1px solid var(--rule)` divider.
- **Traceability Disclosure (`.trace-disclosure`):** Full-width native `<details>` panel (`1px solid var(--rule)`, `--surface` summary bar at `min-height: 54px`, monospace `+` / `−` toggle indicator in `--accent-ochre`) revealing a `#faf9f6` diagram mount with responsive `<picture>` artwork and centered `<figcaption>`.

### Navigation
- **Theme Polarity Control (`.theme-control`):** Top-right obsidian utility group rendered in uppercase bracket notation (`TEMA [ SISTEMA / CLARO / OSCURO ]`) with `min-width: 44px; min-height: 44px` buttons, hidden in static HTML (`hidden`) and revealed progressively by `site.ts` so no-JS visitors never see inert controls. Active state (`aria-pressed="true"`) promotes ink to `#e8e2d6` with a `1.5px` Bright Ochre (`#d4a657`) underline offset `0.35em`.
- **Chromatic Room Navigation Strip (`.room-nav-strip`):** Full-bleed four-tile exhibition directory anchoring the bottom edge of the opening monolith: `01 PROYECTOS` (`#17191c`), `02 PLUGINS IA` (`#445666`), `03 TELEMETRÍA` (`#0e5756`), and `04 FORMACIÓN` (`#966b2b`). Hover lifts luminance (`filter: brightness(1.12)`) and nudges the inline SVG square-cap arrow (`.ui-arrow`) `translateX(3px)`. Collapses to 2×2 at `<= 920px` and 1 column at `<= 420px`.
- **Plate & Footer Links (`.plate-link`, `.footer-links a`):** Inline links with `min-height: 44px` touch targets and `1px` bottom rule that shifts to `--accent-strong` (rooms) or `--ochre-bright` (obsidian footer) on hover.

### Three-Band Exhibition Opening Monolith & Telemetry Ledger
- **Opening Monolith (`.exhibition-opening`):** The signature entry composition locking three architectural strata—obsidian computational artwork stage, warm parchment four-cell institutional telemetry strip (separated by `1px solid #9f988c` vertical hairlines), and four-color room navigation bar—into one `1376/768` poster-proportion viewport before yielding to the scrollable galleries.
- **Telemetry Ledger (`.telemetry-kpis` + `.language-ledger`):** Four ruled KPI columns setting display-scale serif numerals (`Inria Serif`, `tabular-nums`) above descriptive labels via `flex-direction: column-reverse`, followed by a polarity-swapping GitHub telemetry SVG frame and a two-column language ledger pairing `github-languages.svg` (mounted on `#faf9f6`) with a hairline-ruled textual repository count list and methodology footnote.

## Do's and Don'ts

### Do:
- **Do** keep every exhibition room flat with `1px solid var(--rule)` collapsed grid seams and alternate `--page` and `--surface` room grounds to pace long-form technical scanning.
- **Do** preserve the polarity-invariant dark obsidian opening monolith (`#0d1114`), warm mineral parchment band (`#e7e1d6`), four chromatic room tiles, and obsidian footer across `system`, `light`, and `dark` themes.
- **Do** pair `Inria Serif` (`font-weight: 400`) exclusively for headings and KPI numerals with `Gothic A1` for prose/labels and `JetBrains Mono` (`tabular-nums`) for indices, dates, stack badges, and telemetry counts.
- **Do** enforce `>= 44×44px` interactive targets, `2px solid var(--focus-ring)` `:focus-visible` outlines with `3px` offset, WCAG AA contrast (`>= 4.5:1`) in both polarities, and `prefers-reduced-motion: reduce` fallbacks on every new control or animation.
- **Do** self-host every font, diagram, and image asset under `/DiegoRomanP/assets/` and mount light-ground technical SVGs on `#faf9f6` so they remain legible in dark mode.

### Don't:
- **Don't** introduce `box-shadow`, neon glows, blur glassmorphism, or card gaps with heavy corner rounding (`> 3px`); reserve `50%` radius strictly for the `7px` stack domain dots.
- **Don't** apply `font-weight: 700` to `Inria Serif` display or room titles, or mix external CDN fonts, remote `shields.io` badges, or third-party trackers into rendered pages.
- **Don't** reuse a single ochre or teal hex across both polarities when rendering text or indices; use `#7c561d` / `#0a4645` on light paper and `#d4a657` / `#6fd3cd` on dark slate.
- **Don't** hide content behind JavaScript-only scroll reveals or animate without a `prefers-reduced-motion: reduce` kill switch and non-JS visibility guarantee.
- **Don't** add unrequested floating eyebrows/kickers above display headlines or fabricate metrics outside `data/profile.json` and `data/github-stats.json`.
