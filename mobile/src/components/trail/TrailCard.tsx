import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { Card } from "@/src/components/ui/Card";
import { Heading, Text } from "@/src/components/ui/Text";
import { Trails } from "@/src/types";
import { cn } from "@/src/utils/cn";
import { formatMinutes } from "@/src/utils/format";
import DifficultyBadge from "./DifficultyBadge";
import ElevationSparkline from "./ElevationSparkline";

interface TrailCardProps {
  trail: Trails;
  /** Przycisk w rogu, np. usuwanie albo ulubione. */
  action?: React.ReactNode;
}

/** Trasa na liście: nazwa, liczby i kształt podejść. */
const TrailCard = ({ trail, action }: TrailCardProps) => {
  const router = useRouter();
  const facts = [
    `${trail.length_km} km`,
    formatMinutes(trail.duration_minutes),
    `↑ ${trail.elevation_gain ?? 0} m`,
    trail.region,
  ].filter(Boolean);

  return (
    <View>
      <Pressable
        accessibilityRole="link"
        onPress={() => router.push(`/(screen)/trail/${trail.id}`)}
        className="active:opacity-70"
      >
        <Card className="gap-3">
          <Heading className={cn(!!action && "pr-10")}>{trail.name}</Heading>
          <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
            <DifficultyBadge difficulty={trail.difficulty} />
            {facts.map((fact) => (
              <Text key={fact} className="text-sm text-muted-foreground">
                {fact}
              </Text>
            ))}
          </View>
          <ElevationSparkline coordinates={trail.geometry?.coordinates} />
        </Card>
      </Pressable>
      {/* Obok karty, nie w niej: inaczej czytnik ekranu pomija przycisk. */}
      {action && <View className="absolute right-2 top-2">{action}</View>}
    </View>
  );
};

export default TrailCard;
