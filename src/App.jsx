
import React, { useState, useEffect } from "react";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import AttackMap from "./components/AttackMap";
import Devices from "./components/Devices";

import { loadAlerts, startSimulation, stopSimulation } from "./data/securityData.js";

import "./styles/Layout.css";

function App() {
  const [activePage, setActivePage] = useState("attack-map");

  useEffect(() => {
    async function initializeDashboard() {
      try {
        await loadAlerts();
        startSimulation();
      } catch (error) {
        console.error("Dashboard initialization failed:", error);
      }
    }

    initializeDashboard();

    return () => {
      stopSimulation();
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
          {activePage === "attack-map" && <AttackMap />}
          {activePage === "devices" && <Devices />}
        </div>

      </main>

    </div>
  );
}

export default App;
