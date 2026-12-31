import favouriteTrailsService from "@/services/favouriteTrails.service";
import { keys, useFavouriteIds } from "./queries";
import useAction from "./useAction";

/** Dodawanie i usuwanie tras z ulubionych. */
const useFavourite = () => {
  const { data: ids = [] } = useFavouriteIds();
  const { mutate, isPending } = useAction(
    (trailId: number) =>
      ids.includes(trailId)
        ? favouriteTrailsService.removeFavouriteTrail(trailId)
        : favouriteTrailsService.addFavouriteTrail(trailId),
    {
      success: (_, trailId) =>
        ids.includes(trailId)
          ? "Usunięto z ulubionych"
          : "Dodano do ulubionych",
      error: "Nie udało się zmienić ulubionych",
      invalidate: [keys.favourites, keys.activities],
    },
  );

  return {
    isFavourite: (trailId: number) => ids.includes(trailId),
    toggle: mutate,
    isPending,
  };
};

export default useFavourite;
