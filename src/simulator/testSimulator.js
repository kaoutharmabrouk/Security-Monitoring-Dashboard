
import {
  getAlerts,
  subscribeToAlerts,
  startSimulation,
  stopSimulation,
} from "../data/securityData.js";

// Afficher les données initiales
console.log("Initial alerts:", getAlerts());

// Écouter les changements
const unsubscribe = subscribeToAlerts((alerts) => {
  console.log("Updated alerts:", alerts);
});

// Démarrer la simulation
startSimulation();

// Arrêter après 30 secondes
setTimeout(() => {
  stopSimulation();
  unsubscribe();
  console.log("Simulation stopped.");
}, 30000);
