import { useRouter } from "expo-router";
import { Heart } from "lucide-react-native";
import FavouriteButton from "@/src/components/trail/FavouriteButton";
import TrailList from "@/src/components/trail/TrailList";
import { Button } from "@/src/components/ui/Button";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { useFavouriteTrails } from "@/src/hooks/queries";

export default function FavouritesScreen() {
  const router = useRouter();
  return (
    <TrailList
      query={useFavouriteTrails()}
      renderAction={(trail) => <FavouriteButton trailId={trail.id} />}
      empty={
        <EmptyState
          icon={Heart}
          title="Nie masz jeszcze ulubionych tras"
          description="Dotknij serca przy trasie, żeby ją tu zachować."
        >
          <Button
            title="Zobacz proponowane trasy"
            onPress={() => router.push("/(screen)/proposed")}
          />
        </EmptyState>
      }
    />
  );
}
