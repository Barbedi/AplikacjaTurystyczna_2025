import { Heart } from "lucide-react-native";
import { IconButton } from "@/src/components/ui/IconButton";
import { useFavourites, useToggleFavourite } from "@/src/hooks/queries";

const FavouriteButton = ({ trailId }: { trailId: number }) => {
  const favourites = useFavourites();
  const toggle = useToggleFavourite();
  const active = !!favourites.data?.some(
    ({ trail_id }) => trail_id === trailId,
  );

  return (
    <IconButton
      label={active ? "Usuń z ulubionych" : "Dodaj do ulubionych"}
      icon={Heart}
      color={active ? "destructive" : "muted-foreground"}
      filled={active}
      disabled={!favourites.data || toggle.isPending}
      onPress={() => toggle.mutate({ trailId, add: !active })}
    />
  );
};

export default FavouriteButton;
