# Tarjetas visuales, letra legible y movimiento

- **Estado:** aprobado
- **Último cambio:** 2026-12-25
- **Tipo:** tarea nueva. Rama `feat/portfolio-visual-cards`, creada desde `main` publicado (`99c6b11`), en `.worktrees/visual-cards`. Sin `git push` hasta que Diego lo indique.
- **Ejecución:** tarea por tarea con `superpowers:subagent-driven-development` o `superpowers:executing-plans`. Este documento es a la vez diseño y plan.

**Objetivo:** que quien visite la portada entienda qué desarrolla Diego viendo imágenes e iconos, con muy poca lectura.

**Arquitectura:** Astro estático. Cada proyecto es una tarjeta con imagen, nombre, frase y stack con iconos, siempre visibles; el detalle se abre con `<details>` nativo. Los iconos se insertan como SVG al compilar. El movimiento es CSS, con el código actual de `site.ts` como alternativa.

**Stack:** Astro 7.5.3, TypeScript, CSS nativo, `motion/mini`, IBM Plex Sans local y `simple-icons` 16.41.0 (CC0) solo en compilación.

## Enfoques considerados

| Enfoque | Decisión |
|---|---|
| **A. Tarjetas visuales expansibles** | **Elegido por Diego el 2026-12-25** |
| B. Escenas a pantalla completa con scroll fijo | Descartado: más lento de recorrer y delicado en móvil |
| C. Retocar la estructura actual | Descartado: seguiría pareciendo una lista |

Petición de Diego: «el stack siempre muestra y si puedes también sus iconos cuando los menciones, es más visual, porque el fin es comunicar de forma rápida, efectiva, que lea poco, vea más y así entienda lo que se desarrolla».

## Restricciones globales

- Sin comentarios en el código. Código mínimo.
- Commits en inglés, Conventional Commits, uno por utilidad o función relevante.
- Cero peticiones a terceros en runtime. La portada no carga React.
- WCAG AA, foco visible, objetivos táctiles ≥ 44×44 px, contenido completo sin JavaScript y con movimiento reducido.
- El stack nunca queda dentro de `<details>`. Cada icono es decorativo (`aria-hidden`) y lleva el nombre escrito al lado.
- Solo capturas reales, sin datos personales, claves ni rutas privadas. No se inventan interfaces ni métricas.
- Difusión, Save a Life y Operación Tigre muestran «En equipo» sin abrir la tarjeta.
- No cambian `README.md`, `readmeShowcase`, los colores ni las URL.

## Decisiones de diseño

**Letra:** IBM Plex Sans, pesos 400 y 600, para todo. Se retiran Inria Serif, Gothic A1 y JetBrains Mono. Texto base de 18 px e interlineado 1.6; `h1` de `clamp(3rem, 8vw, 7rem)`, peso 600, interlineado 1 y espaciado `-0.03em`.

**Portada a partir de 900 px:** LexiTrace ocupa 7 de 12 columnas y dos filas; StudyAI y Difusión se apilan en las otras 5. Los siete proyectos restantes van en tres columnas; el último ocupa las tres, con la imagen al lado. Entre 600 y 899 px, dos columnas; por debajo, una.

```text
┌──────────────────────┐ ┌──────────────┐
│                      │ │ StudyAI      │
│   imagen LexiTrace   │ │ [React] [Py] │
│                      │ ├──────────────┤
│ LexiTrace            │ │ Difusión     │
│ Respuestas con fuente│ │ [PyTorch]    │
│ [FastAPI] [Qdrant]…  │ │ En equipo    │
│ ▸ Detalles           │ │ ▸            │
└──────────────────────┘ └──────────────┘
```

**Al abrir un caso:** problema, solución y resultado. **Al abrir otro proyecto:** el resumen actual. Los enlaces al caso, repositorio y demo quedan siempre visibles. Se pueden abrir varias tarjetas.

**Capacidades:** título, iconos y enlaces de evidencia visibles; la explicación, al abrir. **Trayectoria:** formación y títulos de experiencia visibles; resúmenes y certificados, al abrir. El resumen de certificados dice `8 certificados: Anthropic, Oracle, DataCamp y más`.

**Frases visibles**

| Proyecto | Frase | Stack |
|---|---|---|
| LexiTrace | Respuestas legales con su fuente | actual |
| StudyAI | De tus apuntes a un plan de estudio | actual |
| Difusión desde cero | Del ruido a una imagen | actual |
| What-AI-Do | Mira qué hacen tus agentes | TypeScript, MCP, SQLite |
| Save a Life | Conecta hospitales y donantes | React, Node.js, Express, Supabase, PostgreSQL |
| Jaqaru Aprende | Aprende jaqaru sin conexión | Python, FastAPI, Preact, TypeScript, PostgreSQL |
| Context IA Obsidian | IA dentro de tus notas | TypeScript, Obsidian |
| LegalHub PE | Claude Code para derecho peruano | Claude Code, Bash |
| Give me some Credit | Predice el riesgo crediticio | Python, XGBoost, FastAPI, Streamlit, Docker |
| Operación Tigre | Videojuego 3D y 2D | Python, Pygame, OpenGL |

El stack nuevo sale de los README y lenguajes de cada repositorio. ChromaDB, XGBoost, DDPM/DDIM, SDEdit y Pygame se muestran solo con texto si `simple-icons` no tiene su marca; Diffusers usa el icono de Hugging Face.

**Movimiento**

| Momento | Efecto |
|---|---|
| Entrada por scroll | opacidad 0 → 1 y 48 px hacia arriba; imagen de escala 0.94 a 1; rango `entry 0%` a `entry 60%` |
| Salida por scroll | 32 px hacia arriba; solo la imagen baja a opacidad 0.25; rango `exit 50%` a `exit 100%` |
| Tarjeta abierta | sin efecto de salida, para no atenuar lo que se está leyendo |
| Abrir y cerrar | altura y opacidad, 320 ms; el indicador gira 45° |
| Puntero o foco | la imagen escala a 1.03 en 300 ms |
| Entre páginas | transición actual de 320 ms |

La salida por scroll exige `animation-timeline: view()`. Sin él, `site.ts` anima solo la entrada. La altura se anima con `interpolate-size`; donde no exista, la tarjeta se abre al instante y el contenido aparece con opacidad.

## Métricas de aceptación

1. **Texto:** ≤ 250 palabras visibles en `main` con las tarjetas cerradas, sin contar los nombres del stack (hoy 572 en total).
2. **Imágenes:** 10 de 10 proyectos con imagen real (hoy 3). Si una captura no se puede obtener, se para y se consulta a Diego.
3. **Stack:** visible en los 10 proyectos con todo cerrado; icono en el 100 % de las tecnologías que tienen marca en `simple-icons`.
4. **Altura de portada:** ≤ 6 200 px a 1440 px (hoy 7 652) y ≤ 9 500 px a 390 px.
5. **Movimiento:** entrada y salida comprobadas en Chromium; apertura y cierre con ratón, teclado y toque; ninguna animación con movimiento reducido.
6. **Legibilidad:** texto corrido ≥ 18 px, metadatos ≥ 15 px, contraste ≥ 4.5:1 en ambos temas.
7. **Responsive:** sin desbordamiento a 320, 390, 768, 1024, 1440, 1920 y 2560 px, con tarjetas abiertas y cerradas.
8. **Rendimiento en preview local:** LCP < 1.5 s, CLS < 0.05, imágenes de portada ≤ 800 kB tras recorrerla a 1440 px, JavaScript ≤ 35 kB gzip.
9. **Calidad:** `check`, `build`, `test` y `check:budget` en 0; 0 errores de consola y 0 peticiones externas.

## Riesgos a cubrir con pruebas

1. Sin JavaScript: las tarjetas abren y no hay contenido oculto (Tarea 4).
2. Tarjeta abierta más alta que la pantalla: no se atenúa al leerla (Tarea 7).
3. Tecnología sin icono: aparece su nombre, sin hueco (Tarea 3).
4. Movimiento reducido: todo queda visible al instante (Tarea 7).
5. Nombre o stack largo a 320 px: pasa de línea, sin cortes (Tarea 8).

## Dependencias entre fases

```text
F0 → F1 letra, datos, iconos → F2A tarjetas ───────────┐
                             → F2B capacidades y resto ─┼→ F3 movimiento → F4 verificación → F5 review
                             → F2C páginas de caso ─────┘
```

F0, F1, F3, F4 y F5 son **bloqueantes**. F2A, F2B y F2C son **paralelas**: no comparten archivos, un agente y un worktree por pista.

---

## Fase 0: preparación (bloqueante)

**Skill:** `superpowers:using-git-worktrees`

- [x] En `.worktrees/visual-cards`, ejecutar `npm ci` y la verificación de la Fase 4, paso 1. Si algo falla antes de empezar, parar y avisar.
- [x] Commit: `docs: add visual cards plan`.

## Fase 1: base (bloqueante)

### Tarea 1: tipografía

**Skills:** `frontend-ui-engineering`, `modern-web-guidance`

**Archivos:** modificar `src/styles/fonts.css`, `src/styles/{tokens,base,home,case,demos}.css`, `src/layouts/BaseLayout.astro`, `tests/profile.test.mjs`; crear `public/assets/fonts/ibm-plex-sans-{400,600}-{latin,latin-ext}.woff2` y borrar las fuentes retiradas.

**Produce:** `--font-display` y `--font-body` con IBM Plex Sans; desaparece `--font-mono`.

- [x] Cambiar la prueba de `profile.test.mjs`: precarga de `ibm-plex-sans-400-latin.woff2` y `ibm-plex-sans-600-latin.woff2`, única familia `IBM Plex Sans`, y ausencia de `Inria Serif`, `Gothic A1` y `JetBrains Mono` en CSS y layout.
- [x] `node --test tests/profile.test.mjs`. Esperado: FAIL.
- [x] Copiar los `woff2` de `@fontsource/ibm-plex-sans` 6.0.0 (OFL-1.1), sin añadir la dependencia. Aplicar los valores de «Letra» y pasar los pesos 700 a 600.
- [x] Repetir la prueba. Esperado: PASS. Commit: `feat: switch typography to IBM Plex Sans`.

### Tarea 2: datos e imágenes

**Skills:** `test-driven-development`, `security-and-hardening`

**Archivos:** modificar `data/profile.json`, `src/types.ts`, `scripts/check-profile-data.mjs`, `tests/web-content.test.mjs`; crear `src/assets/projects/<slug>.webp`.

**Produce:** `WebProject` gana `slug: string`, `tagline: string`, `stack: string[]` e `image: { src: string; alt: string }`; `Capability` gana `stack: string[]`. Los slugs son `what-ai-do`, `save-a-life`, `jaqaru-aprende`, `context-ia-obsidian`, `legalhub-pe`, `give-me-some-credit` y `operacion-tigre`.

- [x] Pruebas nuevas: las frases y stacks coinciden con la tabla; toda frase tiene ≤ 8 palabras; cada `image.src` existe y pesa ≤ 150 kB; `alt` no está vacío; el validador rechaza un proyecto sin `stack`, `tagline` o `image`.
- [x] `node --test tests/web-content.test.mjs`. Esperado: FAIL.
- [x] Obtener las imágenes de los repositorios: Save a Life `ui-01-inicio-portada.png`, Jaqaru `learner-tarjeta-escritura.webp`, Give me some Credit `imagen-streamlit-prediction-result-riesgo-Bajo.png`, Operación Tigre `.docs/graphics/after/hub_unibot.png`.
- [x] Capturar What-AI-Do (visor local con datos de demostración en una base temporal), Context IA Obsidian (plugin en una bóveda temporal) y LegalHub PE (skills en una terminal). No usar bases, notas ni claves de Diego. Si una no es viable, parar y consultarle.
- [x] Revisar cada imagen a tamaño completo en busca de datos personales. Convertir a WebP de 1200 px de ancho como máximo.
- [x] Repartir en `Capability.stack` tecnologías ya usadas por sus proyectos de evidencia: `rag` Qdrant, FastAPI, ChromaDB; `dl` PyTorch, Diffusers, XGBoost; `auto` MCP, TypeScript, Obsidian; `full` React, TypeScript, FastAPI, Docker.
- [x] Prueba y `npm run check`. Esperado: PASS y `README.md` sin cambios. Commit: `feat: add taglines, stacks and images for every project`.

### Tarea 3: iconos del stack

**Skill:** `test-driven-development`

**Archivos:** modificar `package.json`, `package-lock.json`; crear `src/lib/tech-icons.ts`, `src/components/TechStack.astro`, `src/styles/tech-stack.css`, `tests/tech-stack.test.mjs`.

**Produce:** `techIcon(name: string): { path: string } | undefined` y `<TechStack items={string[]} label={string} />`, un `<ul class="tech-stack">` con SVG de 24×24 en `currentColor` y el nombre de cada tecnología.

- [x] Pruebas: `techIcon("FastAPI")` y `techIcon("React")` devuelven un `path`; `techIcon("SDEdit")` es `undefined`; todo stack de `profile.web` se pinta con su nombre; cada SVG tiene `aria-hidden="true"`; sin icono no hay `<svg>`; toda tecnología sin icono pertenece a la lista ChromaDB, XGBoost, DDPM/DDIM, SDEdit, Pygame.
- [x] `node --test tests/tech-stack.test.mjs`. Esperado: FAIL.
- [x] Añadir `simple-icons` 16.41.0 como `devDependency` exacta e importar solo los iconos usados, por nombre. `Bash` usa `gnubash`, `MCP` `modelcontextprotocol` y `Diffusers` `huggingface`.
- [x] Repetir la prueba. Esperado: PASS. Commit: `feat: add tech stack list with icons`.

## Fase 2: secciones (paralela)

Cada pista carga `frontend-ui-engineering` y `test-driven-development`. Las tres reservan `data-reveal` para la Tarea 7 y no escriben animaciones.

### Tarea 4 (pista A): tarjetas de proyectos

**Archivos:** crear `src/components/home/ProjectCard.astro` y `src/styles/cards.css`; modificar `CaseStudies.astro`, `MoreProjects.astro` y `tests/web-home.test.mjs`.

**Consume:** `TechStack` y los campos de la Tarea 2.
**Produce:** `<article class="card" data-area data-reveal>` con `.card-media`, `.card-body`, `TechStack`, `.card-links` y `<details class="disclosure"><summary>Detalles</summary><div class="disclosure-content">`.

- [x] Pruebas: 3 y 7 `article`; en cada uno, imagen con dimensiones y `alt`, frase, y `tech-stack` y enlaces fuera de `<details>`; los casos contienen problema, solución y resultado dentro de `<details>`; «En equipo» fuera de `<details>`; ningún `<details>` lleva `open` ni depende de JavaScript; el título queda fuera de `<summary>`; cada `summary` tiene un nombre accesible con el del proyecto.
- [x] `node --test tests/web-home.test.mjs`. Esperado: FAIL.
- [x] Implementar la cuadrícula descrita, conservando `view-transition-name: case-<slug>`.
- [x] Repetir la prueba. Esperado: PASS. Commit: `feat: present projects as expandable visual cards`.

### Tarea 5 (pista B): portada, capacidades y trayectoria

**Archivos:** modificar `HomeHero.astro`, `Capabilities.astro`, `Trajectory.astro` y `src/styles/home.css`; crear `tests/web-home-summary.test.mjs`.

- [x] Pruebas: cada capacidad muestra `TechStack` y evidencias fuera de `<details>`, y su resumen dentro; los 8 certificados siguen en el HTML dentro de un `<details>` con el resumen indicado; los resúmenes de experiencia quedan dentro; la portada conserva nombre, estudios, «AI Engineering» y «Software Engineering».
- [x] `node --test tests/web-home-summary.test.mjs`. Esperado: FAIL.
- [x] Implementar con las mismas clases `disclosure` y `disclosure-content`. Retirar de `home.css` los estilos de casos y de la lista de proyectos.
- [x] Repetir la prueba. Esperado: PASS. Commit: `feat: condense capabilities and trajectory`.

### Tarea 6 (pista C): páginas de caso

**Archivos:** modificar `CaseBody.astro`, `CaseHeader.astro`, `src/styles/case.css` y `tests/web-case.test.mjs`.

- [x] Cambiar la prueba de orden: el stack con iconos aparece en la cabecera, junto a la frase; el cuerpo queda en Problema, Solución, Decisiones, Resultado y Límites; el motivo de cada decisión va dentro de un `<details>` cuyo título queda visible.
- [x] `node --test tests/web-case.test.mjs`. Esperado: FAIL.
- [x] Implementar. Repetir la prueba. Esperado: PASS. Commit: `feat: surface stack icons and fold decisions in case pages`.

## Fase 3: movimiento (bloqueante)

### Tarea 7: entrada, salida y apertura

**Skills:** `modern-web-guidance`, `impeccable`

**Archivos:** modificar `src/styles/base.css`, `src/scripts/site.ts` y `tests/web-layout.test.mjs`.

- [x] Integrar las tres pistas en `feat/portfolio-visual-cards`.
- [x] Pruebas: existen los rangos `entry 0% entry 60%` y `exit 50% exit 100%`; `[data-reveal]:has(details[open])` anula la salida; `interpolate-size: allow-keywords` y toda animación están dentro de `prefers-reduced-motion: no-preference`; sin soporte de `view()`, ningún contenido parte oculto desde CSS.
- [x] `node --test tests/web-layout.test.mjs`. Esperado: FAIL.
- [x] Implementar la tabla de movimiento con `::details-content` y, como alternativa, opacidad en `.disclosure-content`. Ajustar en `site.ts` la entrada a 48 px.
- [x] Repetir la prueba. Esperado: PASS. Commit: `feat: add scroll exit and disclosure motion`.

## Fase 4: verificación (bloqueante)

### Tarea 8: comprobar en el navegador y documentar

**Skills:** `run`, `performance-optimization`, `documentation-and-adrs`

**Archivos:** modificar `DESIGN.md`, `PRODUCT.md`, `.docs/frontend/portfolio-architecture.md` y `public/assets/og/*.png`.

- [x] Paso 1, en este orden: `npm run check`; después `npm run build`; después, a la vez, las pruebas de Node, las de Python y `npm run check:budget`, porque las dos últimas leen `dist/`. Esperado: todo en 0.
- [x] Paso 2: con Playwright sobre `npm run preview`, medir las métricas 1 a 8 en los siete anchos y ambos temas; probar ratón, teclado, sin JavaScript y movimiento reducido. Guardar los resultados en este plan.
- [x] Paso 3: rehacer las imágenes Open Graph con la letra nueva, a 1200×630.
- [x] Paso 4: actualizar los documentos. `DESIGN.md` debe reflejar la letra, las tarjetas, los iconos y que la altura también se anima al abrir. Commit: `docs: update design system for visual cards`.

### Resultados medidos (Chromium, preview local, 2026-12-25)

| Métrica | Resultado |
|---|---|
| 1. Texto | 248 palabras visibles, con los rótulos «Detalles» incluidos |
| 2. Imágenes | 10 de 10 |
| 3. Stack | visible en los 10; solo ChromaDB, XGBoost, DDPM/DDIM, SDEdit y Pygame van sin icono |
| 4. Altura | 6 054 px a 1440 px; 9 033 px a 390 px |
| 5. Movimiento | entrada, salida y apertura graduales; ratón, teclado y toque; 0 animaciones con movimiento reducido |
| 6. Legibilidad | ningún texto de `main` por debajo de 15 px; contraste de los tokens en pruebas |
| 7. Responsive | sin desbordamiento en 7 anchos, 4 páginas, 2 temas, abierto y cerrado |
| 8. Rendimiento | LCP 64 ms, CLS 0.004 como máximo, 408 kB de imágenes, 3.9 kB de JavaScript gzip |
| 9. Calidad | 87 pruebas de Node, 13 de Python, `check`, `build` y `check:budget` en 0; 0 errores y 0 peticiones externas |

### Cambios respecto al plan

- El rótulo «Cómo funciona» pasa a «Detalles», «Lo que sé hacer» a «Capacidades», y se quitan la frase «Construyo software con IA, del modelo al producto.» y la invitación de Contacto, para cumplir el límite de palabras.
- Operación Tigre usa una captura del juego en lugar del título. Las frases admiten ocho palabras.
- El minificador anulaba las animaciones por scroll, incluido el fondo de la portada que ya estaba publicado. Corregido, con prueba sobre el CSS compilado.
- Firefox y Safari no se han probado.

## Fase 5: code review (bloqueante)

**Skill:** `superpowers:requesting-code-review`

- [x] Un revisor nuevo evalúa toda la rama contra las nueve métricas, las restricciones y los cinco riesgos.
- [x] Corregir los hallazgos importantes y repetir la Fase 4, paso 1, y las métricas afectadas.
- [ ] Diego revisa el resultado en local. Con su confirmación, pasar el plan a `terminado` y registrar la decisión en Engram.

### Resultado del review

Sin hallazgos críticos. Corregidos, con prueba: la impresión en blanco, las anclas de capacidades tapadas por la cabecera y el foco oculto al retroceder con el teclado. También el desbordamiento de tecnologías largas en Capacidades y el recorte de la captura de Jaqaru.

**Salida, decidido por Diego el 2026-12-25:** se atenúa solo la imagen, porque atenuar la tarjeta entera bajaba el texto de 4.5:1 mientras aún se leía.

**Menores aplazados:** las pruebas de movimiento comprueban el CSS y no el comportamiento; `.impeccable/design.json` aún describe las fuentes anteriores.
