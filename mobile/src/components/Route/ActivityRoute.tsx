import { useMemo, useState } from "react";
import { View } from "react-native";
import { MapPinOff } from "lucide-react-native";
import { Card } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { SegmentedControl } from "@/src/components/ui/SegmentedControl";
import { ActivityDetails } from "@/src/types";
import Charts from "./Charts";
import MapsRoute from "./MapsRoute";

const sections = [
  { value: "map", label: "Mapa" },
  { value: "profile", label: "Profil" },
] as const;

interface ActivityRouteProps {
  points: ActivityDetails["points"];
  distance: number;
}

/** Nagrany ślad: na mapie albo jako profil wysokości. */
const ActivityRoute = ({ points, distance }: ActivityRouteProps) => {
  const [section, setSection] =
    useState<(typeof sections)[number]["value"]>("map");
  const trail = useMemo(
    () => ({
      length_km: distance / 1000,
      geometry: {
        type: "LineString",
        coordinates: points.map(({ lon, lat, altitude }) =>
          altitude === null ? [lon, lat] : [lon, lat, altitude],
        ),
      },
    }),
    [points, distance],
  );

  if (points.length < 2) {
    return (
      <EmptyState
        icon={MapPinOff}
        title="Brak śladu GPS"
        description="Nagranie było za krótkie albo telefon nie złapał sygnału."
      />
    );
  }

  return (
    <View className="gap-4">
      <SegmentedControl
        label="Nagrany ślad"
        options={[...sections]}
        value={section}
        onChange={setSection}
      />
      {section === "map" ? (
        <Card className="h-96 overflow-hidden p-0">
          <MapsRoute trail={trail} />
        </Card>
      ) : (
        <Charts trail={trail} />
      )}
    </View>
  );
};

export default ActivityRoute;
