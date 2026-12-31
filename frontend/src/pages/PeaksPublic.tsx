import { Camera } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import MapTrails from "@/components/Manager/Map/MapTrails";
import PublicLayout from "@/components/PublicLayout";
import EmptyState from "@/components/panel/EmptyState";
import PageHeader from "@/components/panel/PageHeader";
import Photo from "@/components/panel/Photo";
import QueryView from "@/components/panel/QueryView";
import { Button } from "@/components/ui/button";
import { usePeak, usePeakPhotos } from "@/hooks/queries";
import filesService from "@/services/files.service";
import { formatDate } from "@/utils/format";

const PeakPhotos = ({ id, name }: { id: number; name: string }) => (
  <section className="space-y-3">
    <h2 className="font-lora text-xl font-semibold">Zdjęcia ze szczytu</h2>
    <QueryView
      query={usePeakPhotos(id)}
      empty={
        <EmptyState icon={Camera} title="Ten szczyt nie ma jeszcze zdjęć" />
      }
    >
      {(photos) => (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <li
              key={photo.photo_url}
              className="overflow-hidden rounded-xl border bg-card"
            >
              <Photo
                src={filesService.getPeakImgUrl(photo.photo_url)}
                alt={`Zdjęcie ze szczytu ${name}`}
                className="h-60 w-full"
              />
              <div className="space-y-1 p-4 text-sm">
                <p className="text-muted-foreground">
                  {[photo.user_name?.trim(), formatDate(photo.visited_at)]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {photo.description && <p>{photo.description}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </QueryView>
  </section>
);

const PeaksPublic = () => {
  const id = Number(useParams<{ id: string }>().id);

  return (
    <PublicLayout>
      <QueryView query={usePeak(id)}>
        {(peak) => (
          <div className="space-y-8">
            <PageHeader
              title={peak.name}
              description={[`${peak.elevation} m n.p.m.`, peak.region]
                .filter(Boolean)
                .join(", ")}
            >
              <Button asChild>
                <Link to={`/dashboard/my-peaks/${peak.id}`}>
                  <Camera /> Zapisz zdobycie szczytu
                </Link>
              </Button>
            </PageHeader>
            <div className="h-96">
              <MapTrails hoverPoint={[peak.latitude, peak.longitude]} />
            </div>
            <PeakPhotos id={peak.id} name={peak.name} />
          </div>
        )}
      </QueryView>
    </PublicLayout>
  );
};

export default PeaksPublic;
