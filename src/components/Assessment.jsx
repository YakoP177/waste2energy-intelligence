// src/components/Assessment.jsx
import { useState } from "react";
import {
  calcBurningEmissions,
  calcWetIncorporationEmissions,
  calcDmax,
  suggestBestPathway,
  calcTransportEmissions,
} from "../utils/carbonCalc.js";

export default function Assessment({
  assessment,
  updateAssessment,
  setActivePage,
}) {
  const [saved, setSaved] = useState(false);

  // Live preview calculations
  const baseline =
    assessment.baselineType === "wet_incorporation"
      ? calcWetIncorporationEmissions(assessment)
      : calcBurningEmissions();

  const best = suggestBestPathway(assessment);
  const dmax = calcDmax(assessment, best, baseline);
  const transport = calcTransportEmissions(
    assessment.distanceKm,
    assessment.fuelConsumption,
    assessment.payloadTonnes
  );

  function handleSubmit(e) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <>
      {/* === HEADING === */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">WASTE ASSESSMENT · INPUT</p>
          <h1>Rice Straw Assessment Input</h1>
          <p className="subheading">
            Enter rice straw parameters for LCA/Carbon modeling and AI pathway
            suggestions (Subgroup B)
          </p>
        </div>
        <span className="date-chip">IPCC 2006 / 2019 · AR6 GWP100</span>
      </div>

      <div className="content-grid">
        {/* === INPUT FORM === */}
        <section className="panel form-panel">
          <div className="panel-heading">
            <div>
              <h2>Input Parameters</h2>
              <p>
                These values automatically update Dashboard, Optimization, and
                Reports.
              </p>
            </div>
            <span className="panel-tag">Live</span>
          </div>

          <form className="waste-form" onSubmit={handleSubmit}>
            <div className="form-grid">
              <label>
                Total dry straw (tonne DM)
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={assessment.totalStrawTonnes}
                  onChange={(e) =>
                    updateAssessment("totalStrawTonnes", e.target.value)
                  }
                />
              </label>

              <label>
                Average moisture content (%)
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.1"
                  value={assessment.moisturePercent}
                  onChange={(e) =>
                    updateAssessment("moisturePercent", e.target.value)
                  }
                />
              </label>

              <label>
                One-way transport distance (km)
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={assessment.distanceKm}
                  onChange={(e) =>
                    updateAssessment("distanceKm", e.target.value)
                  }
                />
              </label>

              <label>
                Baseline type
                <select
                  value={assessment.baselineType}
                  onChange={(e) =>
                    updateAssessment("baselineType", e.target.value)
                  }
                >
                  <option value="open_burning">
                    Open-field burning (IPCC 2006)
                  </option>
                  <option value="wet_incorporation">
                    Wet incorporation (IPCC 2019)
                  </option>
                </select>
              </label>

              <label>
                Collection emissions (kg CO₂e/tonne DM)
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={assessment.collectionEmissions}
                  onChange={(e) =>
                    updateAssessment("collectionEmissions", e.target.value)
                  }
                />
              </label>

              <label>
                Fuel consumption (L/100 km)
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  value={assessment.fuelConsumption}
                  onChange={(e) =>
                    updateAssessment("fuelConsumption", e.target.value)
                  }
                />
              </label>

              <label>
                Truck payload (tonne DM)
                <input
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={assessment.payloadTonnes}
                  onChange={(e) =>
                    updateAssessment("payloadTonnes", e.target.value)
                  }
                />
              </label>
            </div>

            {/* === EXTRA PARAMETERS FOR WET INCORPORATION === */}
            {assessment.baselineType === "wet_incorporation" && (
              <div
                style={{
                  marginTop: 18,
                  padding: 16,
                  borderRadius: 12,
                  background: "#0d171e",
                  border: "1px solid #223542",
                }}
              >
                <p
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#2ecc8f",
                    margin: "0 0 12px",
                  }}
                >
                  Additional Parameters for Wet Incorporation (IPCC 2019)
                </p>
                <div className="form-grid">
                  <label>
                    Days before cultivation
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={assessment.strawIncorporationDays ?? 15}
                      onChange={(e) =>
                        updateAssessment(
                          "strawIncorporationDays",
                          e.target.value
                        )
                      }
                    />
                  </label>

                  <label>
                    Crop duration (days)
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={assessment.cropDurationDays ?? 120}
                      onChange={(e) =>
                        updateAssessment("cropDurationDays", e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Spread area (ha/tonne DM)
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={assessment.hectaresPerTonne ?? 0.25}
                      onChange={(e) =>
                        updateAssessment("hectaresPerTonne", e.target.value)
                      }
                    />
                  </label>
                </div>
              </div>
            )}

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                marginTop: 20,
              }}
            >
              <button className="primary-button" type="submit">
                Save parameters
              </button>
              {saved && (
                <p className="form-notice" style={{ margin: 0 }}>
                  ✓ Parameters updated successfully
                </p>
              )}
            </div>
          </form>
        </section>

        {/* === LIVE PREVIEW === */}
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Quick Calculation Preview</h2>
              <p>Updates live as you change the parameters</p>
            </div>
            <span className="panel-tag">Preview</span>
          </div>

          <div className="simple-stat">
            <span>Baseline Emissions</span>
            <strong>{baseline.toFixed(1)} kg CO₂e/tonne DM</strong>
          </div>

          <div className="simple-stat">
            <span>Best Pathway</span>
            <strong>{best.name}</strong>
          </div>

          <div className="simple-stat">
            <span>Net CO₂e Saving (per tonne DM)</span>
            <strong>{best.saving.toFixed(1)} kg CO₂e/tonne DM</strong>
          </div>

          <div className="simple-stat">
            <span>Total Net Saving</span>
            <strong>
              {((best.saving * assessment.totalStrawTonnes) / 1000).toFixed(1)}{" "}
              tonne CO₂e
            </strong>
          </div>

          <div className="simple-stat">
            <span>Dmax (max feasible distance)</span>
            <strong>{dmax.toFixed(1)} km</strong>
          </div>

          <div className="simple-stat">
            <span>Transport Emissions</span>
            <strong>{transport.toFixed(1)} kg CO₂e/tonne DM</strong>
          </div>

          <div className="insight-box">
            <span className="insight-icon">✦</span>
            <div>
              <strong>Subgroup B Insight</strong>
              <p>
                At a transport distance of{" "}
                <strong>{assessment.distanceKm} km</strong> and payload of{" "}
                <strong>{assessment.payloadTonnes} tonne DM</strong>, the{" "}
                <strong>{best.name}</strong> pathway delivers the highest net
                saving at{" "}
                <strong>{best.saving.toFixed(1)} kg CO₂e/tonne DM</strong>. The
                maximum feasible transport distance (Dmax) is{" "}
                <strong>{dmax.toFixed(1)} km</strong>.
              </p>
            </div>
          </div>

          <div style={{ marginTop: 18 }}>
            <button
              className="primary-button"
              onClick={() => setActivePage?.("optimization")}
            >
              View optimization analysis →
            </button>
          </div>
        </section>
      </div>
    </>
  );
}