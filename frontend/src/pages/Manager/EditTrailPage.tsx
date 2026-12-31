import { MessageSquareText, Pencil } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { ExtendedTrail, Review } from "@/assets/Data";
import EmptyState from "@/components/panel/EmptyState";
import FavouriteButton from "@/components/panel/FavouriteButton";
import PageHeader from "@/components/panel/PageHeader";
import QueryView from "@/components/panel/QueryView";
import { Rating } from "@/components/panel/Rating";
import ReviewDialog from "@/components/panel/ReviewDialog";
import ShareTrailDialog from "@/components/panel/ShareTrailDialog";
import TrailAbout from "@/components/panel/TrailAbout";
import TrailGallery from "@/components/panel/TrailGallery";
import TrailMap from "@/components/panel/TrailMap";
import TrailStats from "@/components/panel/TrailStats";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTrail, useTrailReviews } from "@/hooks/queries";
import useAuth from "@/hooks/useAuth";
import { formatDate } from "@/utils/format";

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
      <TrailMap trail={trail} />

      <TrailAbout trail={trail} />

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
