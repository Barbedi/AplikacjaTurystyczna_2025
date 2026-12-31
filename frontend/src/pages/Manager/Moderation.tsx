import { useState } from "react";
import { Check, ClipboardCheck, X } from "lucide-react";
import { Link } from "react-router-dom";
import { PendingTrail } from "@/assets/Data";
import EmptyState from "@/components/panel/EmptyState";
import PageHeader from "@/components/panel/PageHeader";
import QueryView from "@/components/panel/QueryView";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { keys, usePendingTrails } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import trailsService from "@/services/trails.service";
import { formatDate } from "@/utils/format";

const Moderation = () => {
  const [rejected, setRejected] = useState<PendingTrail | null>(null);
  const [reason, setReason] = useState("");
  const decide = useAction(
    ({ id, rejection }: { id: number; rejection?: string }) =>
      trailsService.decidePublication(id, rejection),
    {
      success: (_, { rejection }) =>
        rejection ? "Zgłoszenie odrzucone" : "Trasa jest już publiczna",
      error: "Nie udało się zapisać decyzji",
      invalidate: [keys.pending, keys.trails],
      onSuccess: () => {
        setRejected(null);
        setReason("");
      },
    },
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Zgłoszone trasy"
        description="Zatwierdzona trasa będzie widoczna dla wszystkich."
      />
      <QueryView
        query={usePendingTrails()}
        empty={
          <EmptyState
            icon={ClipboardCheck}
            title="Żadna trasa nie czeka na zatwierdzenie"
          />
        }
      >
        {(trails) => (
          <div className="space-y-3">
            {trails.map((trail) => (
              <article
                key={trail.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5"
              >
                <div className="min-w-60 flex-1">
                  <h2 className="font-lora text-lg font-semibold break-words">
                    {trail.name}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {[
                      trail.region,
                      `${trail.length_km} km`,
                      trail.difficulty,
                      `autor: ${trail.author_name ?? "nieznany"}`,
                      formatDate(trail.submitted_at),
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                  {trail.description && (
                    <p className="mt-2 max-w-prose break-words">
                      {trail.description}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button asChild variant="ghost">
                    <Link to={`/dashboard/moderation/${trail.id}`}>
                      Szczegóły
                    </Link>
                  </Button>
                  <Button variant="outline" onClick={() => setRejected(trail)}>
                    <X /> Odrzuć
                  </Button>
                  <Button
                    disabled={decide.isPending}
                    onClick={() => decide.mutate({ id: trail.id })}
                  >
                    <Check /> Zatwierdź
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </QueryView>

      <Dialog
        open={rejected !== null}
        onOpenChange={(open) => !open && setRejected(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Odrzucić trasę „{rejected?.name}”?</DialogTitle>
            <DialogDescription>
              Autor zobaczy powód i będzie mógł zgłosić trasę ponownie.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="rejection-reason">Powód</Label>
            <Textarea
              id="rejection-reason"
              value={reason}
              maxLength={500}
              onChange={(event) => setReason(event.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejected(null)}>
              Anuluj
            </Button>
            <Button
              variant="destructive"
              disabled={!reason.trim() || decide.isPending}
              onClick={() =>
                rejected &&
                decide.mutate({ id: rejected.id, rejection: reason.trim() })
              }
            >
              Odrzuć
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Moderation;
