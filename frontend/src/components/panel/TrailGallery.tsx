import { useRef, useState } from "react";
import { Camera, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ExtendedTrail } from "@/assets/Data";
import { Button } from "@/components/ui/button";
import { keys } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import filesService from "@/services/files.service";
import trailsService from "@/services/trails.service";
import { formatDate } from "@/utils/format";
import { MAX_PHOTO_BYTES } from "@/utils/photo";
import ConfirmDialog from "./ConfirmDialog";
import EmptyState from "./EmptyState";
import Photo from "./Photo";

// Tyle samo przyjmuje serwer.
const MAX_PHOTOS = 3;

interface TrailGalleryProps {
  trail: ExtendedTrail;
  canEdit: boolean;
}

const TrailGallery = ({ trail, canEdit }: TrailGalleryProps) => {
  const fileInput = useRef<HTMLInputElement>(null);
  const [toDelete, setToDelete] = useState<string | null>(null);
  const photos = trail.photos ?? [];

  const upload = useAction(
    async (file: File) => {
      const { data } = await filesService.uploadTrailImage(file);
      return trailsService.updateTrailPhotos(trail.id, [
        {
          image_name: data.file.filename,
          created_at: new Date().toISOString(),
        },
      ]);
    },
    {
      success: "Zdjęcie dodane",
      error: "Nie udało się dodać zdjęcia",
      invalidate: [keys.trails],
    },
  );
  const remove = useAction(
    (imageName: string) => trailsService.deleteTrailPhoto(trail.id, imageName),
    {
      success: "Zdjęcie usunięte",
      error: "Nie udało się usunąć zdjęcia",
      invalidate: [keys.trails],
    },
  );

  const handleFile = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > MAX_PHOTO_BYTES) {
      toast.warning("Zdjęcie może mieć najwyżej 5 MB");
      return;
    }
    upload.mutate(file);
  };

  return (
    <div className="space-y-4">
      {photos.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <li
              key={photo.id}
              className="overflow-hidden rounded-xl border bg-card"
            >
              <Photo
                src={filesService.getTrailImgUrl(photo.image_name)}
                alt={`Zdjęcie z trasy ${trail.name}`}
                className="h-52 w-full"
              />
              <div className="flex h-11 items-center justify-between px-3 text-sm text-muted-foreground">
                {formatDate(photo.created_at)}
                {canEdit && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    title="Usuń zdjęcie"
                    aria-label="Usuń zdjęcie"
                    onClick={() => setToDelete(photo.image_name)}
                  >
                    <Trash2 />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={Camera} title="Ta trasa nie ma jeszcze zdjęć" />
      )}
      {canEdit && (
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            disabled={upload.isPending || photos.length >= MAX_PHOTOS}
            onClick={() => fileInput.current?.click()}
          >
            <ImagePlus />
            {upload.isPending ? "Przesyłanie..." : "Dodaj zdjęcie"}
          </Button>
          <span className="text-sm text-muted-foreground tabular-nums">
            {photos.length} z {MAX_PHOTOS}
          </span>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />
        </div>
      )}
      <ConfirmDialog
        open={toDelete !== null}
        onClose={() => setToDelete(null)}
        onConfirm={() => toDelete && remove.mutate(toDelete)}
        title="Usunąć zdjęcie?"
        description="Tego nie da się cofnąć."
        confirmLabel="Usuń zdjęcie"
        destructive
      />
    </div>
  );
};

export default TrailGallery;
