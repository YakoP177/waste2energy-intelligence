import { AI_SIMULATION_RESULTS } from "../data/riceStrawData.js";
import {
  calcBurningEmissions,
  calcWetIncorporationEmissions,
  suggestBestPathway,
} from "../utils/carbonCalc.js";

export default function Production({ assessment, setActivePage }) {
  const sim = AI_SIMULATION_RESULTS;
  const baseline =
    assessment.baselineType === "wet_incorporation"
      ? calcWetIncorporationEmissions(assessment)
      : calcBurningEmissions();

  const best = suggestBestPathway(assessment);

  const aiSaving = sim.estimatedNetSaving;
  const lcaSaving = best.saving;
  const diff = lcaSaving - aiSaving;

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">PRODUCTION & EVALUATION</p>
          <h1>AI Workflow Simulation Results</h1>
          <p className="subheading">
            Simulated AI predictions, validation test cases, and comparison with live LCA results
          </p>
        </div>
        <span className="date-chip">AI {sim.modelVersion}</span>
      </div>
      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-icon purple">🤖</div>
          <p>AI Confidence</p>
          <strong>{(sim.confidence * 100).toFixed(0)}%</strong>
          <span>Model prediction confidence</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon blue">💧</div>
          <p>Predicted Moisture</p>
          <strong>{sim.predictedMoisture}%</strong>
          <span>From AI workflow</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon green">🌱</div>
          <p>AI Recommended</p>
          <strong style={{ textTransform: "capitalize" }}>
            {sim.recommendedPathway.replace("_", " ")}
          </strong>
          <span>Top pathway from AI</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon orange">📈</div>
          <p>AI Est. Net Saving</p>
          <strong>{aiSaving} kg/tDM</strong>
          <span>AI-predicted carbon saving</span>
        </div>
      </div>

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
                      <strong style={{ color: "#2ecc8f" }}>{tc.output}</strong>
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
            <strong>{aiSaving} kg CO₂e/tDM</strong>
          </div>

          <div className="simple-stat">
            <span>LCA Calculated Net Saving</span>
            <strong>{lcaSaving.toFixed(1)} kg CO₂e/tDM</strong>
          </div>

          <div className="simple-stat">
            <span>Difference (LCA − AI)</span>
            <strong style={{ color: Math.abs(diff) < 30 ? "#2ecc8f" : "#f0b849" }}>
              {diff >= 0 ? "+" : ""}
              {diff.toFixed(1)} kg CO₂e/tDM
            </strong>
          </div>

          <div className="simple-stat">
            <span>Current Baseline Emissions</span>
            <strong>{baseline.toFixed(1)} kg CO₂e/tDM</strong>
          </div>

          <div className="insight-box">
            <span className="insight-icon">✦</span>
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

          <div style={{ marginTop: 18, display: "flex", gap: 12, flexWrap: "wrap" }}>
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
                color: "#9bb3c0",
                border: "1px solid #2b4454",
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