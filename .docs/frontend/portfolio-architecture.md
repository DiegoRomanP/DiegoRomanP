# Arquitectura frontend del portafolio

## Fuente única de verdad

- `data/profile.json`: la clave `web` alimenta la portada y las páginas de caso; `readmeShowcase`, `education` y `links` alimentan `README.md` y parte de la web.
- `data/github-stats.json`: número de repositorios públicos en Contacto y gráficos SVG de `README.md`.
- `scripts/check-profile-data.mjs` valida ambos. El único correo permitido es `web.contact.email`.

## Páginas

| Ruta | Origen | JavaScript |
|---|---|---|
| `/DiegoRomanP/` | `src/pages/index.astro` | `site.ts` |
| `/DiegoRomanP/proyectos/{lexitrace,studyai,difusion}/` | `src/pages/proyectos/[slug].astro` | `site.ts`; React solo en LexiTrace y Difusión |
| `/DiegoRomanP/landing-preview/` | `src/pages/landing-preview.astro` | Ninguno. Maqueta anterior, independiente |

`src/layouts/BaseLayout.astro` aporta metadatos, Open Graph, tema inicial, cabecera fija, enlace de salto y pie.

## Componentes

- **Portada:** `HomeHero` (`#inicio`) y, en `src/components/home/`, `CaseStudies` (`#proyectos`), `MoreProjects` (`#mas-proyectos`), `Capabilities` (`#capacidades`), `Trajectory` (`#trayectoria`) y `Contact` (`#contacto`).
- **Casos:** `src/components/case/`, con `CaseHeader`, `CaseBody` (ranura `demo`) y `CaseNav`.
- **Comunes:** `StickyHeader`, `PageFooter` y `ArrowIcon`.
- **Islas de React:** `src/islands/RagTraceDemo.tsx` y `DiffusionDemo.tsx`, montadas con `client:visible`. Sus datos están en `src/lib/demo-steps.ts`.

Para añadir un caso:

1. Agregarlo a `web.caseStudies` y a `CASE_STUDY_SLUGS` en `scripts/check-profile-data.mjs`.
2. Ampliar `CaseStudy["slug"]` en `src/types.ts` y `sizes` en `CaseStudies.astro`.
3. Añadir sus imágenes en `src/assets/cases/<slug>/` y `public/assets/og/<slug>.png`.
4. Si lleva demostración, montarla en `[slug].astro` y sumar la página a `INTERACTIVE_PAGES` en `scripts/check-bundle-budget.mjs`.
5. Actualizar las pruebas que fijan los tres casos (`web-case` y `web-content`).

## Estilos

`fonts.css`, `tokens.css` y `site.css` se cargan en todas las páginas; `home.css`, `case.css` y `demos.css`, donde se usan. `site.css` importa `base.css` dentro de `@layer base`: al compilar, Astro puede enlazar la hoja de la página antes que la del layout, y la capa garantiza que los estilos de página ganen siempre. Hay que revisar los cambios visuales en `npm run preview`, no solo en `npm run dev`.

## Movimiento

- Transiciones entre páginas con `@view-transition`, sin JavaScript. La imagen de cada caso comparte `view-transition-name: case-<slug>` entre portada y caso. Los navegadores sin soporte navegan con normalidad.
- Revelado al desplazarse con `animation-timeline: view()`; `site.ts` usa `IntersectionObserver` y `motion/mini` como alternativa.
- Todo está dentro de `prefers-reduced-motion: no-preference`. Si la preferencia cambia durante una reproducción, la demostración se detiene en su estado final. Esto último se verifica a mano en el navegador: no hay prueba automatizada.
- Sin JavaScript, el menú móvil queda abierto al elegir una sección y se cierra con Escape o al pulsar fuera.

## Presupuesto y verificación

`npm run check:budget` limita el JavaScript gzip por página: 35 kB en general y 100 kB en los casos con isla. Las pruebas que compilan páginas usan un directorio temporal dentro de `node_modules`, porque Astro no puede mover archivos entre sistemas de ficheros distintos.
