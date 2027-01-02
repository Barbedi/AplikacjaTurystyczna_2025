import { useState } from "react";
import { View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Save, Trash2 } from "lucide-react-native";
import ConfirmDeleteModal from "@/src/components/ConfirmDeleteModal";
import ActivityRoute from "@/src/components/Route/ActivityRoute";
import SaveTrailModal from "@/src/components/SaveTrailModal";
import { Button } from "@/src/components/ui/Button";
import { Skeleton } from "@/src/components/ui/Card";
import { Screen } from "@/src/components/ui/Screen";
import { Stat } from "@/src/components/ui/Stat";
import { Heading, Text } from "@/src/components/ui/Text";
import { queryClient } from "@/src/config/queryClient";
import { RecordingService } from "@/src/services/recording.service";
import { formatDuration, formatKm, formatSpeed } from "@/src/utils/format";
import { toast } from "@/src/utils/toast";

export default function RecordSummaryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    routeId: string;
    distance: string;
    elevationGain: string;
    duration: string;
  }>();
  const routeId = Number(params.routeId);
  const { data: points } = useQuery({
    queryKey: ["recording", routeId],
    queryFn: RecordingService.history,
    networkMode: "always", // punkty są w telefonie
  });
  const [dialog, setDialog] = useState<"save" | "discard" | null>(null);
  const [busy, setBusy] = useState(false);

  const save = async (name: string) => {
    setDialog(null);
    setBusy(true);
    try {
      if (await RecordingService.rename(routeId, name)) {
        toast.success("Trasa została zapisana");
      } else {
        toast.info(
          "Trasa zapisana w telefonie",
          "Wyślemy ją, gdy wróci zasięg",
        );
      }
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      router.replace("/(screen)/activity");
    } catch (error) {
      console.warn("Nie udało się zapisać trasy:", error);
      toast.error("Nie udało się zapisać trasy", "Spróbuj ponownie");
    } finally {
      setBusy(false);
    }
  };

  const discard = async () => {
    setDialog(null);
    setBusy(true);
    try {
      if (await RecordingService.discard(routeId)) {
        toast.success("Nagranie zostało usunięte");
      } else {
        toast.info("Nagranie odrzucone", "Usuniemy je, gdy wróci zasięg");
      }
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      router.replace("/(dashboard)/home");
    } catch (error) {
      console.warn("Nie udało się usunąć nagrania:", error);
      toast.error("Nie udało się usunąć nagrania", "Spróbuj ponownie");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen withHeader>
      <View className="gap-1">
        <Heading className="text-2xl">Świetna robota!</Heading>
        <Text className="text-muted-foreground">
          Nadaj trasie nazwę. Znajdziesz ją potem w „Moich aktywnościach”.
        </Text>
      </View>

      <View className="flex-row flex-wrap gap-4">
        <Stat label="Dystans" value={formatKm(params.distance)} />
        <Stat label="Czas" value={formatDuration(params.duration)} />
        <Stat
          label="Przewyższenie"
          value={`${Math.round(Number(params.elevationGain))} m`}
        />
        <Stat
          label="Śr. prędkość"
          value={formatSpeed(params.distance, params.duration)}
        />
      </View>

      {points ? (
        <ActivityRoute points={points} distance={Number(params.distance)} />
      ) : (
        <Skeleton className="h-96" />
      )}

      <View className="gap-3">
        <Button
          title="Zapisz trasę"
          icon={Save}
          loading={busy}
          onPress={() => setDialog("save")}
        />
        <Button
          title="Odrzuć trasę"
          icon={Trash2}
          variant="outline"
          disabled={busy}
          onPress={() => setDialog("discard")}
        />
      </View>

      <SaveTrailModal
        visible={dialog === "save"}
        onCancel={() => setDialog(null)}
        onConfirm={save}
      />
      <ConfirmDeleteModal
        visible={dialog === "discard"}
        title="Odrzucić trasę?"
        message="Nagranie zostanie usunięte. Tej operacji nie można cofnąć."
        onCancel={() => setDialog(null)}
        onConfirm={discard}
      />
    </Screen>
  );
}
