
import { useState, useEffect } from "react";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import AttackMap from "./components/AttackMap";
import Devices from "./components/Devices";
import Overview from "./components/Overview";

import {
  loadAlerts,
  startSimulation,
  stopSimulation,
  subscribeToAlerts,
} from "./data/securityData.js";

import "./styles/Layout.css";
import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("overview");
  const [alerts, setAlerts] = useState([]);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [alertsError, setAlertsError] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeToAlerts(setAlerts);
    async function initializeDashboard() {
      try {
        await loadAlerts();
        startSimulation();
      } catch (error) {
        console.error("Dashboard initialization failed:", error);
        setAlertsError("Impossible de charger les événements de sécurité.");
      } finally {
        setAlertsLoading(false);
      }
    }

    initializeDashboard();

    return () => {
      stopSimulation();
      unsubscribe();
    };
  }, []);

  return (
    <div className="so-layout">

      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
      />

      <main className="so-content">

        <Navbar activePage={activePage} />

        <div className="so-main-content">
          {activePage === "overview" && (
            <Overview
              alerts={alerts}
              loading={alertsLoading}
              error={alertsError}
            />
          )}
          {activePage === "attack-map" && <AttackMap />}
          {activePage === "devices" && <Devices />}
        </div>

      </main>

    </div>
  );
}

export default App;
