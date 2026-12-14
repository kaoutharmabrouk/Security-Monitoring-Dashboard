
import {
  loadAlerts,
  subscribeToAlerts,
  startSimulation,
  stopSimulation,
  isSimulationConnected,
} from "../data/securityData.js";

async function testAdapters() {
  console.log("===== REST ADAPTER TEST =====");

  // Charger les données initiales
  const initialAlerts = await loadAlerts();
  console.log("REST loaded alerts:", initialAlerts);

  console.log("===== WEBSOCKET ADAPTER TEST =====");

  // Écouter les nouveaux événements
  const unsubscribe = subscribeToAlerts((alerts) => {
    console.log("Updated alerts:", alerts.length);
  });

  // Démarrer la simulation
  startSimulation();

  console.log("Connected:", isSimulationConnected());

  // Arrêter après 15 secondes
  setTimeout(() => {
    stopSimulation();
    unsubscribe();

    console.log("Connected:", isSimulationConnected());
    console.log("Simulation stopped.");
  }, 15000);
}

testAdapters();
