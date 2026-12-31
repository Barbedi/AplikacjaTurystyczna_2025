import { Heart } from "lucide-react";
import { Link, useLocation, useParams } from "react-router-dom";
import PublicLayout from "@/components/PublicLayout";
import FavouriteButton from "@/components/panel/FavouriteButton";
import PageHeader from "@/components/panel/PageHeader";
import QueryView from "@/components/panel/QueryView";
import TrailAbout from "@/components/panel/TrailAbout";
import TrailGallery from "@/components/panel/TrailGallery";
import TrailMap from "@/components/panel/TrailMap";
import TrailStats from "@/components/panel/TrailStats";
import { Button } from "@/components/ui/button";
import { useTrail } from "@/hooks/queries";
import useAuth from "@/hooks/useAuth";

const TrailsPublic = () => {
  const id = Number(useParams<{ id: string }>().id);
  const location = useLocation();
  const { user } = useAuth();

  return (
    <PublicLayout>
      <QueryView query={useTrail(id)}>
        {(trail) => (
          <div key={trail.id} className="space-y-6">
            <PageHeader title={trail.name} description={trail.region}>
              {user ? (
                <FavouriteButton trailId={trail.id} />
              ) : (
                <Button asChild variant="outline">
                  <Link to="/login" state={{ from: location }}>
                    <Heart /> Zaloguj się, aby dodać do ulubionych
                  </Link>
                </Button>
              )}
            </PageHeader>
            <TrailStats trail={trail} />
            <TrailMap trail={trail} />
            <TrailAbout trail={trail} />
            <section className="space-y-3">
              <h2 className="font-lora text-xl font-semibold">Zdjęcia</h2>
              <TrailGallery trail={trail} canEdit={false} />
            </section>
          </div>
        )}
      </QueryView>
    </PublicLayout>
  );
};

export default TrailsPublic;
