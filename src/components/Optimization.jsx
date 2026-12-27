// src/components/Optimization.jsx
import { useState, useEffect } from "react";
import { PATHWAYS } from "../data/riceStrawData.js";
import {
  calcBurningEmissions,
  calcWetIncorporationEmissions,
  calcDmax,
  calcTransportEmissions,
} from "../utils/carbonCalc.js";

export default function Optimization({ assessment, setActivePage }) {
  const [pathways, setPathways] = useState(PATHWAYS);

  useEffect(() => {
    setPathways(PATHWAYS);
  }, []);

  const baseline =
    assessment.baselineType === "wet_incorporation"
      ? calcWetIncorporationEmissions(assessment)
      : calcBurningEmissions();

  const transport = calcTransportEmissions(
    assessment.distanceKm,
    assessment.fuelConsumption,
    assessment.payloadTonnes
  );

  const collection = assessment.collectionEmissions || 0;

  const scenarios = pathways.map((pathway) => {
    const processing = pathway.processing;
    const totalEmissions = collection + transport + processing;
    const saving = baseline + pathway.avoided - totalEmissions;
    const totalSavingTonnes =
      (saving * assessment.totalStrawTonnes) / 1000;

    return {
      ...pathway,
      transport,
      collection,
      processing,
      totalEmissions,
      saving,
      totalSavingTonnes,
    };
  });

  const sortedScenarios = [...scenarios].sort((a, b) => b.saving - a.saving);
  const best = sortedScenarios[0];
  const dmax = calcDmax(assessment, best, baseline);

  function updatePathway(id, key, value) {
    setPathways((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [key]: Number(value) } : p))
    );
  }

  return (
    <>
      {/* === HEADING === */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">ANALYSIS · PATHWAY OPTIMIZATION</p>
          <h1>Utilization Pathway Optimization</h1>
          <p className="subheading">
            Automatic Net CO₂e Savings, transport emissions, and optimal pathway
            recommendation (Subgroup B)
          </p>
        </div>
        <span className="date-chip">
          Baseline:{" "}
          {assessment.baselineType === "wet_incorporation"
            ? "Wet Incorporation"
            : "Open Burning"}{" "}
          ({baseline.toFixed(1)} kg CO₂e/tonne DM)
        </span>
      </div>

      {/* === KPI CARDS === */}
      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-icon green">🌱</div>
          <p>Recommended Pathway</p>
          <strong>{best.name}</strong>
          <span>Highest Net CO₂e Saving</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon blue">📉</div>
          <p>Net CO₂e Saving</p>
          <strong>
            {best.saving.toFixed(1)}
            <br />
            kg CO₂e/tonne DM
          </strong>
          <span>Per tonne of dry straw</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon orange">🌍</div>
          <p>Total Net Saving</p>
          <strong>{best.totalSavingTonnes.toFixed(1)} tonne CO₂e</strong>
          <span>For {assessment.totalStrawTonnes} tonne DM</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon purple">📏</div>
          <p>Dmax</p>
          <strong>{dmax.toFixed(1)} km</strong>
          <span>Max feasible transport distance</span>
        </div>
      </div>

      {/* === RECOMMENDATION PANEL === */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Optimal Pathway Recommendation</h2>
            <p>
              Based on baseline {baseline.toFixed(1)} kg CO₂e/tonne DM and
              transport distance {assessment.distanceKm} km
            </p>
          </div>
          <span className="panel-tag">Auto-ranked</span>
        </div>

        <div className="simple-stat">
          <span>Recommended pathway</span>
          <strong>{best.name}</strong>
        </div>
        <div className="simple-stat">
          <span>Description</span>
          <strong style={{ fontSize: 12, fontWeight: 400, color: "#9bb3c0" }}>
            {best.description}
          </strong>
        </div>
        <div className="simple-stat">
          <span>Transport emissions</span>
          <strong>{best.transport.toFixed(1)} kg CO₂e/tonne DM</strong>
        </div>
        <div className="simple-stat">
          <span>Total pathway emissions</span>
          <strong>{best.totalEmissions.toFixed(1)} kg CO₂e/tonne DM</strong>
        </div>
        <div className="simple-stat">
          <span>Avoided emissions credit</span>
          <strong>+{best.avoided.toFixed(1)} kg CO₂e/tonne DM</strong>
        </div>

        <div className="insight-box">
          <span className="insight-icon">✦</span>
          <div>
            <strong>Subgroup B Analysis</strong>
            <p>
              At the current transport distance of{" "}
              <strong>{assessment.distanceKm} km</strong>, the{" "}
              <strong>{best.name}</strong> pathway delivers the highest net
              saving at{" "}
              <strong>{best.saving.toFixed(1)} kg CO₂e/tonne DM</strong>. The
              maximum feasible distance (Dmax) is{" "}
              <strong>{dmax.toFixed(1)} km</strong> — beyond this threshold,
              transport emissions exceed the carbon benefit.
            </p>
          </div>
        </div>
      </section>

      {/* === DETAILED COMPARISON TABLE === */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Detailed Pathway Comparison</h2>
            <p>
              Edit Processing and Avoided values directly to see live ranking
              updates
            </p>
          </div>
          <span className="panel-tag">Editable</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Pathway</th>
                <th>Transport (kg CO₂e/tonne DM)</th>
                <th>Collection (kg CO₂e/tonne DM)</th>
                <th>Processing (kg CO₂e/tonne DM)</th>
                <th>Avoided (kg CO₂e/tonne DM)</th>
                <th>Total Emissions (kg CO₂e/tonne DM)</th>
                <th>Net Saving (kg CO₂e/tonne DM)</th>
                <th>Total Saving (tonne CO₂e)</th>
              </tr>
            </thead>
            <tbody>
              {sortedScenarios.map((s, index) => (
                <tr key={s.id}>
                  <td>
                    <strong
                      style={{ color: index === 0 ? "#2ecc8f" : "#8299a6" }}
                    >
                      #{index + 1}
                    </strong>
                  </td>
                  <td>
                    <strong style={{ color: "#fff" }}>{s.name}</strong>
                  </td>
                  <td>{s.transport.toFixed(1)}</td>
                  <td>{s.collection.toFixed(1)}</td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      style={{ width: 72 }}
                      aria-label={`${s.name} processing`}
                      value={s.processing}
                      onChange={(e) =>
                        updatePathway(s.id, "processing", e.target.value)
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      style={{ width: 72 }}
                      aria-label={`${s.name} avoided`}
                      value={s.avoided}
                      onChange={(e) =>
                        updatePathway(s.id, "avoided", e.target.value)
                      }
                    />
                  </td>
                  <td>{s.totalEmissions.toFixed(1)}</td>
                  <td>
                    <strong
                      style={{
                        color: s.saving >= 0 ? "#2ecc8f" : "#f06565",
                      }}
                    >
                      {s.saving.toFixed(1)}
                    </strong>
                  </td>
                  <td>{s.totalSavingTonnes.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="disclaimer" style={{ marginTop: 14 }}>
          * Transport emissions = 2 × distance × (fuel/100) × 2.5184 / payload.
          All emissions are in kg CO₂e per tonne of dry matter (tonne DM).
          Processing and Avoided are illustrative values from Subgroup B and can
          be adjusted live.
        </p>

        <div style={{ marginTop: 18, display: "flex", gap: 12 }}>
          <button
            className="primary-button"
            onClick={() => setActivePage?.("reports")}
          >
            View summary reports →
          </button>
          <button
            className="primary-button"
            style={{
              background: "transparent",
              color: "#9bb3c0",
              border: "1px solid #2b4454",
            }}
            onClick={() => setPathways(PATHWAYS)}
          >
            Reset default factors
          </button>
        </div>
      </section>
    </>
  );
}