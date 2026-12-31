import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  Peaks,
  RoutePoint,
  RouteTrail,
  RouteType,
  Shelters,
} from "../assets/Data";
import http from "../http-common";

// Szczyty i schroniska prawie się nie zmieniają.
const HOUR = 60 * 60_000;

export const usePeaks = () =>
  useQuery({
    queryKey: ["peaks"],
    queryFn: async () =>
      (await http.get<{ data: Peaks[] }>("/peaks")).data.data,
    staleTime: HOUR,
  });

export const useShelters = () =>
  useQuery({
    queryKey: ["shelters"],
    queryFn: async () =>
      (await http.get<{ data: Shelters[] }>("/shelters")).data.data,
    staleTime: HOUR,
  });

/**
 * Trasa przez punkty. Zmiana punktów przerywa poprzednie zapytanie, a do czasu
 * odpowiedzi widać poprzednią trasę (isPlaceholderData).
 */
export const useRoute = (points: RoutePoint[], routeType: RouteType) => {
  const coordinates = points.map(({ coordinates: [lat, lng] }) => ({
    lat,
    lng,
  }));
  const enabled = coordinates.length >= 2;

  return useQuery({
    queryKey: ["route", routeType, coordinates],
    queryFn: async ({ signal }) =>
      (
        await http.post<RouteTrail>(
          "/routing/local",
          { points: coordinates, routeType },
          { signal },
        )
      ).data,
    enabled,
    staleTime: Infinity,
    placeholderData: enabled ? keepPreviousData : undefined,
  });
};
