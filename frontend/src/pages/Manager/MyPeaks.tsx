import { useState } from "react";
import { BadgeCheck, Mountain, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import AddPeakDialog from "@/components/panel/AddPeakDialog";
import EmptyState from "@/components/panel/EmptyState";
import PageHeader from "@/components/panel/PageHeader";
import PagePagination from "@/components/panel/PagePagination";
import Photo from "@/components/panel/Photo";
import QueryView from "@/components/panel/QueryView";
import { Button } from "@/components/ui/button";
import { useMyPeaks } from "@/hooks/queries";
import usePage from "@/hooks/usePage";
import filesService from "@/services/files.service";
import { formatDate } from "@/utils/format";

const MyPeaks = () => {
  const [page, setPage] = usePage();
  const [isAdding, setIsAdding] = useState(false);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Moje szczyty"
        description="Szczyty, które masz już za sobą."
      >
        <Button onClick={() => setIsAdding(true)}>
          <Plus /> Dodaj szczyt
        </Button>
      </PageHeader>
      <QueryView
        query={useMyPeaks(page, 12)}
        empty={
          <EmptyState
            icon={Mountain}
            title="Nie masz jeszcze żadnego szczytu"
            description="Dodaj pierwszy, najlepiej ze zdjęciem."
          />
        }
      >
        {({ data, totalPages }) => (
          <>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.map((peak) => (
                <li
                  key={peak.peak_id}
                  className="relative overflow-hidden rounded-xl border bg-card transition-colors hover:border-ring"
                >
                  <Photo
                    src={
                      peak.photo_url &&
                      filesService.getPeakImgUrl(peak.photo_url)
                    }
                    alt={`Zdjęcie ze szczytu ${peak.peak_name}`}
                    className="h-44 w-full"
                  />
                  <div className="p-4">
                    <h2 className="flex items-start justify-between gap-3 font-lora text-lg font-semibold">
                      <Link
                        to={`/dashboard/my-peaks/${peak.peak_id}`}
                        className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                      >
                        {peak.peak_name}
                      </Link>
                      <span className="font-sans text-base whitespace-nowrap tabular-nums">
                        {peak.peak_elevation} m
                      </span>
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                      {peak.verified && (
                        <BadgeCheck
                          className="size-4 text-success"
                          aria-label="Potwierdzony zdjęciem"
                        />
                      )}
                      {formatDate(peak.last_visited)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <PagePagination page={page} pages={totalPages} onChange={setPage} />
          </>
        )}
      </QueryView>
      {isAdding && <AddPeakDialog onClose={() => setIsAdding(false)} />}
    </div>
  );
};

export default MyPeaks;
