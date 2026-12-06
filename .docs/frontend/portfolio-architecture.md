# Arquitectura Frontend — Portafolio Curatorial (`DiegoRomanP`)

## Fuente única de verdad
- `data/profile.json` (`readmeShowcase`, `education`, `links`, `projects`) alimenta tanto `README.md` como el sitio estático Astro en `src/pages/index.astro`.
- `data/github-stats.json` alimenta las cifras públicas, gráficos SVG (`public/assets/github-languages.svg`, `github-telemetry-*.svg`) y la banda de telemetría del portafolio.

## Principios de arquitectura
1. **Estático y 100% local:** salida Astro `output: "static"` bajo base `/DiegoRomanP/`. Cero peticiones externas en runtime (fuentes `.woff2`, placa computacional WebP/PNG, diagramas SVG y badges de stack se sirven desde `public/assets/`).
2. **Sistema visual curatorial (`Monolito de Galería`):** basado en el comp aprobado `.impeccable/mocks/comp-2-gallery-monolith.png` (`seed:85de22e47f56ef41`), organizado en 4 salas cromáticas (`01 Proyectos`, `02 Plugins IA`, `03 Telemetría`, `04 Formación`).
3. **Rendimiento y movimiento en compositor:**
   - Scroll-driven animations nativas en CSS (`animation-timeline: scroll()` y `view()`) condicionadas a `@supports` y `@media (prefers-reduced-motion: no-preference)`.
   - Fallback ligero con `IntersectionObserver` y `motion/mini` bajo presupuesto estricto de JS first-party (`<= 12 kB` gzip; límite CI `35 kB`).
   - `content-visibility: auto` con `contain-intrinsic-size` en salas fuera del primer viewport.
   - Inicialización de tema `Sistema / Claro / Oscuro` sin FOUC mediante script inline mínimo sobre `<meta name="color-scheme">` y `data-theme`.

## Estado
- Plan aprobado pendiente en `.plans/redesign/portfolio-curatorial-monolith.md`.
- Tokens y contrato visual definitivo se documentarán al finalizar en `DESIGN.md` y `.impeccable/design.json`.
