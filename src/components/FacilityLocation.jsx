import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  Tooltip,
  useMapEvents,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

const wasteSources = [
  { id: "D1", name: "District 1", wasteTons: 32, position: [10.7769, 106.7009] },
  { id: "D7", name: "District 7", wasteTons: 24.5, position: [10.7376, 106.7218] },
  { id: "TD", name: "Thu Duc City", wasteTons: 41, position: [10.8231, 106.6297] },
  { id: "D5", name: "District 5", wasteTons: 18, position: [10.754, 106.663] },
];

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
}) {
  const { candidates, roadFactor } = facilityState;

  function setCandidates(updater) {
    setFacilityState((prev) => ({
      ...prev,
      candidates:
        typeof updater === "function" ? updater(prev.candidates) : updater,
    }));
  }

  function setRoadFactor(value) {
    setFacilityState((prev) => ({ ...prev, roadFactor: value }));
  }

  const results = candidates
    .map((candidate) => {
      const totalTonneKm = wasteSources.reduce((sum, source) => {
        const distance = calculateDistanceKm(source.position, candidate.position);
        return sum + source.wasteTons * distance * roadFactor;
      }, 0);
      return { ...candidate, totalTonneKm };
    })
    .sort((a, b) => a.totalTonneKm - b.totalTonneKm);

  const bestCandidate = results[0];
  const avgDistanceToBest = wasteSources.reduce((sum, source) => {
    if (!bestCandidate) return sum;
    return (
      sum +
      calculateDistanceKm(source.position, bestCandidate.position) * roadFactor
    );
  }, 0) / wasteSources.length;

  const transportPerTonne =
    (2 *
      avgDistanceToBest *
      (assessment.fuelConsumption / 100) *
      2.5184) /
    Math.max(0.1, assessment.payloadTonnes);

  function resetCandidates() {
    setFacilityState({
      roadFactor: 1.3,
      candidates: [
        { id: "A", name: "Option A", position: [10.7, 106.65] },
        { id: "B", name: "Option B", position: [10.78, 106.68] },
        { id: "C", name: "Option C", position: [10.74, 106.61] },
      ],
    });
  }

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">FACILITY LOCATION ANALYSIS · KHIÊM BUILD</p>
          <h1>Facility Location Optimization</h1>
          <p className="subheading">
            Rank candidate sites by total tonne-km and estimate transport
            emissions
          </p>
        </div>
        <span className="date-chip">Simulated data · HCMC</span>
      </div>

      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-icon green">🏆</div>
          <p>Best-Ranked Site</p>
          <strong>{bestCandidate?.name || "—"}</strong>
          <span>Lowest total tonne-km</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon blue">📦</div>
          <p>Total Waste Sources</p>
          <strong>{wasteSources.length}</strong>
          <span>
            Total{" "}
            {wasteSources.reduce((s, w) => s + w.wasteTons, 0).toFixed(1)} t
          </span>
        </div>

        <div className="metric-card">
          <div className="metric-icon orange">📍</div>
          <p>Candidate Sites</p>
          <strong>{candidates.length}</strong>
          <span>Click map to add</span>
        </div>

        <div className="metric-card">
          <div className="metric-icon purple">🛣️</div>
          <p>Avg Transport to Best</p>
          <strong>{transportPerTonne.toFixed(1)} kg/t</strong>
          <span>kg CO₂e/tDM (estimated)</span>
        </div>
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Site Comparison</h2>
            <p>Ranked by total tonne-km (lower = less transport work)</p>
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
            color: "#9bb3c0",
            marginBottom: 16,
          }}
        >
          Road factor
          <input
            type="number"
            min="1"
            step="0.1"
            value={roadFactor}
            onChange={(e) =>
              setRoadFactor(Math.max(1, Number(e.target.value)))
            }
            style={{
              padding: "8px 10px",
              borderRadius: 8,
              border: "1px solid #223542",
              background: "#0d171e",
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
                <th>Total Tonne-km</th>
                <th>Avg distance to sources</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result, index) => {
                const avgDist =
                  wasteSources.reduce(
                    (s, src) =>
                      s +
                      calculateDistanceKm(src.position, result.position) *
                        roadFactor,
                    0
                  ) / wasteSources.length;

                return (
                  <tr key={result.id}>
                    <td>
                      <strong
                        style={{ color: index === 0 ? "#2ecc8f" : "#8299a6" }}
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
                          color: index === 0 ? "#2ecc8f" : "#ccdae2",
                          fontFamily: "JetBrains Mono, monospace",
                        }}
                      >
                        {result.totalTonneKm.toFixed(1)}
                      </strong>
                    </td>
                    <td>{avgDist.toFixed(1)} km</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Candidate Site Map</h2>
            <p>
              Green = waste sources · Red = candidate sites · Green highlight =
              best-ranked · Click map to add a new candidate
            </p>
          </div>
          <span className="panel-tag">Interactive</span>
        </div>

        <MapContainer
          center={[10.77, 106.67]}
          zoom={11}
          scrollWheelZoom={true}
          className="truck-map"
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
                Simulated waste: {source.wasteTons} t
              </Popup>
            </CircleMarker>
          ))}

          {results.map((candidate, index) => (
            <CircleMarker
              key={candidate.id}
              center={candidate.position}
              radius={10}
              pathOptions={{
                color: index === 0 ? "#2ecc8f" : "#b91c1c",
                fillColor: index === 0 ? "#2ecc8f" : "#ef4444",
                fillOpacity: 0.9,
              }}
            >
              <Tooltip permanent>
                #{index + 1} {candidate.name}
              </Tooltip>
              <Popup>
                <strong>{candidate.name}</strong>
                <br />
                Total tonne-km: {candidate.totalTonneKm.toFixed(1)}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </section>
    </>
  );
}