import { cn } from "cn";
import { Star } from "lucide-react";

const stars = [1, 2, 3, 4, 5];

const starClass = (filled: boolean) =>
  filled ? "fill-amber-400 text-amber-500" : "text-muted-foreground/40";

export const Rating = ({ value = 0 }: { value?: number }) => (
  <span
    className="inline-flex gap-0.5"
    role="img"
    aria-label={`Ocena ${value} na 5`}
  >
    {stars.map((star) => (
      <Star key={star} className={cn("size-4", starClass(star <= value))} />
    ))}
  </span>
);

interface RatingInputProps {
  value: number;
  onChange: (value: number) => void;
}

export const RatingInput = ({ value, onChange }: RatingInputProps) => (
  <fieldset className="flex gap-1">
    <legend className="mb-2 text-sm font-medium">Ocena</legend>
    {stars.map((star) => (
      <label
        key={star}
        className="relative cursor-pointer rounded-md p-0.5 has-focus-visible:ring-2 has-focus-visible:ring-ring"
      >
        <input
          type="radio"
          name="rating"
          value={star}
          checked={value === star}
          onChange={() => onChange(star)}
          aria-label={`${star} na 5`}
          className="sr-only"
        />
        <Star className={cn("size-7", starClass(star <= value))} />
      </label>
    ))}
  </fieldset>
);
