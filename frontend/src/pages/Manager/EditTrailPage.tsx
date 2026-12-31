import { useCallback, useMemo, useState } from "react";
import { MessageSquareText, Pencil } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { ExtendedTrail, Review, RouteTrail } from "@/assets/Data";
import ElevationProfile from "@/components/Manager/ElevationProfile";
import MapTrails from "@/components/Manager/Map/MapTrails";
import EmptyState from "@/components/panel/EmptyState";
import FavouriteButton from "@/components/panel/FavouriteButton";
import PageHeader from "@/components/panel/PageHeader";
import QueryView from "@/components/panel/QueryView";
import { Rating } from "@/components/panel/Rating";
import ReviewDialog from "@/components/panel/ReviewDialog";
import ShareTrailDialog from "@/components/panel/ShareTrailDialog";
import TrailGallery from "@/components/panel/TrailGallery";
import TrailStats from "@/components/panel/TrailStats";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTrail, useTrailReviews } from "@/hooks/queries";
import useAuth from "@/hooks/useAuth";
import { formatDate } from "@/utils/format";

/** Trasa w takiej postaci, jakiej oczekuje wykres wysokości. */
const toRoute = (trail: ExtendedTrail) =>
  ({
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        geometry: {
          type: "LineString",
          coordinates: trail.geometry.coordinates.map(
            ([lng, lat, height = 0]) => [lng, lat, height],
          ),
        },
        properties: { distance: trail.length_km * 1000 },
      },
    ],
  }) as unknown as RouteTrail;

const MapWithProfile = ({ trail }: { trail: ExtendedTrail }) => {
  const [hoverPoint, setHoverPoint] = useState<[number, number] | null>(null);
  const route = useMemo(() => toRoute(trail), [trail]);
  const handleHover = useCallback(
    (lat: number, lng: number) =>
      setHoverPoint(Number.isNaN(lat) ? null : [lat, lng]),
    [],
  );

  return (
    <section className="overflow-hidden rounded-xl border bg-card">
      <div className="h-96">
        <MapTrails
          trail={trail}
          trailPoints={trail.points}
          hoverPoint={hoverPoint}
        />
      </div>
      <div className="p-5 pb-1">
        <h2 className="mb-3 font-lora text-lg font-semibold">
          Profil wysokości
        </h2>
        <ElevationProfile route={route} onHoverPoint={handleHover} themed />
      </div>
    </section>
  );
};

const average = (reviews: Review[]) =>
  (
    reviews.reduce((sum, { rating = 0 }) => sum + rating, 0) / reviews.length
  ).toLocaleString("pl-PL", { maximumFractionDigits: 1 });

const TrailDetails = ({ trail }: { trail: ExtendedTrail }) => {
  const { user } = useAuth();
  const reviews = useTrailReviews(trail.id);
  const isOwner = user?.id === Number(trail.created_by);
  const canEdit = isOwner || user?.role === "admin";
  const photosCount = trail.photos?.length ?? 0;

  return (
    <div className="space-y-6">
      <PageHeader
        title={trail.name}
        description={`${trail.region}, dodano ${formatDate(trail.created_at)}`}
      >
        <FavouriteButton trailId={trail.id} />
        <ReviewDialog name={trail.name} target={{ trail_id: trail.id }} />
        <ShareTrailDialog trail={trail} />
        {isOwner && (
          <Button asChild>
            <Link to={`/dashboard/edit-route/${trail.id}`}>
              <Pencil /> Edytuj
            </Link>
          </Button>
        )}
      </PageHeader>
      <TrailStats trail={trail} />
      <MapWithProfile trail={trail} />

      {(trail.description || !!trail.features?.length) && (
        <section className="space-y-3">
          <h2 className="font-lora text-xl font-semibold">O trasie</h2>
          {trail.description && (
            <p className="max-w-prose break-words whitespace-pre-line">
              {trail.description}
            </p>
          )}
          {!!trail.features?.length && (
            <ul className="flex flex-wrap gap-2">
              {trail.features.map((feature) => (
                <li key={feature.id}>
                  <Badge variant="secondary">{feature.name}</Badge>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <Tabs defaultValue="photos" className="gap-4">
        <TabsList>
          <TabsTrigger value="photos">Zdjęcia ({photosCount})</TabsTrigger>
          <TabsTrigger value="reviews">
            Opinie ({reviews.data?.length ?? 0})
          </TabsTrigger>
        </TabsList>
        <TabsContent value="photos">
          <TrailGallery trail={trail} canEdit={canEdit} />
        </TabsContent>
        <TabsContent value="reviews">
          <QueryView
            query={reviews}
            empty={
              <EmptyState
                icon={MessageSquareText}
                title="Nikt nie ocenił jeszcze tej trasy"
              />
            }
          >
            {(list) => (
              <div className="space-y-3">
                <p className="text-muted-foreground">
                  Średnia ocena:{" "}
                  <strong className="text-foreground">{average(list)}</strong>{" "}
                  na 5
                </p>
                {list.map((review) => (
                  <article
                    key={review.id}
                    className="rounded-xl border bg-card p-5"
                  >
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                      <span className="font-medium">
                        {review.user_name || "Konto usunięte"}
                      </span>
                      <Rating value={review.rating} />
                      <span className="text-muted-foreground">
                        {review.created_at && formatDate(review.created_at)}
                      </span>
                    </div>
                    <p className="mt-2 max-w-prose break-words whitespace-pre-line">
                      {review.comment}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </QueryView>
        </TabsContent>
      </Tabs>
    </div>
  );
};

const EditTrailPage = () => {
  const id = Number(useParams<{ id: string }>().id);

  return (
    <QueryView query={useTrail(id)}>
      {(trail) => <TrailDetails key={trail.id} trail={trail} />}
    </QueryView>
  );
};

export default EditTrailPage;
