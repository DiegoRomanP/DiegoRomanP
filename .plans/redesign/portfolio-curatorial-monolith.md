# Plan: Rediseño Curatorial del Portafolio Web (`Monolito de Galería`)

- **Tipo de tarea:** Tarea nueva (rediseño completo desde cero de la interfaz web del portafolio y sincronización con `README.md`, plugins, rendimiento y coreografía de scroll).
- **Rama propuesta (Conventional Branch):** `feat/portfolio-curatorial-redesign` (trabajando en git worktree dedicado; sin `git push` hasta autorización explícita).
- **Comp aprobado (Impeccable):** `.impeccable/mocks/comp-2-gallery-monolith.png` (`seed:85de22e47f56ef41`, modo `Experience`, dirección `Exhibición Curatorial`).
- **Contrato de dirección:** `.impeccable/surfaces/src-pages-index-astro.md` y `PRODUCT.md`.

## Métricas de Éxito (Criterios de Aceptación)

1. **Fidelidad visual y sistema Impeccable:**
   - Gate `hero` de `impeccable build-phase` aprobado (`>= 72%` global y cero vetos duros: sin regiones faltantes, sin placas recortadas, sin SVG de ilustración fuera de presupuesto, sin tinta inventada).
   - `impeccable detect --json --changed` limpio de hallazgos mecánicos.
   - Veredicto `ship` emitido por `impeccable-finish-reviewer` (en contexto fresco) sobre capturas `desktop.png` (1440px) y `mobile.png` (390px), más `DESIGN.md` y `.impeccable/design.json` generados por `impeccable-documenter`.
2. **Paridad de contenido y plugins con `README.md`:**
   - 100% de los datos leídos desde `data/profile.json` (`readmeShowcase` + `education` + `links`) y `data/github-stats.json`: 3 pilares de ingeniería, 6 proyectos destacados (`Jaqaru Aprende`, `StudyAI`, `Save a Life` con demo en vivo, `LexiTrace` con esquema interactivo `PDF → Consulta → Cita`, `Difusión DDPM & SDEdit`, `Operación Tigre`), 3 entradas de ecosistema y plugins (`LegalHub PE`, `Context IA Obsidian` con Release v0.1.0, `Give me some Credit`), telemetría pública de GitHub (27 repos, 7 seguidores, 1 estrella, 6 lenguajes + aclaración metodológica), stack categorizado en badges 100% locales y formación/certificaciones/idiomas.
   - `npm run readme:check` y `scripts/check-profile-data.mjs` salen con código `0` sin divergencias.
3. **Rendimiento y carga:**
   - Cero peticiones HTTP a orígenes de terceros en runtime (`0` requests externos verificados con Playwright y tests estáticos; fuentes `.woff2`, placas WebP/PNG y badges renderizados localmente bajo `/DiegoRomanP/assets/`).
   - JavaScript first-party `<= 12 kB` gzip (límite CI `35 kB` en `npm run check:budget`).
   - `content-visibility: auto` + `contain-intrinsic-size` en salas bajo el pliegue; `fetchpriority="high"` y dimensiones explícitas en la placa del hero; `CLS < 0.05` y `LCP < 1.5s` en preview local medido con Playwright.
   - Top-level `dist/` intacto (`index.html`, `_astro`, `assets`, `landing-preview`), sin extensiones runtime prohibidas ni datos privados.
4. **Animaciones, transiciones y accesibilidad:**
   - Transiciones ligadas al scroll con CSS nativo (`animation-timeline: scroll()` y `view()` bajo `@supports` y `@media (prefers-reduced-motion: no-preference)`) + fallback ligero con `IntersectionObserver` y `motion/mini`; indicador de progreso de sala/scroll en compositor (`transform`/`opacity` exclusivamente).
   - Tema `Sistema / Claro / Oscuro` sin FOUC (inline script mínimo sobre `<meta name="color-scheme">` + `data-theme`), botones táctiles `>= 44×44px`, contraste WCAG AA (`>= 4.5:1`) en modo claro y oscuro, `prefers-reduced-motion: reduce` limpio y experiencia funcional sin JS.
5. **Calidad, tests y cero regresiones:**
   - `npm run check`, `npm run build`, `npm run test` (Node + Python actualizados al nuevo sistema preservando todas las garantías de seguridad, privacidad, contraste y paridad) y `npm run check:budget` todos en código `0`.
   - Verificación funcional y visual con Playwright en desktop (`1440×900`), tablet (`768×1024`) y móvil (`390×844`), temas oscuro/claro, scroll, filtros/interacciones y consola sin errores.

## Fases del Plan y Análisis de Dependencias

### Fase 0 — Preparación de rama y worktree `[BLOQUEANTE]`
- **Dependencias:** Aprobación del plan por el usuario.
- **Acciones:** Crear rama `feat/portfolio-curatorial-redesign` y worktree aislado para la ejecución; sincronizar estado `.impeccable/` y `PRODUCT.md`.
- **Skills:** `git-workflow-and-versioning`, `using-git-worktrees`.

### Fase 1 — Medición del Comp (`spec`) y Selección Tipográfica Local `[BLOQUEANTE]`
- **Dependencias:** Fase 0. Bloquea Fases 2 y 3 porque fija cajas exactas, paleta muestreada y familias tipográficas.
- **Acciones:**
  - Ejecutar `impeccable comp-spec --comp .impeccable/mocks/comp-2-gallery-monolith.png --grid` e inspeccionar la grilla.
  - Definir `regions.json` separando la placa computacional diagonal (`kind: "plate"`) y cada bloque de texto/control/banda, verificar con `--inspect-map` y generar `.impeccable/build/spec.json`.
  - Ejecutar `impeccable font-match --measure` y `--rank` sobre los bloques tipográficos; descargar/empaquetar los `.woff2` locales subseteados en `public/assets/fonts/` para servirlos 100% desde `/DiegoRomanP/assets/fonts/`.
  - Cerrar fase `spec` con `impeccable build-phase advance`.
- **Skills:** `impeccable`, `modern-web-guidance`.

### Fase 2 — Producción de Placa Computacional (`plates`) y Revisión de Activos `[BLOQUEANTE]`
- **Dependencias:** Fase 1 (`spec.json`). Bloquea Fase 3 (ningún código de página se escribe antes de aprobar la placa).
- **Acciones:**
  - Generar la placa raster de la escultura computacional diagonal (malla GLSL + haces RAG + partículas de difusión en `#0D0E12`, `#1F3E52`, `#0F766E`, `#B88A3B`) a resolución `>= 1.5x` (PNG/WebP optimizado) en `public/assets/plates/monolith-mesh.webp` / `.png`, incrustando procedencia con `impeccable embed-prompt`.
  - Ejecutar `impeccable component-review plan`, `capture` y `serve` para aprobación humana del plan de placas y regiones antes de codificar.
  - Cerrar fase `plates` con `impeccable build-phase advance`.
- **Skills:** `impeccable`, `performance-optimization`.

### Fase 3 — Implementación del Primer Viewport (`hero`) `[BLOQUEANTE]`
- **Dependencias:** Fase 2 aprobada. Bloquea Fase 4 porque valida el sistema visual, tipografía, paleta y fidelidad del primer pantallazo contra el comp.
- **Acciones:**
  - Ejecutar `impeccable build-phase scaffold` y leer `reference/craft-floor.md`.
  - Implementar en `src/pages/index.astro`, `src/components/ExhibitionHero.astro`, `src/styles/exhibition.css` y script inline anti-FOUC el primer pantallazo de 3 bandas del comp aprobado (hero monolito + placa diagonal + banda mineral de telemetría + tira cromática de 4 salas).
  - Validar gate `hero` con `impeccable build-phase advance` (`comp-diff >= 72%`, cero vetos).
  - Commit atómico (`feat: build curatorial monolith first viewport and local typography`).
- **Skills:** `impeccable`, `frontend-ui-engineering`, `modern-web-guidance`.

### Fase 4 — Salas Curatoriales, Contenido Completo del README y Plugins `[PARALELA en 2 tracks]`
- **Dependencias:** Fase 3 cerrada. Sus dos tracks no comparten archivos y se ejecutan en paralelo con agentes especializados:
  - **Track 4A (Componentes de Salas de Proyectos y Plugins):**
    - `src/components/PillarsBand.astro`: los 3 pilares de ingeniería numerados (`01–03`).
    - `src/components/ProjectsGallery.astro`: los 6 proyectos destacados de `profile.readmeShowcase.featuredProjects` con filtro por dominio (`Todos`, `IA & RAG`, `Full Stack`, `DL & Gráficos`), enlace a demo en vivo (`Save a Life`) y esquema interactivo expandible de `LexiTrace` (`public/assets/lexitrace-flow.svg` / `-mobile.svg`).
    - `src/components/PluginsShowcase.astro`: sala dedicada `02 · Plugins IA & Ecosistema` destacando `LegalHub PE` (Claude Code / Cowork), `Context IA Obsidian` (con badge `Release v0.1.0`) y `Give me some Credit`.
    - **Skills:** `impeccable`, `frontend-ui-engineering`.
  - **Track 4B (Telemetría GitHub, Stack Local, Formación y Cierre):**
    - `src/components/TelemetryRoom.astro`: cifras verificables de `data/github-stats.json`, gráfico SVG local (`github-languages.svg` / `github-telemetry-dark.svg` / `github-telemetry-light.svg` con cambio claro/oscuro), equivalentes textuales y nota metodológica.
    - `src/components/StackMatrix.astro`: badges categorizados de `readmeShowcase.stackBadgeGroups` renderizados 100% localmente en HTML/CSS/SVG ligero (cero peticiones a `img.shields.io`).
    - `src/components/CredentialsRoom.astro` y `src/components/SiteFooter.astro`: formación UNI, certificaciones (DMC, Oracle, Anthropic), idiomas (Español nativo, Inglés C1 ICPNA) y cierre curatorial.
    - **Skills:** `impeccable`, `frontend-ui-engineering`, `modern-web-guidance`.
- **Integración al cerrar 4A + 4B:** Ensamblar en `src/pages/index.astro`, avanzar `impeccable build-phase advance` (`sections`) y commitear (`feat: add curatorial project rooms, plugins showcase, telemetry and local stack`).

### Fase 5 — Coreografía de Scroll, Transiciones y Optimización de Carga `[BLOQUEANTE sobre Fase 4]`
- **Dependencias:** Fase 4 integrada.
- **Acciones:**
  - Implementar en `src/styles/exhibition.css` y `src/scripts/site.ts`:
    - Riel/barra de progreso curatorial ligada al scroll con CSS `animation-timeline: scroll()` + `@supports`.
    - Revelados de entrada por sala y placa con `animation-timeline: view()` (`animation-range: entry`) en GPU (`transform`/`opacity`), con fallback limpio en `IntersectionObserver` + `motion/mini` (`<= 12 kB` gzip total) y respeto total a `prefers-reduced-motion`.
    - Transiciones suaves en cambio de filtro de proyectos, cambio de tema (`Sistema / Claro / Oscuro` sin FOUC y sincronizado entre pestañas) y navegación por anclas entre las 4 salas.
    - Optimización de carga: `content-visibility: auto` + `contain-intrinsic-size` en salas bajo el pliegue, `<link rel="preload">` únicamente para la fuente display crítica y `fetchpriority="high"` en la placa del hero.
  - Avanzar `impeccable build-phase advance` (`motion`).
  - Commit atómico (`feat: add scroll-driven choreography, theme transitions and loading optimizations`).
- **Skills:** `animate`, `choreograph`, `modern-web-guidance`, `performance-optimization`.

### Fase 6 — Responsividad, Pruebas Automatizadas y Documentación `[PARALELA en 2 tracks]`
- **Dependencias:** Fase 5 cerrada.
  - **Track 6A (Responsive & Adaptación Móvil/Desktop 1280–1600):**
    - Ajustar `src/styles/exhibition.css` para desktop amplio (`1280–1600px`), tablet (`768px`) y móvil (`390px` / `320px`), asegurando que el primer viewport conserve sus elementos clave sin desbordes ni solapamientos.
    - Capturar `.impeccable/review/desktop.png` y `.impeccable/review/mobile.png` y cerrar fase `responsive` con `impeccable build-phase advance`.
    - **Skills:** `impeccable`, `frontend-ui-engineering`.
  - **Track 6B (Suite de Tests y Docs):**
    - Actualizar `tests/profile.test.mjs` y `tests/test_profile.py` para validar la nueva estructura curatorial, los 6 proyectos + 3 plugins/ecosistema, fuentes/placas locales bajo `/DiegoRomanP/assets/`, contraste WCAG AA en claro/oscuro, `prefers-reduced-motion` y cero trackers/peticiones externas.
    - Actualizar `.docs/frontend/portfolio-architecture.md`.
    - **Skills:** `verification-before-completion`, `documentation-and-adrs`.
- Commit atómico (`test: update verification suite for curatorial portfolio and responsive checks`).

### Fase 7 — Code Review Final, Auditoría Playwright y Cierre Impeccable `[BLOQUEANTE — FINAL]`
- **Dependencias:** Fase 6 cerrada.
- **Acciones:**
  1. Ejecutar todas las verificaciones de línea de comandos: `npm run check`, `npm run build`, `npm run test`, `npm run check:budget`.
  2. Levantar preview local (`npm run preview`) y ejercitar la aplicación real con **Playwright**: desktop `1440×900`, tablet `768×1024`, móvil `390×844`; probar cambio de tema Claro/Oscuro/Sistema, filtros de proyectos, acordeón LexiTrace, scroll completo, links, consola (`0` errores), red (`0` requests externos) y métricas LCP/CLS.
  3. Ejecutar `impeccable detect --json --changed` y resolver cualquier hallazgo mecánico.
  4. Lanzar `impeccable-finish-reviewer` (contexto fresco) y `impeccable-documenter` para generar `DESIGN.md` y `.impeccable/design.json`.
  5. Ejecutar fase de **Code Review multi-eje** (`code-review-and-quality`) evaluando el diff completo contra todas las métricas de este plan (sin comentarios innecesarios en código, código mínimo y limpio, seguridad, rendimiento y accesibilidad).
  6. Registrar resultado final en `impeccable build-phase finish --disposition ship` y guardar el cierre en **Engram** (`mem_save` + `mem_session_summary`).
- **Skills:** `code-review-and-quality`, `impeccable`, `verification-before-completion`.

## Archivos a Crear o Modificar

- **Nuevos componentes y estilos (`src/`):**
  - `src/pages/index.astro` (rediseño completo conectado a `profile.readmeShowcase`, `profile.education`, `stats`)
  - `src/components/ExhibitionHero.astro`
  - `src/components/PillarsBand.astro`
  - `src/components/ProjectsGallery.astro`
  - `src/components/PluginsShowcase.astro`
  - `src/components/TelemetryRoom.astro`
  - `src/components/StackMatrix.astro`
  - `src/components/CredentialsRoom.astro`
  - `src/components/SiteFooter.astro` (actualizado al lenguaje curatorial)
  - `src/styles/exhibition.css` (sistema visual principal, reemplazando la hoja previa de `index.astro` sin romper `landing-preview.astro` ni `global.css` si es usado por tests/preview; o refactorizando `global.css` / `portfolio.css` de forma limpia sin código muerto)
  - `src/scripts/site.ts` (tema sin FOUC + storage sync, filtros de proyectos, fallback scroll-motion y `reduced-motion`)
  - `src/types.ts` (tipado estricto para `readmeShowcase`)
- **Activos locales nuevos (`public/assets/`):**
  - `public/assets/plates/monolith-mesh.webp` y `.png` (placa computacional diagonal con procedencia incrustada)
  - `public/assets/fonts/*.woff2` (fuentes seleccionadas por `font-match`, 100% locales)
- **Tests y documentación:**
  - `tests/profile.test.mjs`, `tests/test_profile.py`
  - `DESIGN.md`, `.impeccable/design.json`, `.impeccable/build/*`
  - `.plans/redesign/portfolio-curatorial-monolith.md`, `.docs/frontend/portfolio-architecture.md`
- **Archivos preservados intactos:** `README.md`, `data/profile.json`, `data/github-stats.json`, `scripts/render-readme.mjs`, `scripts/github-stats.mjs`, `.github/workflows/profile-pages.yml` (salvo que un test requiera ajuste mínimo documentado).
