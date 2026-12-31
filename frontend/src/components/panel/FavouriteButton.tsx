import { cn } from "cn";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import useFavourite from "@/hooks/useFavourite";

const FavouriteButton = ({ trailId }: { trailId: number }) => {
  const { isFavourite, toggle, isPending } = useFavourite();
  const active = isFavourite(trailId);
  const label = active ? "Usuń z ulubionych" : "Dodaj do ulubionych";

  return (
    <Button
      variant="ghost"
      size="icon"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={isPending}
      onClick={() => toggle(trailId)}
    >
      <Heart className={cn(active && "fill-red-500 text-red-500")} />
    </Button>
  );
};

export default FavouriteButton;
