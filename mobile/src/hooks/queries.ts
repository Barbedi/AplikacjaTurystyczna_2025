import { useDeferredValue } from "react";
import { useQuery } from "@tanstack/react-query";
import { OPENWEATHER_API_KEY, WEATHER_CITY } from "@env";
import { getAuthenticatedUser } from "../config/api";
import peaksService from "../services/peaks.service";
import statisticsService from "../services/statictic.service";
import trailsService from "../services/trails.service";
import usersService from "../services/user.service";
import {
  CurrentWeather,
  ForecastItem,
  Peaks,
  TrailsResponse,
  Users,
} from "../types";

export const useProfile = () =>
  useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { user } = await getAuthenticatedUser();
      const response = await usersService.getByEmail(user.email);
      return response.data.data[0] as Users & { id: number };
    },
  });

export const useStatistics = () => {
  const userId = useProfile().data?.id;
  return useQuery({
    queryKey: ["statistics", userId],
    queryFn: () => statisticsService.getStatisticsForUser(userId!),
    enabled: !!userId,
  });
};

export const useMyTrails = () => {
  const userId = useProfile().data?.id;
  return useQuery({
    queryKey: ["trails", "mine", userId],
    queryFn: async () =>
      (await trailsService.getTrailsByUser(String(userId))).data,
    enabled: !!userId,
  });
};

/** Wszystkie publiczne trasy; backend nie ma wyszukiwarki tras. */
export const usePublicTrails = () =>
  useQuery({
    queryKey: ["trails", "public"],
    queryFn: async () =>
      (await trailsService.getAllPublicTrails()).data as TrailsResponse,
    staleTime: 5 * 60_000,
  });

export const usePeakSearch = (text: string) => {
  const search = useDeferredValue(text.trim());
  return useQuery({
    queryKey: ["peaks", "search", search],
    queryFn: async () =>
      ((await peaksService.searchPeaks(search)).data.data ?? []) as Peaks[],
    enabled: search.length >= 2,
  });
};

async function fetchWeather<T>(kind: "weather" | "forecast"): Promise<T> {
  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/${kind}?q=${encodeURIComponent(WEATHER_CITY ?? "")}&appid=${OPENWEATHER_API_KEY}&units=metric&lang=pl`,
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

export const useWeather = () =>
  useQuery({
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
