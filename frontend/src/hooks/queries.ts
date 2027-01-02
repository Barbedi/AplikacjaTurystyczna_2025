import { useDeferredValue } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import {
  FavoriteTrails,
  Feature,
  Group,
  GroupListItem,
  Notifications,
  Peaks,
  Review,
  Thread,
  Trails,
  User_Activities,
  UserPeak,
  UserPeakDetails,
} from "@/assets/Data";
import commentSharedService from "@/services/commentShared.service";
import communityTrailsService from "@/services/communitytrails.service";
import favouriteTrailsService from "@/services/favouriteTrails.service";
import featuresListService from "@/services/featuresList.service";
import groupsService from "@/services/groups.service";
import logsService from "@/services/logs.service";
import notificationsService from "@/services/notifications.service";
import peaksService from "@/services/peaks.service";
import reviewService from "@/services/review.service";
import statisticsService from "@/services/statistics.service";
import trailsService from "@/services/trails.service";
import userPeaksService from "@/services/userpeaks.service";
import useAuth from "./useAuth";

/** Początki kluczy; unieważnienie klucza odświeża wszystko, co się nim zaczyna. */
export const keys = {
  trails: ["trails"],
  favourites: ["favourites"],
  pending: ["pending-trails"],
  userPeaks: ["user-peaks"],
  reviews: ["reviews"],
  community: ["community"],
  statistics: ["statistics"],
  activities: ["activities"],
  notifications: ["notifications"],
  groups: ["groups"],
};

export const isNotFound = (error: unknown) =>
  isAxiosError(error) && error.response?.status === 404;

const useUserId = () => useAuth().user?.id ?? 0;

// Trasy
export const useMyTrails = (page = 1, limit?: number) => {
  const userId = useUserId();
  return useQuery({
    queryKey: [...keys.trails, "mine", page, limit],
    queryFn: async () =>
      (await trailsService.getTrailsByUser(String(userId), page, limit)).data,
    enabled: userId > 0,
    placeholderData: keepPreviousData,
  });
};

export const useTrail = (id: number) =>
  useQuery({
    queryKey: [...keys.trails, "detail", id],
    queryFn: async () => (await trailsService.getTrailById(id)).data,
    enabled: id > 0,
  });

export const usePublicTrails = (enabled = true) =>
  useQuery({
    queryKey: [...keys.trails, "public"],
    queryFn: async () => {
      const trails: Trails[] = [];
      for (let page = 1, pages = 1; page <= pages; page++) {
        const { data } = await trailsService.getTrailsByPublic(page, 100);
        trails.push(...data.data);
        pages = data.totalPages;
      }
      return trails;
    },
    enabled,
  });

export const useRegionTrails = (region: string, page: number) =>
  useQuery({
    queryKey: [...keys.trails, "region", region, page],
    queryFn: async () =>
      (await trailsService.gettrailByRegion(region, page)).data,
  });

export const useFavouriteIds = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: [...keys.favourites, "ids"],
    queryFn: async () => {
      const { data } = await favouriteTrailsService.getFavouriteTrails();
      return (data.data as FavoriteTrails[]).map(({ trail_id }) => trail_id);
    },
    enabled: userId > 0,
  });
};

export const useFavouriteTrails = () => {
  const { data: ids } = useFavouriteIds();
  return useQuery({
    queryKey: [...keys.favourites, "trails", ids],
    queryFn: async () => {
      // Trasa usunięta w międzyczasie nie może zablokować całej listy.
      const results = await Promise.allSettled(
        (ids ?? []).map((id) => trailsService.getTrailById(id)),
      );
      return results.flatMap((result) =>
        result.status === "fulfilled" ? [result.value.data] : [],
      );
    },
    enabled: ids !== undefined,
    placeholderData: keepPreviousData,
  });
};

export const usePendingTrails = (enabled = true) =>
  useQuery({
    queryKey: keys.pending,
    queryFn: async () => (await trailsService.getPendingTrails()).data.data,
    enabled,
  });

export const useFeatures = () =>
  useQuery({
    queryKey: ["features"],
    queryFn: async () =>
      (await featuresListService.getAll()).data.data as Feature[],
    staleTime: Infinity,
  });

// Opinie
export const useTrailReviews = (trailId: number) =>
  useQuery({
    queryKey: [...keys.reviews, "trail", trailId],
    queryFn: async () =>
      (await reviewService.getReviewForTrail(trailId)).data.data as Review[],
    enabled: trailId > 0,
  });

export const useMyReviews = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: [...keys.reviews, "mine"],
    queryFn: async () =>
      (await reviewService.getReviewByUserId(userId)).data.data as Review[],
    enabled: userId > 0,
  });
};

// Szczyty
export const useMyPeaks = (page: number, limit: number) => {
  const userId = useUserId();
  return useQuery({
    queryKey: [...keys.userPeaks, "list", page, limit],
    queryFn: async () => {
      const { data } = await userPeaksService.getUserPeaks(userId, page, limit);
      return {
        data: data.data as UserPeak[],
        totalPages: Math.ceil(data.total / data.limit),
      };
    },
    enabled: userId > 0,
    placeholderData: keepPreviousData,
  });
};

export const usePeak = (id: number) =>
  useQuery({
    queryKey: ["peaks", id],
    queryFn: async () =>
      (await peaksService.getById(String(id))).data.data as Peaks,
    enabled: id > 0,
  });

export interface PeakPhoto {
  photo_url: string;
  visited_at: string;
  description?: string | null;
  user_name?: string | null;
}

export const usePeakPhotos = (id: number) =>
  useQuery({
    queryKey: ["peaks", id, "photos"],
    queryFn: async () =>
      (await peaksService.getPeakPhotos(String(id))).data.data as PeakPhoto[],
    enabled: id > 0,
  });

/** Szczyty o podanym początku lub fragmencie nazwy, od dwóch liter. */
export const usePeakSearch = (text: string, enabled = true) => {
  const search = useDeferredValue(text.trim());
  return useQuery({
    queryKey: ["peaks", "search", search],
    queryFn: async () =>
      ((await peaksService.searchPeaks(search)).data.data ?? []) as Peaks[],
    enabled: enabled && search.length >= 2,
  });
};

/** Zdobycie szczytu przez użytkownika albo null, gdy jeszcze go nie zdobył. */
export const useUserPeak = (peakId: number) => {
  const userId = useUserId();
  return useQuery({
    queryKey: [...keys.userPeaks, "detail", peakId],
    queryFn: async (): Promise<UserPeakDetails | null> => {
      try {
        return (await userPeaksService.getUserPeakById(userId, peakId)).data
          .data;
      } catch (error) {
        if (isNotFound(error)) return null;
        throw error;
      }
    },
    enabled: userId > 0 && peakId > 0,
  });
};

export const useCrownPeaks = (crown: "poland" | "beskid", page: number) =>
  useQuery({
    queryKey: ["peaks", "crown", crown, page],
    queryFn: async () => {
      const { data } = await (crown === "poland"
        ? peaksService.getCrownPoland(page)
        : peaksService.getCrownBeskid(page));
      return data as { data: Peaks[]; totalPages: number };
    },
    placeholderData: keepPreviousData,
  });

// Społeczność
export const useThreads = () =>
  useQuery({
    queryKey: [...keys.community, "list"],
    queryFn: async () =>
      (await communityTrailsService.getCommunityTrails()).data as Thread[],
  });

export const useThread = (id: number) =>
  useQuery({
    queryKey: [...keys.community, "detail", id],
    queryFn: async () =>
      (await communityTrailsService.getCommunityTrailDetails(id))
        .data as Thread,
    enabled: id > 0,
  });

export const useComments = (sharedTrailId: number) =>
  useQuery({
    queryKey: [...keys.community, "comments", sharedTrailId],
    queryFn: async () =>
      (await commentSharedService.getCommentsBySharedTrailId(sharedTrailId))
        .data,
    enabled: sharedTrailId > 0,
  });

export const useNotifications = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: keys.notifications,
    queryFn: async () =>
      (await notificationsService.getNotifications()).data as Notifications,
    enabled: userId > 0,
    refetchInterval: 60_000,
  });
};

// Grupy
export const useGroups = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: [...keys.groups, "list"],
    queryFn: async () => (await groupsService.getAll()).data as GroupListItem[],
    enabled: userId > 0,
    refetchInterval: 60_000,
  });
};

/** Odświeża się co kilka sekund, żeby rozmowa i trasa były na bieżąco. */
export const useGroup = (id: number, messages: number) =>
  useQuery({
    queryKey: [...keys.groups, "detail", id, messages],
    queryFn: async () => (await groupsService.get(id, messages)).data as Group,
    enabled: id > 0,
    staleTime: 0,
    // Brak sieci mija, ale do usuniętej grupy nie ma po co wracać.
    refetchInterval: ({ state }) => (isNotFound(state.error) ? false : 5000),
    // Przy wczytywaniu starszych wiadomości zostaje ten sam ekran.
    placeholderData: (previous) => (previous?.id === id ? previous : undefined),
  });

// Konto
export const useStatistics = () => {
  const userId = useUserId();
  return useQuery({
    queryKey: keys.statistics,
    queryFn: () => statisticsService.getStatisticsForUser(userId),
    enabled: userId > 0,
  });
};

export const useActivities = (page: number) => {
  const userId = useUserId();
  return useQuery({
    queryKey: [...keys.activities, page],
    queryFn: async () =>
      (await logsService.getUserActivities(userId, page)).data as {
        data: User_Activities[];
        totalPages: number;
      },
    enabled: userId > 0,
    placeholderData: keepPreviousData,
  });
};
