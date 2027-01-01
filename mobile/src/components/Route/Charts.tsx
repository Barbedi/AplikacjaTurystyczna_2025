import { useMemo } from "react";
import { useWindowDimensions, View } from "react-native";
import { ChartArea } from "lucide-react-native";
import { LineChart } from "react-native-gifted-charts";
import { Card } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { Heading } from "@/src/components/ui/Text";
import { useTheme } from "@/src/theme";
import { Trails } from "@/src/types";

const MAX_POINTS = 60;
const Y_LABELS = 40;
// Marginesy ekranu (40), karty (32) i jej ramka (2).
const OUTER_SPACE = 74;
const LABEL_WIDTH = 44;

interface ChartsProps {
  trail: Pick<Trails, "geometry"> & { length_km: number | string };
}

/** Profil wysokości trasy. */
const Charts = ({ trail }: ChartsProps) => {
  const { colors } = useTheme();
  const width = useWindowDimensions().width - OUTER_SPACE - Y_LABELS;

  const profile = useMemo(() => {
    const coordinates = (trail.geometry?.coordinates ?? []).filter(
      ([, , height]) => Number.isFinite(height),
    );
    if (coordinates.length < 2) return null;

    const step = Math.ceil(coordinates.length / MAX_POINTS);
    const heights = coordinates
      .filter((_, i) => i % step === 0 || i === coordinates.length - 1)
      .map(([, , height]) => height);
    const min = Math.min(...heights);
    const max = Math.max(...heights);
    if (max - min < 1) return null; // brak wysokości zapisuje się jako zera

    const last = heights.length - 1;
    const labelled = [0, 1, 2, 3].map((part) => Math.round((part * last) / 3));
    const offset = Math.max(0, Math.floor((min - (max - min) * 0.1) / 10) * 10);

    return {
      offset,
      // Biblioteka liczy maksimum od przesunięcia, nie od zera.
      range: Math.ceil((max + (max - min) * 0.1 - offset) / 10) * 10,
      last,
      data: heights.map((value, i) => ({
        value,
        label: labelled.includes(i)
          ? `${((i / last) * Number(trail.length_km)).toFixed(1)} km`
          : "",
      })),
    };
  }, [trail]);

  if (!profile) {
    return <EmptyState icon={ChartArea} title="Brak danych o wysokości" />;
  }

  const textStyle = { color: colors["muted-foreground"], fontSize: 11 };
  const margin = LABEL_WIDTH / 2;

  return (
    <Card className="gap-4 p-4">
      <Heading>Profil wysokości</Heading>
      <View className="overflow-hidden">
        <LineChart
          data={profile.data}
          yAxisOffset={profile.offset}
          maxValue={profile.range}
          noOfSections={4}
          height={180}
          width={width}
          initialSpacing={margin}
          endSpacing={margin}
          spacing={(width - 2 * margin) / profile.last}
          disableScroll
          areaChart
          thickness={2}
          color={colors.primary}
          startFillColor={colors.primary}
          endFillColor={colors.primary}
          startOpacity={0.25}
          endOpacity={0.05}
          hideDataPoints
          xAxisColor={colors.border}
          yAxisColor={colors.border}
          rulesColor={colors.border}
          rulesType="solid"
          yAxisLabelWidth={Y_LABELS}
          yAxisLabelSuffix=" m"
          yAxisTextStyle={textStyle}
          xAxisLabelTextStyle={{
            ...textStyle,
            width: LABEL_WIDTH,
            marginLeft: -margin,
            textAlign: "center",
          }}
        />
      </View>
    </Card>
  );
};

export default Charts;
