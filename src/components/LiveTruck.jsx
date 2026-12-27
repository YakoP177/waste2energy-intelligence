// src/components/LiveTruck.jsx
import { useEffect, useState } from "react";
import { CircleMarker, Tooltip } from "react-leaflet";

export default function LiveTruck({ truck, end, restartKey = 0 }) {
  const [km, setKm] = useState(0);

  // Reset and start movement whenever truck or restartKey changes
  useEffect(() => {
    setKm(0);
    if (!truck || !truck.distanceKm) return;

    // Simulated compressed time: speedKmh / 30 per second
    const timer = setInterval(() => {
      setKm((d) => {
        const next = d + truck.speedKmh / 30;
        return next >= truck.distanceKm ? truck.distanceKm : next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [truck, restartKey]);

  if (!truck) return null;

  // Progress ratio 0 → 1
  const p = truck.distanceKm ? km / truck.distanceKm : 1;

  // Interpolate current position between origin and destination
  const [lat, lng] = truck.position;
  const position = [lat + (end[0] - lat) * p, lng + (end[1] - lng) * p];

  const remaining = Math.max(0, truck.distanceKm - km);
  const arrived = remaining <= 0.05;

  // Estimate time of arrival
  const minutes =
    truck.speedKmh > 0
      ? Math.ceil((remaining / truck.speedKmh) * 60)
      : 0;

  const eta = new Date(Date.now() + minutes * 60000).toLocaleTimeString("en", {
    hour: "2-digit",
    minute: "2-digit",
  });

  // Display load in tonne DM (internal weight is stored in kg)
  const loadTonnes = truck.weight ? (truck.weight / 1000).toFixed(2) : "—";

  return (
    <CircleMarker
      center={position}
      radius={9}
      pathOptions={{
        color: arrived ? "#3ddc97" : "#4da3ff",
        fillColor: arrived ? "#3ddc97" : "#4da3ff",
        fillOpacity: 1,
        weight: 2,
      }}
    >
      <Tooltip permanent>
        <div style={{ lineHeight: 1.5 }}>
          <strong style={{ color: "#3ddc97", fontFamily: "IBM Plex Mono, monospace" }}>
            {truck.id}
          </strong>
          <br />
          Load: <strong>{loadTonnes} tDM</strong>
          <br />
          {arrived ? (
            <span style={{ color: "#3ddc97" }}>Arrived at plant ✓</span>
          ) : (
            <>
              {remaining.toFixed(1)} km left
              <br />
              ETA <strong>{eta}</strong>
            </>
          )}
        </div>
      </Tooltip>
    </CircleMarker>
  );
}