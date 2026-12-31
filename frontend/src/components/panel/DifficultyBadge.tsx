import { Badge } from "@/components/ui/badge";
import { mapDifficultyToNumber } from "@/utils/proposeTrail";

const colors: Record<number, string> = {
  1: "border-sky-600/40 bg-sky-500/10 text-sky-800 dark:text-sky-300",
  2: "border-emerald-600/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
  3: "border-amber-600/40 bg-amber-500/10 text-amber-800 dark:text-amber-300",
  4: "border-orange-600/40 bg-orange-500/10 text-orange-800 dark:text-orange-300",
  5: "border-red-600/40 bg-red-500/10 text-red-800 dark:text-red-300",
};

const DifficultyBadge = ({ difficulty }: { difficulty?: string | null }) =>
  difficulty ? (
    <Badge
      variant="outline"
      className={colors[mapDifficultyToNumber(difficulty)]}
    >
      {difficulty}
    </Badge>
  ) : null;

export default DifficultyBadge;
