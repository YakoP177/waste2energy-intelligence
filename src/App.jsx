// src/App.jsx
import { useState } from "react";
import "./App.css";
import Dashboard from "./components/Dashboard.jsx";
import Assessment from "./components/Assessment.jsx";
import Optimization from "./components/Optimization.jsx";
import Production from "./components/Production.jsx";
import Reports from "./components/Reports.jsx";
import TruckTracking from "./components/TruckTracking.jsx";
import FacilityLocation from "./components/FacilityLocation.jsx";
import {
  IconDashboard,
  IconAssessment,
  IconOptimization,
  IconProduction,
  IconReports,
  IconTruck,
  IconLocation,
  IconLeaf,
} from "./components/Icon.jsx";
import { INITIAL_ASSESSMENT, COUNTRY_DATA } from "./data/riceStrawData.js";

const menuItems = [
  { id: "dashboard", label: "Overview", Icon: IconDashboard, section: "LCA & Carbon Core" },
  { id: "assessment", label: "Waste assessment", Icon: IconAssessment, section: "LCA & Carbon Core" },
  { id: "optimization", label: "Utilization analysis", Icon: IconOptimization, section: "LCA & Carbon Core" },
  { id: "production", label: "Production results", Icon: IconProduction, section: "LCA & Carbon Core" },
  { id: "reports", label: "Reports", Icon: IconReports, section: "Maps & Reporting" },
  { id: "tracking", label: "Truck tracking", Icon: IconTruck, section: "Maps & Reporting" },
  { id: "locationOptimization", label: "Facility location", Icon: IconLocation, section: "Maps & Reporting" },
];

export default function App() {
  const [activePage, setActivePage] = useState("dashboard");
  const [assessment, setAssessment] = useState(INITIAL_ASSESSMENT);
  const [selectedCountry, setSelectedCountry] = useState("vietnam");

  const [truckSimulation, setTruckSimulation] = useState({
    running: false,
    selectedTruckId: null,
  });

  const [facilityState, setFacilityState] = useState({
    roadFactor: 1.3,
    candidates: COUNTRY_DATA.vietnam.candidates,
  });

  function updateAssessment(key, value) {
    setAssessment((prev) => ({ ...prev, [key]: value }));
  }

  function handleCountryChange(countryKey) {
    setSelectedCountry(countryKey);
    setFacilityState({
      roadFactor: 1.3,
      candidates: COUNTRY_DATA[countryKey]?.candidates || [],
    });
    setTruckSimulation({ running: false, selectedTruckId: null });
  }

  function renderPage() {
    switch (activePage) {
      case "dashboard":
        return <Dashboard assessment={assessment} setActivePage={setActivePage} />;
      case "assessment":
        return (
          <Assessment
            assessment={assessment}
            updateAssessment={updateAssessment}
            setActivePage={setActivePage}
          />
        );
      case "optimization":
        return <Optimization assessment={assessment} setActivePage={setActivePage} />;
      case "production":
        return <Production assessment={assessment} setActivePage={setActivePage} />;
      case "reports":
        return <Reports assessment={assessment} setActivePage={setActivePage} />;
      case "tracking":
        return (
          <TruckTracking
            truckSimulation={truckSimulation}
            setTruckSimulation={setTruckSimulation}
            selectedCountry={selectedCountry}
            setSelectedCountry={handleCountryChange}
            setActivePage={setActivePage}
          />
        );
      case "locationOptimization":
        return (
          <FacilityLocation
            facilityState={facilityState}
            setFacilityState={setFacilityState}
            assessment={assessment}
            selectedCountry={selectedCountry}
            setSelectedCountry={handleCountryChange}
            setActivePage={setActivePage}
          />
        );
      default:
        return <Dashboard assessment={assessment} setActivePage={setActivePage} />;
    }
  }

  const coreItems = menuItems.filter((i) => i.section === "LCA & Carbon Core");
  const reportItems = menuItems.filter((i) => i.section === "Maps & Reporting");

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">W2E</div>
          <div>
            <strong>Waste2Energy</strong>
            <small>CLIMATE-TECH 2026</small>
          </div>
        </div>

        <p className="nav-caption">LCA & Carbon Core</p>
        <nav>
          {coreItems.map((item) => {
            const Icon = item.Icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${activePage === item.id ? "active" : ""}`}
                onClick={() => setActivePage(item.id)}
              >
                <span className="nav-icon">
                  <Icon />
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>

        <p className="nav-caption" style={{ marginTop: 18 }}>
          Maps & Reporting
        </p>
        <nav>
          {reportItems.map((item) => {
            const Icon = item.Icon;
            return (
              <button
                key={item.id}
                className={`nav-item ${activePage === item.id ? "active" : ""}`}
                onClick={() => setActivePage(item.id)}
              >
                <span className="nav-icon">
                  <Icon />
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot" />
          System Live
          <small style={{ display: "block", marginTop: 4, marginLeft: 14 }}>
            IPCC AR6 · Circular Economy
          </small>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            Circular Economy <span>/</span>{" "}
            {menuItems.find((i) => i.id === activePage)?.label}
          </div>
          <div className="topbar-right">
            <span className="team-badge">
              <IconLeaf width={13} height={13} />
              Carbon-Negative Prototype
            </span>
            <div className="user-chip">
              <div className="user-avatar">T7</div>
              <span>Team 07</span>
            </div>
          </div>
        </header>

        <div className="page-content">{renderPage()}</div>

        <footer className="app-footer">
          Global Net-zero AI Co-lab 2026 · AI-Based Carbon Emission Assessment & Agricultural Waste Valorization for a Circular Economy
        </footer>
      </main>
    </div>
  );
}