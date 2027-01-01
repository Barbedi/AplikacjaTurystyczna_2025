import { useRouter } from "expo-router";
import { Mountain, Plus } from "lucide-react-native";
import PeakList from "@/src/components/peak/PeakList";
import { Button } from "@/src/components/ui/Button";
import { Skeleton } from "@/src/components/ui/Card";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { Screen } from "@/src/components/ui/Screen";
import { useMyPeaks } from "@/src/hooks/queries";
import { useRefresh } from "@/src/hooks/useRefresh";
import { formatDate2 } from "@/src/utils/format";

export default function MyPeaksScreen() {
  const router = useRouter();
  const { data: peaks, isError, refetch } = useMyPeaks();
  const refresh = useRefresh(refetch);

  return (
    <Screen withHeader {...refresh}>
      <Button
        title="Dodaj szczyt"
        icon={Plus}
        onPress={() => router.push("/(screen)/peaks/add")}
      />
      {peaks && peaks.length > 0 && (
        <PeakList
          peaks={peaks.map((peak) => ({
            id: peak.peak_id,
            name: peak.peak_name,
            detail: [
              peak.peak_elevation && `${peak.peak_elevation} m`,
              peak.last_visited && formatDate2(peak.last_visited),
            ]
              .filter(Boolean)
              .join(" · "),
            visited: true,
            verified: peak.verified,
          }))}
        />
      )}
      {peaks?.length === 0 && (
        <EmptyState
          icon={Mountain}
          title="Nie masz jeszcze zdobytych szczytów"
          description="Dodaj pierwszy szczyt, na który udało Ci się wejść."
        />
      )}
      {!peaks &&
        (isError ? (
          <ErrorState
            title="Nie udało się wczytać szczytów"
            onRetry={refetch}
          />
        ) : (
          <Skeleton className="h-80" />
        ))}
    </Screen>
  );
}
