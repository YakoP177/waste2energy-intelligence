// src/components/FacilityLocation.jsx
import { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  Tooltip,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { COUNTRY_DATA } from "../data/riceStrawData.js";
import {
  IconTarget,
  IconPackage,
  IconLocation,
  IconRuler,
  IconSpark,
} from "./Icon.jsx";

function AddSite({ onAdd }) {
  useMapEvents({
    click: (e) => onAdd([e.latlng.lat, e.latlng.lng]),
  });
  return null;
}

function calculateDistanceKm(pointA, pointB) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const [lat1, lon1] = pointA;
  const [lat2, lon2] = pointB;

  const earthRadiusKm = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) ** 2;

  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export default function FacilityLocation({
  facilityState,
  setFacilityState,
  assessment,
  selectedCountry = "vietnam",
  setSelectedCountry,
}) {
  const [localCountry, setLocalCountry] = useState("vietnam");
  const [localCandidates, setLocalCandidates] = useState(
    COUNTRY_DATA.vietnam.candidates
  );
  const [localRoadFactor, setLocalRoadFactor] = useState(1.3);

  const activeCountryKey = setSelectedCountry ? selectedCountry : localCountry;
  const setActiveCountry = setSelectedCountry || setLocalCountry;

  const country = COUNTRY_DATA[activeCountryKey] || COUNTRY_DATA.vietnam;
  const wasteSources = country.wasteSources;

  const activeCandidates = facilityState?.candidates ?? localCandidates;
  const activeRoadFactor = facilityState?.roadFactor ?? localRoadFactor;

  useEffect(() => {
    if (facilityState && setFacilityState) {
      setFacilityState({
        roadFactor: 1.3,
        candidates: COUNTRY_DATA[activeCountryKey]?.candidates || [],
      });
    } else {
      setLocalCandidates(COUNTRY_DATA[activeCountryKey]?.candidates || []);
      setLocalRoadFactor(1.3);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCountryKey]);

  function setCandidates(updater) {
    if (setFacilityState) {
      setFacilityState((prev) => ({
        ...prev,
        candidates:
          typeof updater === "function" ? updater(prev.candidates) : updater,
      }));
    } else {
      setLocalCandidates((prev) =>
        typeof updater === "function" ? updater(prev) : updater
      );
    }
  }

  function setRoadFactor(value) {
    if (setFacilityState) {
      setFacilityState((prev) => ({ ...prev, roadFactor: value }));
    } else {
      setLocalRoadFactor(value);
    }
  }

  const results = activeCandidates
    .map((candidate) => {
      const totalTonneKm = wasteSources.reduce((sum, source) => {
        const distance = calculateDistanceKm(source.position, candidate.position);
        return sum + source.wasteTons * distance * activeRoadFactor;
      }, 0);
      return { ...candidate, totalTonneKm };
    })
    .sort((a, b) => a.totalTonneKm - b.totalTonneKm);

  const bestCandidate = results[0];

  const avgDistanceToBest =
    wasteSources.reduce((sum, source) => {
      if (!bestCandidate) return sum;
      return (
        sum +
        calculateDistanceKm(source.position, bestCandidate.position) *
          activeRoadFactor
      );
    }, 0) / Math.max(1, wasteSources.length);

  const transportPerTonne =
    assessment != null
      ? (2 *
          avgDistanceToBest *
          (assessment.fuelConsumption / 100) *
          2.5184) /
        Math.max(0.1, assessment.payloadTonnes)
      : 0;

  function resetCandidates() {
    setCandidates(country.candidates);
    setRoadFactor(1.3);
  }

  const totalWaste = wasteSources.reduce((s, w) => s + w.wasteTons, 0);

  return (
    <>
      {/* === HEADING WITH COUNTRY SELECTOR === */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">FACILITY LOCATION · OPTIMIZATION</p>
          <h1>Facility Location Optimization</h1>
          <p className="subheading">
            Rank candidate sites by total tonne/km · {country.region}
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
          <span className="date-chip">Simulated data</span>
        </div>
      </div>

      {/* === KPI CARDS === */}
      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-icon green"><IconTarget /></div>
          <p>Best-Ranked Site</p>
          <strong>{bestCandidate?.name || "—"}</strong>
          <span>Lowest total tonne/km</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon blue"><IconPackage /></div>
          <p>Total Waste Sources</p>
          <strong>{wasteSources.length}</strong>
          <span>Total {totalWaste.toFixed(1)} tDM</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon orange"><IconLocation /></div>
          <p>Candidate Sites</p>
          <strong>{activeCandidates.length}</strong>
          <span>Click map to add</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon purple"><IconRuler /></div>
          <p>Avg Transport to Best</p>
          <strong>{transportPerTonne.toFixed(1)} kgCO₂e/tDM</strong>
          <span>Estimated transport emissions</span>
        </div>
      </div>

      {/* === SITE COMPARISON TABLE === */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Site Comparison — {country.label}</h2>
            <p>Ranked by total tonne/km (lower = less transport work)</p>
          </div>
          <button className="text-button" onClick={resetCandidates}>
            Reset defaults ↺
          </button>
        </div>

        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            fontSize: 12,
            color: "var(--text-muted)",
            marginBottom: 16,
          }}
        >
          Road factor
          <input
            type="number"
            min="1"
            step="0.1"
            value={activeRoadFactor}
            onChange={(e) => setRoadFactor(Math.max(1, Number(e.target.value)))}
            style={{
              padding: "8px 10px",
              borderRadius: 8,
              border: "1px solid var(--border)",
              background: "var(--bg-input)",
              color: "#fff",
              width: 90,
            }}
          />
        </label>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Site</th>
                <th>Coordinates</th>
                <th>Total (tonne/km)</th>
                <th>Avg distance to sources (km)</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result, index) => {
                const avgDist =
                  wasteSources.reduce(
                    (s, src) =>
                      s +
                      calculateDistanceKm(src.position, result.position) *
                        activeRoadFactor,
                    0
                  ) / Math.max(1, wasteSources.length);

                return (
                  <tr key={result.id}>
                    <td>
                      <strong
                        style={{
                          color: index === 0 ? "var(--accent)" : "var(--text-muted)",
                        }}
                      >
                        #{index + 1}
                      </strong>
                    </td>
                    <td>
                      <strong style={{ color: "#fff" }}>{result.name}</strong>
                    </td>
                    <td>
                      {result.position[0].toFixed(4)},{" "}
                      {result.position[1].toFixed(4)}
                    </td>
                    <td>
                      <strong
                        style={{
                          color: index === 0 ? "var(--accent)" : "var(--text-main)",
                          fontFamily: "IBM Plex Mono, monospace",
                        }}
                      >
                        {result.totalTonneKm.toFixed(1)}
                      </strong>
                    </td>
                    <td>{avgDist.toFixed(1)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* === MAP === */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Candidate Site Map — {country.label}</h2>
            <p>
              Green markers = waste sources · Red markers = candidate sites ·
              Best-ranked site highlighted in emerald · Click on the map to add a
              new candidate
            </p>
          </div>
          <span className="panel-tag">Interactive</span>
        </div>

        <MapContainer
          center={country.center}
          zoom={country.zoom}
          scrollWheelZoom={true}
          className="truck-map"
          key={activeCountryKey}
        >
          <AddSite
            onAdd={(position) =>
              setCandidates((list) => [
                ...list,
                {
                  id: `C${list.length + 1}`,
                  name: `Candidate ${list.length + 1}`,
                  position,
                },
              ])
            }
          />
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Waste sources (green) */}
          {wasteSources.map((source) => (
            <CircleMarker
              key={source.id}
              center={source.position}
              radius={7}
              pathOptions={{
                color: "#15803d",
                fillColor: "#22c55e",
                fillOpacity: 0.9,
              }}
            >
              <Popup>
                <strong>{source.name}</strong>
                <br />
                Simulated waste: {source.wasteTons} tDM
              </Popup>
            </CircleMarker>
          ))}

          {/* Candidate sites (red, best in emerald) */}
          {results.map((candidate, index) => (
            <CircleMarker
              key={candidate.id}
              center={candidate.position}
              radius={10}
              pathOptions={{
                color: index === 0 ? "#3ddc97" : "#b91c1c",
                fillColor: index === 0 ? "#3ddc97" : "#ef4444",
                fillOpacity: 0.9,
              }}
            >
              <Tooltip permanent>
                #{index + 1} {candidate.name}
              </Tooltip>
              <Popup>
                <strong>{candidate.name}</strong>
                <br />
                Total: {candidate.totalTonneKm.toFixed(1)} tonne/km
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>

        <div className="insight-box" style={{ marginTop: 20 }}>
          <span className="insight-icon"><IconSpark /></span>
          <div>
            <strong>Model note</strong>
            <p>
              Uses straight-line (Haversine) distance × road factor on simulated
              coordinates. It excludes actual road routing, land price, zoning
              rules, and environmental limits, so it cannot support a real
              siting decision.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}