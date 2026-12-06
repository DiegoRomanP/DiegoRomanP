const INLINE_DESTINATION_PATTERN = /!?\[[^\]\n]*\]\((<[^>\n]*>|[^)\s]+)\)/g;
const INLINE_LINK_MARKER_PATTERN = /(?<!\\)\]\(/g;
const REFERENCE_DESTINATION_PATTERN = /^[ \t]{0,3}\[[^\]\n]+\]:[ \t]*(<[^>\n]*>|[^\s]+)(?:[ \t]+(?:"[^"\n]*"|'[^'\n]*'|\([^\n]*\)))?[ \t]*$/gm;
const REFERENCE_MARKER_PATTERN = /^[ \t]{0,3}\[[^\]\n]+\]:/gm;
const MARKDOWN_ESCAPED_PUNCTUATION = /\\([!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~])/g;
const DESTINATION_WHITESPACE_OR_FORMAT = /[\s\p{Cc}\p{Cf}]/u;
const LOCAL_ASSET_PATTERN = /^public\/assets\/[A-Za-z0-9._/-]+\.svg$/i;

const ALLOWED_HTML_TAGS = new Set([
  "div",
  "p",
  "picture",
  "source",
  "img",
  "a",
  "br",
  "hr",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "strong",
  "em",
  "code",
  "sup",
  "sub",
  "details",
  "summary",
]);

const VOID_HTML_TAGS = new Set(["source", "img", "br", "hr"]);

const ALLOWED_HTML_ATTRIBUTES = new Set([
  "align",
  "valign",
  "width",
  "height",
  "href",
  "src",
  "srcset",
  "media",
  "alt",
  "colspan",
]);

function decodeHtmlEntities(value) {
  return value
    .replace(/&#x([0-9a-f]+);?/gi, (_, hex) => {
      const codePoint = Number.parseInt(hex, 16);
      return Number.isFinite(codePoint) && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : "";
    })
    .replace(/&#(\d+);?/g, (_, dec) => {
      const codePoint = Number.parseInt(dec, 10);
      return Number.isFinite(codePoint) && codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : "";
    })
    .replace(/&colon;?(?![A-Za-z0-9=])/gi, ":")
    .replace(/&tab;?(?![A-Za-z0-9=])/gi, "\t")
    .replace(/&newline;?(?![A-Za-z0-9=])/gi, "\n")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'");
}

function normalizeDestination(rawDestination, { isHtmlAttribute = false } = {}) {
  let destination = rawDestination.trim();
  if (!isHtmlAttribute && (destination.startsWith("<") || destination.endsWith(">"))) {
    if (!(destination.startsWith("<") && destination.endsWith(">"))) {
      throw new Error("Destino GFM con delimitadores angulares incompletos.");
    }
    destination = destination.slice(1, -1);
  }
  if (!isHtmlAttribute) {
    destination = destination.replace(MARKDOWN_ESCAPED_PUNCTUATION, "$1");
  }
  return decodeHtmlEntities(destination);
}

export function validateDestination(rawDestination, options = {}) {
  const destination = normalizeDestination(rawDestination, options);
  if (!destination || DESTINATION_WHITESPACE_OR_FORMAT.test(destination) || destination.includes("\\")) {
    throw new Error("El destino GFM/HTML está vacío o contiene espacios, escapes o caracteres de control.");
  }

  if (/^https:\/\//i.test(destination)) {
    let parsed;
    try {
      parsed = new URL(destination);
    } catch {
      throw new Error("El enlace HTTPS del README no es una URL válida.");
    }
    if (parsed.protocol !== "https:" || !parsed.hostname || parsed.username || parsed.password) {
      throw new Error("Los enlaces externos del README deben usar HTTPS y no incluir credenciales.");
    }
    return;
  }

  if (LOCAL_ASSET_PATTERN.test(destination)) {
    const pathParts = destination.split("/");
    if (pathParts.some((part) => part === "." || part === ".." || part === "")) {
      throw new Error("La ruta de imagen no puede escapar de public/assets/.");
    }
    return;
  }

  throw new Error("Los destinos GFM/HTML solo admiten HTTPS o imágenes SVG locales bajo public/assets/.");
}

function validateSrcset(rawSrcset) {
  const value = rawSrcset.trim();
  if (!value) {
    throw new Error("El atributo HTML srcset no puede estar vacío.");
  }
  for (const rawCandidate of value.split(",")) {
    const candidate = rawCandidate.trim();
    if (!candidate) {
      throw new Error("El atributo HTML srcset contiene una entrada vacía.");
    }
    const parts = candidate.split(/\s+/);
    if (parts.length > 2) {
      throw new Error("El atributo HTML srcset contiene una entrada malformada.");
    }
    validateDestination(parts[0], { isHtmlAttribute: true });
    if (parts.length === 2 && !/^(?:\d+w|\d+(?:\.\d+)?x)$/.test(parts[1])) {
      throw new Error("El descriptor del atributo HTML srcset no es válido.");
    }
  }
}

function validateTagAttributes(tagName, attrs) {
  if (attrs.has("href")) {
    validateDestination(attrs.get("href"), { isHtmlAttribute: true });
  }
  if (attrs.has("src")) {
    validateDestination(attrs.get("src"), { isHtmlAttribute: true });
  }
  if (attrs.has("srcset")) {
    validateSrcset(attrs.get("srcset"));
  }

  if (tagName === "img") {
    if (!attrs.has("src")) {
      throw new Error("Las etiquetas HTML <img> requieren un atributo src válido.");
    }
    const alt = attrs.get("alt");
    if (typeof alt !== "string" || !alt.trim()) {
      throw new Error("Las etiquetas HTML <img> requieren un atributo alt no vacío.");
    }
  }

  if (tagName === "a" && !attrs.has("href")) {
    throw new Error("Las etiquetas HTML <a> requieren un atributo href válido.");
  }

  if (tagName === "source") {
    if (!attrs.has("srcset")) {
      throw new Error("Las etiquetas HTML <source> requieren un atributo srcset válido.");
    }
    if (attrs.has("media") && !/^[A-Za-z0-9\s():-]+$/.test(attrs.get("media").trim())) {
      throw new Error("El atributo HTML media de <source> contiene caracteres no permitidos.");
    }
  }

  if (attrs.has("align") && !/^(?:left|center|right)$/i.test(attrs.get("align").trim())) {
    throw new Error("El atributo HTML align solo admite left, center o right.");
  }
  if (attrs.has("valign") && !/^(?:top|middle|bottom)$/i.test(attrs.get("valign").trim())) {
    throw new Error("El atributo HTML valign solo admite top, middle o bottom.");
  }
  if (attrs.has("width") && !/^\d+%?$/.test(attrs.get("width").trim())) {
    throw new Error("El atributo HTML width solo admite dimensiones numéricas o porcentuales.");
  }
  if (attrs.has("height") && !/^\d+%?$/.test(attrs.get("height").trim())) {
    throw new Error("El atributo HTML height solo admite dimensiones numéricas o porcentuales.");
  }
  if (attrs.has("colspan") && !/^[1-9]\d*$/.test(attrs.get("colspan").trim())) {
    throw new Error("El atributo HTML colspan solo admite enteros positivos.");
  }
}

function collectAngleDestinationSpans(matches) {
  const spans = new Map();
  for (const match of matches) {
    const rawDestination = match[1];
    if (rawDestination.startsWith("<") && rawDestination.endsWith(">")) {
      const offset = match[0].lastIndexOf(rawDestination);
      const start = match.index + offset;
      spans.set(start, start + rawDestination.length);
    }
  }
  return spans;
}

function validateAllowlistedHtml(markdown, angleDestinationSpans) {
  const stack = [];
  let cursor = 0;

  while (cursor < markdown.length) {
    const start = markdown.indexOf("<", cursor);
    if (start === -1) break;

    const spanEnd = angleDestinationSpans.get(start);
    if (spanEnd !== undefined) {
      cursor = spanEnd;
      continue;
    }

    if (markdown.startsWith("<!--", start)) {
      throw new Error("El README no admite comentarios HTML.");
    }
    if (markdown.startsWith("<!", start) || markdown.startsWith("<?", start)) {
      throw new Error("El README no admite declaraciones o instrucciones HTML/XML.");
    }

    const tail = markdown.slice(start);
    const malformedClose = /^<\s*\/(?![\s]*[A-Za-z])/.test(tail);
    if (malformedClose) {
      throw new Error("Etiqueta HTML de cierre malformada en el README.");
    }

    const headerMatch = tail.match(/^<\s*(\/?)\s*([A-Za-z][A-Za-z0-9:-]*)/);
    if (!headerMatch) {
      cursor = start + 1;
      continue;
    }

    const isClosing = Boolean(headerMatch[1]);
    const tagName = headerMatch[2].toLowerCase();
    let pos = start + headerMatch[0].length;

    if (!ALLOWED_HTML_TAGS.has(tagName)) {
      throw new Error(`Etiqueta HTML no permitida en el README: <${tagName}>.`);
    }

    if (isClosing) {
      if (VOID_HTML_TAGS.has(tagName)) {
        throw new Error(`La etiqueta HTML vacía <${tagName}> no debe tener etiqueta de cierre.`);
      }
      while (pos < markdown.length && /\s/.test(markdown[pos])) pos += 1;
      if (markdown[pos] !== ">") {
        throw new Error(`Etiqueta HTML de cierre malformada: </${tagName}>.`);
      }
      if (stack.length === 0 || stack[stack.length - 1] !== tagName) {
        throw new Error(`Etiqueta HTML de cierre desbalanceada: </${tagName}>.`);
      }
      stack.pop();
      cursor = pos + 1;
      continue;
    }

    const attrs = new Map();
    let selfClosing = false;
    let closedTag = false;

    while (pos < markdown.length) {
      const wsStart = pos;
      while (pos < markdown.length && /\s/.test(markdown[pos])) pos += 1;
      const hadWhitespace = pos > wsStart;

      if (pos >= markdown.length) {
        throw new Error(`Etiqueta HTML sin cerrar: <${tagName}>.`);
      }
      if (markdown[pos] === ">") {
        pos += 1;
        closedTag = true;
        break;
      }
      if (markdown[pos] === "/" && markdown[pos + 1] === ">") {
        selfClosing = true;
        pos += 2;
        closedTag = true;
        break;
      }

      if (!hadWhitespace) {
        throw new Error(`Atributo HTML malformado en <${tagName}>.`);
      }

      const attrMatch = markdown.slice(pos).match(/^([A-Za-z_:][A-Za-z0-9_.:-]*)/);
      if (!attrMatch) {
        throw new Error(`Atributo HTML malformado en <${tagName}>.`);
      }

      const attrName = attrMatch[1].toLowerCase();
      pos += attrMatch[0].length;

      if (attrName.startsWith("on")) {
        throw new Error(`Atributo HTML de evento no permitido: ${attrName}.`);
      }
      if (!ALLOWED_HTML_ATTRIBUTES.has(attrName)) {
        throw new Error(`Atributo HTML no permitido en <${tagName}>: ${attrName}.`);
      }
      if (attrs.has(attrName)) {
        throw new Error(`Atributo HTML duplicado en <${tagName}>: ${attrName}.`);
      }

      while (pos < markdown.length && /\s/.test(markdown[pos])) pos += 1;
      if (markdown[pos] !== "=") {
        throw new Error(`El atributo HTML ${attrName} en <${tagName}> requiere un valor entre comillas.`);
      }
      pos += 1;
      while (pos < markdown.length && /\s/.test(markdown[pos])) pos += 1;

      const quote = markdown[pos];
      if (quote !== '"' && quote !== "'") {
        throw new Error(`El valor del atributo HTML ${attrName} en <${tagName}> debe ir entre comillas.`);
      }
      pos += 1;

      const quoteEnd = markdown.indexOf(quote, pos);
      if (quoteEnd === -1) {
        throw new Error(`Valor de atributo HTML sin cerrar en <${tagName}>.`);
      }
      attrs.set(attrName, markdown.slice(pos, quoteEnd));
      pos = quoteEnd + 1;
    }

    if (!closedTag) {
      throw new Error(`Etiqueta HTML sin cerrar: <${tagName}>.`);
    }

    validateTagAttributes(tagName, attrs);

    if (!VOID_HTML_TAGS.has(tagName)) {
      if (selfClosing) {
        throw new Error(`La etiqueta HTML no vacía <${tagName} /> no puede autocerrarse.`);
      }
      stack.push(tagName);
    }

    cursor = pos;
  }

  if (stack.length > 0) {
    throw new Error(`Etiqueta HTML sin cerrar: <${stack[stack.length - 1]}>.`);
  }
}

/** Validates the GFM links and strict sanitized HTML subset emitted by this profile README generator. */
export function validateReadmeMarkdown(markdown) {
  if (typeof markdown !== "string") {
    throw new TypeError("El README debe ser una cadena Markdown.");
  }

  const markers = [...markdown.matchAll(INLINE_LINK_MARKER_PATTERN)];
  const destinations = [...markdown.matchAll(INLINE_DESTINATION_PATTERN)];
  if (markers.length !== destinations.length) {
    throw new Error("No se pudo validar algún destino de enlace o imagen GFM del README.");
  }

  for (const [, rawDestination] of destinations) {
    validateDestination(rawDestination);
  }

  const referenceMarkers = [...markdown.matchAll(REFERENCE_MARKER_PATTERN)];
  const referenceDestinations = [...markdown.matchAll(REFERENCE_DESTINATION_PATTERN)];
  if (referenceMarkers.length !== referenceDestinations.length) {
    throw new Error("No se pudo validar alguna definición de enlace de referencia GFM.");
  }
  for (const [, rawDestination] of referenceDestinations) {
    validateDestination(rawDestination);
  }

  const angleDestinationSpans = collectAngleDestinationSpans([
    ...destinations,
    ...referenceDestinations,
  ]);
  validateAllowlistedHtml(markdown, angleDestinationSpans);

  return markdown;
}
