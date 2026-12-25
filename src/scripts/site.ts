import { animate } from "motion/mini";

const THEME_STORAGE_KEY = "diego-profile-theme";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const THEME_CHOICES = new Set(["system", "light", "dark"]);

type ThemeChoice = "system" | "light" | "dark";

function isThemeChoice(value: string | null): value is ThemeChoice {
  return value !== null && THEME_CHOICES.has(value);
}

function readThemePreference(): ThemeChoice {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeChoice(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

function persistThemePreference(theme: ThemeChoice): void {
  try {
    if (theme === "system") {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  } catch {}
}

function setupThemeControls(): void {
  const root = document.documentElement;
  const metaColorScheme = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const controls = document.querySelector<HTMLElement>("[data-theme-controls]");
  if (!controls) return;

  const buttons = Array.from(controls.querySelectorAll<HTMLButtonElement>("[data-theme-choice]"));
  if (buttons.length === 0) return;

  const applyTheme = (theme: ThemeChoice, save: boolean): void => {
    root.dataset.theme = theme;
    if (metaColorScheme) {
      metaColorScheme.setAttribute("content", theme === "system" ? "light dark" : theme);
    }
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.themeChoice === theme));
    }
    if (save) persistThemePreference(theme);
  };

  applyTheme(readThemePreference(), false);

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const theme = button.dataset.themeChoice ?? null;
      if (isThemeChoice(theme)) applyTheme(theme, true);
    });
  }

  window.addEventListener("storage", (event) => {
    if (event.key === THEME_STORAGE_KEY) {
      applyTheme(readThemePreference(), false);
    }
  });

  controls.hidden = false;
}

function setupSiteMenu(): void {
  const menu = document.querySelector<HTMLElement>("#site-menu");
  menu?.addEventListener("click", (event) => {
    if ((event.target as Element).closest("a") && menu.matches(":popover-open")) menu.hidePopover();
  });
}

function setupProjectFilters(): void {
  const filterGroup = document.querySelector<HTMLElement>("[data-project-filters]");
  const grid = document.querySelector<HTMLElement>("[data-projects-grid]");
  if (!filterGroup || !grid) return;

  const buttons = Array.from(filterGroup.querySelectorAll<HTMLButtonElement>("[data-filter]"));
  const cards = Array.from(grid.querySelectorAll<HTMLElement>("[data-domain]"));
  if (buttons.length === 0 || cards.length === 0) return;

  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);

  const applyFilter = (selected: string): void => {
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.filter === selected));
    }
    for (const card of cards) {
      const visible = selected === "all" || card.dataset.domain === selected;
      card.hidden = !visible;
    }
  };

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const nextFilter = button.dataset.filter ?? "all";
      const docWithTransition = document as Document & {
        startViewTransition?: (update: () => void) => void;
      };
      if (!reducedMotion.matches && typeof docWithTransition.startViewTransition === "function") {
        docWithTransition.startViewTransition(() => applyFilter(nextFilter));
      } else {
        applyFilter(nextFilter);
      }
    });
  }
}

function setupMotion(): void {
  const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
  const supportsViewTimeline =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("(animation-timeline: view()) and (animation-range: entry)");

  if (reducedMotion.matches || supportsViewTimeline || !("IntersectionObserver" in window)) {
    return;
  }

  const revealElements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
  if (revealElements.length === 0) return;

  const seen = new WeakSet<Element>();
  const activeAnimations = new Set<ReturnType<typeof animate>>();

  const trackAnimation = (controls: ReturnType<typeof animate>): void => {
    activeAnimations.add(controls);
    void controls.finished.then(
      () => activeAnimations.delete(controls),
      () => activeAnimations.delete(controls),
    );
  };

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting || reducedMotion.matches || seen.has(entry.target)) continue;
        const element = entry.target as HTMLElement;
        seen.add(element);
        observer.unobserve(element);
        trackAnimation(
          animate(
            element,
            {
              opacity: [0, 1],
              transform: ["translateY(18px)", "translateY(0px)"],
            },
            { duration: 0.48, ease: "easeOut" },
          ),
        );
      }
    },
    { rootMargin: "-24px 0px" },
  );

  for (const element of revealElements) observer.observe(element);

  reducedMotion.addEventListener(
    "change",
    () => {
      observer.disconnect();
      for (const controls of activeAnimations) controls.stop();
      activeAnimations.clear();
      for (const element of revealElements) {
        element.style.removeProperty("opacity");
        element.style.removeProperty("transform");
      }
    },
    { once: true },
  );
}

setupThemeControls();
setupSiteMenu();
setupProjectFilters();
setupMotion();
