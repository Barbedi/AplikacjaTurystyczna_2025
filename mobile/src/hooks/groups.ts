import { useCallback, useState } from "react";
import { AppState } from "react-native";
import { useMutation, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useFocusEffect } from "expo-router";
import { queryClient } from "../config/queryClient";
import groupsService from "../services/groups.service";
import { Group, RoutePoint, RouteType } from "../types";
import { toast } from "../utils/toast";

const REFRESH_EVERY = 5000;

export const errorStatus = (error: unknown) =>
  isAxiosError(error) ? error.response?.status : undefined;

const reloadGroups = () =>
  queryClient.invalidateQueries({ queryKey: ["groups"] });

const reloadList = () =>
  queryClient.invalidateQueries({ queryKey: ["groups", "list"] });

export const useGroups = () =>
  useQuery({
    queryKey: ["groups", "list"],
    queryFn: async () => (await groupsService.getAll()).data,
  });

/**
 * Grupa odświeżana co kilka sekund, ale tylko gdy widać jej ekran. Przy
 * nagrywaniu trasy aplikacja działa w tle i zużywałaby na to baterię.
 */
export const useGroup = (id: number, messages: number) => {
  const query = useQuery({
    // Bez liczby wiadomości: nieudane wczytanie starszych nie zamyka ekranu.
    queryKey: ["groups", "detail", id],
    queryFn: async () => (await groupsService.get(id, messages)).data,
  });
  const { refetch } = query;
  // Także z danymi w pamięci: ktoś mógł właśnie usunąć grupę albo tę osobę.
  const isGone = errorStatus(query.error) === 404;

  useFocusEffect(
    useCallback(() => {
      if (isGone) return;
      refetch();
      const timer = setInterval(() => {
        // Przy słabym zasięgu czeka na poprzednią odpowiedź.
        if (AppState.currentState === "active") {
          refetch({ cancelRefetch: false });
        }
      }, REFRESH_EVERY);
      return () => clearInterval(timer);
      // messages: większa liczba od razu dociąga starsze wiadomości.
    }, [isGone, refetch, messages]),
  );

  return { ...query, isGone };
};

/** Zmiana w grupie: trwa, dopóki ekran nie dostanie świeżych danych. */
const useGroupAction = <Input = void>(
  mutationFn: (input: Input) => Promise<unknown>,
  error: string,
) =>
  useMutation({
    mutationFn,
    onSuccess: reloadGroups,
    onError: () => toast.error(error, "Spróbuj ponownie"),
  });

// Błąd pokazuje okno, bo zasłoniłoby zwykły komunikat.
export const useCreateGroup = () =>
  useMutation({
    mutationFn: async (name: string) => (await groupsService.create(name)).data,
    onSuccess: reloadList,
  });

export const useJoinGroup = () =>
  useMutation({
    mutationFn: async (code: string) => (await groupsService.join(code)).data,
    onSuccess: reloadList,
  });

export const useSendMessage = (id: number) =>
  useGroupAction(
    (content: string) => groupsService.addMessage(id, content),
    "Nie udało się wysłać wiadomości",
  );

export const useDeleteMessage = (id: number) =>
  useGroupAction(
    (messageId: number) => groupsService.removeMessage(id, messageId),
    "Nie udało się usunąć wiadomości",
  );

export const markGroupRead = (id: number, messageId: number) =>
  groupsService
    .markRead(id, messageId)
    .then(reloadList)
    .catch(() => {}); // Licznik zniknie przy następnej wiadomości.

export const useAddTask = (id: number) =>
  useGroupAction(
    (content: string) => groupsService.addTask(id, content),
    "Nie udało się dodać punktu",
  );

export const useSetTaskDone = (id: number) =>
  useGroupAction(
    (task: { id: number; done: boolean }) =>
      groupsService.setTaskDone(id, task.id, task.done),
    "Nie udało się zmienić punktu",
  );

export const useDeleteTask = (id: number) =>
  useGroupAction(
    (taskId: number) => groupsService.removeTask(id, taskId),
    "Nie udało się usunąć punktu",
  );

export const useRemoveMember = (id: number) =>
  useGroupAction(
    (userId: number) => groupsService.removeMember(id, userId),
    "Nie udało się usunąć osoby",
  );

/** Wyjście z grupy, a dla osoby, która ją założyła: usunięcie całej. */
export const useLeaveGroup = (group: Group, userId: number | undefined) =>
  useMutation({
    mutationFn: async () => {
      if (group.owner_id === userId) await groupsService.remove(group.id);
      else if (userId) await groupsService.removeMember(group.id, userId);
    },
    // Tylko lista: tej grupy nie da się już pobrać.
    onSuccess: reloadList,
    onError: () => toast.error("Nie udało się", "Spróbuj ponownie"),
  });

/** Zmiany trasy widoczne tylko u mnie, dopóki ich nie zapiszę. */
interface Draft {
  points: RoutePoint[];
  routeType: RouteType;
  /** Wersja trasy grupy, od której zaczęły się zmiany. */
  version: number;
}

export const useGroupRoute = (group: Group) => {
  const [draft, setDraft] = useState<Draft | null>(null);
  const saved: Draft = {
    points: group.route_points,
    routeType: group.route_type,
    version: group.route_version,
  };
  const { points, routeType } = draft ?? saved;
  const change = (update: (current: Draft) => Partial<Draft>) =>
    setDraft((previous) => {
      const current = previous ?? saved;
      return { ...current, ...update(current) };
    });

  const save = useMutation({
    mutationFn: async () => {
      try {
        await groupsService.saveRoute(group.id, {
          points: points.map(({ coordinates, name, type }) => ({
            coordinates,
            name,
            type,
          })),
          route_type: routeType,
          // Przy konflikcie zapis jest świadomą decyzją, więc bierze nową wersję.
          version: group.route_version,
        });
      } finally {
        // Przed wyrzuceniem szkicu, żeby na mapie nie mignęła stara trasa.
        await reloadGroups();
      }
    },
    onSuccess: () => {
      setDraft(null);
      toast.success("Trasa zapisana dla całej grupy");
    },
    onError: (error) =>
      errorStatus(error) === 409
        ? toast.info(
            "Ktoś właśnie zmienił trasę",
            "Wybierz, którą wersję zostawić",
          )
        : toast.error("Nie udało się zapisać trasy", "Spróbuj ponownie"),
  });

  return {
    points,
    routeType,
    isChanged: draft !== null,
    /** Ktoś zapisał inną trasę, odkąd zaczęły się moje zmiany. */
    isOutdated: draft !== null && draft.version !== group.route_version,
    addPoint: (point: RoutePoint) =>
      change((current) => ({ points: [...current.points, point] })),
    removePoint: (index: number) =>
      change((current) => ({
        points: current.points.filter((_, i) => i !== index),
      })),
    clear: () => change(() => ({ points: [] })),
    setRouteType: (type: RouteType) => change(() => ({ routeType: type })),
    discard: () => setDraft(null),
    save: () => save.mutate(),
    isSaving: save.isPending,
  };
};
