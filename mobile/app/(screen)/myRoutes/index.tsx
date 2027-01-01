import { useState } from "react";
import { useRouter } from "expo-router";
import { Route, Trash2 } from "lucide-react-native";
import ConfirmDeleteModal from "@/src/components/ConfirmDeleteModal";
import TrailList from "@/src/components/trail/TrailList";
import { Button } from "@/src/components/ui/Button";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { IconButton } from "@/src/components/ui/IconButton";
import { useDeleteTrail, useMyTrails, useProfile } from "@/src/hooks/queries";
import { Trails } from "@/src/types";

export default function MyRoutesScreen() {
  const router = useRouter();
  const profile = useProfile();
  const trails = useMyTrails();
  const deleteTrail = useDeleteTrail();
  const [toDelete, setToDelete] = useState<Trails | null>(null);

  return (
    <>
      <TrailList
        query={{
          data: trails.data?.data,
          isError: profile.isError || trails.isError,
          // Bez profilu nie wiadomo, czyje trasy pobrać.
          refetch: () => (profile.data ? trails.refetch() : profile.refetch()),
        }}
        renderAction={(trail) => (
          <IconButton
            label={`Usuń trasę ${trail.name}`}
            icon={Trash2}
            onPress={() => setToDelete(trail)}
          />
        )}
        empty={
          <EmptyState
            icon={Route}
            title="Nie masz jeszcze żadnej trasy"
            description="Zaznacz na mapie start i metę, a szlak wyznaczymy za Ciebie."
          >
            <Button
              title="Zaplanuj trasę"
              onPress={() => router.push("/(screen)/map")}
            />
          </EmptyState>
        }
      />
      <ConfirmDeleteModal
        visible={toDelete !== null}
        title="Usunąć trasę?"
        message={`„${toDelete?.name}” zniknie na zawsze. Tej operacji nie można cofnąć.`}
        loading={deleteTrail.isPending}
        onCancel={() => setToDelete(null)}
        onConfirm={() =>
          toDelete &&
          deleteTrail.mutate(toDelete.id, {
            // Także po błędzie, bo okno zasłania komunikat.
            onSettled: () => setToDelete(null),
          })
        }
      />
    </>
  );
}
