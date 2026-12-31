import { useState } from "react";
import { Share2 } from "lucide-react";
import { Trails } from "@/assets/Data";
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
import communityTrailsService from "@/services/communitytrails.service";

const ShareTrailDialog = ({ trail }: { trail: Trails }) => {
  const [open, setOpen] = useState(false);
  const [description, setDescription] = useState("");
  const share = useAction(
    () =>
      communityTrailsService.addCommunityTrail(trail.id, description.trim()),
    {
      success: "Trasa udostępniona",
      error: (status) =>
        status === 409
          ? "Ta trasa jest już udostępniona"
          : "Nie udało się udostępnić trasy",
      invalidate: [keys.community, keys.statistics, keys.activities],
      onSuccess: () => {
        setOpen(false);
        setDescription("");
      },
    },
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Share2 /> Udostępnij
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Udostępnij „{trail.name}”</DialogTitle>
          <DialogDescription>
            Trasę zobaczą wszyscy zalogowani w zakładce „Społeczność”.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label htmlFor="share-description">Napisz coś o tej trasie</Label>
          <Textarea
            id="share-description"
            rows={4}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>
        <DialogFooter>
          <Button
            disabled={!description.trim() || share.isPending}
            onClick={() => share.mutate()}
          >
            Udostępnij trasę
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ShareTrailDialog;
