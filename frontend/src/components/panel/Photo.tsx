import { useState } from "react";
import { cn } from "cn";
import { ImageOff } from "lucide-react";

interface PhotoProps {
  src?: string | null;
  alt: string;
  className?: string;
  /** Napis, gdy zdjęcia nie ma albo nie da się go wczytać. */
  placeholder?: string;
}

const Photo = ({
  src,
  alt,
  className,
  placeholder = "Brak zdjęcia",
}: PhotoProps) => {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || src === failedSrc) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-2 bg-muted text-sm text-muted-foreground",
          className,
        )}
      >
        <ImageOff className="size-6" strokeWidth={1.5} aria-hidden />
        {placeholder}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className={cn("object-cover", className)}
    />
  );
};

export default Photo;
