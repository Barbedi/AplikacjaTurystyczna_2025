import { useRouter } from "expo-router";
import { Compass, UserRound } from "lucide-react-native";
import {
  difficultyLabels,
  experienceMap,
  fitnessMap,
  getAllowedTrailLevels,
  mapDifficultyToNumber,
} from "@/src/components/propose/proposeTrail";
import FavouriteButton from "@/src/components/trail/FavouriteButton";
import TrailList from "@/src/components/trail/TrailList";
import { Button } from "@/src/components/ui/Button";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { Screen } from "@/src/components/ui/Screen";
import { Text } from "@/src/components/ui/Text";
import { useProfile, usePublicTrails } from "@/src/hooks/queries";

export default function ProposedScreen() {
  const router = useRouter();
  const profile = useProfile();
  const trails = usePublicTrails();
  const openProfile = () => router.push("/(screen)/profile");

  const user = profile.data;
  const experience = experienceMap[user?.level_of_experience ?? ""];
  const fitness = fitnessMap[user?.fitness_level ?? ""];

  if (user && (!experience || !fitness)) {
    return (
      <Screen withHeader>
        <EmptyState
          icon={UserRound}
          title="Uzupełnij swój profil"
          description="Podaj doświadczenie i kondycję, a dobierzemy trasy do Twoich możliwości."
        >
          <Button title="Przejdź do profilu" onPress={openProfile} />
        </EmptyState>
      </Screen>
    );
  }

  const [min, max] = getAllowedTrailLevels(experience, fitness);

  return (
    <TrailList
      query={{
        data:
          user &&
          trails.data?.data.filter(({ difficulty }) => {
            const level = mapDifficultyToNumber(difficulty ?? "");
            return level >= min && level <= max;
          }),
        isError: profile.isError || trails.isError,
        refetch: () => Promise.all([profile.refetch(), trails.refetch()]),
      }}
      header={
        user && (
          <Text className="text-muted-foreground">
            Poziom trudności dobrany do Twojego profilu:{" "}
            <Text className="font-sans-medium">
              {difficultyLabels[min].toLowerCase()} –{" "}
              {difficultyLabels[max].toLowerCase()}
            </Text>
          </Text>
        )
      }
      renderAction={(trail) => <FavouriteButton trailId={trail.id} />}
      empty={
        <EmptyState
          icon={Compass}
          title="Brak tras pasujących do Twojego profilu"
          description="Możesz zmienić doświadczenie i kondycję w profilu."
        >
          <Button
            title="Przejdź do profilu"
            variant="outline"
            onPress={openProfile}
          />
        </EmptyState>
      }
    />
  );
}
