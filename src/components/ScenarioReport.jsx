// src/components/ScenarioReport.jsx
import { useState, useEffect } from "react";
import { PATHWAYS } from "../data/riceStrawData.js";
import {
  calcBurningEmissions,
  calcWetIncorporationEmissions,
  calcTransportEmissions,
} from "../utils/carbonCalc.js";

export default function ScenarioReport({ assessment }) {
  // Fallback if called standalone
  const params = assessment || {
    totalStrawTonnes: 100,
    distanceKm: 20,
    collectionEmissions: 60,
    fuelConsumption: 30,
    payloadTonnes: 8,
    baselineType: "open_burning",
  };

  const [pathways, setPathways] = useState(PATHWAYS);

  useEffect(() => {
    setPathways(PATHWAYS);
  }, []);

  const baseline =
    params.baselineType === "wet_incorporation"
      ? calcWetIncorporationEmissions(params)
      : calcBurningEmissions();

  const transport = calcTransportEmissions(
    params.distanceKm,
    params.fuelConsumption,
    params.payloadTonnes
  );

  const collection = params.collectionEmissions || 0;

  const rows = pathways.map((pathway) => {
    const processing = pathway.processing;
    const totalEmissions = collection + transport + processing;
    const saving = baseline + pathway.avoided - totalEmissions;
    const totalSavingTonnes = (saving * params.totalStrawTonnes) / 1000;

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

  const allRows = [
    {
      id: "baseline",
      name:
        params.baselineType === "wet_incorporation"
          ? "Wet incorporation (baseline)"
          : "Open burning (baseline)",
      transport: 0,
      collection: 0,
      processing: 0,
      totalEmissions: baseline,
      saving: 0,
      totalSavingTonnes: 0,
      isBaseline: true,
    },
    ...rows,
  ];

  function updatePathway(id, key, value) {
    setPathways((prev) =>
      prev.map((p) => (p.id === id ? { ...p, [key]: Number(value) } : p))
    );
  }

  function downloadCsv() {
    const header = [
      "Scenario",
      "Transport (kg CO2e/tDM)",
      "Collection (kg CO2e/tDM)",
      "Processing (kg CO2e/tDM)",
      "Total emissions (kg CO2e/tDM)",
      "Net saving (kg CO2e/tDM)",
      "Total saving (kgCO2e)",
    ];

    const csvLines = allRows.map((r) =>
      [
        r.name,
        r.transport.toFixed(1),
        r.collection.toFixed(1),
        r.processing.toFixed(1),
        r.totalEmissions.toFixed(1),
        r.saving.toFixed(1),
        r.totalSavingTonnes.toFixed(1),
      ].join(",")
    );

    const csv = [header.join(","), ...csvLines].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "rice_straw_scenarios.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="panel" style={{ marginTop: 20 }}>
      <div className="panel-heading">
        <div>
          <h2>Scenario Comparison: Baseline vs. Valorization</h2>
          <p>
            Baseline (
            {params.baselineType === "wet_incorporation"
              ? "Wet incorporation"
              : "Open-field burning"}
            ) = <strong>{baseline.toFixed(1)} kgCO₂e/tDM</strong> ·
            Transport = {transport.toFixed(1)} kgCO₂e/tDM · Collection ={" "}
            {collection.toFixed(1)} kgCO₂e/tDM
          </p>
        </div>
        <span className="panel-tag">Subgroup B</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Scenario</th>
              <th>Transport (kgCO₂e/tDM)</th>
              <th>Collection (kgCO₂e/tDM)</th>
              <th>Processing (kgCO₂e/tDM)</th>
              <th>Total Emissions (kgCO₂e/tDM)</th>
              <th>Net Saving (kgCO₂e/tDM)</th>
              <th>Total Saving (kgCO₂e)</th>
            </tr>
          </thead>
          <tbody>
            {allRows.map((r) => (
              <tr key={r.id}>
                <td>
                  <strong style={{ color: r.isBaseline ? "var(--warn)" : "#fff" }}>
                    {r.name}
                  </strong>
                </td>
                <td>{r.isBaseline ? "—" : r.transport.toFixed(1)}</td>
                <td>{r.isBaseline ? "—" : r.collection.toFixed(1)}</td>
                <td>
                  {r.isBaseline ? (
                    "—"
                  ) : (
                    <input
                      type="number"
                      min="0"
                      step="1"
                      style={{ width: 72 }}
                      aria-label={`${r.name} processing`}
                      value={r.processing}
                      onChange={(e) =>
                        updatePathway(r.id, "processing", e.target.value)
                      }
                    />
                  )}
                </td>
                <td>{r.totalEmissions.toFixed(1)}</td>
                <td>
                  <strong
                    style={{
                      color: r.isBaseline
                        ? "var(--warn)"
                        : r.saving >= 0
                        ? "var(--accent)"
                        : "var(--danger)",
                    }}
                  >
                    {r.isBaseline ? "—" : r.saving.toFixed(1)}
                  </strong>
                </td>
                <td>{r.isBaseline ? "—" : r.totalSavingTonnes.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="disclaimer" style={{ marginTop: 14 }}>
        * All emission results are in kg CO₂e per tonne of dry matter (tDM).
        Total savings are in kgCO₂e. Processing and Avoided values are
        illustrative and can be edited live in the Processing column.
      </p>

      <div style={{ marginTop: 16 }}>
        <button className="primary-button" onClick={downloadCsv}>
          Download CSV ↓
        </button>
      </div>
    </section>
  );
}