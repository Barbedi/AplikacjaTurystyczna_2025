import { useState } from "react";
import { Globe, Lock, MapPlus, Pencil, Route, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Trails } from "@/assets/Data";
import ConfirmDialog from "@/components/panel/ConfirmDialog";
import EmptyState from "@/components/panel/EmptyState";
import PageHeader from "@/components/panel/PageHeader";
import PagePagination from "@/components/panel/PagePagination";
import QueryView from "@/components/panel/QueryView";
import TrailCard from "@/components/panel/TrailCard";
import { Button } from "@/components/ui/button";
import { keys, useMyTrails } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import usePage from "@/hooks/usePage";
import trailsService from "@/services/trails.service";
import { formatDate } from "@/utils/format";

const isVisibleOrPending = (trail: Trails) =>
  !!(trail.is_public || trail.submitted_at);

const PublicationStatus = ({ trail }: { trail: Trails }) => {
  const [text, color] = trail.is_public
    ? ["Publiczna", "text-success"]
    : trail.submitted_at
      ? ["Czeka na zatwierdzenie", "text-warning"]
      : trail.rejection_reason
        ? [`Odrzucona: ${trail.rejection_reason}`, "text-destructive"]
        : ["Prywatna", "text-muted-foreground"];

  return (
    <p className="text-sm text-muted-foreground">
      <span className={color}>{text}</span>
      <span aria-hidden> · </span>
      {formatDate(trail.created_at)}
    </p>
  );
};

const PlanRouteButton = () => (
  <Button asChild>
    <Link to="/dashboard/plan-route">
      <MapPlus /> Zaplanuj trasę
    </Link>
  </Button>
);

const MyRoutes = () => {
  const [page, setPage] = usePage();
  const trails = useMyTrails(page);
  const [toDelete, setToDelete] = useState<Trails | null>(null);
  const [toPublish, setToPublish] = useState<Trails | null>(null);
  const withdraw = !!toPublish && isVisibleOrPending(toPublish);

  const remove = useAction((id: number) => trailsService.deleteTrail(id), {
    success: "Trasa usunięta",
    error: "Nie udało się usunąć trasy",
    invalidate: [
      keys.trails,
      keys.favourites,
      keys.community,
      keys.statistics,
      keys.activities,
    ],
    onSuccess: () => {
      if (trails.data?.data.length === 1 && page > 1) setPage(page - 1);
    },
  });
  const changePublication = useAction(
    (trail: Trails) =>
      isVisibleOrPending(trail)
        ? trailsService.withdrawPublication(trail.id)
        : trailsService.submitForPublication(trail.id),
    {
      success: (_, trail) =>
        isVisibleOrPending(trail)
          ? "Trasa jest teraz prywatna"
          : "Trasa czeka na zatwierdzenie",
      error: "Nie udało się zmienić widoczności",
      invalidate: [keys.trails, keys.pending],
    },
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Moje trasy"
        description="Trasy zaplanowane przez Ciebie. Domyślnie widzisz je tylko Ty."
      >
        <PlanRouteButton />
      </PageHeader>
      <QueryView
        query={trails}
        empty={
          <EmptyState
            icon={Route}
            title="Nie masz jeszcze żadnej trasy"
            description="Zaznacz na mapie start i metę, a szlak wyznaczymy za Ciebie."
          >
            <PlanRouteButton />
          </EmptyState>
        }
      >
        {({ data, totalPages }) => (
          <div className="space-y-3">
            {data.map((trail) => {
              const visible = isVisibleOrPending(trail);
              const publicationLabel = visible
                ? "Ustaw jako prywatną"
                : "Opublikuj trasę";
              return (
                <TrailCard
                  key={trail.id}
                  trail={trail}
                  to={`/dashboard/my-routes/${trail.id}`}
                  note={<PublicationStatus trail={trail} />}
                  actions={
                    <>
                      <Button
                        variant="ghost"
                        size="icon"
                        title={publicationLabel}
                        aria-label={publicationLabel}
                        onClick={() => setToPublish(trail)}
                      >
                        {visible ? <Lock /> : <Globe />}
                      </Button>
                      <Button
                        asChild
                        variant="ghost"
                        size="icon"
                        title="Edytuj trasę"
                      >
                        <Link
                          to={`/dashboard/edit-route/${trail.id}`}
                          aria-label="Edytuj trasę"
                        >
                          <Pencil />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        title="Usuń trasę"
                        aria-label="Usuń trasę"
                        onClick={() => setToDelete(trail)}
                      >
                        <Trash2 />
                      </Button>
                    </>
                  }
                />
              );
            })}
            <PagePagination page={page} pages={totalPages} onChange={setPage} />
          </div>
        )}
      </QueryView>

      <ConfirmDialog
        open={toDelete !== null}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete && remove.mutate(toDelete.id)}
        title={`Usunąć trasę „${toDelete?.name}”?`}
        description="Razem z trasą znikną jej zdjęcia i opinie. Tego nie da się cofnąć."
        confirmLabel="Usuń trasę"
        destructive
      />
      <ConfirmDialog
        open={toPublish !== null}
        onClose={() => setToPublish(null)}
        onConfirm={() => toPublish && changePublication.mutate(toPublish)}
        title={withdraw ? "Ustawić jako prywatną?" : "Opublikować trasę?"}
        description={
          withdraw
            ? "Trasa zniknie z publicznej listy, a jej zgłoszenie zostanie wycofane."
            : "Po zatwierdzeniu przez administratora trasę zobaczą wszyscy. Każda późniejsza zmiana trasy wymaga ponownego zatwierdzenia."
        }
        confirmLabel={withdraw ? "Ustaw jako prywatną" : "Zgłoś trasę"}
      />
    </div>
  );
};

export default MyRoutes;
