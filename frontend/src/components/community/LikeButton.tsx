import { cn } from "cn";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LikeButtonProps {
  liked: boolean;
  count: number;
  disabled?: boolean;
  onClick: () => void;
}

/** Serce z liczbą polubień, takie samo przy wątku i komentarzu. */
const LikeButton = ({ liked, count, disabled, onClick }: LikeButtonProps) => (
  <Button
    variant="ghost"
    size="sm"
    title={liked ? "Cofnij polubienie" : "Lubię to"}
    aria-label={`Lubię to, polubienia: ${count}`}
    aria-pressed={liked}
    disabled={disabled}
    onClick={onClick}
    className="text-muted-foreground tabular-nums"
  >
    <Heart className={cn(liked && "fill-primary text-primary")} />
    {count}
  </Button>
);

export default LikeButton;
