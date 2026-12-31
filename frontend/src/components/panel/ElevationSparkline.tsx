import { useMemo } from "react";

interface ElevationSparklineProps {
  coordinates?: number[][];
  className?: string;
}

const WIDTH = 100;
const HEIGHT = 32;
const SAMPLES = 60;

/** Mały profil wysokości trasy; płaskie dane (brak wysokości) nic nie rysują. */
const ElevationSparkline = ({
  coordinates,
  className,
}: ElevationSparklineProps) => {
  const profile = useMemo(() => {
    if (!coordinates || coordinates.length < 2) return null;

    let distance = 0;
    const points = coordinates.map(([lng, lat, height = 0], index) => {
      if (index > 0) {
        const [prevLng, prevLat] = coordinates[index - 1];
        distance += Math.hypot(
          (lng - prevLng) * Math.cos((lat * Math.PI) / 180),
          lat - prevLat,
        );
      }
      return { distance, height };
    });
    const heights = points.map(({ height }) => height);
    const min = heights.reduce((a, b) => Math.min(a, b));
    const max = heights.reduce((a, b) => Math.max(a, b));
    if (max - min < 1 || distance === 0) return null;

    const step = Math.max(1, Math.floor(points.length / SAMPLES));
    const line = points
      .filter((_, index) => index % step === 0 || index === points.length - 1)
      .map(
        (point) =>
          `${((point.distance / distance) * WIDTH).toFixed(1)},${(
            HEIGHT -
            2 -
            ((point.height - min) / (max - min)) * (HEIGHT - 4)
          ).toFixed(1)}`,
      )
      .join(" L");
    return { line, min: Math.round(min), max: Math.round(max) };
  }, [coordinates]);

  if (!profile) return null;

  return (
    <figure className={className}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        className="h-10 w-full text-primary"
        role="img"
        aria-label={`Profil wysokości od ${profile.min} do ${profile.max} metrów`}
      >
        <path
          d={`M0,${HEIGHT} L${profile.line} L${WIDTH},${HEIGHT} Z`}
          fill="currentColor"
          opacity={0.14}
        />
        <path
          d={`M${profile.line}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <figcaption className="mt-1 text-center text-xs text-muted-foreground tabular-nums">
        {profile.min}–{profile.max} m n.p.m.
      </figcaption>
    </figure>
  );
};

export default ElevationSparkline;
