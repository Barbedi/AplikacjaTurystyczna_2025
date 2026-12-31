import { useRef } from "react";
import { BadgeCheck, Camera } from "lucide-react";
import { useParams } from "react-router-dom";
import { toast } from "sonner";
import { Peaks, UserPeakDetails } from "@/assets/Data";
import MapTrails from "@/components/Manager/Map/MapTrails";
import PageHeader from "@/components/panel/PageHeader";
import Photo from "@/components/panel/Photo";
import QueryView from "@/components/panel/QueryView";
import ReviewDialog from "@/components/panel/ReviewDialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { keys, usePeak, useUserPeak } from "@/hooks/queries";
import useAction from "@/hooks/useAction";
import useAuth from "@/hooks/useAuth";
import filesService from "@/services/files.service";
import peaksService from "@/services/peaks.service";
import userPeaksService from "@/services/userpeaks.service";
import { formatDate } from "@/utils/format";
import { MAX_PHOTO_BYTES } from "@/utils/photo";

interface PeakPhotoProps {
  peak: Peaks;
  userPeak: UserPeakDetails | null;
}

const PeakPhoto = ({ peak, userPeak }: PeakPhotoProps) => {
  const { user } = useAuth();
  const fileInput = useRef<HTMLInputElement>(null);
  const upload = useAction(
    async (file: File) => {
      const { filename } = (await filesService.uploadPeakImage(file)).data.file;
      await userPeaksService.updateUserPeakPhoto(user!.id, peak.id, filename);
      const { verified, distance } = (
        await peaksService.verifyPhoto(filename, peak.id)
      ).data as { verified: boolean; distance?: number };
      await userPeaksService.updateUserPeakVerification(
        user!.id,
        peak.id,
        verified,
        distance,
      );
      return { verified, distance };
    },
    {
      error: "Nie udało się dodać zdjęcia",
      invalidate: [keys.userPeaks, keys.statistics, keys.activities],
      onSuccess: ({ verified, distance }) => {
        if (verified) toast.success("Szczyt potwierdzony");
        else if (distance)
          toast.warning(
            `Zdjęcie dodane, ale zrobiono je ${distance} m od szczytu`,
          );
        else toast.warning("Zdjęcie dodane, ale nie ma w nim lokalizacji GPS");
      },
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
    <section className="overflow-hidden rounded-xl border bg-card">
      <Photo
        src={
          userPeak?.photo_url && filesService.getPeakImgUrl(userPeak.photo_url)
        }
        alt={`Twoje zdjęcie ze szczytu ${peak.name}`}
        placeholder="Nie masz tu jeszcze zdjęcia"
        className="h-72 w-full"
      />
      <div className="space-y-3 p-5">
        <Button
          variant={userPeak?.photo_url ? "outline" : "default"}
          disabled={upload.isPending}
          onClick={() => fileInput.current?.click()}
        >
          <Camera />
          {upload.isPending
            ? "Przesyłanie..."
            : userPeak?.photo_url
              ? "Zmień zdjęcie"
              : "Dodaj zdjęcie ze szczytu"}
        </Button>
        <p className="text-sm text-muted-foreground">
          Zdjęcie zrobione na szczycie z włączoną lokalizacją potwierdza jego
          zdobycie.
        </p>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          onChange={handleFile}
          className="hidden"
        />
      </div>
    </section>
  );
};

const PeakDetails = ({ peak }: { peak: Peaks }) => {
  const { data: userPeak = null } = useUserPeak(peak.id);
  const distance = userPeak?.distance_from_peak;

  return (
    <div className="space-y-6">
      <PageHeader
        title={peak.name}
        description={[`${peak.elevation} m n.p.m.`, peak.region]
          .filter(Boolean)
          .join(", ")}
      >
        <ReviewDialog name={peak.name} target={{ peak_id: peak.id }} />
      </PageHeader>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <PeakPhoto peak={peak} userPeak={userPeak} />
        <div className="space-y-6">
          <section className="space-y-3 rounded-xl border bg-card p-5">
            <h2 className="font-lora text-lg font-semibold">Twoje wejście</h2>
            {userPeak ? (
              <>
                <p className="flex flex-wrap items-center gap-2">
                  {userPeak.verified ? (
                    <Badge
                      variant="outline"
                      className="border-success/40 text-success"
                    >
                      <BadgeCheck /> Potwierdzony
                    </Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="border-warning/40 text-warning"
                    >
                      Zdobyty, bez potwierdzenia
                    </Badge>
                  )}
                  <span className="text-sm text-muted-foreground">
                    {formatDate(userPeak.visited_at)}
                  </span>
                </p>
                {distance !== null && distance !== undefined && (
                  <p className="text-sm text-muted-foreground tabular-nums">
                    Zdjęcie zrobiono {distance} m od szczytu.
                  </p>
                )}
                {userPeak.description && (
                  <p className="max-w-prose break-words whitespace-pre-line">
                    {userPeak.description}
                  </p>
                )}
              </>
            ) : (
              <p className="text-muted-foreground">
                Ten szczyt jest jeszcze przed Tobą.
              </p>
            )}
          </section>
          <div className="h-72">
            <MapTrails hoverPoint={[peak.latitude, peak.longitude]} />
          </div>
        </div>
      </div>
    </div>
  );
};

const EditCrownPage = () => {
  const id = Number(useParams<{ id: string }>().id);

  return (
    <QueryView query={usePeak(id)}>
      {(peak) => <PeakDetails key={peak.id} peak={peak} />}
    </QueryView>
  );
};

export default EditCrownPage;
