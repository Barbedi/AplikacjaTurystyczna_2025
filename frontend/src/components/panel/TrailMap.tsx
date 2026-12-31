import { useCallback, useMemo, useState } from "react";
import { ExtendedTrail, RouteTrail } from "@/assets/Data";
import ElevationProfile from "@/components/Manager/ElevationProfile";
import MapTrails from "@/components/Manager/Map/MapTrails";

/** Trasa w takiej postaci, jakiej oczekuje wykres wysokości. */
const toRoute = (trail: ExtendedTrail) =>
  ({
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        geometry: {
          type: "LineString",
          coordinates: trail.geometry.coordinates.map(
            ([lng, lat, height = 0]) => [lng, lat, height],
          ),
        },
        properties: { distance: trail.length_km * 1000 },
      },
    ],
  }) as unknown as RouteTrail;

/** Mapa trasy z wykresem wysokości, który wskazuje na niej miejsce. */
const TrailMap = ({ trail }: { trail: ExtendedTrail }) => {
  const [hoverPoint, setHoverPoint] = useState<[number, number] | null>(null);
  const route = useMemo(() => toRoute(trail), [trail]);
  const handleHover = useCallback(
    (lat: number, lng: number) =>
      setHoverPoint(Number.isNaN(lat) ? null : [lat, lng]),
    [],
  );

  return (
    <section className="overflow-hidden rounded-xl border bg-card">
      <div className="h-96">
        <MapTrails
          trail={trail}
          trailPoints={trail.points}
          hoverPoint={hoverPoint}
        />
      </div>
      <div className="p-5 pb-1">
        <h2 className="mb-3 font-lora text-lg font-semibold">
          Profil wysokości
        </h2>
        <ElevationProfile route={route} onHoverPoint={handleHover} />
      </div>
    </section>
  );
};

export default TrailMap;
