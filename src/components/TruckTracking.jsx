// src/components/TruckTracking.jsx
import { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Polyline,
  Popup,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import LiveTruck from "./LiveTruck.jsx";
import { COUNTRY_DATA } from "../data/riceStrawData.js";
import {
  IconTruck,
  IconTarget,
  IconTrend,
  IconPackage,
  IconSpark,
} from "./Icon.jsx";

export default function TruckTracking({
  truckSimulation,
  setTruckSimulation,
  selectedCountry = "vietnam",
  setSelectedCountry,
}) {
  const [simKey, setSimKey] = useState(0);
  const [localCountry, setLocalCountry] = useState("vietnam");

  const activeCountryKey = setSelectedCountry ? selectedCountry : localCountry;
  const setActiveCountry = setSelectedCountry || setLocalCountry;

  const country = COUNTRY_DATA[activeCountryKey] || COUNTRY_DATA.vietnam;
  const demoTrucks = country.trucks;
  const FACILITY_POSITION = country.facilityPosition;

  const selectedTruckId = truckSimulation?.selectedTruckId || null;
  const selectedTruck = demoTrucks.find((t) => t.id === selectedTruckId);

  useEffect(() => {
    setTruckSimulation?.({ running: false, selectedTruckId: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCountryKey]);

  const activeTrucks = demoTrucks.filter((t) => t.status === "In transit");
  const totalWeightKg = demoTrucks.reduce((s, t) => s + t.weight, 0);
  const totalWeightTonnes = totalWeightKg / 1000;

  function selectTruck(id) {
    setTruckSimulation?.({ running: true, selectedTruckId: id });
    setSimKey((k) => k + 1);
  }

  function restartSimulation() {
    setSimKey((k) => k + 1);
  }

  return (
    <>
      {/* === HEADING WITH COUNTRY SELECTOR === */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">TRUCK TRACKING · LOGISTICS</p>
          <h1>Truck Tracking</h1>
          <p className="subheading">
            Simulated live fleet movement · {country.region}
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <select
            value={activeCountryKey}
            onChange={(e) => setActiveCountry(e.target.value)}
            style={{
              padding: "8px 12px",
              borderRadius: 8,
              border: "1px solid var(--border)",
              background: "var(--bg-input)",
              color: "#fff",
              fontSize: 12,
            }}
          >
            <option value="vietnam">Vietnam · HCMC</option>
            <option value="thailand">Thailand · Nakhon Sawan</option>
            <option value="southkorea">South Korea · Naju/Goheung</option>
          </select>

          <span className="date-chip">
            {truckSimulation?.running
              ? "Simulation running"
              : "Simulation paused"}
          </span>
        </div>
      </div>

      {/* === KPI CARDS === */}
      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-icon blue"><IconTruck /></div>
          <p>Total Trucks</p>
          <strong>{demoTrucks.length} trucks</strong>
          <span>In the {country.label} fleet</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon green"><IconTrend /></div>
          <p>In Transit</p>
          <strong>{activeTrucks.length} trucks</strong>
          <span>Not yet at plant</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon purple"><IconTarget /></div>
          <p>Arrived</p>
          <strong>{demoTrucks.length - activeTrucks.length} trucks</strong>
          <span>Simulated status</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon orange"><IconPackage /></div>
          <p>Total Load</p>
          <strong>{totalWeightTonnes.toFixed(2)} tDM</strong>
          <span>Across all trucks</span>
        </div>
      </div>

      {/* === TRUCK LIST TABLE === */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Truck List — {country.label}</h2>
            <p>
              Click a Truck ID to start a simulated route and see live ETA
            </p>
          </div>
          <span className="panel-tag">Interactive</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Truck ID</th>
                <th>Origin</th>
                <th>Waste Type</th>
                <th>Load</th>
                <th>Distance Left (km)</th>
                <th>Speed (km/h)</th>
                <th>ETA</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {demoTrucks.map((truck) => {
                const etaMinutes =
                  truck.speedKmh > 0
                    ? Math.ceil((truck.distanceKm / truck.speedKmh) * 60)
                    : 0;
                const isSelected = truck.id === selectedTruckId;
                const loadTonnes = truck.weight / 1000;

                return (
                  <tr
                    key={truck.id}
                    style={{
                      background: isSelected
                        ? "var(--accent-soft)"
                        : undefined,
                    }}
                  >
                    <td>
                      <button
                        className="truck-link"
                        onClick={() => selectTruck(truck.id)}
                      >
                        {truck.id}
                      </button>
                    </td>
                    <td>{truck.city}</td>
                    <td>{truck.waste}</td>
                    <td>{loadTonnes.toFixed(2)} tDM</td>
                    <td>{truck.distanceKm}</td>
                    <td>{truck.speedKmh}</td>
                    <td>
                      {truck.status === "Arrived"
                        ? "Arrived"
                        : etaMinutes < 60
                        ? `About ${etaMinutes} min`
                        : `About ${Math.floor(etaMinutes / 60)} h ${
                            etaMinutes % 60
                          } min`}
                    </td>
                    <td>
                      <span className="panel-tag">{truck.status}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* === MAP VIEW FOR SELECTED TRUCK === */}
        {selectedTruck && (
          <section className="panel" style={{ marginTop: 20 }}>
            <div className="panel-heading">
              <div>
                <h2>Live Map — {selectedTruck.id}</h2>
                <p>
                  Simulated position · Destination: {selectedTruck.destination}
                </p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  className="text-button"
                  onClick={restartSimulation}
                  title="Restart from origin"
                >
                  Restart ↺
                </button>
                <button
                  className="text-button"
                  onClick={() =>
                    setTruckSimulation?.({
                      running: false,
                      selectedTruckId: null,
                    })
                  }
                >
                  Close map ✕
                </button>
              </div>
            </div>

            <div className="map-summary">
              <span>
                Distance left: <strong>{selectedTruck.distanceKm} km</strong>
              </span>
              <span>
                ETA:{" "}
                <strong>
                  {selectedTruck.speedKmh > 0
                    ? Math.ceil(
                        (selectedTruck.distanceKm / selectedTruck.speedKmh) * 60
                      )
                    : 0}{" "}
                  min
                </strong>
              </span>
              <span>
                Load:{" "}
                <strong>
                  {(selectedTruck.weight / 1000).toFixed(2)} tDM
                </strong>
              </span>
            </div>

            <MapContainer
              center={selectedTruck.position}
              zoom={country.zoom}
              scrollWheelZoom={true}
              className="truck-map"
              key={`${selectedTruck.id}-${simKey}-${activeCountryKey}`}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              <LiveTruck
                truck={selectedTruck}
                end={FACILITY_POSITION}
                restartKey={simKey}
              />

              <CircleMarker
                center={FACILITY_POSITION}
                radius={9}
                pathOptions={{
                  color: "#dc2626",
                  fillColor: "#ef4444",
                  fillOpacity: 1,
                }}
              >
                <Popup>{selectedTruck.destination}</Popup>
              </CircleMarker>

              <Polyline
                positions={[selectedTruck.position, FACILITY_POSITION]}
                pathOptions={{
                  color: "#3ddc97",
                  weight: 3,
                  dashArray: "6 6",
                }}
              />
            </MapContainer>
          </section>
        )}

        {/* === ETA EXPLANATION === */}
        <div className="insight-box" style={{ marginTop: 20 }}>
          <span className="insight-icon"><IconSpark /></span>
          <div>
            <strong>How we calculate ETA</strong>
            <p>
              Estimated time = remaining distance ÷ average speed × 60 minutes.
              Example: 18 km ÷ 30 km/h = 36 minutes. Distance and speed are
              simulated values for this prototype — no GPS or live traffic data
              is connected yet.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}