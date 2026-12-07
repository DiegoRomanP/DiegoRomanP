# Arquitectura Frontend — Portafolio Curatorial (`DiegoRomanP`)

## Fuente única de verdad
- `data/profile.json` (`readmeShowcase`, `education`, `links`, `projects`) alimenta tanto `README.md` como el sitio estático Astro en `src/pages/index.astro`.
- `data/github-stats.json` alimenta las cifras públicas, gráficos SVG (`public/assets/github-languages.svg`, `public/assets/github-telemetry-dark.svg`, `public/assets/github-telemetry-light.svg`) y la banda de telemetría del portafolio.

## Mapa de componentes (`src/pages/index.astro`)
La portada importa `src/styles/exhibition.css` y compone ocho módulos Astro sobre `output: "static"` bajo la base `/DiegoRomanP/`:

1. `src/components/ExhibitionHero.astro` (`#inicio`): apertura *Monolito de Galería* con placa local `public/assets/plates/monolith-mesh.png`, masthead, conmutador de tema (`Sistema / Claro / Oscuro`, objetivos táctiles `>= 44×44 px`), `<h1>` único, banda institucional/telemetría y barra de navegación hacia las 4 salas (`#proyectos`, `#plugins`, `#github-stats`, `#formacion`).
2. `src/components/PillarsBand.astro`: síntesis introductoria (`profile.intro`) y las 3 líneas de trabajo de `readmeShowcase.pillars`.
3. `src/components/ProjectsGallery.astro` (`#proyectos`): catálogo de los 6 proyectos destacados de `readmeShowcase.featuredProjects` (`Jaqaru Aprende`, `StudyAI`, `Save a Life` con demo en vivo, `LexiTrace`, `Difusión DDPM & SDEdit desde cero`, `Operación Tigre`), filtro por dominio con View Transitions (`Todos`, `IA & RAG`, `Full Stack`, `DL & Gráficos`) y `<details>` con los esquemas locales `lexitrace-flow.svg` / `lexitrace-flow-mobile.svg`.
4. `src/components/PluginsShowcase.astro` (`#plugins`): ecosistema de 3 proyectos (`LegalHub PE`, `Context IA Obsidian` con enlace a `Release v0.1.0`, `Give me some Credit`).
5. `src/components/TelemetryRoom.astro` (`#github-stats`): KPIs públicos, tarjeta SVG adaptable a tema (`github-telemetry-dark.svg` / `github-telemetry-light.svg`), gráfico `github-languages.svg` y conteo textual accesible por lenguaje principal.
6. `src/components/StackMatrix.astro` (`#herramientas`): matriz de tecnologías por dominio renderizada con badges locales CSS (cero peticiones a `img.shields.io` en HTML/CSS).
7. `src/components/CredentialsRoom.astro` (`#formacion`): formación universitaria en la UNI, cursos clave, idiomas (español nativo, inglés C1 ICPNA) y certificaciones complementarias.
8. `src/components/SiteFooter.astro`: cierre con CTA a repositorios públicos, enlaces profesionales y revisión de build (`PUBLIC_BUILD_REVISION`).

## Activos locales y tipografía self-hosted
- **Tipografías locales (`public/assets/fonts/*.woff2`):** `Inria Serif` (400/700, `latin` y `latin-ext`), `Gothic A1` (400/700, `latin` y `latin-ext`) y `JetBrains Mono` (400–700 variable, `latin` y `latin-ext`), declaradas vía `@font-face` con `font-display: swap` en `src/styles/exhibition.css` y precarga (`rel="preload"`) para los cortes principales en `src/pages/index.astro`.
- **Placa hero local:** `public/assets/plates/monolith-mesh.png` (`1552×1148`, `fetchpriority="high"`, `decoding="async"`).
- **Cero dependencias de red en runtime:** sin Google Fonts, sin CDNs, sin `img.shields.io` en el sitio y sin analítica de terceros.

## Animación, accesibilidad y rendimiento
- **Scroll-driven animations nativas en CSS:** barra de progreso superior (`animation-timeline: scroll(root block)`) y revelado por placa (`[data-reveal]`, `animation-timeline: view(block)`, `animation-range: entry 0% entry 24%`) protegidos con `@supports` y `@media (prefers-reduced-motion: no-preference)`.
- **Fallback ligero en `src/scripts/site.ts`:** cuando el navegador no soporta `animation-timeline: view()`, usa `IntersectionObserver` + `motion/mini` (`animate`) con cancelación inmediata (`controls.stop()`) si cambia `prefers-reduced-motion: reduce`. Además gestiona el tema persistido en `localStorage` (`diego-profile-theme`) y el filtrado de proyectos con `document.startViewTransition`.
- **Sin FOUC de tema:** script inline mínimo en `<head>` que sincroniza `document.documentElement.dataset.theme` y `<meta name="color-scheme">` antes del primer pintado.
- **Aislamiento de layout:** `contain: layout style` en salas fuera del primer viewport para aislar recálculos sin provocar regiones sin pintar en saltos rápidos o impresión.
- **Contraste WCAG AA (`>= 4.5:1`):** validado en pruebas automatizadas para los tokens claros y oscuros (`--page`, `--surface`, `--surface-alt`, `--ink`, `--muted`, `--quiet`, `--accent-strong`), el CTA primario (`#0d1114` sobre `#a8863a`) y las losetas de sala.
- **Presupuesto JS first-party:** `~4.0 kB` gzip (`4056 B` gzip medidos por `npm run check:budget`, frente al límite CI de `35 kB` / `35840 B`).
