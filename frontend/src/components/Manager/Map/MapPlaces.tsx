import { memo } from "react";
import { CircleMarker, Marker, Popup } from "react-leaflet";
import { Peaks, RoutePoint, Shelters } from "@/assets/Data";
import { Button } from "@/components/ui/button";
import { shelterIcon } from "./icons";

export type PointPosition = "start" | "middle" | "end";
type AddPoint = (point: RoutePoint, position: PointPosition) => void;

const positions: [PointPosition, string][] = [
  ["start", "Ustaw jako początek trasy"],
  ["middle", "Dodaj punkt pośredni"],
  ["end", "Ustaw jako koniec trasy"],
];

const peakStyle = {
  color: "black",
  weight: 0.5,
  fillColor: "black",
  fillOpacity: 0.7,
};

interface PlacePopupProps {
  point: RoutePoint;
  details: string;
  description?: string;
  onAdd: AddPoint;
}

const PlacePopup = ({
  point,
  details,
  description,
  onAdd,
}: PlacePopupProps) => (
  <Popup>
    <div className="space-y-2">
      <div>
        <strong className="block font-lora text-lg">{point.name}</strong>
        <span className="text-muted-foreground">{details}</span>
      </div>
      {description && <div>{description}</div>}
      <div className="flex flex-col gap-1.5">
        {positions.map(([position, label]) => (
          <Button
            key={position}
            size="sm"
            variant="secondary"
            onClick={() => onAdd(point, position)}
          >
            {label}
          </Button>
        ))}
      </div>
    </div>
  </Popup>
);

export const PeakMarkers = memo(
  ({ peaks, onAdd }: { peaks: Peaks[]; onAdd: AddPoint }) =>
    peaks.map((peak) => (
      <CircleMarker
        key={peak.id}
        center={[peak.latitude, peak.longitude]}
        radius={4}
        pathOptions={peakStyle}
        bubblingMouseEvents={false}
      >
        <PlacePopup
          point={{
            coordinates: [peak.latitude, peak.longitude],
            name: peak.name,
            type: "peak",
            id: peak.id,
          }}
          details={`${peak.elevation} m n.p.m.`}
          onAdd={onAdd}
        />
      </CircleMarker>
    )),
);

export const ShelterMarkers = memo(
  ({ shelters, onAdd }: { shelters: Shelters[]; onAdd: AddPoint }) =>
    shelters.map((shelter) => (
      <Marker
        key={shelter.id}
        position={[shelter.latitude, shelter.longitude]}
        icon={shelterIcon}
      >
        <PlacePopup
          point={{
            coordinates: [shelter.latitude, shelter.longitude],
            name: shelter.name,
            type: "shelter",
          }}
          details={[
            shelter.altitude && `${shelter.altitude} m n.p.m.`,
            shelter.mountain_range,
          ]
            .filter(Boolean)
            .join(", ")}
          description={shelter.description}
          onAdd={onAdd}
        />
      </Marker>
    )),
);
