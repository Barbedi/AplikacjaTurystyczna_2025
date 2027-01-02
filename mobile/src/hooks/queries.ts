import { useDeferredValue } from "react";
import { isAxiosError } from "axios";
import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQueries,
  useQuery,
} from "@tanstack/react-query";
import { OPENWEATHER_API_KEY, WEATHER_CITY } from "@env";
import { api, getAuthenticatedUser } from "../config/api";
import { queryClient } from "../config/queryClient";
import likeTrailService from "../services/LikeTrail.service";
import commentSharedService from "../services/commentShared.service";
import communitytrailsService from "../services/communitytrails.service";
import featuresListService from "../services/featuresList.service";
import favouriteTrailsService from "../services/favouriteTrails.service";
import notificationsService from "../services/notifications.service";
import peaksService from "../services/peaks.service";
import reviewService from "../services/review.service";
import statisticsService from "../services/statictic.service";
import { TrackingService } from "../services/tracking.service";
import trackingRecordingService from "../services/trackingRecording.service";
import trailsService from "../services/trails.service";
import usersService from "../services/user.service";
import userpeaksService from "../services/userpeaks.service";
import {
  Activity,
  ActivityDetails,
  CommentShared,
  CurrentWeather,
  FavoriteTrails,
  ForecastItem,
  Notifications,
  Peaks,
  Place,
  Review,
  RoutePoint,
  RouteTrail,
  RouteType,
  Shelters,
  Thread,
  Trails,
  TrailsResponse,
  UserPeak,
  Users,
} from "../types";
import { toast } from "../utils/toast";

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

export const useDeleteTrail = () =>
  useMutation({
    mutationFn: (trailId: number) => trailsService.deleteTrail(trailId),
    onSuccess: () => {
      toast.success("Trasa została usunięta");
      queryClient.invalidateQueries({ queryKey: ["statistics"] });
      queryClient.invalidateQueries({ queryKey: ["favourites"] });
      return queryClient.invalidateQueries({ queryKey: ["trails"] });
    },
    onError: () =>
      toast.error("Nie udało się usunąć trasy", "Spróbuj ponownie"),
  });

export const trailQuery = (trailId: number) =>
  queryOptions({
    queryKey: ["trails", "details", trailId],
    queryFn: async () => (await trailsService.getTrailById(trailId)).data,
  });

export const useTrail = (trailId: number) => useQuery(trailQuery(trailId));

export const useRegionTrails = (region: string) =>
  useQuery({
    queryKey: ["trails", "region", region],
    queryFn: async () =>
      (await trailsService.gettrailByRegionAll(region)).data.data,
  });

export const useFavourites = () =>
  useQuery({
    queryKey: ["favourites"],
    queryFn: async () =>
      (await favouriteTrailsService.getFavouriteTrails()).data
        .data as FavoriteTrails[],
  });

/** Backend zwraca same id ulubionych, więc trasy pobieramy po jednej. */
export const useFavouriteTrails = () => {
  const favourites = useFavourites();
  const trails = useQueries({
    queries: (favourites.data ?? []).map(({ trail_id }) =>
      trailQuery(trail_id),
    ),
  });
  const ready = favourites.isSuccess && trails.every(({ data }) => data);
  return {
    data: ready ? trails.flatMap(({ data }) => data ?? []) : undefined,
    isError: favourites.isError || trails.some(({ isError }) => isError),
    refetch: () =>
      Promise.all([
        favourites.refetch(),
        ...trails.map(({ refetch }) => refetch()),
      ]),
  };
};

export const useToggleFavourite = () =>
  useMutation({
    mutationFn: ({ trailId, add }: { trailId: number; add: boolean }) =>
      add
        ? favouriteTrailsService.addFavouriteTrail(trailId)
        : favouriteTrailsService.removeFavouriteTrail(trailId),
    onSuccess: (_, { add }) => {
      toast.success(add ? "Dodano do ulubionych" : "Usunięto z ulubionych");
      return queryClient.invalidateQueries({ queryKey: ["favourites"] });
    },
    onError: () =>
      toast.error("Nie udało się zmienić ulubionych", "Spróbuj ponownie"),
  });

/** Wszystkie publiczne trasy; backend nie ma wyszukiwarki tras. */
export const usePublicTrails = () =>
  useQuery({
    queryKey: ["trails", "public"],
    queryFn: async () =>
      (await trailsService.getAllPublicTrails()).data as TrailsResponse,
    staleTime: 5 * 60_000,
  });

export const useActivities = () => {
  const profile = useProfile();
  const userId = profile.data?.id;
  const activities = useQuery({
    queryKey: ["activities", "mine", userId],
    queryFn: async () =>
      (await trackingRecordingService.getRoutesByUser(userId!)).data
        .data as Activity[],
    enabled: !!userId,
  });
  return {
    data: activities.data,
    isError: profile.isError || activities.isError,
    refetch: () => (userId ? activities.refetch() : profile.refetch()),
  };
};

export const useActivity = (activityId: number) =>
  useQuery({
    queryKey: ["activities", "details", activityId],
    queryFn: async () =>
      (await trackingRecordingService.getRouteById(activityId)).data
        .data as ActivityDetails,
  });

export const useDeleteActivity = () =>
  useMutation({
    mutationFn: TrackingService.deleteRoute,
    onSuccess: () => {
      toast.success("Aktywność została usunięta");
      return queryClient.invalidateQueries({ queryKey: ["activities"] });
    },
    onError: () =>
      toast.error("Nie udało się usunąć aktywności", "Spróbuj ponownie"),
  });

export const useThreads = () =>
  useQuery({
    queryKey: ["community", "list"],
    queryFn: async () =>
      (await communitytrailsService.getCommunityTrails()).data as Thread[],
  });

export const useThread = (id: number) =>
  useQuery({
    queryKey: ["community", "details", id],
    queryFn: async () =>
      (await communitytrailsService.getCommunityTrailDetails(id))
        .data as Thread,
  });

const reloadThreads = () =>
  queryClient.invalidateQueries({ queryKey: ["community"] });

export const useCreateThread = () =>
  useMutation({
    mutationFn: ({
      trailId,
      description,
    }: {
      trailId?: number;
      description: string;
    }) => communitytrailsService.addCommunityTrail(trailId, description),
    onSuccess: (_, { trailId }) => {
      toast.success(
        trailId ? "Trasa została udostępniona" : "Wątek został opublikowany",
      );
      queryClient.invalidateQueries({ queryKey: ["statistics"] });
      reloadThreads();
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 409) {
        toast.info("Ta trasa jest już udostępniona");
      } else {
        toast.error("Nie udało się opublikować", "Spróbuj ponownie");
      }
    },
  });

export const useDeleteThread = () =>
  useMutation({
    mutationFn: communitytrailsService.deleteCommunityTrail,
    onSuccess: () => {
      toast.success("Wątek został usunięty");
      queryClient.invalidateQueries({ queryKey: ["statistics"] });
      return queryClient.invalidateQueries({ queryKey: ["community", "list"] });
    },
    onError: () =>
      toast.error("Nie udało się usunąć wątku", "Spróbuj ponownie"),
  });

const withLike = <T extends { liked_by_user: boolean; like_count: number }>(
  item: T,
  like: boolean,
): T =>
  item.liked_by_user === like
    ? item
    : {
        ...item,
        liked_by_user: like,
        like_count: item.like_count + (like ? 1 : -1),
      };

const likeFailed = () =>
  toast.error("Nie udało się zmienić polubienia", "Spróbuj ponownie");

const showThreadLike = (id: number, like: boolean) => {
  queryClient.setQueryData<Thread[]>(["community", "list"], (threads) =>
    threads?.map((thread) =>
      thread.shared_id === id ? withLike(thread, like) : thread,
    ),
  );
  queryClient.setQueryData<Thread>(
    ["community", "details", id],
    (thread) => thread && withLike(thread, like),
  );
};

/** Serce zmienia się od razu, a potem i tak pobieramy stan z serwera. */
export const useToggleThreadLike = (id: number) =>
  useMutation({
    mutationFn: (like: boolean) =>
      like ? likeTrailService.likeTrail(id) : likeTrailService.unlikeTrail(id),
    onMutate: async (like) => {
      await queryClient.cancelQueries({ queryKey: ["community"] });
      showThreadLike(id, like);
    },
    onError: (_, like) => {
      showThreadLike(id, !like);
      likeFailed();
    },
    onSettled: reloadThreads,
  });

export const useComments = (threadId: number) =>
  useQuery({
    queryKey: ["community", "comments", threadId],
    queryFn: async () =>
      (await commentSharedService.getCommentsBySharedTrailId(threadId)).data,
  });

export const useToggleCommentLike = (threadId: number) => {
  const queryKey = ["community", "comments", threadId];
  const showLike = (id: number, like: boolean) =>
    queryClient.setQueryData<CommentShared[]>(queryKey, (comments) =>
      comments?.map((comment) =>
        comment.id === id ? withLike(comment, like) : comment,
      ),
    );
  return useMutation({
    mutationFn: ({ id, like }: { id: number; like: boolean }) =>
      like
        ? commentSharedService.likeComment(id)
        : commentSharedService.unlikeComment(id),
    onMutate: async ({ id, like }) => {
      await queryClient.cancelQueries({ queryKey });
      showLike(id, like);
    },
    onError: (_, { id, like }) => {
      showLike(id, !like);
      likeFailed();
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  });
};

export const useAddComment = (threadId: number) =>
  useMutation({
    mutationFn: (comment: { content: string; parent_id?: number }) =>
      commentSharedService.addComment({
        ...comment,
        shared_trail_id: threadId,
      }),
    onSuccess: reloadThreads,
    onError: () =>
      toast.error("Nie udało się dodać komentarza", "Spróbuj ponownie"),
  });

export const useDeleteComment = (threadId: number) =>
  useMutation({
    mutationFn: commentSharedService.deleteComment,
    onSuccess: () => {
      toast.success("Komentarz został usunięty");
      queryClient.invalidateQueries({ queryKey: ["community", "list"] });
      return queryClient.invalidateQueries({
        queryKey: ["community", "comments", threadId],
      });
    },
    onError: () =>
      toast.error("Nie udało się usunąć komentarza", "Spróbuj ponownie"),
  });

const notificationsQuery = queryOptions({
  queryKey: ["notifications"],
  queryFn: async () => (await notificationsService.getNotifications()).data,
});

export const useNotifications = () => useQuery(notificationsQuery);

/** Pobiera świeżą listę i dopiero ją oznacza jako obejrzaną. */
export const viewNotifications = async () => {
  try {
    await queryClient.fetchQuery({ ...notificationsQuery, staleTime: 0 });
    await notificationsService.markSeen();
  } catch {
    return; // Błąd pokazuje ekran, a licznik zniknie przy następnym wejściu.
  }
  // Wyróżnienie nowych zostaje do następnego pobrania listy.
  queryClient.setQueryData<Notifications>(
    notificationsQuery.queryKey,
    (current) => current && { ...current, unread: 0 },
  );
};

export const useMyReviews = () => {
  const profile = useProfile();
  const userId = profile.data?.id;
  const reviews = useQuery({
    queryKey: ["reviews", userId],
    queryFn: async () =>
      (await reviewService.getReviewByUserId(userId!)).data.data as Review[],
    enabled: !!userId,
  });
  return {
    data: reviews.data,
    isError: profile.isError || reviews.isError,
    refetch: () => (userId ? reviews.refetch() : profile.refetch()),
  };
};

export const useDeleteReview = () =>
  useMutation({
    mutationFn: reviewService.deleteReview,
    onSuccess: () => {
      toast.success("Opinia została usunięta");
      return queryClient.invalidateQueries({ queryKey: ["reviews"] });
    },
    onError: () =>
      toast.error("Nie udało się usunąć opinii", "Spróbuj ponownie"),
  });

export const useAllPeaks = () =>
  useQuery({
    queryKey: ["peaks", "all"],
    queryFn: async () => (await peaksService.getAll()).data.data as Peaks[],
    staleTime: 5 * 60_000,
  });

/** Szczyty i schroniska razem, alfabetycznie. */
export const usePlaces = () =>
  useQuery({
    queryKey: ["places"],
    queryFn: async () => {
      const [peaks, shelters] = await Promise.all([
        peaksService.getAll(),
        api.get<{ data: Shelters[] }>("/shelters"),
      ]);
      return [
        ...(peaks.data.data as Peaks[]).map(
          ({ id, name, elevation, region, latitude, longitude }): Place => ({
            kind: "peak",
            id,
            name,
            elevation,
            region,
            latitude,
            longitude,
          }),
        ),
        ...shelters.data.data.map(
          ({
            id,
            name,
            altitude,
            mountain_range,
            latitude,
            longitude,
          }): Place => ({
            kind: "shelter",
            id,
            name,
            elevation: altitude,
            region: mountain_range,
            latitude,
            longitude,
          }),
        ),
      ].sort((a, b) => a.name.localeCompare(b.name, "pl"));
    },
    staleTime: 60 * 60_000,
  });

/** Trasa przez punkty. Do czasu odpowiedzi widać poprzednią. */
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
        await api.post<RouteTrail>(
          "/routing/local",
          { points: coordinates, routeType },
          { signal },
        )
      ).data,
    enabled,
    staleTime: Infinity,
    retry: false,
    placeholderData: enabled ? keepPreviousData : undefined,
  });
};

export const useFeatures = () =>
  useQuery({
    queryKey: ["features"],
    queryFn: async () =>
      (await featuresListService.getAll()).data.data as NonNullable<
        Trails["features"]
      >,
    staleTime: 60 * 60_000,
  });

/** Zapisuje zaplanowaną trasę i zwraca jej numer. */
export const useSavePlan = () =>
  useMutation({
    mutationFn: async ({
      trail,
      featureIds,
    }: {
      trail: Parameters<typeof trailsService.createTrail>[0];
      featureIds: number[];
    }) => {
      const id: number = (await trailsService.createTrail(trail)).data.data.id;
      let withFeatures = true;
      if (featureIds.length > 0) {
        // Trasa już istnieje, więc ponowny zapis zrobiłby jej kopię.
        await featuresListService
          .updateTrailFeatures(id, featureIds)
          .catch(() => (withFeatures = false));
      }
      if (withFeatures) toast.success("Trasa została zapisana");
      else toast.info("Trasa jest zapisana, ale bez cech szlaku");
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["trails"] });
      queryClient.invalidateQueries({ queryKey: ["statistics"] });
    },
    onError: () =>
      toast.error("Nie udało się zapisać trasy", "Spróbuj ponownie"),
  });

export const usePeak = (peakId: number) =>
  useQuery({
    queryKey: ["peaks", "details", peakId],
    queryFn: async () =>
      (await peaksService.getById(String(peakId))).data.data as Peaks,
    enabled: peakId > 0,
  });

/** Zdobyte szczyty, od ostatniego. */
export const useMyPeaks = () => {
  const profile = useProfile();
  const userId = profile.data?.id;
  const peaks = useQuery({
    queryKey: ["peaks", "mine", userId],
    queryFn: async () => {
      const response = await userpeaksService.getUserPeaks(userId!);
      return (response.data.data as UserPeak[]).sort((a, b) =>
        (b.last_visited ?? "").localeCompare(a.last_visited ?? ""),
      );
    },
    enabled: !!userId,
  });
  return {
    data: peaks.data,
    isError: profile.isError || peaks.isError,
    refetch: () => (userId ? peaks.refetch() : profile.refetch()),
  };
};

/** Wejście użytkownika na szczyt albo `null`, gdy jeszcze tam nie był. */
export const usePeakVisit = (peakId: number) => {
  const userId = useProfile().data?.id;
  return useQuery({
    queryKey: ["peaks", "visit", peakId, userId],
    queryFn: async () => {
      try {
        const response = await userpeaksService.getUserPeakById(
          userId!,
          peakId,
        );
        return response.data.data as UserPeak;
      } catch (error) {
        if (isAxiosError(error) && error.response?.status === 404) return null;
        throw error;
      }
    },
    enabled: !!userId,
  });
};

export type CrownName = "polish" | "sadecki";

export const useCrownPeaks = (crown: CrownName) =>
  useQuery({
    queryKey: ["peaks", "crown", crown],
    queryFn: async () => {
      const response =
        crown === "polish"
          ? await peaksService.getCrownPoland(1, true)
          : await peaksService.getCrownBeskid(1, true);
      return response.data.data as Peaks[];
    },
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
