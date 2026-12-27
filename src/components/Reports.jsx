// src/components/Reports.jsx
import ScenarioReport from "./ScenarioReport.jsx";
import { FIELD_DATA } from "../data/riceStrawData.js";
import {
  calcBurningEmissions,
  calcWetIncorporationEmissions,
  suggestBestPathway,
} from "../utils/carbonCalc.js";
import {
  IconLeaf,
  IconGlobe,
  IconTrend,
} from "./Icon.jsx";

export default function Reports({ assessment, setActivePage }) {
  const baseline =
    assessment.baselineType === "wet_incorporation"
      ? calcWetIncorporationEmissions(assessment)
      : calcBurningEmissions();

  const best = suggestBestPathway(assessment);

  const totalNetSavingTonnes =
    (best.saving * assessment.totalStrawTonnes) / 1000;

  return (
    <>
      {/* === HEADING === */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">REPORTS · SUMMARY</p>
          <h1>Summary Report</h1>
          <p className="subheading">
            Consolidated view of LCA results, scenario comparison, and field
            validation data across Vietnam, Thailand, and South Korea
          </p>
        </div>
        <span className="date-chip">Team 07 · Subgroup A & B</span>
      </div>

      {/* === 4 SUMMARY CARDS === */}
      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-icon green"><IconLeaf /></div>
          <p>Total Straw</p>
          <strong>{assessment.totalStrawTonnes} tDM</strong>
          <span>Current assessment volume</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon blue"><IconGlobe /></div>
          <p>Baseline Emissions</p>
          <strong>{baseline.toFixed(1)} kgCO₂e/tDM</strong>
          <span>
            {assessment.baselineType === "wet_incorporation"
              ? "Wet incorporation"
              : "Open-field burning"}
          </span>
        </div>

        <div className="metric-card">
          <div className="metric-icon green"><IconLeaf /></div>
          <p>Best Pathway</p>
          <strong>{best.name}</strong>
          <span>Highest net carbon saving</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon orange"><IconTrend /></div>
          <p>Best Net Saving</p>
          <strong>{best.saving.toFixed(1)} kgCO₂e/tDM</strong>
          <span>Total: {totalNetSavingTonnes.toFixed(1)} kgCO₂e</span>
        </div>
      </div>

      {/* === CURRENT ASSESSMENT SNAPSHOT === */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Current Assessment Snapshot</h2>
            <p>Parameters used in the calculation above</p>
          </div>
          <button
            className="text-button"
            onClick={() => setActivePage?.("assessment")}
          >
            Edit parameters ＋
          </button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Parameter</th>
                <th>Value</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Total dry straw</td>
                <td>{assessment.totalStrawTonnes}</td>
                <td>tDM</td>
              </tr>
              <tr>
                <td>Moisture content</td>
                <td>{assessment.moisturePercent}</td>
                <td>%</td>
              </tr>
              <tr>
                <td>One-way transport distance</td>
                <td>{assessment.distanceKm}</td>
                <td>km</td>
              </tr>
              <tr>
                <td>Collection emissions</td>
                <td>{assessment.collectionEmissions}</td>
                <td>kgCO₂e/tDM</td>
              </tr>
              <tr>
                <td>Fuel consumption</td>
                <td>{assessment.fuelConsumption}</td>
                <td>L/100 km</td>
              </tr>
              <tr>
                <td>Truck payload</td>
                <td>{assessment.payloadTonnes}</td>
                <td>tDM</td>
              </tr>
              <tr>
                <td>Baseline type</td>
                <td>
                  {assessment.baselineType === "wet_incorporation"
                    ? "Wet incorporation (IPCC 2019)"
                    : "Open-field burning (IPCC 2006)"}
                </td>
                <td>—</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* === FIELD VALIDATION DATA (3 COUNTRIES) === */}
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Field Validation Data (Subgroup A)</h2>
            <p>
              Real-world cost and supply-chain evidence from Vietnam, Thailand,
              and South Korea
            </p>
          </div>
          <span className="panel-tag">Literature</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Country</th>
                <th>Metric</th>
                <th>Reported Value</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {/* Vietnam */}
              <tr>
                <td>Vietnam</td>
                <td>Baling cost</td>
                <td>{FIELD_DATA.vietnam.balingUsdPerT} USD/tonne</td>
                <td>Nguyen et al. (2015)</td>
              </tr>
              <tr>
                <td>Vietnam</td>
                <td>Transportation over 100 km</td>
                <td>{FIELD_DATA.vietnam.transport100kmUsdPerT} USD/tonne</td>
                <td>Nguyen et al. (2015)</td>
              </tr>
              <tr>
                <td>Vietnam</td>
                <td>Combined baling + transport</td>
                <td>
                  <strong>{FIELD_DATA.vietnam.combinedUsdPerT} USD/tonne</strong>
                </td>
                <td>Nguyen et al. (2015)</td>
              </tr>
              <tr>
                <td>Vietnam</td>
                <td>Collection-related emissions</td>
                <td>
                  {FIELD_DATA.vietnam.collectionEmissionsRange.join("–")} kg
                  CO₂e/tDM
                </td>
                <td>Nguyen et al. (2016)</td>
              </tr>
              <tr>
                <td>Vietnam</td>
                <td>An Giang seasonal collection rate (2026)</td>
                <td>
                  {FIELD_DATA.vietnam.anGiang2026.collectionRateRange.join("–")}%
                </td>
                <td>An Giang Report (2026)</td>
              </tr>
              <tr>
                <td>Vietnam</td>
                <td>Open-field burning share (An Giang, 2026)</td>
                <td>{FIELD_DATA.vietnam.anGiang2026.openBurningPercent}%</td>
                <td>An Giang Report (2026)</td>
              </tr>

              {/* Thailand */}
              <tr>
                <td>Thailand</td>
                <td>Baled straw production cost</td>
                <td>
                  {FIELD_DATA.thailand.baledProductionCostThbPerBale} THB/bale
                </td>
                <td>Thai OAE (2024)</td>
              </tr>
              <tr>
                <td>Thailand</td>
                <td>Baled straw farm selling price</td>
                <td>
                  {FIELD_DATA.thailand.baledSellingPriceThbPerBale} THB/bale
                </td>
                <td>Thai OAE (2024)</td>
              </tr>
              <tr>
                <td>Thailand</td>
                <td>Price–cost margin</td>
                <td>
                  <strong>{FIELD_DATA.thailand.marginThbPerBale} THB/bale</strong>
                </td>
                <td>Thai OAE (2024)</td>
              </tr>
              <tr>
                <td>Thailand</td>
                <td>Transport over 25 km (bales vs. pellets)</td>
                <td>
                  {FIELD_DATA.thailand.transport25km.balesThbPerT} vs.{" "}
                  {FIELD_DATA.thailand.transport25km.pelletsThbPerT} THB/tonne (
                  {FIELD_DATA.thailand.transport25km.ratioBalesVsPellets}×)
                </td>
                <td>Nakhon Sawan (2026)</td>
              </tr>

              {/* South Korea */}
              <tr>
                <td>South Korea</td>
                <td>Collection excluding road transport</td>
                <td>
                  {FIELD_DATA.southKorea.collectionExclRoadKrwPerBale.toLocaleString()}{" "}
                  KRW/bale
                </td>
                <td>GIS Study (2026)</td>
              </tr>
              <tr>
                <td>South Korea</td>
                <td>Naju including transportation</td>
                <td>
                  {FIELD_DATA.southKorea.najuInclRoadKrwPerBale.toLocaleString()}{" "}
                  KRW/bale
                </td>
                <td>GIS Study (2026)</td>
              </tr>
              <tr>
                <td>South Korea</td>
                <td>Goheung including transportation</td>
                <td>
                  {FIELD_DATA.southKorea.goheungInclRoadKrwPerBale.toLocaleString()}{" "}
                  KRW/bale
                </td>
                <td>GIS Study (2026)</td>
              </tr>
              <tr>
                <td>South Korea</td>
                <td>Cost increase with road transport</td>
                <td>
                  <strong>
                    {FIELD_DATA.southKorea.transportCostIncreasePercent}
                  </strong>
                </td>
                <td>GIS Study (2026)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p className="disclaimer" style={{ marginTop: 14 }}>
          * Statistics come from different regions, years, and research
          conditions and should not be treated as directly comparable national
          averages.
        </p>
      </section>

      {/* === SCENARIO COMPARISON === */}
      <ScenarioReport assessment={assessment} />

      {/* === NAVIGATION === */}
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
          onClick={() => setActivePage?.("optimization")}
        >
          Back to optimization analysis →
        </button>
        <button
          className="primary-button"
          style={{
            background: "transparent",
            color: "var(--text-muted)",
            border: "1px solid var(--border)",
          }}
          onClick={() => setActivePage?.("dashboard")}
        >
          Return to dashboard
        </button>
      </div>
    </>
  );
}