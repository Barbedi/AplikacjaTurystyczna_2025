import { useLocation, useParams } from "react-router-dom";
import MapPlanner, { PlannerStart } from "@/components/Manager/Map/MapPlanner";
import QueryView from "@/components/panel/QueryView";
import { useTrail } from "@/hooks/queries";

const PlanRoute = () => {
  const { id } = useParams<{ id: string }>();
  // Trasa przeniesiona z grupy.
  const start = useLocation().state as PlannerStart | null;
  const query = useTrail(Number(id ?? 0));

  if (!id) return <MapPlanner key="new" start={start ?? undefined} />;
  return (
    <QueryView query={query}>
      {(trail) => <MapPlanner key={trail.id} trail={trail} />}
    </QueryView>
  );
};

export default PlanRoute;
