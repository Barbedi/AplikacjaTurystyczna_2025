import { cn } from "cn";
import { BadgeCheck, Circle, CircleCheck, Mountain } from "lucide-react";
import { Link } from "react-router-dom";
import { useCrownPeaks, useMyPeaks } from "@/hooks/queries";
import usePage from "@/hooks/usePage";
import EmptyState from "./EmptyState";
import PageHeader from "./PageHeader";
import PagePagination from "./PagePagination";
import QueryView from "./QueryView";

interface CrownPeakListProps {
  crown: "poland" | "beskid";
  title: string;
}

/** Szczyty korony z zaznaczeniem, które są już zdobyte i potwierdzone. */
const CrownPeakList = ({ crown, title }: CrownPeakListProps) => {
  const [page, setPage] = usePage();
  const { data: mine } = useMyPeaks(1, 200);
  const visited = new Map(mine?.data.map((peak) => [peak.peak_id, peak]));

  return (
    <div className="space-y-6">
      <PageHeader
        title={title}
        description="Twoja wirtualna książeczka górska. Zdjęcie z lokalizacją potwierdza zdobycie szczytu."
      />
      <QueryView
        query={useCrownPeaks(crown, page)}
        empty={
          <EmptyState icon={Mountain} title="Brak szczytów w tej koronie" />
        }
      >
        {({ data, totalPages }) => (
          <>
            <ul className="divide-y overflow-hidden rounded-xl border bg-card">
              {data.map((peak) => {
                const conquered = visited.get(peak.id);
                const [Icon, status, color] = conquered?.verified
                  ? ([BadgeCheck, "Potwierdzony", "text-success"] as const)
                  : conquered
                    ? ([
                        CircleCheck,
                        "Zdobyty, bez potwierdzenia",
                        "text-warning",
                      ] as const)
                    : ([
                        Circle,
                        "Do zdobycia",
                        "text-muted-foreground",
                      ] as const);
                return (
                  <li key={peak.id}>
                    <Link
                      to={`/dashboard/crown-peaks/crown-${crown}/${peak.id}`}
                      className="flex items-center gap-4 px-5 py-4 outline-none hover:bg-accent/60 focus-visible:bg-accent"
                    >
                      <Icon
                        className={cn("size-6 shrink-0", color)}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-lora text-lg font-semibold">
                          {peak.name}
                        </span>
                        <span className="block text-sm text-muted-foreground">
                          {status}
                          {peak.region && ` · ${peak.region}`}
                        </span>
                      </span>
                      <span className="font-semibold whitespace-nowrap tabular-nums">
                        {peak.elevation} m
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <PagePagination page={page} pages={totalPages} onChange={setPage} />
          </>
        )}
      </QueryView>
    </div>
  );
};

export default CrownPeakList;
