import { Compass } from "lucide-react";
import PublicLayout from "@/components/PublicLayout";
import RegionNav from "@/components/RegionNav";
import EmptyState from "@/components/panel/EmptyState";
import PageHeader from "@/components/panel/PageHeader";
import QueryView from "@/components/panel/QueryView";
import TrailCard from "@/components/panel/TrailCard";
import { usePublicTrails } from "@/hooks/queries";

const Discover = () => (
  <PublicLayout>
    <PageHeader
      title="Trasy"
      description="Sprawdzone szlaki z czasem przejścia i profilem wysokości."
    />
    <RegionNav />
    <QueryView
      query={usePublicTrails()}
      empty={
        <EmptyState icon={Compass} title="Nie ma jeszcze publicznych tras" />
      }
    >
      {(trails) => (
        <div className="space-y-3">
          {trails.map((trail) => (
            <TrailCard
              key={trail.id}
              trail={trail}
              to={`/trails/${trail.id}`}
            />
          ))}
        </div>
      )}
    </QueryView>
  </PublicLayout>
);

export default Discover;
