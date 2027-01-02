import { View } from "react-native";
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudOff,
  CloudRain,
  CloudSnow,
  CloudSun,
  LucideIcon,
  Moon,
  Sun,
} from "lucide-react-native";
import { Card, Skeleton } from "@/src/components/ui/Card";
import { Heading, Text } from "@/src/components/ui/Text";
import { useWeather } from "@/src/hooks/queries";
import { useTheme } from "@/src/theme";
import { cn } from "@/src/utils/cn";
import { formatTime } from "@/src/utils/format";

// Dwie pierwsze cyfry kodu ikony OpenWeather opisują pogodę.
const icons: Record<string, LucideIcon> = {
  "01": Sun,
  "02": CloudSun,
  "03": Cloud,
  "04": Cloud,
  "09": CloudRain,
  "10": CloudRain,
  "11": CloudLightning,
  "13": CloudSnow,
  "50": CloudFog,
};

const WeatherIcon = ({ code, size }: { code: string; size: number }) => {
  const { colors } = useTheme();
  const Icon = code === "01n" ? Moon : (icons[code.slice(0, 2)] ?? Cloud);
  return <Icon size={size} strokeWidth={1.5} color={colors.primary} />;
};

const Weather = () => {
  const { data, isPending } = useWeather();
  const { colors } = useTheme();

  if (isPending) return <Skeleton className="h-64" />;
  if (!data) {
    return (
      <Card className="flex-row items-center gap-3">
        <CloudOff size={20} color={colors["muted-foreground"]} />
        <Text className="flex-1 text-muted-foreground">
          Pogoda jest chwilowo niedostępna.
        </Text>
      </Card>
    );
  }

  const { current, days } = data;
  return (
    <Card className="gap-4">
      <View>
        <Heading>{current.name}</Heading>
        <View className="mt-2 flex-row items-center gap-4">
          <WeatherIcon code={current.weather[0].icon} size={52} />
          <View className="flex-1">
            <Text className="font-sans-semibold text-4xl">
              {Math.round(current.main.temp)}°
            </Text>
            <Text className="text-sm text-muted-foreground">
              {current.weather[0].description}
            </Text>
          </View>
        </View>
        <Text className="mt-2 text-sm text-muted-foreground">
          Dzień trwa od {formatTime(current.sys.sunrise)} do{" "}
          {formatTime(current.sys.sunset)}
        </Text>
      </View>
      <View>
        {days.map((day, index) => (
          <View
            key={day.dt}
            className={cn(
              "flex-row items-center gap-3 py-2",
              index > 0 && "border-t border-border",
            )}
          >
            <WeatherIcon code={day.weather[0].icon} size={22} />
            <View className="flex-1">
              <Text className="font-sans-medium text-sm capitalize">
                {new Date(day.dt * 1000).toLocaleDateString("pl-PL", {
                  weekday: "long",
                })}
              </Text>
              <Text className="text-sm text-muted-foreground">
                {day.weather[0].description}
              </Text>
            </View>
            <Text className="font-sans-semibold">
              {Math.round(day.main.temp)}°
            </Text>
          </View>
        ))}
      </View>
    </Card>
  );
};

export default Weather;
