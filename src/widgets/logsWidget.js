import { subscribeToLogs } from "./logStore.js";
import { el, time } from "./dom.js";
import "../styles/Alerts.css";

// F09 : journaux en direct, avec pause de l'affichage
export function mountLogs(container) {
  let entries = [];
  let paused = false;
  const list = el("ol", { class: "so-log-list", tabindex: "0", "aria-label": "Live security logs" });

  const render = () => list.replaceChildren(...(entries.length
    ? entries.map((e) => el("li", {},
      el("time", { text: time(e.at) }),
      el("strong", { class: `so-log-${e.level.toLowerCase()}`, text: e.level }),
      el("span", { text: e.message })))
    : [el("li", { class: "so-empty", text: "Waiting for events." })]));

  const pause = el("button", {
    type: "button", text: "Pause", "aria-pressed": "false",
    onclick: () => {
      paused = !paused;
      pause.textContent = paused ? "Resume" : "Pause";
      pause.setAttribute("aria-pressed", String(paused));
      if (!paused) render();
    },
  });

  const root = el("div", { class: "so-widget so-logs" },
    el("div", { class: "so-logs-head" }, el("h3", { text: "Live logs" }), pause), list);
  container.append(root);

  const unsubscribe = subscribeToLogs((items) => {
    entries = items;
    if (!paused) render();
  });

  return () => { unsubscribe(); root.remove(); };
}
