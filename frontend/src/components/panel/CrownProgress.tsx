import { Link } from "react-router-dom";
import { Progress } from "@/components/ui/progress";

interface CrownProgressProps {
  title: string;
  to: string;
  crown?: { visited: number; all: number; percent: number };
}

const CrownProgress = ({ title, to, crown }: CrownProgressProps) => {
  const { visited = 0, all = 0, percent = 0 } = crown ?? {};

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <Link
          to={to}
          className="font-medium underline-offset-4 hover:underline"
        >
          {title}
        </Link>
        <span className="text-sm whitespace-nowrap text-muted-foreground tabular-nums">
          {visited} z {all}
        </span>
      </div>
      <Progress value={percent} aria-label={`${title}: ${visited} z ${all}`} />
    </div>
  );
};

export default CrownProgress;
