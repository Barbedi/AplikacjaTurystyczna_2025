import { View } from "react-native";
import { Plus, X } from "lucide-react-native";
import { Button } from "@/src/components/ui/Button";
import { Card } from "@/src/components/ui/Card";
import { IconButton } from "@/src/components/ui/IconButton";
import { Text } from "@/src/components/ui/Text";
import { RoutePoint } from "@/src/types";
import { cn } from "@/src/utils/cn";

export const pointName = (point: RoutePoint, index: number) =>
  point.name ?? `Punkt ${index + 1}`;

interface RoutePointsProps {
  points: RoutePoint[];
  onAddPlace: () => void;
  onRemovePoint: (index: number) => void;
  onClear: () => void;
}

/** Punkty trasy po kolei, z dodawaniem i usuwaniem. */
const RoutePoints = ({
  points,
  onAddPlace,
  onRemovePoint,
  onClear,
}: RoutePointsProps) => (
  <View className="gap-3">
    {points.length < 2 && (
      <Text className="text-muted-foreground">
        {points.length === 0
          ? "Dotknij mapy w miejscu startu albo wybierz szczyt lub schronisko z listy."
          : "Start gotowy. Teraz dodaj metę."}
      </Text>
    )}
    {points.length > 0 && (
      <Card className="overflow-hidden p-0">
        {points.map((point, index) => (
          <View
            key={`${index}-${point.coordinates}`}
            className={cn(
              "flex-row items-center gap-3 py-1 pl-4 pr-1",
              index > 0 && "border-t border-border",
            )}
          >
            <Text className="w-5 text-muted-foreground">{index + 1}.</Text>
            <Text className="flex-1" numberOfLines={1}>
              {pointName(point, index)}
            </Text>
            <IconButton
              label={`Usuń z trasy: ${pointName(point, index)}`}
              icon={X}
              onPress={() => onRemovePoint(index)}
            />
          </View>
        ))}
      </Card>
    )}
    <View className="flex-row gap-3">
      <Button
        title="Dodaj miejsce"
        icon={Plus}
        variant={points.length < 2 ? "default" : "outline"}
        className="flex-1"
        onPress={onAddPlace}
      />
      {points.length > 0 && (
        <Button title="Wyczyść" variant="outline" onPress={onClear} />
      )}
    </View>
  </View>
);

export default RoutePoints;
