import { useQuery } from "@tanstack/react-query";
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
} from "lucide-react";
import { CurrentWeather, ForecastItem } from "@/assets/Data";
import { Skeleton } from "@/components/ui/skeleton";
import { formatTime } from "@/utils/format";
import { weatherTranslation } from "@/utils/weatherTranslation";

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const CITY = import.meta.env.VITE_WEATHER_CITY;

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

const WeatherIcon = ({
  code,
  className,
}: {
  code: string;
  className: string;
}) => {
  const Icon = code === "01n" ? Moon : (icons[code.slice(0, 2)] ?? Cloud);
  return <Icon className={className} strokeWidth={1.5} aria-hidden />;
};

async function fetchWeather<T>(kind: "weather" | "forecast"): Promise<T> {
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/${kind}?q=${CITY}&appid=${API_KEY}&units=metric&lang=pl`,
  );
  if (!response.ok) throw new Error(`Pogoda: ${response.status}`);
  return response.json();
}

/** Po jednej prognozie na dzień, z godziny najbliższej południa. */
function pickDays(list: ForecastItem[]) {
  const today = new Date().toDateString();
  const days = new Map<string, ForecastItem>();
  const fromNoon = ({ dt }: ForecastItem) =>
    Math.abs(new Date(dt * 1000).getHours() - 12);

  for (const item of list) {
    const day = new Date(item.dt * 1000).toDateString();
    const best = days.get(day);
    if (day !== today && (!best || fromNoon(item) < fromNoon(best))) {
      days.set(day, item);
    }
  }
  return [...days.values()].slice(0, 3);
}

const WeatherCard = () => {
  const { data, isPending } = useQuery({
    queryKey: ["weather"],
    queryFn: async () => {
      const [current, forecast] = await Promise.all([
        fetchWeather<CurrentWeather>("weather"),
        fetchWeather<{ list: ForecastItem[] }>("forecast"),
      ]);
      return { current, days: pickDays(forecast.list) };
    },
    staleTime: 15 * 60_000,
  });

  if (isPending) return <Skeleton className="h-52 rounded-xl" />;
  if (!data) {
    return (
      <div className="flex items-center gap-3 rounded-xl border bg-card p-5 text-muted-foreground">
        <CloudOff className="size-5" aria-hidden />
        Pogoda jest chwilowo niedostępna.
      </div>
    );
  }

  const { current, days } = data;
  return (
    <section
      aria-label={`Pogoda: ${current.name}`}
      className="grid gap-6 rounded-xl border bg-card p-5 sm:grid-cols-2"
    >
      <div>
        <h2 className="font-lora text-lg font-semibold">{current.name}</h2>
        <div className="mt-2 flex items-center gap-4">
          <WeatherIcon
            code={current.weather[0].icon}
            className="size-14 text-primary"
          />
          <p>
            <span className="text-4xl font-semibold tabular-nums">
              {Math.round(current.main.temp)}°
            </span>
            <span className="block text-sm text-muted-foreground">
              {current.weather[0].description}
            </span>
          </p>
        </div>
        <p className="mt-2 text-sm text-muted-foreground tabular-nums">
          Dzień trwa od {formatTime(current.sys.sunrise)} do{" "}
          {formatTime(current.sys.sunset)}
        </p>
      </div>
      <ul className="divide-y self-center">
        {days.map((day) => (
          <li key={day.dt} className="flex items-center gap-3 py-1.5">
            <WeatherIcon
              code={day.weather[0].icon}
              className="size-6 text-primary"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium first-letter:uppercase">
                {new Date(day.dt * 1000).toLocaleDateString("pl-PL", {
                  weekday: "long",
                })}
              </span>
              <span className="block text-sm text-muted-foreground">
                {weatherTranslation[day.weather[0].main] ??
                  day.weather[0].description}
              </span>
            </span>
            <span className="font-semibold tabular-nums">
              {Math.round(day.main.temp)}°
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default WeatherCard;
