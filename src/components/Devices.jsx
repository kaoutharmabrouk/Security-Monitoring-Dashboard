
import React from "react";

import devices from "../data/devices.json";
import "../styles/Devices.css";

function formatDate(date) {
  return new Date(date).toLocaleString("fr-FR");
}

function Devices() {
  const totalDevices = devices.length;

  const protectedDevices = devices.filter(
    (device) => device.status === "protected"
  ).length;

  const warningDevices = devices.filter(
    (device) => device.status === "warning"
  ).length;

  const alertDevices = devices.filter(
    (device) => device.status === "alert"
  ).length;

  const statusLabels = {
    protected: "Protected",
    warning: "Warning",
    alert: "Alert"
  };

  return (
    <div className="so-devices-page">

      <div className="so-devices-header">
        <div>
          <h2>Devices Management</h2>
          <p>Monitor and manage your connected devices</p>
          <span className="so-devices-tag">SIMULATED DATA</span>
        </div>
      </div>

      {/* Statistics */}
      <div className="so-devices-stats">

        <div className="so-device-stat">
          <span>Total Devices</span>
          <strong>{totalDevices}</strong>
        </div>

        <div className="so-device-stat">
          <span>Protected</span>
          <strong className="so-protected-number">
            {protectedDevices}
          </strong>
        </div>

        <div className="so-device-stat">
          <span>Warning</span>
          <strong className="so-warning-number">
            {warningDevices}
          </strong>
        </div>

        <div className="so-device-stat">
          <span>Alert</span>
          <strong className="so-alert-number">
            {alertDevices}
          </strong>
        </div>

      </div>

      {/* Devices Table */}
      <div className="so-devices-table-card">

        <div className="so-devices-table-header">
          <div>
            <h3>Connected Devices</h3>
            <p>Overview of monitored devices</p>
          </div>

          <span className="so-devices-count">
            {totalDevices} Devices
          </span>
        </div>

        <div className="so-table-wrapper">
          <table className="so-devices-table">

            <thead>
              <tr>
                <th>Device</th>
                <th>IP Address</th>
                <th>Type</th>
                <th>Status</th>
                <th>Last Seen</th>
              </tr>
            </thead>

            <tbody>
              {devices.map((device) => (
                <tr key={device.id}>

                  <td>
                    <div className="so-device-name">
                      <strong>{device.name}</strong>
                      <small>{device.id}</small>
                    </div>
                  </td>

                  <td>{device.ipAddress}</td>

                  <td>{device.type}</td>

                  <td>
                    <span
                      className={`so-device-status so-status-${device.status}`}
                    >
                      <span className="so-status-dot"></span>
                      {statusLabels[device.status] || device.status}
                    </span>
                  </td>

                  <td>{formatDate(device.lastSeen)}</td>

                </tr>
              ))}
            </tbody>

          </table>
        </div>

      </div>

    </div>
  );
}

export default Devices;
