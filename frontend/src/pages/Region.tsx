import { Compass } from "lucide-react";
import { useParams } from "react-router-dom";
import PublicLayout from "@/components/PublicLayout";
import RegionNav from "@/components/RegionNav";
import EmptyState from "@/components/panel/EmptyState";
import PageHeader from "@/components/panel/PageHeader";
import PagePagination from "@/components/panel/PagePagination";
import QueryView from "@/components/panel/QueryView";
import TrailCard from "@/components/panel/TrailCard";
import { useRegionTrails } from "@/hooks/queries";
import usePage from "@/hooks/usePage";

const RegionPage = () => {
  const { region = "" } = useParams<{ region: string }>();
  const [page, setPage] = usePage();

  return (
    <PublicLayout>
      <PageHeader title={region} description="Trasy w tym regionie." />
      <RegionNav />
      <QueryView
        query={useRegionTrails(region, page)}
        empty={
          <EmptyState
            icon={Compass}
            title="Nie ma jeszcze tras w tym regionie"
            description="Wybierz inny region albo zajrzyj tu później."
          />
        }
      >
        {({ data, totalPages }) => (
          <div className="space-y-3">
            {data.map((trail) => (
              <TrailCard
                key={trail.id}
                trail={trail}
                to={`/trails/${trail.id}`}
              />
            ))}
            <PagePagination page={page} pages={totalPages} onChange={setPage} />
          </div>
        )}
      </QueryView>
    </PublicLayout>
  );
};

export default RegionPage;
