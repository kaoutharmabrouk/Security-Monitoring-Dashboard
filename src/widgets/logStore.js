import { subscribeToAlerts } from "../data/securityData.js";
import { label } from "./dom.js";

// Historique des journaux, conservé même quand la page Logs n'est pas affichée
const seen = new Map();
const listeners = new Set();
let entries = [];
let started = false;

function add(level, message, at) {
  entries = [{ level, message, at }, ...entries].slice(0, 100);
}

function ingest(alerts) {
  let changed = false;
  [...alerts].reverse().forEach((a) => {
    const before = seen.get(a.id);
    if (before === a.status) return;
    seen.set(a.id, a.status);
    changed = true;
    if (before === undefined) {
      const level = a.severity === "critical" || a.severity === "high" ? "WARN" : "INFO";
      add(level, `${a.type} from ${a.sourceIp} on ${a.target}`, a.timestamp);
    } else {
      add("ACTION", `${label(a.status)}: ${a.type} (${a.id})`, new Date().toISOString());
    }
  });
  if (changed) listeners.forEach((callback) => callback(entries));
}

export function startLogStore() {
  if (started) return;
  started = true;
  subscribeToAlerts(ingest);
}

export function subscribeToLogs(callback) {
  startLogStore();
  listeners.add(callback);
  callback(entries);
  return () => listeners.delete(callback);
}
