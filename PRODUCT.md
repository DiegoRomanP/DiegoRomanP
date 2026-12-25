# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary:** Reclutadores técnicos y líderes de ingeniería que evalúan el perfil técnico de Diego Román (`@DiegoRomanP`), estudiante de Ciencia de la Computación en la Universidad Nacional de Ingeniería (UNI, 2022–presente).
- **Situation & job:** Revisan en pocos minutos proyectos reales, rigor técnico, evidencia verificable (métricas, arquitectura, repositorios públicos, demo en vivo y plugins publicados) para decidir si avanzar a entrevista o revisar el código en GitHub y el perfil en LinkedIn.

## Product Purpose

Portafolio web estático en GitHub Pages (`https://diegoromanp.github.io/DiegoRomanP/`) que funciona como presentación profesional y técnica sincronizada con `README.md` y el snapshot público de GitHub. El éxito se mide por la claridad inmediata de las capacidades de ingeniería y el paso fluido hacia los repositorios públicos en GitHub, demos verificables y LinkedIn.

## Positioning

Portafolio personal de un estudiante de Ciencia de la Computación enfocado en AI Engineering y Software Engineering. El protagonista es Diego y lo que sabe hacer (RAG, machine learning y deep learning, automatización y herramientas para agentes, software full stack), demostrado con proyectos reales, sus decisiones y sus límites. No es una landing de producto: no usa lenguaje de ventas, testimonios ni contadores de vanidad.

## Operating Context

- Sitio estático generado con Astro 7.5.3, TypeScript estricto, React 19 solo en dos demostraciones y Motion 14 (`motion/mini`), publicado bajo base path `/DiegoRomanP/`.
- Fuente única de verdad en `data/profile.json` y `data/github-stats.json`, sincronizada con `README.md` y actualizada automáticamente vía GitHub Actions (semanal y manual).
- Visitado en desktop y móvil por perfiles técnicos que exigen carga inmediata, cero ruido publicitario y enlaces directos al código fuente.

## Capabilities and Constraints

- **Contenido de la web:** la clave `web` de `data/profile.json` define la portada (tres casos y siete proyectos más, todos con imagen, frase y stack; cuatro capacidades, trayectoria, certificados y contacto) y las tres páginas de caso (`lexitrace`, `studyai`, `difusion`). La web prioriza; `README.md` conserva el catálogo completo.
- **Rendimiento y privacidad estrictos:** recursos 100% locales bajo `/DiegoRomanP/` (cero peticiones a terceros en la web, cero trackers, cero `img.shields.io` remotos en HTML/CSS; los badges y widgets visuales se renderizan localmente), JavaScript first-party acotado por página (`<= 35 kB` gzip; `<= 100 kB` en los casos con demostración interactiva), carga rápida (LCP/CLS/INP optimizados).
- **Tema y movimiento:** soporte de tema claro, oscuro y sistema (`prefers-color-scheme` + control accesible `>= 44×44px`), transiciones de scroll y animaciones fluidas que degradan limpiamente con `prefers-reduced-motion: reduce` y sin JavaScript.
- **Compatibilidad de datos y CI:** preservar la estructura validada en `data/profile.json` (`profile.projects` + `readmeShowcase`), los SVG generados por `scripts/github-stats.mjs`, la paridad de `README.md` (`npm run readme:check`) y el artefacto estático sin archivos privados ni secretos (`main_fullstack_ia.*` excluido).

## Brand Commitments

- **Nombre e identidad:** Diego Román (`@DiegoRomanP`), Ciencia de la Computación — Universidad Nacional de Ingeniería (UNI), Lima, Perú.
- **Idioma y voz:** Español técnico, directo, sobrio y orientado a hechos verificables (sin exageraciones ni afirmaciones no comprobables).
- **Contacto público:** correo profesional, LinkedIn, GitHub y un CV sin teléfono. El trabajo en equipo se identifica como tal y no se presenta experiencia laboral formal que no exista.

## Evidence on Hand

- `data/profile.json`: datos canónicos de perfil, educación, certificaciones, idiomas y `readmeShowcase` (3 pilares, 6 proyectos destacados, 3 de ecosistema/plugins, 4 grupos de stack).
- `data/github-stats.json`: snapshot verificable de la API pública de GitHub (27 repos propios sin forks, 1 estrella, 7 seguidores, 6 lenguajes principales).
- `public/assets/profile-hero-dark.svg` y `public/assets/profile-hero-light.svg`: banners vectoriales del README.
- `public/assets/github-telemetry-dark.svg`, `public/assets/github-telemetry-light.svg` y `public/assets/github-languages.svg`: telemetría SVG generada desde `github-stats.json`.
- `public/assets/lexitrace-flow.svg` y `public/assets/lexitrace-flow-mobile.svg`: diagramas vectoriales del flujo de trazabilidad de LexiTrace.
- `public/assets/favicon.svg`: favicon local.
- **Ausencias que no se deben fabricar:** no existen testimonios de clientes, métricas de tráfico privado, teléfono ni DNI publicados ni fotos de estudio; no inventar métricas fuera de `data/profile.json` y `data/github-stats.json`.

## Product Principles

1. **Evidencia antes que adjetivos:** cada proyecto y cifra muestra alcance verificable, stack exacto y enlace directo al repositorio o demo.
2. **Velocidad y autonomía local:** cero dependencias de red de terceros en runtime; el primer render debe ser inmediato incluso en conexiones lentas.
3. **Fuente única de verdad:** la web y `README.md` leen los mismos datos validados para evitar divergencias.
4. **Movimiento con propósito y control:** las transiciones de scroll y microinteracciones guían la lectura sin ocultar contenido ni penalizar el rendimiento o `prefers-reduced-motion`.

## Accessibility & Inclusion

- Contraste mínimo WCAG AA (`>= 4.5:1` en texto y metadatos) tanto en modo claro como oscuro.
- Navegación completa por teclado (`skip-link`, `:focus-visible` claro, objetivos táctiles `>= 44×44px`).
- Semántica HTML estricta (`lang="es"`, un único `<h1>`, landmarks `header`/`nav`/`main`/`footer`, texto alternativo en todas las imágenes y SVG, equivalentes textuales para gráficos de lenguajes).
