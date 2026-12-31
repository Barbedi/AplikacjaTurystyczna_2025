import { useState } from "react";
import { MessageSquareText, Trash2 } from "lucide-react";
import { Review } from "@/assets/Data";
import ConfirmDialog from "@/components/panel/ConfirmDialog";
import EmptyState from "@/components/panel/EmptyState";
import PageHeader from "@/components/panel/PageHeader";
import QueryView from "@/components/panel/QueryView";
import { Rating } from "@/components/panel/Rating";
import { Button } from "@/components/ui/button";
import { keys, useMyReviews } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import reviewService from "@/services/review.service";
import { formatDate } from "@/utils/format";

const MyReviews = () => {
  const [toDelete, setToDelete] = useState<Review | null>(null);
  const remove = useAction((id: number) => reviewService.deleteReview(id), {
    success: "Opinia usunięta",
    error: "Nie udało się usunąć opinii",
    invalidate: [keys.reviews],
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Moje opinie"
        description="Oceny tras i szczytów, które zostawiasz innym."
      />
      <QueryView
        query={useMyReviews()}
        empty={
          <EmptyState
            icon={MessageSquareText}
            title="Nie masz jeszcze żadnej opinii"
            description="Otwórz trasę lub szczyt i napisz, jak było."
          />
        }
      >
        {(reviews) => (
          <div className="space-y-3">
            {reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-xl border bg-card p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 className="font-lora text-lg font-semibold break-words">
                      {review.peak_name ?? review.trail_name}
                    </h2>
                    <p className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                      <Rating value={review.rating} />
                      {review.created_at && formatDate(review.created_at)}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    title="Usuń opinię"
                    aria-label="Usuń opinię"
                    onClick={() => setToDelete(review)}
                  >
                    <Trash2 />
                  </Button>
                </div>
                <p className="mt-3 max-w-prose break-words whitespace-pre-line">
                  {review.comment}
                </p>
              </article>
            ))}
          </div>
        )}
      </QueryView>
      <ConfirmDialog
        open={toDelete !== null}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete?.id && remove.mutate(toDelete.id)}
        title="Usunąć opinię?"
        description="Tego nie da się cofnąć."
        confirmLabel="Usuń opinię"
        destructive
      />
    </div>
  );
};

export default MyReviews;
