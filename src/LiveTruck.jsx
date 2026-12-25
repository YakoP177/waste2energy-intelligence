import { useEffect, useState } from "react";
import { CircleMarker, Tooltip } from "react-leaflet";

export default function LiveTruck({ truck, end }) {
  const [km, setKm] = useState(0);
  useEffect(() => {
    const timer = setInterval(
      () => setKm((d) => Math.min(truck.distanceKm, d + truck.speedKmh / 30)), 1000);
    return () => clearInterval(timer);
  }, [truck]);

  const p = truck.distanceKm ? km / truck.distanceKm : 1;
  const [lat, lng] = truck.position;
  const position = [lat + (end[0] - lat) * p, lng + (end[1] - lng) * p];
  const minutes = Math.ceil(((truck.distanceKm - km) / truck.speedKmh) * 60);
  const eta = new Date(Date.now() + minutes * 60000)
    .toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" });

  return (
    <CircleMarker center={position} radius={9}
      pathOptions={{ color: "#2563eb", fillColor: "#3b82f6", fillOpacity: 1 }}>
      <Tooltip permanent>
        {truck.id}: {p < 1 ? `${(truck.distanceKm - km).toFixed(1)} km left, ETA ${eta}` : "Arrived"}
      </Tooltip>
    </CircleMarker>
  );
}
