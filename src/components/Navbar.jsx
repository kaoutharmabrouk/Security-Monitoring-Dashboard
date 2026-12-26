
import { getAlerts } from "../data/securityData.js";
import { exportAlertsToCSV } from "../utils/exportCSV.js";

function Navbar({ activePage }) {
  const pageTitles = {
    overview: "Security Overview",
    alerts: "Alerts & Incidents",
    logs: "Live Logs",
    "attack-map": "Attack Map",
    devices: "Devices"
  };

  function handleExport() {
    const currentAlerts = getAlerts();
    exportAlertsToCSV(currentAlerts);
  }

  return (
    <header className="so-navbar">
      <div className="so-navbar-left">
        <div className="so-navbar-title">
          <h1>{pageTitles[activePage] || "Monitoring"}</h1>
          <p>Security Monitoring Dashboard</p>
        </div>
      </div>

      <div className="so-navbar-right">
 

  <button
    className="so-export-button"
    onClick={handleExport}
    title="Export alerts to CSV"
  >
    <span>↓</span> Export CSV
  </button>
        <span className="so-navbar-mode">
          <span className="so-navbar-dot"></span>
          SIMULATION
        </span>

        <div className="so-navbar-profile">
          <div className="so-navbar-avatar">A</div>
          <div>
            <strong>Administrator</strong>
            <small>System User</small>
          </div>
        </div>

      </div>
    </header>
  );
}

export default Navbar;
