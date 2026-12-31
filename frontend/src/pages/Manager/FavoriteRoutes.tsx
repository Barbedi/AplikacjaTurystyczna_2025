import { Compass, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import EmptyState from "@/components/panel/EmptyState";
import FavouriteButton from "@/components/panel/FavouriteButton";
import PageHeader from "@/components/panel/PageHeader";
import QueryView from "@/components/panel/QueryView";
import TrailCard from "@/components/panel/TrailCard";
import { Button } from "@/components/ui/button";
import { useFavouriteTrails } from "@/hooks/queries";

const FavoriteRoutes = () => (
  <div className="space-y-6">
    <PageHeader
      title="Ulubione trasy"
      description="Szlaki odłożone na kolejne wyjścia."
    />
    <QueryView
      query={useFavouriteTrails()}
      empty={
        <EmptyState
          icon={Heart}
          title="Nie masz jeszcze ulubionych tras"
          description="Kliknij serce przy trasie, a znajdziesz ją tutaj."
        >
          <Button asChild variant="outline">
            <Link to="/dashboard/recommended">
              <Compass /> Zobacz proponowane trasy
            </Link>
          </Button>
        </EmptyState>
      }
    >
      {(trails) => (
        <div className="space-y-3">
          {trails.map((trail) => (
            <TrailCard
              key={trail.id}
              trail={trail}
              to={`/dashboard/favorite-routes/${trail.id}`}
              actions={<FavouriteButton trailId={trail.id} />}
            />
          ))}
        </div>
      )}
    </QueryView>
  </div>
);

export default FavoriteRoutes;
