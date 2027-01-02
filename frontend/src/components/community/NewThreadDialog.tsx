import { useState } from "react";
import { Plus } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { keys, useMyTrails } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import communityTrailsService from "@/services/communitytrails.service";

const NO_TRAIL = "none";

interface TrailSelectProps {
  value: string;
  onChange: (value: string) => void;
}

/** Osobno, żeby trasy pobrały się dopiero po otwarciu okna. */
const TrailSelect = ({ value, onChange }: TrailSelectProps) => {
  const { data: trails } = useMyTrails(1, 200);
  if (!trails?.data.length) return null;

  return (
    <div className="space-y-2">
      <Label htmlFor="thread-trail">Dołącz swoją trasę (opcjonalnie)</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id="thread-trail" className="w-full min-w-0">
          <SelectValue />
        </SelectTrigger>
        <SelectContent position="popper">
          <SelectItem value={NO_TRAIL}>Bez trasy</SelectItem>
          {trails.data.map(({ id, name }) => (
            <SelectItem key={id} value={String(id)}>
              {name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};

const NewThreadDialog = () => {
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState("");
  const [trail, setTrail] = useState(NO_TRAIL);
  const trailId = trail === NO_TRAIL ? undefined : Number(trail);

  const create = useAction(
    () => communityTrailsService.addCommunityTrail(trailId, content.trim()),
    {
      success: trailId ? "Trasa udostępniona" : "Wątek opublikowany",
      error: (status) =>
        status === 409
          ? "Ta trasa jest już udostępniona"
          : "Nie udało się opublikować wątku",
      invalidate: [keys.community, keys.statistics, keys.activities],
      onSuccess: () => {
        setOpen(false);
        setContent("");
        setTrail(NO_TRAIL);
      },
    },
  );

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus /> Nowy wątek
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form
          className="grid min-w-0 gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            create.mutate();
          }}
        >
          <DialogHeader>
            <DialogTitle>Nowy wątek</DialogTitle>
            <DialogDescription>
              Wątek i dołączoną trasę zobaczą wszyscy zalogowani.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="thread-content">Treść</Label>
            <Textarea
              id="thread-content"
              rows={5}
              maxLength={2000}
              placeholder="O co chcesz zapytać albo czym się podzielić?"
              value={content}
              onChange={(event) => setContent(event.target.value)}
              className="max-h-[40vh]"
            />
          </div>
          <TrailSelect value={trail} onChange={setTrail} />
          <DialogFooter>
            <Button
              type="submit"
              disabled={(!content.trim() && !trailId) || create.isPending}
            >
              Opublikuj
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default NewThreadDialog;
