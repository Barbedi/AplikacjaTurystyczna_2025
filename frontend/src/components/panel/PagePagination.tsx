import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PagePaginationProps {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}

const PagePagination = ({ page, pages, onChange }: PagePaginationProps) => {
  if (pages <= 1) return null;

  return (
    <nav
      aria-label="Strony listy"
      className="flex items-center justify-center gap-3 pt-2"
    >
      <Button
        variant="outline"
        size="icon"
        aria-label="Poprzednia strona"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft />
      </Button>
      <span className="text-sm text-muted-foreground tabular-nums">
        Strona {page} z {pages}
      </span>
      <Button
        variant="outline"
        size="icon"
        aria-label="Następna strona"
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight />
      </Button>
    </nav>
  );
};

export default PagePagination;
