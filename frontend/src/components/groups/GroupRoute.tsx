import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { MousePointerClick } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Group, RoutePoint, RouteType } from "@/assets/Data";
import { PlannerStart } from "@/components/Manager/Map/MapPlanner";
import { PointPosition } from "@/components/Manager/Map/MapPlaces";
import PointList from "@/components/Manager/Map/PointList";
import RouteMap, { insertPoint } from "@/components/Manager/Map/RouteMap";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { keys } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import { useRoute } from "@/hooks/useMapData";
import groupsService from "@/services/groups.service";
import { formatMinutes, timeAgo } from "@/utils/format";
import { getErrorMessage } from "@/utils/getErrorMessage";
import { routeTypeLabels } from "@/utils/labels";
import { summarizeRoute } from "@/utils/routeSummary";

/** Zmiany widoczne tylko u mnie, dopóki ich nie zapiszę. */
interface Draft {
  points: RoutePoint[];
  routeType: RouteType;
  /** Wersja trasy grupy, od której zaczęły się zmiany. */
  version: number;
}

/** Wspólna trasa: mapa, a pod nią liczby i punkty. */
const GroupRoute = ({ group }: { group: Group }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);
  const saved = {
    points: group.route_points,
    routeType: group.route_type,
    version: group.route_version,
  };
  const { points, routeType } = draft ?? saved;
  const isOutdated = !!draft && draft.version !== group.route_version;

  const {
    data: route = null,
    error,
    isFetching,
    dataUpdatedAt,
  } = useRoute(points, routeType);
  const summary = summarizeRoute(route);

  useEffect(() => {
    if (error) {
      toast.warning(getErrorMessage(error, "Nie udało się wyznaczyć trasy"));
    }
  }, [error]);

  const savedRef = useRef(saved);
  useEffect(() => {
    savedRef.current = saved;
  });
  const change = useCallback(
    (update: (current: Draft) => Partial<Draft>) =>
      setDraft((previous) => {
        const current = previous ?? savedRef.current;
        return { ...current, ...update(current) };
      }),
    [],
  );
  const addPoint = useCallback(
    (point: RoutePoint, position: PointPosition) =>
      change((current) => ({
        points: insertPoint(current.points, point, position),
      })),
    [change],
  );
  const removePoint = (index: number) =>
    change((current) => ({
      points: current.points.filter((_, i) => i !== index),
    }));

  const save = useAction(
    async () => {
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
        await queryClient.invalidateQueries({ queryKey: keys.groups });
      }
    },
    {
      success: "Trasa zapisana dla całej grupy",
      error: (status) =>
        status === 409
          ? "Ktoś właśnie zmienił trasę. Wybierz, którą wersję zostawić."
          : "Nie udało się zapisać trasy",
      onSuccess: () => setDraft(null),
    },
  );

  return (
    <section aria-label="Trasa grupy" className="flex min-h-0 flex-col">
      <div className="h-[55svh] lg:h-auto lg:min-h-0 lg:flex-1">
        <RouteMap
          points={points}
          route={route}
          routeKey={dataUpdatedAt}
          onAddPoint={addPoint}
          onRemovePoint={removePoint}
        />
      </div>
      <div className="space-y-3 border-t bg-card p-4 lg:max-h-[45%] lg:overflow-y-auto">
        {isOutdated && (
          <p
            role="alert"
            className="rounded-lg bg-secondary p-3 text-sm text-secondary-foreground"
          >
            {group.route_updated_by ?? "Ktoś"}: nowa wersja trasy. Możesz ją
            wczytać albo zastąpić swoją.
          </p>
        )}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <Select
            value={routeType}
            onValueChange={(value) =>
              change(() => ({ routeType: value as RouteType }))
            }
          >
            <SelectTrigger aria-label="Typ trasy">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(routeTypeLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {summary && (
            <p
              aria-busy={isFetching}
              className="flex flex-wrap gap-x-4 font-medium tabular-nums"
            >
              <span>{summary.distanceKm} km</span>
              <span>{formatMinutes(summary.hours * 60)}</span>
              <span>↑ {summary.gain} m</span>
              <span>↓ {summary.loss} m</span>
            </p>
          )}
          <div className="ml-auto flex flex-wrap gap-2">
            {draft ? (
              <>
                <Button
                  variant="outline"
                  disabled={save.isPending}
                  onClick={() => setDraft(null)}
                >
                  {isOutdated ? "Wczytaj nową" : "Cofnij zmiany"}
                </Button>
                <Button
                  disabled={save.isPending || (points.length > 1 && !!error)}
                  onClick={() => save.mutate()}
                >
                  {isOutdated ? "Zapisz moją wersję" : "Zapisz dla grupy"}
                </Button>
              </>
            ) : (
              points.length > 1 && (
                <Button
                  variant="outline"
                  onClick={() =>
                    navigate("/dashboard/plan-route", {
                      state: { points, routeType } satisfies PlannerStart,
                    })
                  }
                >
                  Dodaj do moich tras
                </Button>
              )
            )}
          </div>
        </div>
        {points.length < 2 && (
          <p className="flex gap-3 text-sm text-muted-foreground">
            <MousePointerClick className="size-5 shrink-0" aria-hidden />
            {points.length === 0
              ? "Kliknij na mapie miejsce startu, potem metę. Możesz też wybrać szczyt lub schronisko."
              : "Start gotowy. Teraz kliknij metę."}
          </p>
        )}
        {points.length > 0 && (
          <PointList points={points} onRemove={removePoint} />
        )}
        {!draft && group.route_updated_at && (
          <p className="text-sm text-muted-foreground">
            Ostatnia zmiana: {group.route_updated_by ?? "konto usunięte"},{" "}
            {timeAgo(group.route_updated_at)}
          </p>
        )}
      </div>
    </section>
  );
};

export default GroupRoute;
