# Reenfoque del portafolio a AI / Software Engineer

- **Estado:** terminado
- **Último cambio:** 2026-12-25
- **Tipo:** tarea nueva. Rama `feat/portfolio-ai-engineer-refocus`, en worktree. Sin `git push` hasta que Diego lo indique.
- **Ejecución:** tarea por tarea con `superpowers:subagent-driven-development` o `superpowers:executing-plans`. Este documento es a la vez el diseño y el plan.

**Objetivo:** que un reclutador técnico entienda en segundos que Diego es estudiante de Ciencia de la Computación enfocado en AI Engineering y Software Engineering, y lo compruebe con tres proyectos que se ven funcionar.

**Arquitectura:** Astro estático en GitHub Pages. La portada no carga React. Cada caso de estudio tiene página propia; React solo se hidrata (`client:visible`) en las demostraciones de LexiTrace y Difusión. Todo el contenido nuevo vive en `profile.web`, dentro de `data/profile.json`; `readmeShowcase` y `README.md` no cambian.

**Stack:** Astro `^7.4.9` (hoy 7.3.5), `@astrojs/react` 7.1.x, React 19, TypeScript, CSS nativo, `motion/mini`.

## Enfoques considerados

| Enfoque | Decisión |
|---|---|
| Ajustar solo textos y defectos | Descartado: seguiría sin mostrar productos |
| **Reenfocar sobre Astro con React puntual** | **Aprobado por Diego el 2026-12-25** |
| Migrar a Next.js o React + Vite | Descartado: ~130 kB y ~61 kB de JS base frente a 4 kB, sin mejora visible en un sitio estático |

## Restricciones globales

- Sin comentarios en el código. Código mínimo.
- Commits en inglés, Conventional Commits, uno por utilidad o función relevante.
- Cero peticiones a terceros en runtime; recursos bajo `/DiegoRomanP/`.
- `output: "static"`, sin `adapter`.
- WCAG AA (texto ≥ 4.5:1), foco visible, objetivos táctiles ≥ 44×44 px, funcional sin JS y con `prefers-reduced-motion`.
- No inventar experiencia ni métricas. No hay experiencia laboral formal: usar "Experiencia práctica".
- Difusión y Save a Life se presentan como trabajo en equipo.
- El teléfono no se publica, ni en la web ni en el CV.
- ACECOM Market Automation no aparece hasta que Diego confirme el permiso.
- What-AI-Do enlaza solo al repositorio: el paquete npm no está publicado.

## Decisiones de diseño

**Titular:** `Diego Román` como `<h1>`; debajo, `Estudiante de Ciencia de la Computación en la UNI, enfocado en AI Engineering y Software Engineering`; frase: `Construyo software con IA, del modelo al producto.`

**Orden de la portada:** `#inicio`, `#proyectos` (3 casos), `#mas-proyectos`, `#capacidades`, `#trayectoria`, `#contacto`.

**Casos:** `lexitrace` (RAG), `studyai` (aplicación full stack con IA), `difusion` (deep learning).

**Más proyectos:** What-AI-Do, Save a Life, Jaqaru Aprende, Context IA Obsidian, LegalHub PE, Give me some Credit, Operación Tigre.

**Certificados:** principales: Diplomado en Ciencia de Datos Avanzada, AI Foundations Associate, Claude Code in Action, Claude Code 101, AWS Concepts, AWS Cloud Technology and Services Concepts. Secundarios: Fundamentos de Azure, Introducción a DevOps. Power BI se omite.

**Cuadrícula:** un único contenedor para portada, cabecera, secciones y pie: `--container: 1520px`, `--gutter: clamp(1.25rem, 4vw, 4rem)`. Texto corrido ≤ 68ch.

**Color por área** (contraste calculado sobre las tres superficies de cada tema; mínimo 4.78:1):

| Token | Oscuro | Claro |
|---|---|---|
| `--area-rag` | `#2dd4bf` | `#0b665e` |
| `--area-dl` | `#f2b84b` | `#7d5200` |
| `--area-auto` | `#ff8a6b` | `#a63a1f` |
| `--area-full` | `#7cb8ff` | `#1f5a9e` |

**Movimiento:** transición entre páginas con `@view-transition { navigation: auto }` (CSS, sin JS) y `view-transition-name` compartido entre la miniatura y la cabecera del caso; revelado al hacer scroll existente; demostraciones de LexiTrace y Difusión. Solo se animan `transform` y `opacity`.

## Métricas de aceptación

1. **Mensaje:** nombre, "Estudiante de Ciencia de la Computación", "AI Engineering" y "Software Engineering" visibles sin scroll a 390×844 y 1440×900.
2. **Prueba visual:** 3 de 3 casos con imagen real y página propia.
3. **Alineación:** a 1440, 1920 y 2560 px, el borde izquierdo de cabecera, `<h1>`, secciones y pie difiere ≤ 1 px, y los márgenes izquierdo y derecho difieren ≤ 1 px.
4. **Responsive:** sin desbordamiento horizontal a 320, 390, 768, 1024, 1440, 1920 y 2560 px. Portada a 390 px ≤ 9 500 px de alto (hoy 12 652).
5. **JavaScript gzip por página:** portada y StudyAI ≤ 35 kB, sin React; LexiTrace y Difusión ≤ 100 kB.
6. **Rendimiento en preview local:** LCP < 1.5 s, CLS < 0.05; imagen principal ≤ 150 kB (hoy 364 kB).
7. **Accesibilidad:** contraste AA en ambos temas, recorrido completo con teclado y sin animación con movimiento reducido.
8. **Compartir:** `og:title`, `og:description`, `og:image` (1200×630) y `twitter:card` en todas las páginas.
9. **Calidad:** `npm run check`, `npm run build`, `npm test` y `npm run check:budget` terminan en 0; 0 errores de consola y 0 peticiones externas.

## Dependencias entre fases

```text
F0 preparación → F1 datos y herramientas → F2 base visual → F3A portada ───┐
                                                          → F3B casos ─────┼→ F4 integración → F5 verificación → F6 review
                                                          → F3C demos ─────┘
```

F0, F1, F2, F4, F5 y F6 son **bloqueantes**. F3A, F3B y F3C son **paralelas**: no comparten archivos, un agente y un worktree por pista.

## Riesgos a cubrir con pruebas

1. JavaScript desactivado: las demostraciones muestran su último estado y todo el texto (Tarea 7).
2. Movimiento reducido activado a mitad de una animación: se detiene y queda el estado final (Tarea 7).
3. Navegador sin View Transitions: la navegación funciona sin transición (Tarea 8).
4. Entrada directa a un caso o a un ancla: la cabecera fija no tapa el título (Tareas 3 y 8).
5. Titulares largos a 320 px o con zoom del 200 %: sin cortes (Tarea 9).

---

## Fase 0 — Preparación (bloqueante)

**Skill:** `superpowers:using-git-worktrees`

- [x] Crear la rama y el worktree desde `main`. No tocar el cambio local de `.pi/settings.json`.
- [x] `npm ci && npm run check && npm run build && npm test && npm run check:budget`. Esperado: todo en 0. Si algo falla, parar y avisar.
- [x] Commit de este plan: `docs: add AI engineer refocus plan`.

## Fase 1 — Datos y herramientas (bloqueante)

### Tarea 1: contenido `profile.web`

**Skills:** `superpowers:test-driven-development`, `security-and-hardening`

**Archivos:** modificar `data/profile.json`, `src/types.ts`, `scripts/check-profile-data.mjs`; crear `tests/web-content.test.mjs`.

**Produce:** `validateWebContent(web, username): void`, exportada, llamada desde `validateProfileData`; y estos tipos:

```ts
type Area = "rag" | "dl" | "auto" | "full";
type CaseStudy = {
  slug: "lexitrace" | "studyai" | "difusion";
  name: string; area: Area; tagline: string;
  problem: string; solution: string; result: string;
  decisions: { title: string; reason: string }[];
  limits: string; team: string | null; stack: string[];
  repoUrl: string; image: { src: string; alt: string };
};
type WebProject = { name: string; area: Area; summary: string; url: string; liveUrl?: string; team?: string };
type Capability = { area: Area; title: string; summary: string; evidence: { label: string; href: string }[] };
type Certificate = { name: string; issuer: string; period: string; tier: "main" | "secondary" };
type WebContent = {
  hero: { role: string; pitch: string };
  caseStudies: CaseStudy[]; moreProjects: WebProject[]; capabilities: Capability[];
  practice: { title: string; period: string; summary: string; href: string }[];
  certificates: Certificate[];
  contact: { email: string; cv: string };
};
```

- [x] Escribir pruebas que fallen:
  - los slugs son exactamente `["lexitrace", "studyai", "difusion"]`;
  - hay 4 capacidades, una por área, cada una con al menos una evidencia;
  - los 6 certificados principales coinciden con la lista de este plan;
  - `difusion.team` no es `null`;
  - se rechaza una `repoUrl` fuera de `github.com/DiegoRomanP/`;
  - se rechaza cualquier clave `phone` y cualquier `email` fuera de `web.contact`;
  - `contact.cv` es exactamente `assets/cv-diego-roman.pdf`.
- [x] `node --test tests/web-content.test.mjs`. Esperado: FAIL.
- [x] Implementar el validador. La regla que prohíbe datos sensibles sigue activa; la única excepción es `web.contact.email`.
- [x] Redactar el contenido en primera persona, usando solo hechos de los README públicos. Métricas permitidas en Difusión: `87 274 pasos`, `FID 10.10`, `KID 0.0039`, `4 152 imágenes de test`.
- [x] `npm run check` y la prueba. Esperado: PASS, con `README.md` sin cambios.
- [x] Commit: `feat: add web content model for case studies and contact`.

### Tarea 2: React y presupuesto por página

**Skills:** `ci-cd-and-automation`, `performance-optimization`

**Archivos:** modificar `package.json`, `package-lock.json`, `astro.config.mjs`, `tsconfig.json`, `scripts/check-bundle-budget.mjs`; crear `tests/bundle-budget.test.mjs`.

**Produce:** `collectPageScripts(html: string, distDir: string): Promise<string[]>`, que sigue `<script src>`, `component-url`, `renderer-url` y los `import` estáticos; y `budgetFor(pagePath: string): number`.

- [x] Prueba que falle: `budgetFor("index.html")` es `35 * 1024`; `budgetFor("proyectos/lexitrace/index.html")` y `budgetFor("proyectos/difusion/index.html")` son `100 * 1024`; un script importado desde dos módulos cuenta una sola vez.
- [x] Actualizar Astro a `^7.4.9` y añadir `@astrojs/react`, `react`, `react-dom` y sus tipos. `oxc-transform-react` debe quedar en `>=0.145.0 <0.157.0`, el rango que exige la integración.
- [x] Implementar el presupuesto por página y ejecutar las cuatro verificaciones. Esperado: 0, y la portada sin React.
- [x] `npm audit`: comparar con `MAINTENANCE.md` y documentar diferencias.
- [x] Commits: `build: upgrade Astro and add React integration` y `ci: enforce JavaScript budget per page`.

## Fase 2 — Base visual (bloqueante)

### Tarea 3: cuadrícula, cabecera y portada

**Skills:** `modern-web-guidance`, `frontend-ui-engineering`, `impeccable`

**Archivos:** crear `src/layouts/BaseLayout.astro`, `src/components/StickyHeader.astro`, `src/components/HomeHero.astro`, `src/styles/tokens.css`, `src/styles/base.css`; crear `public/assets/plates/monolith-mesh.webp`; crear `src/components/PageFooter.astro` (sustituye a `SiteFooter`, que la portada actual usa hasta la Fase 4), `src/styles/fonts.css` y `tests/web-layout.test.mjs`.

**Produce:**
- `BaseLayout` con props `{ title: string; description: string; path: string; ogImage?: string }`: `<head>`, fuentes, tema sin parpadeo, enlace de salto, cabecera y pie.
- Clase `.container` con los tokens `--container` y `--gutter`, y los cuatro tokens de área.

- [x] Pruebas que fallen: los 8 colores de área cumplen ≥ 4.5:1 sobre las superficies de su tema; `--container` es `1520px`; las secciones con ancla tienen `scroll-margin-top`; `BaseLayout` incluye las etiquetas Open Graph.
- [x] Implementar. La imagen principal se funde con el fondo en sus cuatro lados mediante `mask-image`, sin bordes visibles. Cabecera `position: sticky` con enlaces a secciones; en móvil, menú con `popover` nativo utilizable sin JS (sustituye a `<details>`: se cierra con Escape y al pulsar fuera).
- [x] Botones de la portada: `Ver proyectos`, `Descargar CV`, `Contacto`.
- [x] Medir con Playwright las métricas 1 y 3.
- [x] Capturas a 390 y 1440 px en ambos temas y **parada para el visto bueno visual de Diego** antes de la Fase 3.
- [x] Commits: `feat: add shared layout grid and area color tokens` y `feat: add role-focused hero and sticky header`.

## Fase 3 — Contenido (tres pistas paralelas)

### Tarea 4 (pista A): secciones de la portada

**Skills:** `frontend-ui-engineering`, `modern-web-guidance`

**Archivos:** crear `src/components/home/{CaseStudies,MoreProjects,Capabilities,Trajectory,Contact}.astro`, `src/styles/home.css`, `tests/web-home.test.mjs`.

**Consume:** `profile.web`. **Produce:** cada componente recibe `{ web: WebContent; baseUrl: string }`; `CaseStudies` asigna `view-transition-name: case-<slug>` a cada imagen.

- [x] Pruebas que fallen: 3 casos enlazados a `/DiegoRomanP/proyectos/<slug>/`; 7 proyectos adicionales; cada capacidad enlaza a su evidencia; no aparecen contadores de estrellas ni de seguidores; Difusión y Save a Life indican trabajo en equipo.
- [x] Implementar. Los casos usan composiciones amplias alternadas; los demás proyectos, una lista compacta. La actividad de GitHub queda en una línea: repositorios públicos y enlace al perfil.
- [x] Commit por sección, por ejemplo `feat: add case studies section`.

### Tarea 5 (pista B): material visual y CV

**Skills:** `performance-optimization`, `anthropic-skills:pdf`

**Archivos:** crear `src/assets/cases/{lexitrace,studyai,difusion}/*`, `public/assets/og/{home,lexitrace,studyai,difusion}.png`, `public/assets/cv-diego-roman.pdf`; modificar `tests/test_profile.py`.

- [x] Copiar desde los repositorios públicos: `mesa-evidencia-desktop-1440.png` de LexiTrace; `02-inicio` y `09-sesion-estudio` de StudyAI (las otras dos muestran pantallas vacías); `evidencia/denoising.gif`, `muestras_64.png` y `previews/step_*.png` de Difusión. Revisar cada imagen: sin datos personales ni claves.
- [x] Extraer 6 fotogramas de `denoising.gif` como `difusion/noise-0.webp` … `noise-5.webp`.
- [x] Compilar con `lualatex` una copia de `cv/main_fullstack_ia.tex` sin teléfono, fuera de ambos repositorios, y copiar solo el PDF. `/main_fullstack_ia.*` sigue ignorado.
- [x] Prueba: el único PDF en `dist` es `assets/cv-diego-roman.pdf`, y ni su texto ni sus metadatos contienen el teléfono. **Diego revisa el PDF antes del commit.**
- [x] Commits: `feat: add case study media` y `feat: add public CV without phone number`.

### Tarea 6 (pista B): páginas de caso

**Skills:** `frontend-ui-engineering`, `modern-web-guidance`

**Archivos:** crear `src/pages/proyectos/[slug].astro`, `src/components/case/{CaseHeader,CaseBody,CaseNav}.astro`, `src/styles/case.css`, `tests/web-case.test.mjs`.

**Produce:** ranura `demo` en `CaseBody` para las islas de la Tarea 7.

- [x] Pruebas que fallen: se generan exactamente 3 páginas con un solo `<h1>`; cada una muestra problema, solución, decisiones, resultado, límites y stack; enlaza al repositorio, al caso siguiente y a la portada.
- [x] Implementar con `getStaticPaths()` sobre `web.caseStudies` e imágenes de `astro:assets` con dimensiones explícitas.
- [x] Commit: `feat: add case study pages`.

### Tarea 7 (pista C): demostraciones con React

**Skills:** `superpowers:test-driven-development`, `frontend-ui-engineering`

**Archivos:** crear `src/lib/demo-steps.ts`, `src/islands/{RagTraceDemo,DiffusionDemo}.tsx`, `src/styles/demos.css`, `tests/demo-steps.test.mjs`.

**Produce:** `clampStep(step: number, total: number): number`; `ragStages: { id: "pdf" | "chunks" | "search" | "answer"; title: string; text: string }[]`; `<RagTraceDemo />`; `<DiffusionDemo frames={{ src: string; alt: string }[]} />`.

- [x] Pruebas que fallen: `clampStep(-1, 4)` es `0`, `clampStep(9, 4)` es `3`, `clampStep(NaN, 4)` es `0`; `ragStages` tiene 4 etapas en ese orden.
- [x] `RagTraceDemo`: el visitante avanza PDF → fragmentos → búsqueda → respuesta con cita, y puede elegir una pregunta sin evidencia para ver la abstención. Rótulo visible: `Simulación con datos de ejemplo`.
- [x] `DiffusionDemo`: control deslizante nativo entre los 6 fotogramas, más un botón de reproducir y pausar.
- [x] El HTML del servidor muestra el estado final y todo el texto. Si se activa el movimiento reducido, se detiene en el estado final.
- [x] Commits: `feat: add interactive RAG trace demo` y `feat: add diffusion denoising demo`.

## Fase 4 — Integración (bloqueante)

### Tarea 8: ensamblaje y transiciones

**Skills:** `modern-web-guidance`, `code-simplification`

**Archivos:** modificar `src/pages/index.astro`, `src/pages/proyectos/[slug].astro`, `src/scripts/site.ts`, `src/styles/base.css`, `tests/profile.test.mjs`, `tests/test_profile.py`; eliminar `ExhibitionHero`, `PillarsBand`, `ProjectsGallery`, `PluginsShowcase`, `TelemetryRoom`, `StackMatrix`, `CredentialsRoom`, `SiteFooter` y `src/styles/exhibition.css`.

- [x] Fusionar las tres pistas y montar la portada y las demostraciones con `client:visible`.
- [x] Añadir las transiciones entre páginas dentro de `@media (prefers-reduced-motion: no-preference)`; duración de 250 a 400 ms.
- [x] Antes de eliminar cada componente, comprobar con `grep` que ni `landing-preview.astro` ni `README.md` lo usan. Los SVG del README se conservan.
- [x] Adaptar las pruebas antiguas: nuevos anclajes, carpeta `proyectos` en `dist`, `mailto:` permitido solo para el correo de contacto. Mantener las garantías de privacidad, recursos locales, contraste y ausencia de rastreadores.
- [x] Las cuatro verificaciones en 0.
- [x] Commits: `feat: assemble refocused home and page transitions` y `refactor: remove superseded exhibition components`.
- [x] Añadido en la integración: `src/styles/site.css` carga la base en `@layer base`, porque la compilación enlaza la hoja del caso antes que la base y esta anulaba sus estilos.

## Fase 5 — Verificación y documentación (bloqueante)

### Tarea 9

**Skills:** `superpowers:verification-before-completion`, `documentation-and-adrs`

- [x] `npm run preview` y Playwright en las 4 páginas, a los 7 anchos y en ambos temas. Registrar métricas 1 a 8 en una tabla.
- [x] Recorrido con teclado, sin JavaScript, con movimiento reducido, zoom al 200 % y entrada directa por URL y por ancla.
- [x] Revisar consola, red y registros del servidor.
- [x] Actualizar `.docs/frontend/portfolio-architecture.md`, `DESIGN.md` y `PRODUCT.md`, que hoy prohíbe publicar el correo.
- [x] Commit: `docs: update portfolio architecture and design system`.

**Resultados (2026-12-25, `npm run preview`, 4 páginas × 7 anchos × 2 temas = 56 cargas):**

| Métrica | Resultado |
|---|---|
| 1. Mensaje visible sin scroll | Sí, en los 7 anchos |
| 2. Casos con imagen y página | 3 de 3 |
| 3. Alineación y márgenes | Diferencia de 0 px |
| 4. Responsive | Sin desbordamiento; portada a 390 px: 8 331 px |
| 5. JavaScript gzip | Portada y StudyAI 3,9 kB; LexiTrace 75,2 kB; Difusión 74,9 kB |
| 6. Rendimiento | LCP máximo 604 ms; CLS máximo 0,012; imagen principal 91 kB |
| 7. Accesibilidad | Contraste AA, incluido el texto sobre la imagen en 13 anchos; teclado completo; sin animación con movimiento reducido; zoom al 200 % sin cortes |
| 8. Compartir | Metadatos completos e imágenes de 1200×630 en las 4 páginas |
| 9. Calidad | Verificaciones en 0; 65 pruebas de Node y 13 de Python; sin errores de consola ni peticiones externas |

Comprobado en Chrome y Firefox. Safari queda sin probar: faltan dependencias de WebKit en el equipo.

## Fase 6 — Code review final (bloqueante)

**Skills:** `code-review-and-quality`, `superpowers:requesting-code-review`

- [x] Revisar el diff completo con un agente sin contexto previo, frente a las 9 métricas y las restricciones globales: corrección, seguridad, privacidad, accesibilidad, rendimiento y simplicidad.
- [x] Corregir los hallazgos y repetir las verificaciones afectadas.
- [x] Entregar a Diego capturas, tabla de métricas y pendientes. Con su confirmación: estado `terminado` y registro en Engram con la ruta de este plan.
- [x] `git push` de la rama autorizado por Diego; pull request #1 abierto. El merge lo decide Diego.

**Revisión (2026-12-25):** 0 hallazgos críticos, 3 importantes y 7 menores. Corregidos: auditoría de privacidad en las cuatro páginas, rechazo de teléfonos y correos no aprobados en los datos, transiciones de `transform` con movimiento reducido, una prueba que no podía fallar, props sin uso, guía para añadir casos y precisión sobre los extras de StudyAI.

**Aceptado sin cambio:** la detención de Difusión al activar movimiento reducido se verifica a mano; sin JavaScript, el menú móvil queda abierto al elegir una sección; en CI, sin `pdftotext`, se omite la prueba del teléfono en el CV.

**Seguimiento fuera de este plan:** confirmar que Operación Tigre fue en equipo, permiso de ACECOM y borrado de los archivos sin uso.

## Fuera de alcance

- Migrar de framework, dominio propio, versión en inglés y chatbot con modelo real.
- Cambios en `README.md`, en `landing-preview` o en otros repositorios.
