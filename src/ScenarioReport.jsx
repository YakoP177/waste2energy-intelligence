import { useState } from "react";

const BURNING = 2.7 * 27.2 + 0.07 * 273;
const DIESEL = 2.5184; 

const PATHWAYS = [
  { name: "Biomass", processing: 80, avoided: 500 },
  { name: "Biochar", processing: 150, avoided: 600 },
  { name: "Compost", processing: 120, avoided: 100 },
];

export default function ScenarioReport() {
  const [input, setInput] = useState({ tonnes: 100, km: 20, collection: 60, fuel: 30, payload: 8 });
  const [paths, setPaths] = useState(PATHWAYS);

  const transport = (2 * input.km * (input.fuel / 100) * DIESEL) / Math.max(0.1, input.payload);
  const rows = [
    { name: "Open burning", emissions: BURNING, saving: 0 },
    ...paths.map((p) => {
      const emissions = input.collection + transport + p.processing;
      return { ...p, emissions, saving: BURNING + p.avoided - emissions };
    }),
  ];

  function downloadCsv() {
    const csv = ["Scenario,Emissions kg/t,Net saving kg/t,Total saving t",
      ...rows.map((r) => [r.name, r.emissions.toFixed(1), r.saving.toFixed(1),
        ((r.saving * input.tonnes) / 1000).toFixed(1)].join(","))].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    Object.assign(document.createElement("a"), { href: url, download: "scenarios.csv" }).click();
    URL.revokeObjectURL(url);
  }

  const field = (key, label) => (
    <label key={key} style={{ marginRight: 12 }}>{label}{" "}
      <input type="number" min="0" style={{ width: 80 }} value={input[key]}
        onChange={(e) => setInput({ ...input, [key]: Number(e.target.value) })} />
    </label>
  );

  return (
    <section className="panel" style={{ marginTop: 20 }}>
      <h2>Rice straw scenarios: open burning vs utilization</h2>
      <p className="panel-description">
        kg CO₂e per tonne of dry straw. Processing and avoided values are illustrative placeholders.
      </p>
      {field("tonnes", "Straw (t)")}
      {field("km", "One-way km")}
      {field("collection", "Collection")}
      {field("fuel", "L/100 km")}
      {field("payload", "Payload (t)")}
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Scenario</th><th>Processing</th><th>Avoided</th><th>Emissions</th>
              <th>Net saving</th><th>Total saving (t CO₂e)</th></tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.name}>
                <td>{r.name}</td>
                {["processing", "avoided"].map((key) => (
                  <td key={key}>{i === 0 ? "-" : (
                    <input type="number" style={{ width: 80 }} aria-label={`${r.name} ${key}`} value={r[key]}
                      onChange={(e) => setPaths(paths.map((p) =>
                        p.name === r.name ? { ...p, [key]: Number(e.target.value) } : p))} />
                  )}</td>
                ))}
                <td>{r.emissions.toFixed(1)}</td>
                <td>{r.saving.toFixed(1)}</td>
                <td>{((r.saving * input.tonnes) / 1000).toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button className="primary-button" onClick={downloadCsv}>Download CSV</button>
    </section>
  );
}
