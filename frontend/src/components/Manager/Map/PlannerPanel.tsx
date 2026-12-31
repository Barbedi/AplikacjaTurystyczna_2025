import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "cn";
import { ChevronDown, MousePointerClick, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Region,
  RoutePoint,
  RouteTrail,
  RouteType,
  Trails,
} from "@/assets/Data";
import DifficultyBadge from "@/components/panel/DifficultyBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { keys, useFeatures } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import useAuth from "@/hooks/useAuth";
import featuresListService from "@/services/featuresList.service";
import trailsService from "@/services/trails.service";
import { calculateDifficulty } from "@/utils/calculateDifficulty";
import { calculateElevationGainAndLoss } from "@/utils/elevation";
import { formatMinutes } from "@/utils/format";
import { routeTypeLabels } from "@/utils/labels";
import { timeForWalkHours } from "@/utils/timeforWalk";
import ElevationProfile from "../ElevationProfile";

const regions: Region[] = ["Tatry", "Beskid Sądecki"];

interface PlannerPanelProps {
  trail?: Trails;
  points: RoutePoint[];
  isRouteChanged: boolean;
  route: RouteTrail | null;
  isRouteLoading: boolean;
  routeType: RouteType;
  onRouteTypeChange: (type: RouteType) => void;
  onRemovePoint: (index: number) => void;
  onClear: () => void;
  onHoverPoint: (lat: number, lng: number) => void;
}

/** Długość, czas i podejścia policzone z wyznaczonej trasy. */
const summarize = (route: RouteTrail | null) => {
  const feature = route?.features?.[0];
  if (!feature?.geometry?.coordinates?.length) return null;

  const raw = feature.geometry.coordinates as unknown;
  const coordinates = (
    Array.isArray((raw as number[][][])[0][0]) ? (raw as number[][][])[0] : raw
  ) as number[][];
  const heights = coordinates
    .map(([, , height]) => height)
    .filter((height) => typeof height === "number" && !Number.isNaN(height));
  const range = heights.length
    ? heights.reduce((a, b) => Math.max(a, b)) -
      heights.reduce((a, b) => Math.min(a, b))
    : 0;
  const distanceKm = Number((feature.properties.distance / 1000).toFixed(2));
  const { gain, loss } = calculateElevationGainAndLoss(coordinates);

  return {
    coordinates,
    distanceKm,
    gain: parseInt(gain) || 0,
    loss: parseInt(loss) || 0,
    hours: Number(timeForWalkHours(distanceKm, range / 1000, 3)),
  };
};

const PlannerPanel = ({
  trail,
  points,
  isRouteChanged,
  route,
  isRouteLoading,
  routeType,
  onRouteTypeChange,
  onRemovePoint,
  onClear,
  onHoverPoint,
}: PlannerPanelProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: features = [] } = useFeatures();
  const [isOpen, setIsOpen] = useState(true);
  const [name, setName] = useState(trail?.name ?? "");
  const [description, setDescription] = useState(trail?.description ?? "");
  const [region, setRegion] = useState<Region>(
    (trail?.region as Region) ?? "Tatry",
  );
  const [initialFeatures] = useState(
    () => trail?.features?.map(({ id }) => id) ?? [],
  );
  const [selected, setSelected] = useState(initialFeatures);

  const summary = useMemo(() => summarize(route), [route]);
  const areFeaturesChanged = selected !== initialFeatures;
  // Sama zmiana nazwy nie może zmienić zapisanej wcześniej trudności.
  const difficulty =
    trail?.difficulty && !isRouteChanged && !areFeaturesChanged
      ? trail.difficulty
      : summary &&
        calculateDifficulty(
          summary.distanceKm,
          summary.gain,
          summary.hours,
          selected,
          features,
        );

  const save = useAction(
    async () => {
      const data = {
        name: name.trim() || "Moja trasa",
        description: description.trim(),
        difficulty: difficulty ?? "",
        length_km: summary!.distanceKm,
        elevation_gain: summary!.gain,
        region,
        route_type: routeType,
        geometry: { type: "LineString", coordinates: summary!.coordinates },
        created_by: String(user!.id),
        duration_minutes: Math.round(summary!.hours * 60),
        points: points.map((point, index) => ({
          coordinates: point.coordinates,
          name: point.name,
          point_order: index,
        })),
      } as Parameters<typeof trailsService.createTrail>[0];

      const id: number = trail
        ? (await trailsService.updateTrail(trail.id, data), trail.id)
        : (await trailsService.createTrail(data)).data.data.id;
      if (areFeaturesChanged) {
        try {
          await featuresListService.updateTrailFeatures(id, selected);
        } catch {
          toast.warning("Trasa jest zapisana, ale bez cech szlaku");
        }
      }
      return id;
    },
    {
      success: "Trasa zapisana",
      error: "Nie udało się zapisać trasy",
      invalidate: [keys.favourites, keys.statistics, keys.activities],
      onSuccess: (id) => {
        // Usunięcie, nie odświeżenie: mapa ma od razu dostać nowy przebieg.
        queryClient.removeQueries({ queryKey: keys.trails });
        navigate(`/dashboard/my-routes/${id}`);
      },
    },
  );

  const toggleFeature = (id: number) =>
    setSelected((previous) =>
      previous.includes(id)
        ? previous.filter((featureId) => featureId !== id)
        : [...previous, id],
    );

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save.mutate();
      }}
      className="flex flex-col overflow-hidden border-t bg-card lg:absolute lg:top-4 lg:right-4 lg:max-h-[calc(100%-3rem)] lg:w-96 lg:rounded-xl lg:border lg:shadow-lg"
    >
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <h1 className="font-lora text-2xl font-semibold">
          {trail ? "Edytuj trasę" : "Zaplanuj trasę"}
        </h1>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-expanded={isOpen}
          aria-controls="planner-options"
          onClick={() => setIsOpen(!isOpen)}
          className="max-lg:hidden"
        >
          {isOpen ? "Zwiń" : "Rozwiń"}
          <ChevronDown className={cn(isOpen && "rotate-180")} />
        </Button>
      </div>
      <div
        id="planner-options"
        className={cn(
          "min-h-0 flex-1 space-y-6 overflow-y-auto px-5 pb-5",
          !isOpen && "lg:hidden",
        )}
      >
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-medium">Punkty trasy</h2>
            {points.length > 0 && (
              <Button type="button" variant="ghost" size="sm" onClick={onClear}>
                Wyczyść
              </Button>
            )}
          </div>
          {points.length < 2 && (
            <p className="flex gap-3 rounded-lg bg-secondary p-3 text-sm text-secondary-foreground">
              <MousePointerClick className="size-5 shrink-0" aria-hidden />
              {points.length === 0
                ? "Kliknij na mapie miejsce startu, potem metę. Możesz też wybrać szczyt lub schronisko."
                : "Start gotowy. Teraz kliknij metę."}
            </p>
          )}
          {points.length > 0 && (
            <ol className="max-h-44 overflow-y-auto">
              {points.map((point, index) => (
                <li
                  key={`${index}-${point.coordinates}`}
                  className="flex items-center gap-3 text-sm"
                >
                  <span className="w-5 text-right text-muted-foreground tabular-nums">
                    {index + 1}.
                  </span>
                  <span className="min-w-0 flex-1 truncate">
                    {point.name ??
                      point.coordinates.map((n) => n.toFixed(4)).join(", ")}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Usuń punkt ${index + 1}`}
                    onClick={() => onRemovePoint(index)}
                  >
                    <X />
                  </Button>
                </li>
              ))}
            </ol>
          )}
        </section>

        {summary && (
          <section className="space-y-3" aria-busy={isRouteLoading}>
            <dl className="grid grid-cols-2 gap-3 tabular-nums">
              {[
                ["Długość", `${summary.distanceKm} km`],
                ["Czas przejścia", formatMinutes(summary.hours * 60)],
                ["Podejścia", `${summary.gain} m`],
                ["Zejścia", `${summary.loss} m`],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="text-lg font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <ElevationProfile
              route={route}
              onHoverPoint={onHoverPoint}
              themed
            />
          </section>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2">
            <Label htmlFor="route-type">Typ trasy</Label>
            <Select
              value={routeType}
              onValueChange={(value) => onRouteTypeChange(value as RouteType)}
            >
              <SelectTrigger id="route-type" className="w-full">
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
          </div>
          <div className="space-y-2">
            <Label htmlFor="region">Region</Label>
            <Select
              value={region}
              onValueChange={(value) => setRegion(value as Region)}
            >
              <SelectTrigger id="region" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {regions.map((value) => (
                  <SelectItem key={value} value={value}>
                    {value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="trail-name">Nazwa trasy</Label>
          <Input
            id="trail-name"
            placeholder="Moja trasa"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="trail-description">Opis (nieobowiązkowy)</Label>
          <Textarea
            id="trail-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <fieldset className="space-y-3">
          <legend className="mb-2 flex w-full items-center justify-between font-medium">
            Cechy szlaku
            <DifficultyBadge difficulty={difficulty} />
          </legend>
          <p className="text-sm text-muted-foreground">
            Zaznacz, co czeka po drodze. Od tego zależy poziom trudności.
          </p>
          <div className="flex flex-wrap gap-2">
            {features.map((feature) => (
              <label
                key={feature.id}
                className="relative cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors select-none hover:border-ring has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:ring-2 has-focus-visible:ring-ring"
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={selected.includes(feature.id)}
                  onChange={() => toggleFeature(feature.id)}
                />
                {feature.name}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="flex gap-2 border-t p-4">
        <Button
          type="submit"
          className="flex-1"
          disabled={
            !summary || points.length < 2 || isRouteLoading || save.isPending
          }
        >
          {save.isPending
            ? "Zapisywanie..."
            : isRouteLoading
              ? "Wyznaczanie trasy..."
              : "Zapisz trasę"}
        </Button>
        {trail && (
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate("/dashboard/my-routes")}
          >
            Anuluj
          </Button>
        )}
      </div>
    </form>
  );
};

export default PlannerPanel;
