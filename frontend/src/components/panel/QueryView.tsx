import { UseQueryResult } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { CloudOff, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import EmptyState from "./EmptyState";

interface QueryViewProps<Data> {
  query: UseQueryResult<Data>;
  /** Co pokazać podczas ładowania; domyślnie trzy szare karty. */
  loading?: React.ReactNode;
  /** Co pokazać, gdy lista jest pusta. */
  empty?: React.ReactNode;
  isEmpty?: (data: Data) => boolean;
  children: (data: Data) => React.ReactNode;
}

const isEmptyList = (data: unknown) =>
  Array.isArray(data)
    ? data.length === 0
    : Array.isArray((data as { data?: unknown })?.data) &&
      (data as { data: unknown[] }).data.length === 0;

/** Ładowanie, błąd, pusta lista i dane: tak samo na każdym ekranie. */
function QueryView<Data>({
  query,
  loading,
  empty,
  isEmpty = isEmptyList,
  children,
}: QueryViewProps<Data>) {
  if (query.data !== undefined) {
    return empty && isEmpty(query.data) ? empty : children(query.data);
  }
  if (isAxiosError(query.error) && query.error.response?.status === 404) {
    return (
      <EmptyState
        icon={SearchX}
        title="Nie znaleziono"
        description="Tej strony już nie ma albo adres jest niepoprawny."
      />
    );
  }
  if (query.isError) {
    return (
      <EmptyState
        icon={CloudOff}
        title="Nie udało się pobrać danych"
        description="Sprawdź połączenie i spróbuj jeszcze raz."
      >
        <Button variant="outline" onClick={() => query.refetch()}>
          Spróbuj ponownie
        </Button>
      </EmptyState>
    );
  }
  return (
    <div role="status" aria-label="Ładowanie">
      {loading ?? (
        <div className="space-y-3">
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
      )}
    </div>
  );
}

export default QueryView;
