import { Pressable, View } from "react-native";
import { Href, useRouter } from "expo-router";
import { Card } from "@/src/components/ui/Card";
import { Heading, Text } from "@/src/components/ui/Text";
import { Trails } from "@/src/types";
import { formatMinutes } from "@/src/utils/format";
import DifficultyBadge from "./DifficultyBadge";
import ElevationSparkline from "./ElevationSparkline";

/** Trasa na liście: nazwa, liczby i kształt podejść. */
const TrailCard = ({ trail, href }: { trail: Trails; href: Href }) => {
  const router = useRouter();
  const facts = [
    `${trail.length_km} km`,
    formatMinutes(trail.duration_minutes),
    `↑ ${trail.elevation_gain ?? 0} m`,
    trail.region,
  ].filter(Boolean);

  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push(href)}
      className="active:opacity-70"
    >
      <Card className="gap-3">
        <Heading>{trail.name}</Heading>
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
  );
};

export default TrailCard;
