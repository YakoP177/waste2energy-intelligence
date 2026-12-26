import { useState } from "react";
import "./App.css";
import Dashboard from "./components/Dashboard.jsx";
import Assessment from "./components/Assessment.jsx";
import Optimization from "./components/Optimization.jsx";
import Production from "./components/Production.jsx";
import Reports from "./components/Reports.jsx";
import TruckTracking from "./components/TruckTracking.jsx";
import FacilityLocation from "./components/FacilityLocation.jsx";
import { INITIAL_ASSESSMENT } from "./data/riceStrawData.js";

const menuItems = [
  { id: "dashboard", label: "Overview", icon: "▦", owner: "", section: "LCA & AI" },
  { id: "assessment", label: "Waste assessment", icon: "♧", owner: "", section: "LCA & AI" },
  { id: "optimization", label: "Utilization analysis", icon: "⚙", owner: "", section: "LCA & AI" },
  { id: "production", label: "Production results", icon: "▤", owner: "", section: "LCA & AI" },
  { id: "reports", label: "Reports", icon: "▧", owner: "", section: "Maps & Reports" },
  { id: "tracking", label: "Truck tracking", icon: "🚚", owner: "", section: "Maps & Reports" },
  { id: "locationOptimization", label: "Facility location", icon: "📍", owner: "", section: "Maps & Reports" },
];

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [assessment, setAssessment] = useState(INITIAL_ASSESSMENT);
  const [truckSimulation, setTruckSimulation] = useState({
    running: false,
    selectedTruckId: null,
  });

  const [facilityState, setFacilityState] = useState({
    roadFactor: 1.3,
    candidates: [
      { id: "A", name: "Option A", position: [10.7, 106.65] },
      { id: "B", name: "Option B", position: [10.78, 106.68] },
      { id: "C", name: "Option C", position: [10.74, 106.61] },
    ],
  });

  function updateAssessment(key, value) {
    setAssessment((prev) => ({ ...prev, [key]: value }));
  }

  function renderPage() {
    switch (activePage) {
      case "dashboard":
        return (
          <Dashboard
            assessment={assessment}
            setActivePage={setActivePage}
          />
        );
      case "assessment":
        return (
          <Assessment
            assessment={assessment}
            updateAssessment={updateAssessment}
            setActivePage={setActivePage}
          />
        );
      case "optimization":
        return (
          <Optimization
            assessment={assessment}
            setActivePage={setActivePage}
          />
        );
      case "production":
        return (
          <Production
            assessment={assessment}
            setActivePage={setActivePage}
          />
        );
      case "reports":
        return (
          <Reports
            assessment={assessment}
            setActivePage={setActivePage}
          />
        );
      case "tracking":
        return (
          <TruckTracking
            truckSimulation={truckSimulation}
            setTruckSimulation={setTruckSimulation}
            setActivePage={setActivePage}
          />
        );
      case "locationOptimization":
        return (
          <FacilityLocation
            facilityState={facilityState}
            setFacilityState={setFacilityState}
            assessment={assessment}
          />
        );
      default:
        return <Dashboard assessment={assessment} setActivePage={setActivePage} />;
    }
  }

  const khanhItems = menuItems.filter((i) => i.section === "LCA & AI");
  const khiemItems = menuItems.filter((i) => i.section === "Maps & Reports");

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">W2E</div>
          <div>
            <strong>Waste2Energy</strong>
            <small>NET-ZERO AI CO-LAB 2026</small>
          </div>
        </div>

        <p className="nav-caption">LCA & AI</p>
        <nav>
          {khanhItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => setActivePage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              <span className="nav-badge">{item.owner}</span>
            </button>
          ))}
        </nav>

        <p className="nav-caption" style={{ marginTop: 20 }}>
          Maps & Reports
        </p>
        <nav>
          {khiemItems.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? "active" : ""}`}
              onClick={() => setActivePage(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
              <span className="nav-badge">{item.owner}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot" />
          Prototype Live
          <small style={{ display: "block", marginTop: 4, marginLeft: 14 }}>
            Team 07 · JDR
          </small>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            Rice Straw Valorization <span>/</span>{" "}
            {menuItems.find((i) => i.id === activePage)?.label}
          </div>
          <div className="topbar-right">
            <span className="team-badge">Team 07 · Hackathon 2026</span>
            <div className="user-chip">
              <div className="user-avatar">JDR</div>
              <span>Team 07</span>
            </div>
          </div>
        </header>

        <div className="page-content">{renderPage()}</div>

        <footer className="app-footer">
          Global Net-zero AI Co-lab 2026 · AI-Based Carbon Emission Assessment and Agricultural Waste Valorization for a Circular Economy
        </footer>
      </main>
    </div>
  );
}