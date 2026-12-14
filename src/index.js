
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

export default SecurityMonitor;
