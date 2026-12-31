import { Link } from "react-router-dom";
import { Trails } from "@/assets/Data";
import { formatMinutes } from "@/utils/format";
import DifficultyBadge from "./DifficultyBadge";
import ElevationSparkline from "./ElevationSparkline";

interface TrailCardProps {
  trail: Trails;
  to: string;
  /** Dodatkowa informacja pod nazwą, np. status publikacji. */
  note?: React.ReactNode;
  /** Przyciski po prawej stronie. */
  actions?: React.ReactNode;
}

/** Trasa na liście: nazwa, liczby i kształt podejść. */
const TrailCard = ({ trail, to, note, actions }: TrailCardProps) => (
  <article className="relative grid gap-4 rounded-xl border bg-card grid-cols-[minmax(0,1fr)_auto] items-center p-5 text-card-foreground transition-colors hover:border-ring md:grid-cols-[minmax(0,1fr)_12rem_auto]">
    <div className="min-w-0 space-y-2 max-md:col-span-2">
      <h2 className="font-lora text-lg font-semibold break-words">
        <Link
          to={to}
          className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
        >
          {trail.name}
        </Link>
      </h2>
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground tabular-nums">
        <DifficultyBadge difficulty={trail.difficulty} />
        <span>{trail.length_km} km</span>
        <span>{formatMinutes(trail.duration_minutes)}</span>
        <span>↑ {trail.elevation_gain ?? 0} m</span>
        <span>{trail.region}</span>
      </p>
      {note}
    </div>
    <ElevationSparkline
      coordinates={trail.geometry?.coordinates}
      className="md:col-start-2"
    />
    {actions && (
      <div className="relative z-10 col-start-2 flex gap-1 md:col-start-3">
        {actions}
      </div>
    )}
  </article>
);

export default TrailCard;
