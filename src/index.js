
import { createSecurityMonitor } from "./core/security-monitor.js";
import "./styles/security-monitor.css";

export const SecurityMonitor = createSecurityMonitor();

export const init = (options = {}) =>
    SecurityMonitor.init(options);

export const destroy = () =>
    SecurityMonitor.destroy();

export const on = (eventName, callback) =>
    SecurityMonitor.on(eventName, callback);

export const emit = (eventName, payload) =>
    SecurityMonitor.emit(eventName, payload);

export const getRoot = () =>
    SecurityMonitor.getRoot();

export const getSlot = (name) =>
    SecurityMonitor.getSlot(name);

export const setTheme = (theme) =>
    SecurityMonitor.setTheme(theme);

// Widgets alertes, journaux et notifications (membre 3)
export { mountAlerts } from "./widgets/alertsWidget.js";
export { mountLogs } from "./widgets/logsWidget.js";
export { mountNotifications } from "./widgets/notifications.js";
export { loadAlerts, startSimulation, stopSimulation } from "./data/securityData.js";

export default SecurityMonitor;
