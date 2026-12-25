import { useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Polyline, Popup, Tooltip, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./App.css";
import ScenarioReport from "./ScenarioReport.jsx";
import LiveTruck from "./LiveTruck.jsx";

const initialRecords = [
  { id: 1, type: "Food waste", category: "Organic", weight: 42, date: "Today" },
  { id: 2, type: "Plastic", category: "Recyclable", weight: 28, date: "Today" },
  { id: 3, type: "Paper", category: "Recyclable", weight: 19, date: "Today" },
  { id: 4, type: "Leaves and branches", category: "Organic", weight: 35, date: "Today" },
];

const demoTrucks = [
  {
    id: "HCM-01",
    city: "District 1",
    destination: "Sample incineration plant",
    waste: "General waste",
    weight: 3200,
    distanceKm: 18,
    speedKmh: 30,
    status: "In transit",
    position: [10.7769, 106.7009],
  },
  {
    id: "HCM-02",
    city: "District 7",
    destination: "Sample incineration plant",
    waste: "Organic waste",
    weight: 2450,
    distanceKm: 11,
    speedKmh: 25,
    status: "In transit",
    position: [10.7376, 106.7218],
  },
  {
    id: "HCM-03",
    city: "Thu Duc City",
    destination: "Sample incineration plant",
    waste: "Mixed waste",
    weight: 4100,
    distanceKm: 27,
    speedKmh: 35,
    status: "In transit",
    position: [10.8231, 106.6297],
  },
  {
    id: "HCM-04",
    city: "District 5",
    destination: "Sample incineration plant",
    waste: "Recyclable waste",
    weight: 1800,
    distanceKm: 0,
    speedKmh: 25,
    status: "Arrived",
    position: [10.7540, 106.6630],
  },
];
const wasteSources = [
  { id: "D1", name: "District 1", wasteTons: 32, position: [10.7769, 106.7009] },
  { id: "D7", name: "District 7", wasteTons: 24.5, position: [10.7376, 106.7218] },
  { id: "TD", name: "Thu Duc City", wasteTons: 41, position: [10.8231, 106.6297] },
  { id: "D5", name: "District 5", wasteTons: 18, position: [10.7540, 106.6630] },
];

const facilityCandidates = [
  { id: "A", name: "Option A", position: [10.7000, 106.6500] },
  { id: "B", name: "Option B", position: [10.7800, 106.6800] },
  { id: "C", name: "Option C", position: [10.7400, 106.6100] },
];
const menuItems = [
  { id: "dashboard", label: "Overview", icon: "▦" },
  { id: "assessment", label: "Waste assessment", icon: "♧" },
  { id: "optimization", label: "Utilization analysis", icon: "⚙" },
  { id: "production", label: "Production results", icon: "▤" },
  { id: "reports", label: "Reports", icon: "▧" },
  { id: "tracking", label: "Truck tracking", icon: "🚚" },
  { id: "locationOptimization", label: "Facility location", icon: "📍" },
];

function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [records, setRecords] = useState(initialRecords);
  const [wasteType, setWasteType] = useState("Food waste");
  const [weight, setWeight] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedTruckId, setSelectedTruckId] = useState(null);
  const [candidates, setCandidates] = useState(facilityCandidates);
  const [roadFactor, setRoadFactor] = useState(1.3);

  const totalWaste = records.reduce((sum, item) => sum + item.weight, 0);
  const organicWaste = records
    .filter((item) => item.category === "Organic")
    .reduce((sum, item) => sum + item.weight, 0);

  function addRecord(event) {
    event.preventDefault();

    if (!weight || Number(weight) <= 0) {
      setNotice("Enter a weight greater than 0");
      return;
    }

    const category = ["Food waste", "Leaves and branches"].includes(wasteType)
      ? "Organic"
      : "Recyclable";

    setRecords([
      ...records,
      {
        id: Date.now(),
        type: wasteType,
        category,
        weight: Number(weight),
        date: "Today",
      },
    ]);

    setWeight("");
    setNotice("Waste record added");
  }

  function renderDashboard() {
    return (
      <>
        <div className="page-heading">
          <div>
            <p className="eyebrow">OVERVIEW</p>
            <h1>Waste management overview</h1>
            <p className="subheading">
              Summary of waste data and recovery potential
            </p>
          </div>
          <span className="date-chip">Simulated data · Today</span>
        </div>

        <div className="metric-grid">
          <MetricCard
            label="Total waste"
            value={`${totalWaste} kg`}
            detail="Recorded waste quantity"
            icon="♻"
            color="green"
          />
          <MetricCard
            label="Organic waste"
            value={`${organicWaste} kg`}
            detail={`${totalWaste ? Math.round((organicWaste / totalWaste) * 100) : 0}% of total waste`}
            icon="❋"
            color="orange"
          />
          <MetricCard
            label="Waste forecast"
            value="168 kg"
            detail="Sample next-day forecast"
            icon="⌁"
            color="blue"
          />
          <MetricCard
            label="Energy potential"
            value="42 kWh"
            detail="Estimate for demonstration"
            icon="ϟ"
            color="purple"
          />
        </div>

        <div className="content-grid">
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Waste composition</h2>
                <p>Share based on records in the system</p>
              </div>
              <span className="panel-tag">Simulated</span>
            </div>

            <div className="composition">
              <div className="composition-row">
                <div className="composition-label">
                  <span className="dot green-dot" /> Organic waste
                  <strong>{organicWaste} kg</strong>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill green-fill"
                    style={{ width: `${totalWaste ? (organicWaste / totalWaste) * 100 : 0}%` }}
                  />
                </div>
              </div>
              <div className="composition-row">
                <div className="composition-label">
                  <span className="dot blue-dot" /> Recyclable waste
                  <strong>{totalWaste - organicWaste} kg</strong>
                </div>
                <div className="bar-track">
                  <div
                    className="bar-fill blue-fill"
                    style={{ width: `${totalWaste ? ((totalWaste - organicWaste) / totalWaste) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="insight-box">
              <span className="insight-icon">✦</span>
              <div>
                <strong>AI Insight · Sample</strong>
                <p>
                  Organic waste can be assessed for energy or soil amendment production.
                  Check moisture and contamination before choosing a pathway.
                </p>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>Latest waste records</h2>
                <p>Data recorded in the prototype</p>
              </div>
              <button className="text-button" onClick={() => setActivePage("assessment")}>
                Add data ＋
              </button>
            </div>

            <div className="record-list">
              {records.slice(-5).reverse().map((record) => (
                <div className="record-row" key={record.id}>
                  <div className="record-icon">♻</div>
                  <div className="record-info">
                    <strong>{record.type}</strong>
                    <span>{record.category} · {record.date}</span>
                  </div>
                  <strong className="record-weight">{record.weight} kg</strong>
                </div>
              ))}
            </div>
          </section>
        </div>
      </>
    );
  }

  function renderAssessment() {
    return (
      <>
        <div className="page-heading">
          <div>
            <p className="eyebrow">WASTE ASSESSMENT</p>
            <h1>Assess and record waste</h1>
            <p className="subheading">Add waste data for analysis</p>
          </div>
        </div>

        <section className="panel form-panel">
          <h2>Record waste data</h2>
          <p className="panel-description">
            This records sample data only. AI image classification is not connected yet. AI
          </p>

          <form onSubmit={addRecord} className="waste-form">
            <label>
              Waste type
              <select value={wasteType} onChange={(event) => setWasteType(event.target.value)}>
                <option>Food waste</option>
                <option>Leaves and branches</option>
                <option>Plastic</option>
                <option>Paper</option>
                <option>General waste</option>
                <option>Other waste</option>
              </select>
            </label>

            <label>
              Weight (kg)
              <input
                type="number"
                min="0.1"
                step="0.1"
                placeholder="e.g. 12.5"
                value={weight}
                onChange={(event) => setWeight(event.target.value)}
              />
            </label>

            <button className="primary-button" type="submit">Save record</button>
            {notice && <p className="form-notice">{notice}</p>}
          </form>
        </section>
      </>
    );
  }

  function renderOptimization() {
    return (
      <>
        <div className="page-heading">
          <div>
            <p className="eyebrow">ANALYSIS</p>
            <h1>Utilization pathway analysis</h1>
            <p className="subheading">Sample approach to assessing feedstock and constraints</p>
          </div>
        </div>

        <div className="content-grid">
          <section className="panel">
            <h2>Available feedstock</h2>
            <p className="panel-description">The system uses saved records as input</p>
            <div className="simple-stat">
              <span>Organic waste</span>
              <strong>{organicWaste} kg</strong>
            </div>
            <div className="simple-stat">
              <span>Total waste</span>
              <strong>{totalWaste} kg</strong>
            </div>
          </section>

          <section className="panel">
            <h2>Initial suggestions</h2>
            <div className="recommendation">
              <span className="recommendation-mark">01</span>
              <div>
                <strong>Check feedstock properties</strong>
                <p>Measure moisture, contamination and composition before choosing a process</p>
              </div>
            </div>
            <div className="recommendation">
              <span className="recommendation-mark">02</span>
              <div>
                <strong>Match the pathway to the waste type</strong>
                <p>Different wastes may suit recycling, fuel production or other treatment</p>
              </div>
            </div>
            <p className="disclaimer">
              These are illustrative suggestions, not calculations or tested AI advice
            </p>
          </section>
        </div>
      </>
    );
  }

  function renderProduction() {
    return (
      <>
        <div className="page-heading">
          <div>
            <p className="eyebrow">PRODUCTION & EVALUATION</p>
            <h1>Production results and evaluation</h1>
            <p className="subheading">Space for recording real trial results in the next phase</p>
          </div>
        </div>

        <section className="panel">
          <div className="empty-state">
            <div className="empty-icon">▤</div>
            <h2>No trial results yet</h2>
            <p>Once production and measurement data exist, add them to compare with forecasts</p>
          </div>
        </section>
      </>
    );
  }

  function renderReports() {
    return (
      <>
        <div className="page-heading">
          <div>
            <p className="eyebrow">REPORTS</p>
            <h1>Summary report</h1>
            <p className="subheading">Summary of data recorded in the prototype</p>
          </div>
        </div>

        <section className="panel">
          <div className="report-summary">
            <div>
              <span>Number of records</span>
              <strong>{records.length}</strong>
            </div>
            <div>
              <span>Total weight</span>
              <strong>{totalWaste} kg</strong>
            </div>
            <div>
              <span>Organic waste</span>
              <strong>{organicWaste} kg</strong>
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Waste type</th>
                  <th>Category</th>
                  <th>Weight</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>{record.type}</td>
                    <td>{record.category}</td>
                    <td>{record.weight} kg</td>
                    <td>{record.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </section>

        <ScenarioReport />
      </>
    );
  }
  function renderLocationOptimization() {
  const calculateDistanceKm = (pointA, pointB) => {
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
  };

  const results = candidates
    .map((candidate) => {
      const totalTonneKm = wasteSources.reduce((sum, source) => {
        const distance = calculateDistanceKm(
          source.position,
          candidate.position
        );

        return sum + source.wasteTons * distance * roadFactor;
      }, 0);

      return { ...candidate, totalTonneKm };
    })
    .sort((a, b) => a.totalTonneKm - b.totalTonneKm);

  const bestCandidate = results[0];

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">FACILITY LOCATION ANALYSIS</p>
          <h1>Facility location analysis</h1>
          <p className="subheading">
            Compare sample sites by waste quantity and transport distance
          </p>
        </div>
        <span className="date-chip">Simulated data</span>
      </div>

      <section className="panel">
        <h2>Site comparison</h2>
        <label>Road factor{" "}
          <input type="number" min="1" step="0.1" value={roadFactor}
            onChange={(e) => setRoadFactor(Math.max(1, Number(e.target.value)))} />
        </label>
        <p className="panel-description">
          Ranked by total tonne-km (tonnes × distance). A lower value
          means less transport work in this model
        </p>

        <div className="simple-stat">
          <span>Best-ranked site in this dataset</span>
          <strong>{bestCandidate.name}</strong>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Site</th>
                <th>Total tonne-km</th>
              </tr>
            </thead>
            <tbody>
              {results.map((result, index) => (
                <tr key={result.id}>
                  <td>{index + 1}</td>
                  <td>{result.name}</td>
                  <td>{result.totalTonneKm.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel" style={{ marginTop: 20 }}>
        <h2>Candidate site map</h2>
        <p className="panel-description">
          Green markers are waste sources. Red markers are candidate facility sites. Click the map to add a site.
        </p>

        <MapContainer
          center={[10.77, 106.67]}
          zoom={11}
          className="truck-map"
        >
          <AddSite onAdd={(position) => setCandidates((list) => [
            ...list,
            { id: `C${list.length + 1}`, name: `Candidate ${list.length + 1}`, position },
          ])} />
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
                {source.name}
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
                color: "#b91c1c",
                fillColor: "#ef4444",
                fillOpacity: 0.9,
              }}
            >
              <Tooltip permanent>#{index + 1} {candidate.name}</Tooltip>
              <Popup>
                {candidate.name}
                <br />
                Total tonne-km: {candidate.totalTonneKm.toFixed(1)}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </section>

      <p className="disclaimer">
        This uses straight-line distance × a road factor on simulated coordinates.
        It excludes actual road routing, land price, zoning rules
        and environmental limits, so it cannot support a real siting decision
      </p>
    </>
  );
}
  function renderTracking() {
  const activeTrucks = demoTrucks.filter(
    (truck) => truck.status === "In transit"
  );

  const totalWeight = demoTrucks.reduce(
    (sum, truck) => sum + truck.weight,
    0
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">TRUCK TRACKING · DEMO</p>
          <h1>Truck tracking</h1>
          <p className="subheading">
            Sample area: Ho Chi Minh City, Vietnam · Simulated data
          </p>
        </div>
        <span className="date-chip">Simulated trip</span>
      </div>

      <div className="metric-grid">
        <MetricCard
          label="Total trucks"
          value={`${demoTrucks.length} trucks`}
          detail="Trucks in the sample data"
          icon="🚚"
          color="blue"
        />
        <MetricCard
          label="In transit"
          value={`${activeTrucks.length} trucks`}
          detail="Not yet at the plant"
          icon="⌁"
          color="green"
        />
        <MetricCard
          label="Arrived"
          value={`${demoTrucks.length - activeTrucks.length} trucks`}
          detail="Simulated status"
          icon="✓"
          color="purple"
        />
        <MetricCard
          label="Total load"
          value={`${(totalWeight / 1000).toFixed(2)} t`}
          detail="Load across all trucks"
          icon="♻"
          color="orange"
        />
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Truck list</h2>
            <p>ETA is based on remaining distance and simulated average speed</p>
          </div>
          <span className="panel-tag">Dummy Data</span>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Truck ID</th>
                <th>Origin area</th>
                <th>Waste type</th>
                <th>Load</th>
                <th>Distance left</th>
                <th>Average speed</th>
                <th>Estimated time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {demoTrucks.map((truck) => {
                const etaMinutes =
                  truck.speedKmh > 0
                    ? Math.ceil((truck.distanceKm / truck.speedKmh) * 60)
                    : 0;

                return (
                  <tr key={truck.id}>
                    <td>
                      <button
                        className="truck-link"
                        onClick={() => setSelectedTruckId(truck.id)}
                      >
                        {truck.id}
                      </button>
                    </td>
                    <td>{truck.city}</td>
                    <td>{truck.waste}</td>
                    <td>{truck.weight.toLocaleString()} kg</td>
                    <td>{truck.distanceKm} km</td>
                    <td>{truck.speedKmh} km/h</td>
                    <td>
                      {truck.status === "Arrived"
                        ? "Arrived"
                        : etaMinutes < 60
                          ? `About ${etaMinutes} min`
                          : `About ${Math.floor(etaMinutes / 60)} h ${etaMinutes % 60} min`}
                    </td>
                    <td>
                      <span className="panel-tag">
                        {truck.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {selectedTruckId && (() => {
  const selectedTruck = demoTrucks.find(
    (truck) => truck.id === selectedTruckId
  );

  if (!selectedTruck) return null;

  const facilityPosition = [10.7000, 106.6500];

  return (
    <section className="panel" style={{ marginTop: 20 }}>
      <div className="panel-heading">
        <div>
          <h2>Map of truck {selectedTruck.id}</h2>
          <p>
            Simulated truck position · Destination: {selectedTruck.destination}
          </p>
        </div>

        <button
          className="text-button"
          onClick={() => setSelectedTruckId(null)}
        >
          Close map
        </button>
      </div>

      <div className="map-summary">
        <span>Distance left: <strong>{selectedTruck.distanceKm} km</strong></span>
        <span>
          ETA: <strong>
            {selectedTruck.speedKmh > 0
              ? Math.ceil(
                  (selectedTruck.distanceKm / selectedTruck.speedKmh) * 60
                )
              : 0} min
          </strong>
        </span>
      </div>

      <MapContainer
        center={selectedTruck.position}
        zoom={12}
        scrollWheelZoom={true}
        className="truck-map"
        key={selectedTruck.id}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <LiveTruck truck={selectedTruck} end={facilityPosition} />

        <CircleMarker
          center={facilityPosition}
          radius={9}
          pathOptions={{ color: "#dc2626", fillColor: "#ef4444", fillOpacity: 1 }}
        >
          <Popup>Sample incineration plant</Popup>
        </CircleMarker>

        <Polyline
          positions={[selectedTruck.position, facilityPosition]}
          pathOptions={{ color: "#2563eb", weight: 5, dashArray: "8 8" }}
        />
      </MapContainer>
    </section>
  );
})()}
        <div className="insight-box" style={{ marginTop: 20 }}>
          <span className="insight-icon">✦</span>
          <div>
            <strong>How we calculate ETA</strong>
            <p>
              Estimated time = remaining distance ÷ average speed × 60
              minutes. Example: 18 km ÷ 30 km/h = 36 minutes
            </p>
            <p>
              Distance and speed are simulated values for testing this prototype.
              No GPS or live traffic data is connected yet
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
  const pageContent = {
    dashboard: renderDashboard,
    assessment: renderAssessment,
    optimization: renderOptimization,
    production: renderProduction,
    reports: renderReports,
    tracking: renderTracking,
    locationOptimization: renderLocationOptimization,
  };
  

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">W<span>2</span>E</div>
          <div>
            <strong>Waste2Energy</strong>
            <small>INTELLIGENCE</small>
          </div>
        </div>

        <p className="nav-caption">Main menu</p>
        <nav>
          {menuItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => {
                setActivePage(item.id);
                setNotice("");
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot" />
          Prototype Mode
          <small>Demo data</small>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Waste Management <span>/</span> {menuItems.find((item) => item.id === activePage)?.label}</div>
          <div className="user-chip">
            <div className="user-avatar">W</div>
            <span>Demo User</span>
          </div>
        </header>

        <div className="page-content">
          {pageContent[activePage]()}
        </div>

        <footer className="app-footer">
          Waste2Energy Intelligence · Prototype · Simulated data for experimentation
        </footer>
      </main>
    </div>
  );
}

function AddSite({ onAdd }) {
  useMapEvents({ click: (e) => onAdd([e.latlng.lat, e.latlng.lng]) });
  return null;
}

function MetricCard({ label, value, detail, icon, color }) {
  return (
    <div className="metric-card">
      <div className={`metric-icon ${color}`}>{icon}</div>
      <p>{label}</p>
      <strong>{value}</strong>
      <span>{detail}</span>
    </div>
  );
}

export default App;