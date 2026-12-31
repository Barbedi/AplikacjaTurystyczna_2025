import { useState } from "react";
import { MessageSquarePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { keys } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import useAuth from "@/hooks/useAuth";
import reviewService from "@/services/review.service";
import { RatingInput } from "./Rating";

interface ReviewDialogProps {
  name: string;
  target: { trail_id: number } | { peak_id: number };
}

/** Opinia o trasie albo szczycie. */
const ReviewDialog = ({ name, target }: ReviewDialogProps) => {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const add = useAction(
    () =>
      reviewService.createReview({
        ...target,
        user_id: user!.id,
        rating,
        comment: comment.trim(),
      }),
    {
      success: "Opinia dodana. Znajdziesz ją w „Moich opiniach”.",
      error: "Nie udało się dodać opinii",
      invalidate: [keys.reviews],
      onSuccess: () => {
        setOpen(false);
        setRating(0);
        setComment("");
      },
    },
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <MessageSquarePlus /> Dodaj opinię
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Jak było?</DialogTitle>
          <DialogDescription>{name}</DialogDescription>
        </DialogHeader>
        <RatingInput value={rating} onChange={setRating} />
        <div className="space-y-2">
          <Label htmlFor="review-comment">Komentarz</Label>
          <Textarea
            id="review-comment"
            rows={4}
            maxLength={500}
            placeholder="Warunki na szlaku, widoki, trudniejsze miejsca"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
          />
        </div>
        <DialogFooter>
          <Button
            disabled={rating === 0 || !comment.trim() || add.isPending}
            onClick={() => add.mutate()}
          >
            Dodaj opinię
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ReviewDialog;
