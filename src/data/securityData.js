
import { createRestAdapter } from "../adapters/restAdapter.js";
import { createWebSocketAdapter } from "../adapters/webSocketAdapter.js";

// Création des adapters
const restAdapter = createRestAdapter();
const webSocketAdapter = createWebSocketAdapter(5000);

// Stockage central des alertes
let alerts = [];
const listeners = new Set();

// Notifier les abonnés
function notifyListeners() {
  listeners.forEach((callback) => callback(getAlerts()));
}

// Récupérer les alertes
export function getAlerts() {
  return [...alerts];
}

// Charger les données via REST simulé
export async function loadAlerts() {
  try {
    alerts = await restAdapter.getEvents();
    notifyListeners();

    return getAlerts();
  } catch (error) {
    console.error("Error loading alerts:", error);
    throw error;
  }
}

// Ajouter une alerte
export function addAlert(event) {
  alerts = [event, ...alerts].slice(0, 100);
  notifyListeners();
}

// Résoudre ou ignorer un incident (F08)
export function updateAlertStatus(id, status) {
  alerts = alerts.map((alert) =>
    alert.id === id ? { ...alert, status } : alert
  );
  notifyListeners();
}

// Envoyer une alerte via REST simulé
export async function sendAlert(event) {
  const savedEvent = await restAdapter.sendEvent(event);
  addAlert(savedEvent);

  return savedEvent;
}

// S'abonner aux mises à jour
export function subscribeToAlerts(callback) {
  listeners.add(callback);
  callback(getAlerts());

  return () => {
    listeners.delete(callback);
  };
}

// Démarrer la simulation WebSocket
export function startSimulation() {
  webSocketAdapter.connect((event) => {
    addAlert(event);
  });
}

// Arrêter la simulation WebSocket
export function stopSimulation() {
  webSocketAdapter.disconnect();
}

// Vérifier la connexion
export function isSimulationConnected() {
  return webSocketAdapter.isConnected();
}
