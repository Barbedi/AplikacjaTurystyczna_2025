import { Trails } from "@/assets/Data";
import { formatMinutes } from "@/utils/format";
import { routeTypeLabels } from "@/utils/labels";
import DifficultyBadge from "./DifficultyBadge";

/** Najważniejsze liczby trasy w jednym rzędzie. */
const TrailStats = ({ trail }: { trail: Trails }) => (
  <dl className="flex flex-wrap gap-x-10 gap-y-4 tabular-nums">
    {(
      [
        ["Długość", `${trail.length_km} km`],
        ["Czas przejścia", formatMinutes(trail.duration_minutes)],
        ["Suma podejść", `${trail.elevation_gain ?? 0} m`],
        ["Typ trasy", routeTypeLabels[trail.route_type]],
        ["Trudność", <DifficultyBadge difficulty={trail.difficulty} />],
      ] as const
    ).map(([label, value]) => (
      <div key={label}>
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="mt-0.5 text-lg font-semibold">{value || "—"}</dd>
      </div>
    ))}
  </dl>
);

export default TrailStats;
