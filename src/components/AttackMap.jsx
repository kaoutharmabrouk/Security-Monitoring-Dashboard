
import React from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup
} from "react-leaflet";

import "leaflet/dist/leaflet.css";
import "../styles/AttackMap.css";
import attacks from "../data/attacks.json";

const severityColors = {
  critical: "#FF456A",
  high: "#FF9F43",
  medium: "#9D71E8",
  low: "#20D6A0"
};

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleString("fr-FR");
}

function AttackMap() {
  const totalAttacks = attacks.length;

  const blockedAttacks = attacks.filter(
    (attack) => attack.status === "blocked"
  ).length;

  const detectedAttacks = attacks.filter(
    (attack) => attack.status === "detected"
  ).length;

  return (
    <div className="so-attack-page">

      <div className="so-attack-header">
        <div>
          <h1>Attack Map</h1>
          <p>Geographical visualization of simulated cyber attacks</p>
          <span className="so-simulated-tag">SIMULATED DATA</span>
        </div>

        <span className="so-live-indicator">
          <span></span>
          SIMULATION
        </span>
      </div>

      <div className="so-attack-stats">

        <div className="so-attack-stat">
          <span>Total Attacks</span>
          <strong>{totalAttacks}</strong>
        </div>

        <div className="so-attack-stat">
          <span>Blocked Attacks</span>
          <strong>{blockedAttacks}</strong>
        </div>

        <div className="so-attack-stat">
          <span>Detected Attacks</span>
          <strong>{detectedAttacks}</strong>
        </div>

      </div>

      <div className="so-map-card">

        <div className="so-map-card-header">
          <div>
            <h2>Geographical Attack Distribution</h2>
            <p>Interactive map of simulated cyber attacks</p>
          </div>

          <span className="so-map-count">
            {totalAttacks} Attacks
          </span>
        </div>

        <MapContainer
          center={[30, 0]}
          zoom={2}
          scrollWheelZoom={true}
          className="so-leaflet-map"
        >

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {attacks.map((attack) => (
            <CircleMarker
              key={attack.id}
              center={[attack.latitude, attack.longitude]}
              radius={10}
              pathOptions={{
                color: severityColors[attack.severity] || "#9D71E8",
                fillColor: severityColors[attack.severity] || "#9D71E8",
                fillOpacity: 0.8
              }}
            >
              <Popup>
                <div className="so-attack-popup">
                  <h3>{attack.type}</h3>
                  <p><strong>ID:</strong> {attack.id}</p>
                  <p><strong>Severity:</strong> {attack.severity}</p>
                  <p><strong>Source IP:</strong> {attack.sourceIp}</p>
                  <p><strong>Country:</strong> {attack.country}</p>
                  <p><strong>Target:</strong> {attack.target}</p>
                  <p><strong>Status:</strong> {attack.status}</p>
                  <p><strong>Date:</strong> {formatDate(attack.timestamp)}</p>
                </div>
              </Popup>
            </CircleMarker>
          ))}

        </MapContainer>

        <div className="so-map-legend">
          <strong>Attack Severity:</strong>

          <span><i style={{ background: "#FF456A" }}></i> Critical</span>
          <span><i style={{ background: "#FF9F43" }}></i> High</span>
          <span><i style={{ background: "#9D71E8" }}></i> Medium</span>
          <span><i style={{ background: "#20D6A0" }}></i> Low</span>
        </div>

      </div>

    </div>
  );
}

export default AttackMap;
