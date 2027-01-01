import { useMemo } from "react";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { Text } from "@/src/components/ui/Text";
import { useTheme } from "@/src/theme";

const WIDTH = 100;
const HEIGHT = 32;
const SAMPLES = 60;

/** Mały profil wysokości trasy; płaskie dane (brak wysokości) nic nie rysują. */
const ElevationSparkline = ({ coordinates }: { coordinates?: number[][] }) => {
  const { colors } = useTheme();
  const profile = useMemo(() => {
    if (!coordinates || coordinates.length < 2) return null;

    let distance = 0;
    const points = coordinates.map(([lng, lat, height = 0], index) => {
      if (index > 0) {
        const [prevLng, prevLat] = coordinates[index - 1];
        distance += Math.hypot(
          (lng - prevLng) * Math.cos((lat * Math.PI) / 180),
          lat - prevLat,
        );
      }
      return { distance, height };
    });
    const min = points.reduce((a, { height }) => Math.min(a, height), Infinity);
    const max = points.reduce((a, { height }) => Math.max(a, height), -Infinity);
    if (max - min < 1 || distance === 0) return null;

    const step = Math.max(1, Math.floor(points.length / SAMPLES));
    const line = points
      .filter((_, index) => index % step === 0 || index === points.length - 1)
      .map((point) => {
        const x = (point.distance / distance) * WIDTH;
        const y =
          HEIGHT - 2 - ((point.height - min) / (max - min)) * (HEIGHT - 4);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" L");
    return { line, min: Math.round(min), max: Math.round(max) };
  }, [coordinates]);

  if (!profile) return null;

  return (
    <View
      accessible
      accessibilityLabel={`Profil wysokości od ${profile.min} do ${profile.max} metrów`}
    >
      <Svg
        width="100%"
        height={40}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
      >
        <Path
          d={`M0,${HEIGHT} L${profile.line} L${WIDTH},${HEIGHT} Z`}
          fill={colors.primary}
          opacity={0.14}
        />
        <Path
          d={`M${profile.line}`}
          fill="none"
          stroke={colors.primary}
          strokeWidth={2}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </Svg>
      <Text className="mt-1 text-center text-xs text-muted-foreground">
        {profile.min}–{profile.max} m n.p.m.
      </Text>
    </View>
  );
};

export default ElevationSparkline;
