import {
  calcAllScenarios,
  calcBurningEmissions,
  calcWetIncorporationEmissions,
  calcDmax,
  suggestBestPathway,
} from "../utils/carbonCalc.js";

export default function Dashboard({ assessment, setActivePage }) {
  const baseline =
    assessment.baselineType === "wet_incorporation"
      ? calcWetIncorporationEmissions(assessment)
      : calcBurningEmissions();

  const best = suggestBestPathway(assessment);
  const dmax = calcDmax(assessment, best, baseline);
  const isOverDmax = assessment.distanceKm > dmax;

  const scenarios = calcAllScenarios(assessment);
  const maxSaving = Math.max(...scenarios.map((s) => s.saving), 1);
  const totalSavingTonnes = (best.saving * assessment.totalStrawTonnes) / 1000;

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">OVERVIEW</p>
          <h1>Rice Straw Carbon Overview</h1>
          <p className="subheading">
            Live overview driven by your Assessment inputs
          </p>
        </div>
        <span className="date-chip">IPCC AR6 GWP100</span>
      </div>

      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-icon green">🌾</div>
          <p>Total Straw</p>
          <strong>{assessment.totalStrawTonnes} tDM</strong>
          <span>Dry matter tonnes</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon blue">💧</div>
          <p>Moisture</p>
          <strong>{assessment.moisturePercent}%</strong>
          <span>Average moisture content</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon green">🌱</div>
          <p>Net CO₂e Savings</p>
          <strong>{best.saving.toFixed(0)} kg/t</strong>
          <span>
            Best: {best.name} · Total {totalSavingTonnes.toFixed(1)} t
          </span>
        </div>

        <div
          className="metric-card"
          style={{
            borderColor: isOverDmax ? "#f06565" : undefined,
          }}
        >
          <div className="metric-icon orange">📏</div>
          <p>Dmax</p>
          <strong style={{ color: isOverDmax ? "#f06565" : "#fff" }}>
            {dmax.toFixed(1)} km
          </strong>
          <span>
            {isOverDmax
              ? `Current distance ${assessment.distanceKm} km exceeds limit!`
              : "Max feasible transport distance"}
          </span>
        </div>
      </div>

      <div className="content-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Pathway Savings Ratio</h2>
              <p>Net CO₂e savings per tonne — click a bar to open analysis</p>
            </div>
            <span className="panel-tag">Live</span>
          </div>

          <div className="composition">
            {scenarios.map((s) => {
              const width = Math.max(0, (s.saving / maxSaving) * 100);
              const colorClass =
                s.id === "biochar"
                  ? "green"
                  : s.id === "biomass"
                  ? "blue"
                  : s.id === "compost"
                  ? "orange"
                  : "purple";

              return (
                <div
                  className="composition-row"
                  key={s.id}
                  style={{ cursor: "pointer" }}
                  onClick={() => setActivePage?.("optimization")}
                  title="Click to open detailed optimization"
                >
                  <div className="composition-label">
                    <span className={`dot ${colorClass}-dot`} />
                    {s.name}
                    <strong>{s.saving.toFixed(0)} kg/t</strong>
                  </div>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${colorClass}-fill`}
                      style={{ width: `${width}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="insight-box">
            <span className="insight-icon">✦</span>
            <div>
              <strong>AI Insight</strong>
              <p>
                Current baseline (
                {assessment.baselineType === "wet_incorporation"
                  ? "Wet incorporation"
                  : "Open burning"}
                ) = <strong>{baseline.toFixed(1)} kg CO₂e/tDM</strong>. Optimal
                pathway: <strong>{best.name}</strong> with net saving{" "}
                <strong>{best.saving.toFixed(1)} kg CO₂e/tDM</strong>.
              </p>
            </div>
          </div>
        </section>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Current Parameters</h2>
              <p>Used for LCA calculations</p>
            </div>
            <button
              className="text-button"
              onClick={() => setActivePage?.("assessment")}
            >
              Edit data ＋
            </button>
          </div>

          <div className="record-list">
            <div className="record-row">
              <div className="record-icon">🌾</div>
              <div className="record-info">
                <strong>Total Straw</strong>
                <span>Dry matter</span>
              </div>
              <strong className="record-weight">
                {assessment.totalStrawTonnes} t
              </strong>
            </div>

            <div className="record-row">
              <div className="record-icon">💧</div>
              <div className="record-info">
                <strong>Moisture</strong>
                <span>Percent</span>
              </div>
              <strong className="record-weight">
                {assessment.moisturePercent}%
              </strong>
            </div>

            <div className="record-row">
              <div className="record-icon">📏</div>
              <div className="record-info">
                <strong>Distance</strong>
                <span>One-way km</span>
              </div>
              <strong className="record-weight">
                {assessment.distanceKm} km
              </strong>
            </div>

            <div className="record-row">
              <div className="record-icon">🚛</div>
              <div className="record-info">
                <strong>Payload</strong>
                <span>Tonnes / truck</span>
              </div>
              <strong className="record-weight">
                {assessment.payloadTonnes} t
              </strong>
            </div>

            <div className="record-row">
              <div className="record-icon">🏭</div>
              <div className="record-info">
                <strong>Collection Emissions</strong>
                <span>kg CO₂e / tDM</span>
              </div>
              <strong className="record-weight">
                {assessment.collectionEmissions}
              </strong>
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