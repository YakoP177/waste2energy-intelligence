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
      "Transport (kg CO2e/tonne DM)",
      "Collection (kg CO2e/tonne DM)",
      "Processing (kg CO2e/tonne DM)",
      "Total emissions (kg CO2e/tonne DM)",
      "Net saving (kg CO2e/tonne DM)",
      "Total saving (tonne CO2e)",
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
            ) = <strong>{baseline.toFixed(1)} kg CO₂e/tonne DM</strong> ·
            Transport = {transport.toFixed(1)} kg CO₂e/tonne DM · Collection ={" "}
            {collection.toFixed(1)} kg CO₂e/tonne DM
          </p>
        </div>
        <span className="panel-tag">Subgroup B</span>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Scenario</th>
              <th>Transport (kg CO₂e/tonne DM)</th>
              <th>Collection (kg CO₂e/tonne DM)</th>
              <th>Processing (kg CO₂e/tonne DM)</th>
              <th>Total Emissions (kg CO₂e/tonne DM)</th>
              <th>Net Saving (kg CO₂e/tonne DM)</th>
              <th>Total Saving (tonne CO₂e)</th>
            </tr>
          </thead>
          <tbody>
            {allRows.map((r) => (
              <tr key={r.id}>
                <td>
                  <strong style={{ color: r.isBaseline ? "#f0b849" : "#fff" }}>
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
                        ? "#f0b849"
                        : r.saving >= 0
                        ? "#2ecc8f"
                        : "#f06565",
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
        * All emission results are in kg CO₂e per tonne of dry matter (tonne DM).
        Total savings are in tonne CO₂e. Processing and Avoided values are
        illustrative from Subgroup B and can be edited live in the Processing
        column.
      </p>

      <div style={{ marginTop: 16 }}>
        <button className="primary-button" onClick={downloadCsv}>
          Download CSV ↓
        </button>
      </div>
    </section>
  );
}