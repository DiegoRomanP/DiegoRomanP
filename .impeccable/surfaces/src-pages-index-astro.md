---
version: 1
slug: "src-pages-index-astro"
primary_target: "src/pages/index.astro"
related_targets: []
---

# Surface Brief — Portfolio Home (`src/pages/index.astro`)

- **Scope:** Full ground-up redesign of Diego Román's static Astro portfolio (`/` under `/DiegoRomanP/`), synced 100% with `data/profile.json`, `data/github-stats.json`, and `README.md`.
- **Visitor mode:** Experience
- **Audience & job:** Technical recruiters and engineering leaders verifying Diego Román's shipped Full Stack, Applied AI/RAG, Offline-First PWA, Diffusion ML, OpenGL/GLSL, and plugin engineering rigor before clicking through to GitHub, live demos, or LinkedIn.
- **Approved comp:** `.impeccable/mocks/comp-2-gallery-monolith.png`
- **Build path:** `comp` (comp-first measured build)
- **Constraints:** 100% local assets under `/DiegoRomanP/assets/` (zero third-party HTTP requests or trackers), WCAG AA contrast in both dark and light themes, system/light/dark theme switcher (`>= 44×44px` touch targets, FOUC-free), `prefers-reduced-motion` support, first-party JS well under 35 kB gzip, full README content & plugins parity, and static Astro output.

## Direction contract

- **THESIS:** Own the portfolio as a contemporary architectural & computational museum exhibition monolith — refusing both the neon-cyan SaaS developer bento cliché and the timid cream-only blog template — where one monumental computational mesh artwork anchors the opening above a stark ruled venue-telemetry band and a 4-room chromatic navigation strip.
- **OWN-WORLD:** Matte obsidian-ink gallery canvas (`#0D0E12`), warm mineral parchment ruled bands (`#E7E1D6`), and four artwork-extracted architectural room hues — deep ink (`#121720`), slate blue (`#4C6273`), mineral teal (`#0F5E59`), and calibrated ochre-gold (`#B88A3B` / `#A67B33`) — paired with high-contrast editorial serif display typography, razor-clean neo-grotesque body copy, tabular monospace telemetry, hairline 1px vertical rules, and full dark/light polarity coherence.
- **STORY:** Within five seconds a technical recruiter sees verified multi-domain engineering depth (RAG with citations, `<15 kB` offline-first PWA, PyTorch DDPM FID 10.10, OpenGL 3.3 GLSL, plus Claude Code and Obsidian plugins), inspects live public GitHub telemetry (`27 repos · 6 proyectos · 2 plugins`), explores curated exhibition rooms with smooth scroll choreography, and clicks directly into GitHub repositories, live demos, or LinkedIn.
- **FIRST VIEWPORT:** Full-bleed edge-to-edge 3-band monolith at 1440×900: upper ~68% matte obsidian hero with small stacked corner masthead `DIEGO ROMÁN / @DiegoRomanP` (top-left), compact `TEMA [SISTEMA / CLARO / OSCURO]` control (top-right), sweeping diagonal computational mesh sculpture occupying the right half, and calm left-margin headline `Sistemas Verificables, IA y Gráficos` over concise subtitle and rectangular primary ochre CTA `EXPLORAR OBRA →` + outlined `GITHUB ↗`; middle ~16% warm-stone ruled band with 4 hairline-divided cells (`2022 — PRESENTE`, `UNI · LIMA, PERÚ / CIENCIA DE LA COMPUTACIÓN`, `TELEMETRÍA PÚBLICA / 27 REPOS · 6 PROYECTOS · 2 PLUGINS`, `VER LINKEDIN →`); bottom ~16% full-bleed 4-column chromatic room nav (`01 PROYECTOS →`, `02 PLUGINS IA →`, `03 TELEMETRÍA →`, `04 FORMACIÓN →`).
- **FORM:** Museum Exhibition Identity (`posters-covers-sleeves-museum-exhibition-identity`, competitive challenger chosen in direction round and refined in comp round Option 2), `seed:85de22e47f56ef41`.
- **FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
