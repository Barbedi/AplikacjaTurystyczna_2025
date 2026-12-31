import { useSearchParams } from "react-router-dom";

/** Numer strony listy trzymany w adresie (?page=2). */
const usePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = Math.max(
    1,
    Number.parseInt(searchParams.get("page") ?? "") || 1,
  );
  const setPage = (next: number) =>
    setSearchParams(next > 1 ? { page: String(next) } : {});

  return [page, setPage] as const;
};

export default usePage;
