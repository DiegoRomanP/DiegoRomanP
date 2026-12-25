from html.parser import HTMLParser
from html import unescape
import html
import json
from pathlib import Path
import re
import shutil
import subprocess
import unittest
from urllib.parse import unquote, urlsplit
from xml.etree import ElementTree


ROOT = Path(__file__).resolve().parents[1]
README_PATH = ROOT / "README.md"
PROFILE_PATH = ROOT / "data" / "profile.json"
STATS_PATH = ROOT / "data" / "github-stats.json"
SITE_SOURCE_PATH = ROOT / "src" / "pages" / "index.astro"
LAYOUT_PATH = ROOT / "src" / "layouts" / "BaseLayout.astro"
CSS_PATHS = [ROOT / "src" / "styles" / f"{name}.css" for name in ("fonts", "tokens", "base", "home", "case", "demos")]
SCRIPT_PATH = ROOT / "src" / "scripts" / "site.ts"
DIST_PATH = ROOT / "dist"
BASE_PATH = "/DiegoRomanP/"
PHONE_PATTERN = r"(?<!\d)9\d{2}[\s-]?\d{3}[\s-]?\d{3}(?!\d)"
PUBLIC_CV = "assets/cv-diego-roman.pdf"
PROJECT_IDS = ("lexitrace", "studyai", "contextia", "give-me-some-credit")
HTML_URI_ATTRIBUTES = {"href", "src", "srcset", "action", "formaction", "poster", "xlink:href"}


def normalize_uri_for_scheme_check(value):
    candidate = unescape(value.strip())
    for _ in range(3):
        decoded = unquote(candidate)
        if decoded == candidate:
            break
        candidate = decoded
    return "".join(character for character in candidate if not character.isspace() and ord(character) >= 0x20)


class PageAudit(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.tags = []
        self.ids = set()
        self.fragments = []
        self.links = []
        self.icon_paths = []
        self.url_attributes = []
        self.repository_links = []
        self.resource_paths = []
        self.image_alts = []
        self.attributes = []
        self.headings = []
        self.text_parts = []
        self._heading = None
        self._hidden_tag = None
        self._hidden_depth = 0

    def handle_starttag(self, tag, attrs):
        attrs = {name: value or "" for name, value in attrs}
        if tag == self._hidden_tag:
            self._hidden_depth += 1
        elif tag == "div" and not self._hidden_tag and attrs.get("aria-hidden") == "true":
            self._hidden_tag, self._hidden_depth = tag, 1
        self.tags.append(tag)
        self.attributes.extend(attrs)
        self.url_attributes.extend(
            (tag, name, value)
            for name, value in attrs.items()
            if name.lower() in HTML_URI_ATTRIBUTES
        )
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag == "a" and "href" in attrs:
            href = attrs["href"]
            self.links.append(href)
            if href.removeprefix(BASE_PATH).startswith("#"):
                self.fragments.append(href.removeprefix(BASE_PATH)[1:])
            if href.startswith("https://github.com/DiegoRomanP/") and href.count("/") >= 4:
                self.repository_links.append(href)
        if tag == "img":
            self.resource_paths.append(attrs.get("src", ""))
            if not self._hidden_tag:
                self.image_alts.append(attrs.get("alt", ""))
        if tag == "source" and attrs.get("srcset"):
            self.resource_paths.append(attrs["srcset"])
        if tag == "script" and attrs.get("src"):
            self.resource_paths.append(attrs["src"])
        if tag == "link" and attrs.get("rel") in {"stylesheet", "icon", "preload"} and attrs.get("href"):
            self.resource_paths.append(attrs["href"])
            if attrs.get("rel") == "icon":
                self.icon_paths.append(attrs["href"])
        if tag in {"h1", "h2", "h3", "h4"}:
            self._heading = [tag, []]

    def handle_endtag(self, tag):
        if tag == self._hidden_tag:
            self._hidden_depth -= 1
            if not self._hidden_depth:
                self._hidden_tag = None
        if self._heading and tag == self._heading[0]:
            self.headings.append((self._heading[0], "".join(self._heading[1]).strip()))
            self._heading = None

    def handle_data(self, data):
        self.text_parts.append(data)
        if self._heading:
            self._heading[1].append(data)

    @property
    def text(self):
        return " ".join(" ".join(self.text_parts).split())


class ProfileReadmeTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.readme = README_PATH.read_text(encoding="utf-8")
        cls.profile = json.loads(PROFILE_PATH.read_text(encoding="utf-8"))
        cls.stats = json.loads(STATS_PATH.read_text(encoding="utf-8"))
        cls.site_source = SITE_SOURCE_PATH.read_text(encoding="utf-8")
        cls.css = "\n".join(path.read_text(encoding="utf-8") for path in CSS_PATHS)
        cls.script = SCRIPT_PATH.read_text(encoding="utf-8")
        cls.markdown_link_pairs = re.findall(
            r"(?<!!)\[([^\]]+)\]\((https?://[^)]+)\)", cls.readme
        )
        cls.markdown_links = [href for _, href in cls.markdown_link_pairs]
        cls.html_links = re.findall(r'<a\b[^>]*\bhref="([^"]+)"', cls.readme)
        cls.all_readme_links = cls.markdown_links + cls.html_links
        cls.markdown_images = re.findall(r"!\[([^\]]*)\]\(([^)]+)\)", cls.readme)
        cls.html_images = re.findall(r"<img\b[^>]*>", cls.readme)
        cls.html_sources = re.findall(r'<source\b[^>]*\bsrcset="([^"]+)"', cls.readme)
        cls.site_file = next(
            (
                candidate
                for candidate in (DIST_PATH / "index.html", DIST_PATH / "DiegoRomanP" / "index.html")
                if candidate.is_file()
            ),
            None,
        )
        cls.page = None
        cls.html = ""
        if cls.site_file:
            cls.html = cls.site_file.read_text(encoding="utf-8")
            cls.page = PageAudit()
            cls.page.feed(cls.html)
        cls.built_pages = {}
        for file in [DIST_PATH / "index.html", *sorted((DIST_PATH / "proyectos").glob("*/index.html"))]:
            if file.is_file():
                source = file.read_text(encoding="utf-8")
                audit = PageAudit()
                audit.feed(source)
                cls.built_pages[file.relative_to(DIST_PATH).as_posix()] = (source, audit)

    def test_profile_and_project_facts_match_the_shared_source(self):
        showcase = self.profile.get("readmeShowcase")
        self.assertIsInstance(showcase, dict)
        rendered_readme = html.unescape(self.readme)
        self.assertIn(showcase["hero"]["lead"], rendered_readme)
        for project in showcase["featuredProjects"]:
            with self.subTest(project=project["id"]):
                self.assertIn(project["name"], rendered_readme)
                self.assertIn(f'href="{project["url"]}"', self.readme)
        for project in showcase["ecosystemProjects"]:
            with self.subTest(project=project["id"]):
                self.assertIn(project["name"], rendered_readme)
                self.assertIn(f'href="{project["url"]}"', self.readme)
        self.assertIn("https://safe-a-life-frontend.vercel.app", self.readme)
        self.assertIn("https://github.com/DiegoRomanP/context-ia-obsidian/releases/tag/v0.1.0", self.readme)
        for item in self.profile["education"]["complementary"]:
            self.assertIn(item["name"], self.readme)
            self.assertIn(item["institution"], self.readme)
        for course in self.profile["education"]["courses"]:
            self.assertIn(course, self.readme)
        self.assertIn("AI Foundations Associate", self.readme)
        self.assertIn("Claude Code 101", self.readme)
        self.assertIn("Español nativo", self.readme)
        self.assertIn("Inglés avanzado (C1)", self.readme)
        self.assertIn("ICPNA", self.readme)

    def test_readme_is_gfm_with_one_h1_local_accessible_assets_and_public_links(self):
        headings = re.findall(r"(?m)^#\s+", self.readme)
        self.assertEqual(len(headings), 1)
        self.assertIn("Diego Román", self.readme)
        self.assertIn("Telemetría Pública en GitHub", self.readme)
        self.assertIn(self.stats["generatedAt"][:10], self.readme)
        self.assertIn(str(self.stats["metrics"]["publicOwnedRepositories"]), self.readme)
        self.assertIn(str(self.stats["metrics"]["stars"]), self.readme)
        self.assertIn(str(self.stats["metrics"]["followers"]), self.readme)
        self.assertIn("no representa bytes de código ni nivel de dominio", self.readme.lower())
        for language in self.stats["metrics"]["languages"]:
            self.assertIn(f"{language['name']}: {language['count']}", self.readme)
        self.assertFalse(re.search(r"(?i)<\s*/?\s*(?:style|script|iframe|object|embed|svg|form|input)\b", self.readme))
        self.assertFalse(re.search(r"(?i)<[A-Za-z][^>]*\s(?:style|class|on[a-z]+)\s*=", self.readme))
        self.assertNotIn("<!--", self.readme)
        self.assertFalse(
            re.search(r"(?i)\b(?:placeholder|TODO|FIXME|your name|main_fullstack_ia|GITHUB_TOKEN)\b", self.readme)
        )

        cells = re.findall(r"(?is)<t[dh]\b[^>]*>(.*?)</t[dh]>", self.readme)
        self.assertGreaterEqual(len(cells), 9)
        for cell in cells:
            self.assertNotRegex(cell, r"\*\*[^*\n]+\*\*")
            self.assertNotRegex(cell, r"!?\[[^\]]+\]\([^)]+\)")

        self.assertGreaterEqual(len(self.html_images), 8)
        local_targets = set(self.html_sources)
        for img_tag in self.html_images:
            alt_match = re.search(r'\balt="([^"]+)"', img_tag)
            src_match = re.search(r'\bsrc="([^"]+)"', img_tag)
            self.assertIsNotNone(alt_match, img_tag)
            self.assertIsNotNone(src_match, img_tag)
            assert alt_match is not None and src_match is not None
            self.assertTrue(alt_match.group(1).strip(), img_tag)
            src = src_match.group(1)
            if src.startswith("public/assets/"):
                local_targets.add(src)
            else:
                self.assertTrue(src.startswith("https://img.shields.io/badge/"), src)

        for required_asset in (
            "public/assets/profile-hero-dark.svg",
            "public/assets/profile-hero-light.svg",
            "public/assets/github-telemetry-dark.svg",
            "public/assets/github-telemetry-light.svg",
            "public/assets/lexitrace-flow-mobile.svg",
        ):
            self.assertIn(required_asset, local_targets)
            self.assertTrue((ROOT / required_asset).is_file(), required_asset)

        expected_links = {
            self.profile["links"]["github"],
            self.profile["links"]["linkedin"],
            self.profile["links"]["portfolio"],
            self.stats["sources"]["profile"],
            self.stats["sources"]["repositories"],
            "https://github.com/DiegoRomanP/Jaqaru-Education-System",
            "https://github.com/DiegoRomanP/StudyAI",
            "https://github.com/DiegoRomanP/Safe-a-Life",
            "https://safe-a-life-frontend.vercel.app",
            "https://github.com/DiegoRomanP/lexitrace-legal-evidence-rag",
            "https://github.com/DiegoRomanP/Difusion-Y-SDEdit",
            "https://github.com/DiegoRomanP/Game-Jam-3Personas-hacen-un-Tigre",
            "https://github.com/DiegoRomanP/legalhub-pe",
            "https://github.com/DiegoRomanP/context-ia-obsidian",
            "https://github.com/DiegoRomanP/context-ia-obsidian/releases/tag/v0.1.0",
            "https://github.com/DiegoRomanP/Give-me-some-Credit",
        }
        self.assertTrue(expected_links.issubset(set(self.all_readme_links)))
        self.assertFalse(any(not href.startswith("https://") for href in self.all_readme_links))

    def test_hero_and_telemetry_svgs_have_valid_dimensions_and_conservative_text_bounds(self):
        svg_ns = "{http://www.w3.org/2000/svg}"
        expected_specs = {
            "public/assets/profile-hero-dark.svg": (920, 280, 920),
            "public/assets/profile-hero-light.svg": (920, 280, 920),
            "public/assets/github-telemetry-dark.svg": (920, 248, 884),
            "public/assets/github-telemetry-light.svg": (920, 248, 884),
        }
        for relative_path, (exp_w, exp_h, max_x) in expected_specs.items():
            asset = ROOT / relative_path
            with self.subTest(asset=relative_path):
                self.assertTrue(asset.is_file(), f"Missing SVG {relative_path}")
                root = ElementTree.parse(asset).getroot()
                self.assertEqual(root.attrib.get("width"), str(exp_w))
                self.assertEqual(root.attrib.get("height"), str(exp_h))
                self.assertEqual(root.attrib.get("viewBox"), f"0 0 {exp_w} {exp_h}")
                for text_el in root.iter(f"{svg_ns}text"):
                    tspans = text_el.findall(f"{svg_ns}tspan")
                    nodes = tspans if tspans else [text_el]
                    for node in nodes:
                        content = "".join(node.itertext()).strip()
                        self.assertLessEqual(len(content), 76, f"Line too long ({len(content)}): {content}")
                        x_attr = node.attrib.get("x") or text_el.attrib.get("x")
                        y_attr = node.attrib.get("y") or text_el.attrib.get("y")
                        if x_attr is not None:
                            self.assertGreaterEqual(float(x_attr), 0)
                            self.assertLessEqual(float(x_attr), max_x)
                        if y_attr is not None:
                            self.assertGreater(float(y_attr), 0)
                            self.assertLess(float(y_attr), exp_h)

    def test_stats_snapshot_contains_only_public_data_and_correct_aggregates(self):
        self.assertEqual(self.stats["schemaVersion"], 1)
        self.assertRegex(self.stats["generatedAt"], r"^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$")
        repositories = self.stats["repositories"]
        metrics = self.stats["metrics"]
        self.assertEqual(metrics["publicOwnedRepositories"], len(repositories))
        self.assertEqual(metrics["stars"], sum(repository["stars"] for repository in repositories))
        self.assertEqual(metrics["followers"], self.stats["profile"]["followers"])
        self.assertTrue(all(repository["url"].startswith("https://github.com/DiegoRomanP/") for repository in repositories))
        serialized = json.dumps(self.stats).lower()
        for sensitive_name in ("token", "authorization", "private", "email", "phone", "secret"):
            self.assertNotIn(f'"{sensitive_name}"', serialized)
        self.assertNotIn("main_fullstack_ia", serialized)

    def test_built_page_has_spanish_semantics_one_h1_and_valid_in_page_anchors(self):
        if self.page is None:
            self.fail("Ejecuta npm run build antes de la prueba de la página compilada.")

        html_tag = re.search(r"<html\b([^>]*)>", self.html, re.IGNORECASE)
        self.assertIsNotNone(html_tag)
        assert html_tag is not None
        self.assertRegex(html_tag.group(1), r'\blang=["\']es["\']')
        self.assertEqual(sum(tag == "h1" for tag, _ in self.page.headings), 1)
        self.assertIn(
            '<link rel="canonical" href="https://diegoromanp.github.io/DiegoRomanP/">',
            self.html,
        )
        web = self.profile["web"]
        self.assertIn(self.profile["name"], self.page.text)
        self.assertIn(web["hero"]["role"], self.page.text)
        for study in web["caseStudies"]:
            with self.subTest(case=study["slug"]):
                self.assertIn(study["name"], self.page.text)
                self.assertIn(f"{BASE_PATH}proyectos/{study['slug']}/", self.page.links)
                self.assertIn(study["repoUrl"], self.page.links)
        for project in web["moreProjects"]:
            with self.subTest(project=project["name"]):
                self.assertIn(project["name"], self.page.text)
                self.assertIn(project["url"], self.page.links)
        for title in [item["title"] for item in web["capabilities"] + web["practice"]]:
            self.assertIn(title, self.page.text)
        for certificate in web["certificates"]:
            self.assertIn(certificate["name"], self.page.text)
            self.assertIn(certificate["issuer"], self.page.text)
        self.assertIn("https://safe-a-life-frontend.vercel.app", self.page.links)
        self.assertIn("https://github.com/DiegoRomanP/context-ia-obsidian/releases/tag/v0.1.0", self.page.links)
        for landmark in ("header", "nav", "main", "footer"):
            self.assertIn(landmark, self.page.tags)
        self.assertIn("skip-link", self.html)
        expected_fragments = {"contenido", "proyectos", "capacidades", "trayectoria", "contacto", "capacidad-rag"}
        self.assertTrue(expected_fragments.issubset(set(self.page.fragments)))
        for fragment in self.page.fragments:
            with self.subTest(fragment=fragment):
                self.assertIn(fragment, self.page.ids)
        self.assertTrue(all(alt.strip() for alt in self.page.image_alts))

    def test_built_resources_are_local_base_aware_and_free_of_trackers(self):
        if self.page is None:
            self.fail("Ejecuta npm run build antes de comprobar los recursos compilados.")

        self.assertEqual(len(self.built_pages), 1 + len(self.profile["web"]["caseStudies"]))
        for name, (source, page) in self.built_pages.items():
            with self.subTest(page=name):
                self._assert_page_is_private_and_local(source, page)

        css_font_urls = re.findall(r'url\("(/DiegoRomanP/assets/fonts/[^"]+\.woff2)"\)', self.css)
        self.assertGreaterEqual(len(css_font_urls), 6)
        for font_url in css_font_urls:
            with self.subTest(font=font_url):
                self.assertTrue((DIST_PATH / font_url.removeprefix(BASE_PATH)).is_file(), font_url)
        self.assertNotRegex(self.css, r"(?i)img\.shields\.io")

        for asset in (ROOT / "public" / "assets").rglob("*.svg"):
            source = asset.read_text(encoding="utf-8")
            root = ElementTree.parse(asset).getroot()
            with self.subTest(asset=asset.relative_to(ROOT)):
                self.assertTrue(root.attrib.get("width"))
                self.assertTrue(root.attrib.get("height"))
                self.assertTrue(root.attrib.get("viewBox"))
                self.assertNotRegex(source, r"(?i)<\s*script\b|<\s*foreignObject\b")
                self.assertNotRegex(source, r"https?://(?!www\.w3\.org/2000/svg)")
                self.assertNotRegex(source, r"(?i)\b(?:href|xlink:href)\s*=\s*[\"'](?:https?:)?//")

        self.assertNotRegex(self.css, r"(?i)@import\s+url\s*\(\s*[\"']?https?://")
        self.assertNotRegex(self.css, r"url\(\s*[\"']?(?:https?:)?//")
        self.assertNotRegex(self.css, r"https?://")
        built_scripts = "\n".join(
            script.read_text(encoding="utf-8")
            for script in (DIST_PATH / "_astro").glob("*.js")
        )
        self.assertNotRegex(built_scripts, r"(?i)fetch\s*\(\s*[\"']https://api\.github\.com")
        self.assertNotRegex(built_scripts, r"(?i)google-analytics|googletagmanager|plausible\.io|hotjar")

    def _assert_page_is_private_and_local(self, source, page):
        email = self.profile["web"]["contact"]["email"]
        for resource in page.resource_paths:
            self.assertTrue(resource.startswith(BASE_PATH), resource)
            self.assertTrue((DIST_PATH / resource.removeprefix(BASE_PATH)).is_file(), resource)
        self.assertGreaterEqual(sum(path.endswith(".woff2") for path in page.resource_paths), 2)
        self.assertTrue(all(alt.strip() for alt in page.image_alts))
        self.assertFalse(any(attribute.lower().startswith("on") for attribute in page.attributes))
        self.assertNotRegex(source, r"(?i)google-analytics|googletagmanager|plausible\.io|hotjar|img\.shields\.io")
        self.assertNotRegex(page.text, PHONE_PATTERN)
        self.assertLessEqual(set(re.findall(r"[^\s@]+@[^\s@]+\.\w+", page.text)), {email})
        for _, attribute, raw_value in page.url_attributes:
            for value in raw_value.split(",") if attribute == "srcset" else [raw_value]:
                uri = value.strip().split()[0]
                parsed = urlsplit(normalize_uri_for_scheme_check(uri))
                if parsed.scheme == "mailto":
                    self.assertEqual(uri, f"mailto:{email}")
                elif parsed.scheme:
                    self.assertEqual(parsed.scheme.lower(), "https", uri)
                else:
                    self.assertTrue(uri.startswith(BASE_PATH) or uri.startswith("#"), uri)

    def test_favicon_is_declared_local_exists_and_uses_the_pages_base(self):
        if self.page is None:
            self.fail("Ejecuta npm run build antes de comprobar el favicon compilado.")

        expected_url = f"{BASE_PATH}assets/favicon.svg"
        self.assertEqual(self.page.icon_paths, [expected_url])
        self.assertNotIn("favicon.ico", self.html)
        self.assertTrue((DIST_PATH / "assets/favicon.svg").is_file())
        source = LAYOUT_PATH.read_text(encoding="utf-8")
        self.assertIn('rel="icon" type="image/svg+xml" href={`${baseUrl}assets/favicon.svg`}', source)

        favicon = ElementTree.parse(ROOT / "public" / "assets" / "favicon.svg").getroot()
        self.assertEqual(favicon.attrib.get("width"), "64")
        self.assertEqual(favicon.attrib.get("height"), "64")
        self.assertEqual(favicon.attrib.get("viewBox"), "0 0 64 64")

    def test_lexitrace_schematic_captions_are_split_and_positioned_inside_viewboxes(self):
        svg_namespace = "{http://www.w3.org/2000/svg}"
        mobile = ElementTree.parse(ROOT / "public/assets/lexitrace-flow-mobile.svg").getroot()
        desktop = ElementTree.parse(ROOT / "public/assets/lexitrace-flow.svg").getroot()

        self.assertEqual((mobile.attrib.get("width"), mobile.attrib.get("height")), ("320", "460"))
        self.assertEqual(mobile.attrib.get("viewBox"), "0 0 320 460")
        mobile_lines = next(
            [span.text for span in element.findall(f"{svg_namespace}tspan")]
            for element in mobile.iter(f"{svg_namespace}text")
            if [span.text for span in element.findall(f"{svg_namespace}tspan")]
            == ["PDFs seleccionados · MVP local", "Sin asesoría legal"]
        )
        self.assertEqual(mobile_lines, ["PDFs seleccionados · MVP local", "Sin asesoría legal"])
        mobile_caption = next(
            element
            for element in mobile.iter(f"{svg_namespace}text")
            if [span.text for span in element.findall(f"{svg_namespace}tspan")] == mobile_lines
        )
        mobile_y = [int(span.attrib["y"]) for span in mobile_caption.findall(f"{svg_namespace}tspan")]
        self.assertEqual(mobile_y, [428, 446])
        self.assertLess(mobile_y[-1], int(mobile.attrib["height"]) - 10)

        self.assertEqual((desktop.attrib.get("width"), desktop.attrib.get("height")), ("760", "322"))
        self.assertEqual(desktop.attrib.get("viewBox"), "0 0 760 322")
        desktop_lines = ["documento · página", "· fragmento"]
        desktop_caption = next(
            element
            for element in desktop.iter(f"{svg_namespace}text")
            if [span.text for span in element.findall(f"{svg_namespace}tspan")] == desktop_lines
        )
        citation_card = next(
            element
            for element in desktop.iter(f"{svg_namespace}rect")
            if element.attrib.get("x") == "568"
            and element.attrib.get("y") == "174"
            and element.attrib.get("width") == "132"
            and element.attrib.get("height") == "58"
        )
        card_left = int(citation_card.attrib["x"])
        card_top = int(citation_card.attrib["y"])
        card_right = card_left + int(citation_card.attrib["width"])
        card_bottom = card_top + int(citation_card.attrib["height"])
        text_x = [int(span.attrib["x"]) for span in desktop_caption.findall(f"{svg_namespace}tspan")]
        text_y = [int(span.attrib["y"]) for span in desktop_caption.findall(f"{svg_namespace}tspan")]
        self.assertEqual(text_x, [580, 580])
        self.assertTrue(all(card_left < value < card_right for value in text_x))
        self.assertTrue(all(card_top < value < card_bottom for value in text_y))
        self.assertLess(text_y[-1], int(desktop.attrib["height"]) - 10)

    def test_pages_artifact_is_static_and_does_not_ship_the_audited_cache_module(self):
        if self.page is None:
            self.fail("Ejecuta npm run build antes de comprobar el alcance del artefacto Pages.")

        astro_config = (ROOT / "astro.config.mjs").read_text(encoding="utf-8")
        self.assertRegex(astro_config, r'output:\s*["\']static["\']')
        self.assertNotRegex(astro_config, r"\badapter\s*:")
        self.assertEqual(
            {path.name for path in DIST_PATH.iterdir()},
            {"index.html", "_astro", "assets", "landing-preview", "proyectos"},
        )
        self.assertEqual(
            {path.relative_to(DIST_PATH / "proyectos").as_posix() for path in (DIST_PATH / "proyectos").rglob("*") if path.is_file()},
            {f"{study['slug']}/index.html" for study in self.profile["web"]["caseStudies"]},
        )
        preview_file = DIST_PATH / "landing-preview" / "index.html"
        self.assertTrue(preview_file.is_file())
        self.assertIn('data-theme="dark"', preview_file.read_text(encoding="utf-8"))
        homepage = DIST_PATH / "index.html"
        self.assertIn('id="inicio"', homepage.read_text(encoding="utf-8"))

        built_files = [path for path in DIST_PATH.rglob("*") if path.is_file()]
        self.assertTrue(built_files)
        forbidden_runtime_extensions = {".mjs", ".cjs", ".node", ".wasm", ".map", ".json"}
        artifact_bytes = bytearray()
        for path in built_files:
            relative_path = path.relative_to(DIST_PATH)
            with self.subTest(artifact=relative_path):
                self.assertNotIn(path.suffix.lower(), forbidden_runtime_extensions)
                self.assertFalse({"server", "ssr", "functions"}.intersection(part.lower() for part in relative_path.parts))
            artifact_bytes.extend(path.read_bytes().lower())

        for marker in (b"http-cache-semantics", b"cachepolicy", b"max-stale", b"set-cookie"):
            self.assertNotIn(marker, artifact_bytes)

        maintenance = (ROOT / "MAINTENANCE.md").read_text(encoding="utf-8")
        self.assertIn("Alcance técnico de GHSA-ch52-4w7c-c8xp", maintenance)
        self.assertIn("2 hallazgos High", maintenance)
        self.assertIn("no convierte el audit en PASS", maintenance)
        self.assertIn("Reviewer debe validar este alcance", maintenance)

    def test_system_theme_reduced_motion_mobile_layout_and_keyboard_focus_are_defined(self):
        self.assertIn("@media (max-width: 700px)", self.css)
        self.assertIn("light-dark(", self.css)
        self.assertIn("@media (prefers-reduced-motion: no-preference)", self.css)
        self.assertIn(":focus-visible", self.css)
        theme_button = re.search(r"\.theme-btn\s*\{([^}]+)\}", self.css)
        self.assertIsNotNone(theme_button)
        assert theme_button is not None
        self.assertRegex(theme_button.group(1), r"min-height:\s*44px")
        self.assertRegex(theme_button.group(1), r"min-width:\s*44px")
        self.assertIn('data-theme="dark"', self.css)
        self.assertIn("motion/mini", self.script)
        self.assertIn("localStorage", self.script)
        self.assertIn("REDUCED_MOTION_QUERY", self.script)
        self.assertIn("controls.stop()", self.script)
        self.assertIn("IntersectionObserver", self.script)
        self.assertNotRegex(self.script, r"setInterval|requestAnimationFrame|canvas")
        self.assertNotRegex(self.script, r"https?://")

    def test_cv_and_local_artifacts_are_not_ignored_into_the_public_build(self):
        rules = (ROOT / ".gitignore").read_text(encoding="utf-8").splitlines()
        self.assertIn("/main_fullstack_ia.*", rules)
        self.assertIn("/node_modules/", rules)
        self.assertIn("/dist/", rules)
        self.assertIn("__pycache__/", rules)
        self.assertIn("*.py[cod]", rules)

        for private_file in ("main_fullstack_ia.tex", "main_fullstack_ia.pdf"):
            self.assertTrue(self._is_ignored(private_file))

        allowed = [
            "public/assets/lexitrace-flow.svg",
            "public/assets/github-languages.svg",
            ".opencode/README.md",
            ".serena/project.yml",
            "opencode.json",
        ]
        for path in allowed:
            with self.subTest(trackable=path):
                self.assertFalse(self._is_ignored(path))

        private_document_extensions = {".tex", ".pdf"}
        for path in DIST_PATH.rglob("*") if DIST_PATH.exists() else ():
            if path.is_file():
                with self.subTest(built_file=path.relative_to(DIST_PATH)):
                    if path.relative_to(DIST_PATH).as_posix() != PUBLIC_CV:
                        self.assertNotIn(path.suffix.lower(), private_document_extensions)
                    self.assertNotIn("main_fullstack_ia", path.name)
                    self.assertNotIn(".opencode", path.parts)
                    self.assertNotIn(".serena", path.parts)
                    self.assertNotIn(".playwright-mcp", path.parts)
                    self.assertNotIn("live-site-net.txt", path.name)

    def test_the_linked_cv_is_published(self):
        self.assertEqual(self.profile["web"]["contact"]["cv"], PUBLIC_CV)
        self.assertIn(f"{BASE_PATH}{PUBLIC_CV}", self.page.links)
        self.assertTrue((DIST_PATH / PUBLIC_CV).is_file())

    @unittest.skipUnless(shutil.which("pdftotext"), "pdftotext no está instalado")
    def test_the_public_cv_has_no_phone_number(self):
        content = "".join(
            subprocess.run(command, check=True, capture_output=True, text=True).stdout
            for command in (["pdftotext", ROOT / "public" / PUBLIC_CV, "-"], ["pdfinfo", ROOT / "public" / PUBLIC_CV])
        )
        self.assertIn(self.profile["web"]["contact"]["email"], content)
        self.assertNotRegex(content, PHONE_PATTERN)

    @staticmethod
    def _is_ignored(path):
        result = subprocess.run(
            ["git", "check-ignore", "-q", "--", path],
            cwd=ROOT,
            check=False,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.PIPE,
            text=True,
        )
        if result.returncode not in (0, 1):
            raise AssertionError(f"git check-ignore failed for {path}: {result.stderr}")
        return result.returncode == 0


if __name__ == "__main__":
    unittest.main()
