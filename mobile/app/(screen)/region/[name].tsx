import { Stack, useLocalSearchParams } from "expo-router";
import { Compass } from "lucide-react-native";
import FavouriteButton from "@/src/components/trail/FavouriteButton";
import TrailList from "@/src/components/trail/TrailList";
import { EmptyState } from "@/src/components/ui/EmptyState";
import { useRegionTrails } from "@/src/hooks/queries";

export default function RegionScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  return (
    <>
      <Stack.Screen options={{ title: name }} />
      <TrailList
        query={useRegionTrails(name)}
        renderAction={(trail) => <FavouriteButton trailId={trail.id} />}
        empty={
          <EmptyState
            icon={Compass}
            title="Nie ma tu jeszcze publicznych tras"
            description="Zajrzyj do innego regionu."
          />
        }
      />
    </>
  );
}
