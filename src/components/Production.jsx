// src/components/Production.jsx
import { useState } from "react";
import { AI_SIMULATION_RESULTS } from "../data/riceStrawData.js";
import {
  calcBurningEmissions,
  calcWetIncorporationEmissions,
  suggestBestPathway,
} from "../utils/carbonCalc.js";
import {
  IconSpark,
  IconDroplet,
  IconTrend,
  IconGlobe,
  IconLeaf,
  IconTarget,
} from "./Icon.jsx";

export default function Production({ assessment, setActivePage }) {
  const sim = AI_SIMULATION_RESULTS;

  // Live LCA calculation for comparison
  const baseline =
    assessment.baselineType === "wet_incorporation"
      ? calcWetIncorporationEmissions(assessment)
      : calcBurningEmissions();

  const best = suggestBestPathway(assessment);

  const aiSaving = sim.estimatedNetSaving;
  const lcaSaving = best.saving;
  const diff = lcaSaving - aiSaving;

  // === IMAGE VERIFICATION STATE ===
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [verification, setVerification] = useState(null);

  function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => setImagePreview(reader.result);
    reader.readAsDataURL(file);

    setVerification(null);
  }

  function runVerification() {
    if (!imageFile) return;

    // Deterministic simulated hash based on file name + current moisture
    const seedStr = `${imageFile.name}-${assessment.moisturePercent}`;
    let hash = 0;
    for (let i = 0; i < seedStr.length; i++) {
      hash = (hash * 31 + seedStr.charCodeAt(i)) % 1000;
    }

    // Match score between 60% and 98%
    const matchScore = 60 + (hash % 39);

    const isLowMoisture =
      assessment.moisturePercent >= 10 && assessment.moisturePercent <= 25;
    const isHighMoisture = assessment.moisturePercent > 35;

    let status = "Verified";
    let statusColor = "var(--accent)";
    let action = `Proceed to ${best.name} pathway`;

    if (isHighMoisture) {
      status = "Warning: High moisture detected";
      statusColor = "var(--warn)";
      action = "Consider drying or switching to Compost pathway";
    } else if (matchScore < 75) {
      status = "Warning: Low confidence";
      statusColor = "var(--warn)";
      action = "Request re-capture under better lighting";
    }

    setVerification({
      matchScore,
      status,
      statusColor,
      action,
      detected: {
        strawType: "Rice straw",
        estimatedMoisture: isLowMoisture
          ? `${assessment.moisturePercent}% (dry)`
          : `${assessment.moisturePercent}% (wet)`,
        contaminants: isHighMoisture
          ? "Possible soil/mud traces"
          : "No visible contaminants",
        texture: "Coarse fibrous",
      },
    });
  }

  return (
    <>
      {/* === HEADING === */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">PRODUCTION & EVALUATION · AI WORKFLOW</p>
          <h1>AI Workflow Simulation Results</h1>
          <p className="subheading">
            Simulated AI predictions, product image verification, and live LCA
            comparison
          </p>
        </div>
        <span className="date-chip">AI {sim.modelVersion}</span>
      </div>

      {/* === 4 KPI CARDS === */}
      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-icon purple"><IconSpark /></div>
          <p>AI Confidence</p>
          <strong>{(sim.confidence * 100).toFixed(0)}%</strong>
          <span>Model prediction confidence</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon blue"><IconDroplet /></div>
          <p>Predicted Moisture</p>
          <strong>{sim.predictedMoisture}%</strong>
          <span>From AI workflow</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon green"><IconLeaf /></div>
          <p>AI Recommended</p>
          <strong style={{ textTransform: "capitalize" }}>
            {sim.recommendedPathway.replace("_", " ")}
          </strong>
          <span>Top pathway from AI</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon orange"><IconTrend /></div>
          <p>AI Est. Net Saving</p>
          <strong>{aiSaving} kgCO₂e/tDM</strong>
          <span>AI-predicted carbon saving</span>
        </div>
      </div>

      {/* === PRODUCT IMAGE VERIFICATION === */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Product Image Verification</h2>
            <p>
              Upload a photo of the rice straw batch to check consistency with
              the declared parameters before AI recommendation
            </p>
          </div>
          <span className="panel-tag">Simulated CV</span>
        </div>

        <div className="content-grid" style={{ gap: 24 }}>
          {/* Left: Upload + preview */}
          <div>
            <label
              style={{
                display: "block",
                fontSize: 11,
                color: "var(--text-muted)",
                marginBottom: 8,
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.4px",
              }}
            >
              Upload product image
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 9,
                border: "1px solid var(--border)",
                background: "var(--bg-input)",
                color: "var(--text-main)",
                fontSize: 12,
              }}
            />

            {imagePreview && (
              <div
                style={{
                  marginTop: 14,
                  borderRadius: 10,
                  overflow: "hidden",
                  border: "1px solid var(--border)",
                  background: "var(--bg-input)",
                }}
              >
                <img
                  src={imagePreview}
                  alt="Uploaded rice straw"
                  style={{
                    width: "100%",
                    maxHeight: 260,
                    objectFit: "cover",
                    display: "block",
                  }}
                />
                <div
                  style={{
                    padding: "8px 12px",
                    fontSize: 11,
                    color: "var(--text-muted)",
                    display: "flex",
                    justifyContent: "space-between",
                    fontFamily: "IBM Plex Mono, monospace",
                  }}
                >
                  <span>{imageFile?.name}</span>
                  <span>{(imageFile?.size / 1024).toFixed(1)} KB</span>
                </div>
              </div>
            )}

            <button
              className="primary-button"
              onClick={runVerification}
              disabled={!imageFile}
              style={{
                marginTop: 14,
                opacity: imageFile ? 1 : 0.45,
                cursor: imageFile ? "pointer" : "not-allowed",
              }}
            >
              Verify image consistency
            </button>
          </div>

          {/* Right: Verification result */}
          <div>
            <div className="simple-stat">
              <span>Declared moisture</span>
              <strong>{assessment.moisturePercent}%</strong>
            </div>
            <div className="simple-stat">
              <span>Declared straw volume</span>
              <strong>{assessment.totalStrawTonnes} tDM</strong>
            </div>

            {!verification ? (
              <div className="insight-box" style={{ marginTop: 18 }}>
                <span className="insight-icon"><IconSpark /></span>
                <div>
                  <strong>Awaiting image</strong>
                  <p>
                    Upload an image and click "Verify image consistency" to run
                    the simulated consistency check. In production, this step
                    would use a computer vision model (e.g., YOLO/CLIP) to
                    detect straw type, moisture cues, and contaminants.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="simple-stat">
                  <span>Match score</span>
                  <strong style={{ color: verification.statusColor }}>
                    {verification.matchScore}%
                  </strong>
                </div>

                <div
                  style={{
                    height: 6,
                    borderRadius: 6,
                    background: "var(--bg-surface)",
                    overflow: "hidden",
                    margin: "6px 0 16px",
                    border: "1px solid var(--border)",
                  }}
                >
                  <div
                    style={{
                      width: `${verification.matchScore}%`,
                      height: "100%",
                      background: verification.statusColor,
                      transition: "width 0.4s ease",
                    }}
                  />
                </div>

                <div className="simple-stat">
                  <span>Status</span>
                  <strong style={{ color: verification.statusColor }}>
                    {verification.status}
                  </strong>
                </div>

                <div className="simple-stat">
                  <span>Detected type</span>
                  <strong>{verification.detected.strawType}</strong>
                </div>

                <div className="simple-stat">
                  <span>Estimated moisture</span>
                  <strong>{verification.detected.estimatedMoisture}</strong>
                </div>

                <div className="simple-stat">
                  <span>Contaminants</span>
                  <strong>{verification.detected.contaminants}</strong>
                </div>

                <div className="simple-stat">
                  <span>Texture</span>
                  <strong>{verification.detected.texture}</strong>
                </div>

                <div className="insight-box" style={{ marginTop: 18 }}>
                  <span className="insight-icon"><IconSpark /></span>
                  <div>
                    <strong>Recommended action</strong>
                    <p>{verification.action}</p>
                  </div>
                </div>
              </>
            )}

            <p className="disclaimer" style={{ marginTop: 14 }}>
              * Simulated verification — replace with a real computer vision
              model in the production phase. Match score is deterministic per
              image filename and declared moisture.
            </p>
          </div>
        </div>
      </section>

      {/* === TEST CASES + AI VS LCA === */}
      <div className="content-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>AI Validation Test Cases</h2>
              <p>Simulated classification and recommendation accuracy</p>
            </div>
            <span className="panel-tag">Simulated</span>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Input Scenario</th>
                  <th>AI Output</th>
                  <th>Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {sim.testCases.map((tc) => (
                  <tr key={tc.id}>
                    <td>#{tc.id}</td>
                    <td>{tc.input}</td>
                    <td>
                      <strong style={{ color: "var(--accent)" }}>{tc.output}</strong>
                    </td>
                    <td>{tc.accuracy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="disclaimer" style={{ marginTop: 14 }}>
            {sim.note}
          </p>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>AI vs. Live LCA Comparison</h2>
              <p>
                Comparing AI prediction against calculation with current inputs
              </p>
            </div>
            <span className="panel-tag">Live check</span>
          </div>

          <div className="simple-stat">
            <span>AI Recommended Pathway</span>
            <strong style={{ textTransform: "capitalize" }}>
              {sim.recommendedPathway.replace("_", " ")}
            </strong>
          </div>

          <div className="simple-stat">
            <span>LCA Recommended Pathway</span>
            <strong>{best.name}</strong>
          </div>

          <div className="simple-stat">
            <span>AI Estimated Net Saving</span>
            <strong>{aiSaving} kgCO₂e/tDM</strong>
          </div>

          <div className="simple-stat">
            <span>LCA Calculated Net Saving</span>
            <strong>{lcaSaving.toFixed(1)} kgCO₂e/tDM</strong>
          </div>

          <div className="simple-stat">
            <span>Difference (LCA − AI)</span>
            <strong
              style={{
                color: Math.abs(diff) < 30 ? "var(--accent)" : "var(--warn)",
              }}
            >
              {diff >= 0 ? "+" : ""}
              {diff.toFixed(1)} kgCO₂e/tDM
            </strong>
          </div>

          <div className="simple-stat">
            <span>Current Baseline Emissions</span>
            <strong>{baseline.toFixed(1)} kgCO₂e/tDM</strong>
          </div>

          <div className="insight-box">
            <span className="insight-icon"><IconSpark /></span>
            <div>
              <strong>Evaluation Insight</strong>
              <p>
                {best.name === sim.recommendedPathway.replace("_", " ") ||
                best.id === sim.recommendedPathway
                  ? "The AI recommendation matches the live LCA model's optimal pathway under current parameters."
                  : `AI suggests ${sim.recommendedPathway}, while live LCA with current inputs favors ${best.name}. Adjust input parameters in Assessment to align the results.`}
              </p>
            </div>
          </div>

          <div
            style={{
              marginTop: 18,
              display: "flex",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <button
              className="primary-button"
              onClick={() => setActivePage?.("assessment")}
            >
              Adjust input parameters →
            </button>
            <button
              className="primary-button"
              style={{
                background: "transparent",
                color: "var(--text-muted)",
                border: "1px solid var(--border)",
              }}
              onClick={() => setActivePage?.("reports")}
            >
              View full reports →
            </button>
          </div>
        </section>
      </div>
    </>
  );
}