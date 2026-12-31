import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import DifficultyBadge from "@/components/panel/DifficultyBadge";
import ElevationSparkline from "@/components/panel/ElevationSparkline";
import QueryView from "@/components/panel/QueryView";
import { Skeleton } from "@/components/ui/skeleton";
import filesService from "@/services/files.service";
import trailsService from "@/services/trails.service";
import { formatMinutes } from "@/utils/format";

const DEFAULT_PHOTO = "/assets/img/home/trail.webp";

/** Trzy losowe trasy publiczne. */
const RandomTrails = () => {
  const query = useQuery({
    queryKey: ["trails", "random"],
    queryFn: async () => (await trailsService.getRandomTrails(3)).data,
    // Nowe losowanie dopiero przy następnym wejściu na stronę.
    staleTime: Infinity,
    gcTime: 0,
  });

  return (
    <QueryView
      query={query}
      loading={
        <div className="grid gap-6 md:grid-cols-3">
          <Skeleton className="h-112 rounded-xl" />
          <Skeleton className="h-112 rounded-xl" />
          <Skeleton className="h-112 rounded-xl" />
        </div>
      }
      empty={
        <p className="text-muted-foreground">
          Nie ma jeszcze publicznych tras.
        </p>
      }
    >
      {(trails) => (
        <div className="grid gap-6 md:grid-cols-3">
          {trails.map((trail) => (
            <article
              key={trail.id}
              className="relative flex flex-col overflow-hidden rounded-xl border bg-card text-card-foreground transition-colors hover:border-ring"
            >
              <img
                src={
                  trail.main_photo
                    ? filesService.getTrailImgUrl(trail.main_photo)
                    : DEFAULT_PHOTO
                }
                alt=""
                loading="lazy"
                onError={({ currentTarget }) => {
                  currentTarget.onerror = null;
                  currentTarget.src = DEFAULT_PHOTO;
                }}
                className="aspect-3/2 w-full bg-muted object-cover"
              />
              <div className="flex flex-1 flex-col gap-3 p-5">
                <h3 className="font-lora text-xl font-semibold break-words">
                  <Link
                    to={`/trails/${trail.id}`}
                    className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                  >
                    {trail.name}
                  </Link>
                </h3>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground tabular-nums">
                  <DifficultyBadge difficulty={trail.difficulty} />
                  <span>{trail.length_km} km</span>
                  <span>{formatMinutes(trail.duration_minutes)}</span>
                  <span>{trail.region}</span>
                </p>
                {trail.description && (
                  <p className="line-clamp-3">{trail.description}</p>
                )}
                <ElevationSparkline
                  coordinates={trail.geometry?.coordinates}
                  className="mt-auto pt-2"
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </QueryView>
  );
};

export default RandomTrails;
