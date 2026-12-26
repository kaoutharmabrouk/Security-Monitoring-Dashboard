import { subscribeToAlerts, updateAlertStatus } from "../data/securityData.js";
import { queryAlerts } from "./alertsQuery.js";
import { el, label, time } from "./dom.js";
import "../styles/Alerts.css";

const COLUMNS = [
  ["timestamp", "Time"], ["type", "Alert"], ["sourceIp", "Source IP"],
  ["severity", "Severity"], ["status", "Status"],
];

// F07 (tableau) + F08 (fenêtre modale). Retourne une fonction de nettoyage.
export function mountAlerts(container) {
  const state = {
    search: "", severity: "all", status: "all",
    sortKey: "timestamp", sortDir: "desc", page: 1,
  };
  let alerts = [];
  let selectedId = null;

  const select = (key, name, values) => el("select", {
    "aria-label": name,
    onchange: (e) => { state[key] = e.target.value; state.page = 1; render(); },
  }, ...["all", ...values].map((v) =>
    el("option", { value: v, text: v === "all" ? `${name}: all` : label(v) })));

  const toolbar = el("div", { class: "so-alerts-toolbar" },
    el("input", {
      type: "search", placeholder: "Search an alert", "aria-label": "Search an alert",
      oninput: (e) => { state.search = e.target.value; state.page = 1; render(); },
    }),
    select("severity", "Severity", ["critical", "high", "medium", "low"]),
    select("status", "Status", ["open", "resolved", "ignored"]),
  );

  const headers = COLUMNS.map(([key, name]) => {
    const th = el("th", { scope: "col" },
      el("button", {
        type: "button", text: name,
        onclick: () => {
          state.sortDir = state.sortKey === key && state.sortDir === "desc" ? "asc" : "desc";
          state.sortKey = key;
          render();
        },
      }));
    th.dataset.key = key;
    return th;
  });

  const body = el("tbody");
  const info = el("span", { "aria-live": "polite" });
  const prev = el("button", { type: "button", text: "Previous", onclick: () => { state.page -= 1; render(); } });
  const next = el("button", { type: "button", text: "Next", onclick: () => { state.page += 1; render(); } });

  const details = el("dl");
  const resolve = el("button", { type: "button", class: "so-primary", text: "Resolve", onclick: () => act("resolved") });
  const ignore = el("button", { type: "button", text: "Ignore", onclick: () => act("ignored") });
  const title = el("h3");
  const dialog = el("dialog", { class: "so-modal", "aria-label": "Incident details" },
    title, details,
    el("div", { class: "so-modal-actions" },
      resolve, ignore,
      el("button", { type: "button", text: "Close", onclick: () => dialog.close() })));

  const root = el("div", { class: "so-widget so-alerts" },
    toolbar,
    el("div", { class: "so-table-scroll" },
      el("table", {}, el("thead", {}, el("tr", {}, ...headers)), body)),
    el("div", { class: "so-pagination" }, prev, info, next),
    dialog);
  container.append(root);

  function fillDialog() {
    const alert = alerts.find((a) => a.id === selectedId);
    if (!alert) { dialog.close(); return; }
    title.textContent = alert.type;
    details.replaceChildren(...[
      ["ID", alert.id], ["Severity", label(alert.severity)], ["Status", label(alert.status)],
      ["Source", alert.sourceIp], ["Target", alert.target],
      ["Date", new Date(alert.timestamp).toLocaleString("en-GB")],
      ["Description", alert.description],
    ].flatMap(([k, v]) => [el("dt", { text: k }), el("dd", { text: v ?? "-" })]));
    resolve.disabled = ignore.disabled = alert.status !== "open";
  }

  function open(id) {
    selectedId = id;
    fillDialog();
    dialog.showModal();
  }

  function act(status) {
    const id = selectedId;
    dialog.close();
    updateAlertStatus(id, status);
    root.dispatchEvent(new CustomEvent("so:incident", { bubbles: true, detail: { id, status } }));
  }

  function render() {
    const focused = body.contains(document.activeElement) ? document.activeElement.dataset.id : null;
    const result = queryAlerts(alerts, state);
    state.page = result.page;

    headers.forEach((th) => th.setAttribute("aria-sort",
      th.dataset.key !== state.sortKey ? "none" : state.sortDir === "asc" ? "ascending" : "descending"));

    body.replaceChildren(...result.rows.map((a) => {
      const button = el("button", { type: "button", class: "so-link", text: a.type });
      button.dataset.id = a.id;
      return el("tr", { onclick: () => open(a.id) },
        el("td", { text: time(a.timestamp) }),
        el("td", {}, button),
        el("td", { text: a.sourceIp }),
        el("td", {}, el("span", { class: `so-badge so-sev-${a.severity}`, text: label(a.severity) })),
        el("td", { text: label(a.status) }));
    }));
    if (!result.rows.length) {
      body.append(el("tr", {}, el("td", { colspan: "5", class: "so-empty", text: "No alert matches these filters." })));
    }
    if (focused) [...body.querySelectorAll("button")].find((b) => b.dataset.id === focused)?.focus();

    info.textContent = `Page ${result.page} of ${result.pages} (${result.total} alerts)`;
    prev.disabled = result.page <= 1;
    next.disabled = result.page >= result.pages;
  }

  const unsubscribe = subscribeToAlerts((items) => {
    alerts = items;
    render();
    if (dialog.open) fillDialog();
  });

  return () => { unsubscribe(); root.remove(); };
}
