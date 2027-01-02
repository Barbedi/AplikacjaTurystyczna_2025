import { X } from "lucide-react";
import { RoutePoint } from "@/assets/Data";
import { Button } from "@/components/ui/button";

interface PointListProps {
  points: RoutePoint[];
  onRemove: (index: number) => void;
}

/** Punkty trasy po kolei, każdy z przyciskiem usuwania. */
const PointList = ({ points, onRemove }: PointListProps) => (
  <ol className="max-h-44 overflow-y-auto">
    {points.map((point, index) => (
      <li
        key={`${index}-${point.coordinates}`}
        className="flex items-center gap-3 text-sm"
      >
        <span className="w-5 text-right text-muted-foreground tabular-nums">
          {index + 1}.
        </span>
        <span className="min-w-0 flex-1 truncate">
          {point.name ?? point.coordinates.map((n) => n.toFixed(4)).join(", ")}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Usuń punkt ${index + 1}`}
          onClick={() => onRemove(index)}
        >
          <X />
        </Button>
      </li>
    ))}
  </ol>
);

export default PointList;
