import { useParams } from "react-router-dom";
import MapPlanner from "@/components/Manager/Map/MapPlanner";
import QueryView from "@/components/panel/QueryView";
import { useTrail } from "@/hooks/queries";

const PlanRoute = () => {
  const { id } = useParams<{ id: string }>();
  const query = useTrail(Number(id ?? 0));

  if (!id) return <MapPlanner key="new" />;
  return (
    <QueryView query={query}>
      {(trail) => <MapPlanner key={trail.id} trail={trail} />}
    </QueryView>
  );
};

export default PlanRoute;
