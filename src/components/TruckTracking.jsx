import { useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Polyline,
  Popup,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import LiveTruck from "./LiveTruck.jsx";

const demoTrucks = [
  {
    id: "HCM-01",
    city: "District 1",
    destination: "Sample incineration plant",
    waste: "Rice straw bales",
    weight: 3200,
    distanceKm: 18,
    speedKmh: 30,
    status: "In transit",
    position: [10.7769, 106.7009],
  },
  {
    id: "HCM-02",
    city: "District 7",
    destination: "Sample incineration plant",
    waste: "Rice straw pellets",
    weight: 2450,
    distanceKm: 11,
    speedKmh: 25,
    status: "In transit",
    position: [10.7376, 106.7218],
  },
  {
    id: "HCM-03",
    city: "Thu Duc City",
    destination: "Sample incineration plant",
    waste: "Mixed straw",
    weight: 4100,
    distanceKm: 27,
    speedKmh: 35,
    status: "In transit",
    position: [10.8231, 106.6297],
  },
  {
    id: "HCM-04",
    city: "District 5",
    destination: "Sample incineration plant",
    waste: "Recyclable straw",
    weight: 1800,
    distanceKm: 0,
    speedKmh: 25,
    status: "Arrived",
    position: [10.754, 106.663],
  },
];

const FACILITY_POSITION = [10.7, 106.65];

export default function TruckTracking({
  truckSimulation,
  setTruckSimulation,
  setActivePage,
}) {
  const [simKey, setSimKey] = useState(0);
  const selectedTruckId = truckSimulation.selectedTruckId;
  const selectedTruck = demoTrucks.find((t) => t.id === selectedTruckId);

  const activeTrucks = demoTrucks.filter((t) => t.status === "In transit");
  const totalWeight = demoTrucks.reduce((s, t) => s + t.weight, 0);

  function selectTruck(id) {
    setTruckSimulation({ running: true, selectedTruckId: id });
    setSimKey((k) => k + 1);
  }

  function restartSimulation() {
    setSimKey((k) => k + 1);
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">TRUCK TRACKING</p>
          <h1>Truck Tracking</h1>
          <p className="subheading">
            Simulated live fleet movement · Ho Chi Minh City
          </p>
        </div>
        <span className="date-chip">
          {truckSimulation.running ? "Simulation running" : "Simulation paused"}
        </span>
      </div>

      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-icon blue">🚚</div>
          <p>Total Trucks</p>
          <strong>{demoTrucks.length} trucks</strong>
          <span>Sample fleet</span>
        </div>
        <div className="metric-card">
          <div className="metric-icon green">⌁</div>
          <p>In Transit</p>
          <strong>{activeTrucks.length} trucks</strong>
          <span>Not yet at plant</span>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple">✓</div>
          <p>Arrived</p>
          <strong>{demoTrucks.length - activeTrucks.length} trucks</strong>
          <span>Simulated status</span>
        </div>
        <div className="metric-card">
          <div className="metric-icon orange">♻</div>
          <p>Total Load</p>
          <strong>{(totalWeight / 1000).toFixed(2)} t</strong>
          <span>Across all trucks</span>
        </div>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Truck List</h2>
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
                <th>Distance Left</th>
                <th>Speed</th>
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

                return (
                  <tr
                    key={truck.id}
                    style={{
                      background: isSelected
                        ? "rgba(46,204,143,0.08)"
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
                    <td>{truck.weight.toLocaleString()} kg</td>
                    <td>{truck.distanceKm} km</td>
                    <td>{truck.speedKmh} km/h</td>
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

        {selectedTruck && (
          <section className="panel" style={{ marginTop: 20 }}>
            <div className="panel-heading">
              <div>
                <h2>Live Map — {selectedTruck.id}</h2>
                <p>
                  Simulated position · Destination:{" "}
                  {selectedTruck.destination}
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
                    setTruckSimulation({ running: false, selectedTruckId: null })
                  }
                >
                  Close map ✕
                </button>
              </div>
            </div>

            <div className="map-summary">
              <span>
                Distance left:{" "}
                <strong>{selectedTruck.distanceKm} km</strong>
              </span>
              <span>
                ETA:{" "}
                <strong>
                  {selectedTruck.speedKmh > 0
                    ? Math.ceil(
                        (selectedTruck.distanceKm / selectedTruck.speedKmh) *
                          60
                      )
                    : 0}{" "}
                  min
                </strong>
              </span>
              <span>
                Load:{" "}
                <strong>{selectedTruck.weight.toLocaleString()} kg</strong>
              </span>
            </div>

            <MapContainer
              center={selectedTruck.position}
              zoom={12}
              scrollWheelZoom={true}
              className="truck-map"
              key={`${selectedTruck.id}-${simKey}`}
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
                <Popup>Sample incineration plant</Popup>
              </CircleMarker>

              <Polyline
                positions={[selectedTruck.position, FACILITY_POSITION]}
                pathOptions={{
                  color: "#2563eb",
                  weight: 5,
                  dashArray: "8 8",
                }}
              />
            </MapContainer>
          </section>
        )}
      </section>
    </>
  );
}