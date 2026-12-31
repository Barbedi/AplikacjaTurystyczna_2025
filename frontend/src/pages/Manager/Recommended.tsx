import { Compass, UserRoundPen } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "@/components/panel/EmptyState";
import FavouriteButton from "@/components/panel/FavouriteButton";
import PageHeader from "@/components/panel/PageHeader";
import PagePagination from "@/components/panel/PagePagination";
import QueryView from "@/components/panel/QueryView";
import TrailCard from "@/components/panel/TrailCard";
import { Button } from "@/components/ui/button";
import { usePublicTrails } from "@/hooks/queries";
import useAuth from "@/hooks/useAuth";
import usePage from "@/hooks/usePage";
import {
  difficultyLabels,
  experienceMap,
  fitnessMap,
  getAllowedTrailLevels,
  mapDifficultyToNumber,
} from "@/utils/proposeTrail";

const TRAILS_PER_PAGE = 6;

const Recommended = () => {
  const { user } = useAuth();
  const [page, setPage] = usePage();
  const levels =
    user?.level_of_experience && user.fitness_level
      ? getAllowedTrailLevels(
          experienceMap[user.level_of_experience],
          fitnessMap[user.fitness_level],
        )
      : null;
  const query = usePublicTrails(levels !== null);

  if (!levels) {
    return (
      <div className="space-y-6">
        <PageHeader title="Proponowane trasy" />
        <EmptyState
          icon={UserRoundPen}
          title="Uzupełnij profil, a dobierzemy trasy"
          description="Potrzebujemy Twojego doświadczenia w górach i aktywności fizycznej."
        >
          <Button asChild>
            <Link to="/dashboard/my-profile">Uzupełnij profil</Link>
          </Button>
        </EmptyState>
      </div>
    );
  }

  const [min, max] = levels;
  return (
    <div className="space-y-6">
      <PageHeader
        title="Proponowane trasy"
        description={`Poziom trudności dla Ciebie: od „${difficultyLabels[min].toLowerCase()}” do „${difficultyLabels[max].toLowerCase()}”.`}
      />
      <QueryView query={query}>
        {(all) => {
          const trails = all.filter(({ difficulty }) => {
            const level = mapDifficultyToNumber(difficulty ?? "");
            return level >= min && level <= max;
          });
          const pages = Math.ceil(trails.length / TRAILS_PER_PAGE);
          const current = Math.min(page, Math.max(1, pages));

          return trails.length === 0 ? (
            <EmptyState
              icon={Compass}
              title="Nie ma jeszcze tras na Twoim poziomie"
              description="Zajrzyj tu później albo zaplanuj własną trasę."
            />
          ) : (
            <div className="space-y-3">
              {trails
                .slice(
                  (current - 1) * TRAILS_PER_PAGE,
                  current * TRAILS_PER_PAGE,
                )
                .map((trail) => (
                  <TrailCard
                    key={trail.id}
                    trail={trail}
                    to={`/dashboard/recommended/${trail.id}`}
                    actions={<FavouriteButton trailId={trail.id} />}
                  />
                ))}
              <PagePagination page={current} pages={pages} onChange={setPage} />
            </div>
          );
        }}
      </QueryView>
    </div>
  );
};

export default Recommended;
