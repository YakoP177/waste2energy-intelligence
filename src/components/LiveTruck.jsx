import { useEffect, useState } from "react";
import { CircleMarker, Tooltip } from "react-leaflet";

export default function LiveTruck({ truck, end, restartKey = 0 }) {
  const [km, setKm] = useState(0);
  useEffect(() => {
    setKm(0);
    if (!truck || !truck.distanceKm) return;
    const timer = setInterval(() => {
      setKm((d) => {
        const next = d + truck.speedKmh / 30;
        return next >= truck.distanceKm ? truck.distanceKm : next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [truck, restartKey]);

  if (!truck) return null;
  const p = truck.distanceKm ? km / truck.distanceKm : 1;
  const [lat, lng] = truck.position;
  const position = [
    lat + (end[0] - lat) * p,
    lng + (end[1] - lng) * p,
  ];

  const remaining = Math.max(0, truck.distanceKm - km);
  const arrived = remaining <= 0.05;
  const minutes =
    truck.speedKmh > 0
      ? Math.ceil((remaining / truck.speedKmh) * 60)
      : 0;

  const eta = new Date(Date.now() + minutes * 60000).toLocaleTimeString(
    "en",
    {
      hour: "2-digit",
      minute: "2-digit",
    }
  );

  return (
    <CircleMarker
      center={position}
      radius={9}
      pathOptions={{
        color: "#2563eb",
        fillColor: "#3b82f6",
        fillOpacity: 1,
      }}
    >
      <Tooltip permanent>
        <strong>{truck.id}</strong>
        <br />
        {arrived
          ? "Arrived at plant ✓"
          : `${remaining.toFixed(1)} km left · ETA ${eta}`}
      </Tooltip>
    </CircleMarker>
  );
}