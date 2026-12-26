import { subscribeToAlerts } from "../data/securityData.js";
import { el, label } from "./dom.js";
import "../styles/Alerts.css";

// F09 : avertissements à l'écran pour les nouvelles alertes high et critical
export function mountNotifications(container = document.body) {
  const region = el("div", { class: "so-widget so-toasts", role: "status", "aria-live": "polite" });
  container.append(region);
  let known = null;
  const timers = new Set();

  const unsubscribe = subscribeToAlerts((alerts) => {
    // Le premier lot chargé est l'historique : pas de notification
    if (!known) {
      if (alerts.length) known = new Set(alerts.map((a) => a.id));
      return;
    }
    alerts.filter((a) => !known.has(a.id)).forEach((a) => {
      known.add(a.id);
      if (a.status !== "open" || !["high", "critical"].includes(a.severity)) return;
      const toast = el("div", { class: `so-toast so-sev-${a.severity}` },
        el("span", { text: `${label(a.severity)}: ${a.type} on ${a.target}` }),
        el("button", { type: "button", text: "Dismiss", onclick: () => toast.remove() }));
      region.prepend(toast);
      while (region.children.length > 3) region.lastChild.remove();
      const timer = setTimeout(() => { toast.remove(); timers.delete(timer); }, 6000);
      timers.add(timer);
    });
  });

  return () => { unsubscribe(); timers.forEach(clearTimeout); region.remove(); };
}
