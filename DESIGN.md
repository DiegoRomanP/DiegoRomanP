---
name: "Diego Román — Portafolio"
description: "Portafolio personal visual: imágenes e iconos primero, letra sans sobria y un color por área de conocimiento."
colors:
  light-page: "#f5f2eb"
  light-surface: "#ece7dd"
  light-surface-alt: "#e3ddd1"
  light-ink: "#101418"
  light-muted: "#3d444b"
  light-rule: "#c8c0b2"
  dark-page: "#0d1114"
  dark-surface: "#131a20"
  dark-surface-alt: "#19232b"
  dark-ink: "#eee9df"
  dark-muted: "#b9c0c6"
  dark-rule: "#28343e"
  area-rag-light: "#0b665e"
  area-rag-dark: "#2dd4bf"
  area-dl-light: "#7d5200"
  area-dl-dark: "#f2b84b"
  area-auto-light: "#a63a1f"
  area-auto-dark: "#ff8a6b"
  area-full-light: "#1f5a9e"
  area-full-dark: "#7cb8ff"
typography:
  display:
    fontFamily: "\"IBM Plex Sans\", system-ui, sans-serif"
    fontSize: "clamp(3rem, 8vw, 7rem)"
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "-0.03em"
  body:
    fontFamily: "\"IBM Plex Sans\", system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
rounded:
  default: "4px"
spacing:
  container: "1520px"
  gutter: "clamp(1.25rem, 4vw, 4rem)"
  section: "clamp(4rem, 9vw, 8rem)"
---

# Sistema de diseño del portafolio

## Intención

Un portafolio personal que se entiende mirando: imagen, nombre, frase e iconos del stack. El detalle se abre solo si interesa. Diego es el protagonista; los proyectos son la prueba. La fuente de verdad de los valores es `src/styles/tokens.css`.

## Color

- Los tokens usan `light-dark()` y siguen el tema del sistema o el elegido por el visitante. `data-tone="dark"` fija el tono oscuro en portada, cabecera, capacidades, contacto y pie.
- Cada área tiene un color, aplicado con `data-area`: turquesa para RAG, dorado para machine learning y deep learning, coral para automatización y azul para full stack.
- El color de área identifica, pero nunca es la única señal: siempre acompaña a un texto.
- Todo texto cumple 4.5:1 sobre las tres superficies de cada tema. `tests/web-layout.test.mjs` lo comprueba.
- La imagen de la portada se atenúa por debajo de 1360 px y de 1040 px para mantener el contraste del texto que queda encima. Las pruebas no cubren ese caso: hay que medirlo al cambiar la imagen o la composición.

## Tipografía

`IBM Plex Sans`, pesos 400 y 600, para todo el sitio y servida en local. Texto corrido de 18 px como mínimo, metadatos de 15 px como mínimo y 68ch de ancho máximo.

## Composición

- Un único contenedor (`.container`) alinea cabecera, título, secciones y pie.
- Los diez proyectos son tarjetas (`ProjectCard`): imagen real, nombre, frase de ocho palabras como máximo, stack y enlaces siempre visibles. LexiTrace ocupa más espacio que el resto.
- El stack (`TechStack`) lleva icono y nombre, y nunca se esconde en un desplegable. Sin icono disponible, solo el nombre.
- Lo que haya que explicar va en `Disclosure`, un `<details>` nativo con el rótulo «Detalles».
- La portada muestra 250 palabras como máximo con todo cerrado, sin contar el stack.
- Sin sombras. La jerarquía sale del tamaño, el espacio, las superficies y las líneas de 1 px.
- Punto de corte principal del menú: 1040 px. Por debajo se abre con `popover`, sin JavaScript.

## Movimiento

- Entrada por scroll: opacidad, 48 px y escala de la imagen desde 0.94. Salida: 32 px hacia arriba, y solo la imagen baja a opacidad 0.25, para que el texto conserve su contraste. Una tarjeta abierta no tiene efecto de salida.
- Los desplegables animan su altura y opacidad en 320 ms; es la única propiedad de tamaño que se anima.
- La imagen de una tarjeta crece a 1.03 con el puntero o el foco. Las transiciones entre páginas duran 320 ms.
- Todo se desactiva con `prefers-reduced-motion: reduce`.

## Accesibilidad

Objetivos táctiles de 44×44 px como mínimo, foco visible, un `<h1>` por página, enlace de salto y contenido completo sin JavaScript.

## Voz

Primera persona, frases cortas y hechos comprobables. Se explican decisiones y límites. Se evita el lenguaje de ventas y se indica qué trabajos fueron en equipo.
