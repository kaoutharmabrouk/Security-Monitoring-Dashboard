
const DEFAULTS = {
  target: "#security-dashboard",
  theme: "dark",
  title: "SecMonitor",
};

const ALLOWED_THEMES = new Set(["dark", "light"]);

const ALLOWED_SLOTS = new Set([
  "overview",
  "charts",
  "alerts",
  "logs",
  "map",
  "devices",
]);

export function createSecurityMonitor() {
  let host = null;
  let root = null;
  let options = { ...DEFAULTS };

  const listeners = new Map();

  function resolveTarget(target) {
    if (typeof target === "string") {
      const element = document.querySelector(target);

      if (!element) {
        throw new Error(`[SecMonitor] Target introuvable : ${target}`);
      }

      return element;
    }

    if (target instanceof HTMLElement) {
      return target;
    }

    throw new TypeError(
      "[SecMonitor] target doit être un sélecteur CSS ou un élément HTML."
    );
  }

  function emit(eventName, payload) {
    const callbacks = listeners.get(eventName);

    if (!callbacks) return;

    callbacks.forEach((callback) => {
      try {
        callback(payload);
      } catch (error) {
        console.error(
          `[SecMonitor] Erreur dans le listener "${eventName}"`,
          error
        );
      }
    });
  }

  function on(eventName, callback) {
    if (typeof eventName !== "string" || !eventName.trim()) {
      throw new TypeError("[SecMonitor] eventName invalide.");
    }

    if (typeof callback !== "function") {
      throw new TypeError("[SecMonitor] callback doit être une fonction.");
    }

    if (!listeners.has(eventName)) {
      listeners.set(eventName, new Set());
    }

    listeners.get(eventName).add(callback);

    return () => {
      const callbacks = listeners.get(eventName);
      callbacks?.delete(callback);

      if (callbacks?.size === 0) {
        listeners.delete(eventName);
      }
    };
  }

  function updateThemeButton() {
    if (!root) return;

    const button = root.querySelector(".so-theme-toggle");

    if (button) {
      button.textContent =
        `Passer au thème ${root.dataset.soTheme === "dark" ? "clair" : "sombre"}`;
    }
  }

  function applyTheme(theme) {
    if (!ALLOWED_THEMES.has(theme)) {
      throw new Error(
        `[SecMonitor] Thème "${theme}" invalide. Utilise "dark" ou "light".`
      );
    }

    options.theme = theme;

    if (root) {
      root.dataset.soTheme = theme;
      updateThemeButton();
    }

    emit("theme:change", { theme });
  }

  function showView(view) {
    if (!root) return;

    const validViews = ["overview", "alerts", "logs", "map", "devices"];

    if (!validViews.includes(view)) {
      throw new Error(`[SecMonitor] Vue inconnue : ${view}`);
    }

    root.querySelectorAll("[data-so-view]").forEach((button) => {
      button.classList.toggle(
        "so-nav-item--active",
        button.dataset.soView === view
      );
    });

    root.querySelectorAll("[data-so-slot]").forEach((slot) => {
      const slotView = slot.dataset.soView;
      slot.hidden = slotView !== view;
    });

    emit("navigation:change", { view });
  }

  function init(userOptions = {}) {
    if (root) {
      destroy();
    }

    options = { ...DEFAULTS, ...userOptions };

    if (!ALLOWED_THEMES.has(options.theme)) {
      throw new Error(`[SecMonitor] Thème invalide : ${options.theme}`);
    }

    host = resolveTarget(options.target);

    root = document.createElement("section");
    root.className = "so-root";
    root.dataset.soTheme = options.theme;
    root.setAttribute(
      "aria-label",
      "Security monitoring dashboard"
    );

    root.innerHTML = `
      <header class="so-header">
        <div class="so-brand">
          <span class="so-brand__mark" aria-hidden="true">⌑</span>
          <div>
            <strong class="so-brand__name">
              ${escapeHTML(options.title)}
            </strong>
            <span class="so-brand__subtitle">
              Security Monitoring Dashboard
            </span>
          </div>
        </div>

        <button
          class="so-theme-toggle"
          type="button"
          aria-label="Changer le thème"
        ></button>
      </header>

      <nav class="so-navigation" aria-label="Navigation du dashboard">
        <button class="so-nav-item so-nav-item--active"
          type="button" data-so-view="overview">
          Vue générale
        </button>

        <button class="so-nav-item"
          type="button" data-so-view="alerts">
          Alertes
        </button>

        <button class="so-nav-item"
          type="button" data-so-view="logs">
          Journaux
        </button>

        <button class="so-nav-item"
          type="button" data-so-view="map">
          Carte
        </button>

        <button class="so-nav-item"
          type="button" data-so-view="devices">
          Appareils
        </button>
      </nav>

      <main class="so-content">
        <section class="so-widget-slot"
          data-so-slot="overview"
          data-so-view="overview"
          aria-label="Indicateurs principaux">
        </section>

        <section class="so-widget-slot"
          data-so-slot="charts"
          data-so-view="overview"
          aria-label="Graphiques et jauge">
        </section>

        <section class="so-widget-slot"
          data-so-slot="alerts"
          data-so-view="alerts"
          aria-label="Alertes">
        </section>

        <section class="so-widget-slot"
          data-so-slot="logs"
          data-so-view="logs"
          aria-label="Journaux">
        </section>

        <section class="so-widget-slot"
          data-so-slot="map"
          data-so-view="map"
          aria-label="Carte des attaques">
        </section>

        <section class="so-widget-slot"
          data-so-slot="devices"
          data-so-view="devices"
          aria-label="Appareils">
        </section>
      </main>
    `;

    host.appendChild(root);

    updateThemeButton();
    showView("overview");

    root.querySelector(".so-theme-toggle").addEventListener("click", () => {
      applyTheme(root.dataset.soTheme === "dark" ? "light" : "dark");
    });

    root.querySelectorAll("[data-so-view]").forEach((button) => {
      button.addEventListener("click", () => {
        showView(button.dataset.soView);
      });
    });

    emit("ready", {
      root,
      options: { ...options },
    });

    return api;
  }

  function destroy() {
    if (root?.parentNode) {
      root.parentNode.removeChild(root);
    }

    root = null;
    host = null;

    emit("destroy", {});
  }

  function getRoot() {
    return root;
  }

  function getSlot(name) {
    if (!ALLOWED_SLOTS.has(name)) {
      throw new Error(`[SecMonitor] Slot inconnu : ${name}`);
    }

    return root?.querySelector(
      `[data-so-slot="${CSS.escape(name)}"]`
    ) ?? null;
  }

  function setTheme(theme) {
    if (!root) {
      throw new Error("[SecMonitor] Appelle init() avant setTheme().");
    }

    applyTheme(theme);
  }

  const api = {
    init,
    destroy,
    on,
    emit,
    setTheme,
    getRoot,
    getSlot,
  };

  return api;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}
