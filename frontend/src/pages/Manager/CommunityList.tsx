import { useState } from "react";
import { Users } from "lucide-react";
import { Thread } from "@/assets/Data";
import NewThreadDialog from "@/components/community/NewThreadDialog";
import ThreadCard from "@/components/community/ThreadCard";
import ConfirmDialog from "@/components/panel/ConfirmDialog";
import EmptyState from "@/components/panel/EmptyState";
import PageHeader from "@/components/panel/PageHeader";
import QueryView from "@/components/panel/QueryView";
import { keys, useThreads } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import useAuth from "@/hooks/useAuth";
import communityTrailsService from "@/services/communitytrails.service";

const CommunityList = () => {
  const { user } = useAuth();
  const [toDelete, setToDelete] = useState<Thread | null>(null);
  const remove = useAction(
    (id: number) => communityTrailsService.deleteCommunityTrail(id),
    {
      success: "Wątek usunięty",
      error: "Nie udało się usunąć wątku",
      invalidate: [keys.community, keys.statistics, keys.activities],
    },
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Społeczność"
        description="Zapytaj o szlak albo pochwal się swoją trasą."
      >
        <NewThreadDialog />
      </PageHeader>
      <QueryView
        query={useThreads()}
        empty={
          <EmptyState
            icon={Users}
            title="Nie ma jeszcze żadnych wątków"
            description="Kliknij „Nowy wątek” i zacznij rozmowę."
          />
        }
      >
        {(threads) => (
          <div className="space-y-3">
            {threads.map((thread) => (
              <ThreadCard
                key={thread.shared_id}
                thread={thread}
                onDelete={
                  thread.user_id === user?.id
                    ? () => setToDelete(thread)
                    : undefined
                }
              />
            ))}
          </div>
        )}
      </QueryView>
      <ConfirmDialog
        open={toDelete !== null}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete && remove.mutate(toDelete.shared_id)}
        title="Usunąć wątek?"
        description={`Znikną też jego komentarze i polubienia.${
          toDelete?.trail_id ? " Trasa zostanie w „Moich trasach”." : ""
        }`}
        confirmLabel="Usuń wątek"
        destructive
      />
    </div>
  );
};

export default CommunityList;
