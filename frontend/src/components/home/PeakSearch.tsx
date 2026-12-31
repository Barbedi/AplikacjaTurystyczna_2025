import { useState } from "react";
import { Search, X } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { usePeakSearch } from "@/hooks/queries";
import useAuth from "@/hooks/useAuth";

/** Wyszukiwarka szczytów z listą wyników pod polem. */
const PeakSearch = () => {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const { data: peaks, isError } = usePeakSearch(text);

  return (
    <search
      className="relative w-full max-w-lg"
      onKeyDown={(event) => event.key === "Escape" && setText("")}
    >
      <Search
        className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-slate-500"
        aria-hidden
      />
      <input
        type="text"
        aria-label="Wyszukaj szczyt"
        placeholder="Jaki szczyt? Np. Rysy"
        autoComplete="off"
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-14 w-full rounded-xl bg-white pr-12 pl-12 text-lg text-slate-900 shadow-lg outline-none placeholder:text-slate-500 focus-visible:ring-3 focus-visible:ring-sidebar-primary"
      />
      {text && (
        <button
          type="button"
          aria-label="Wyczyść"
          onClick={() => setText("")}
          className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1.5 text-slate-500 hover:text-slate-900"
        >
          <X className="size-5" />
        </button>
      )}
      {(peaks || isError) && (
        <div className="absolute inset-x-0 top-full z-20 mt-2 max-h-72 overflow-y-auto rounded-xl border bg-popover text-popover-foreground shadow-lg">
          {peaks?.map((peak) => (
            <Link
              key={peak.id}
              to={user ? `/dashboard/my-peaks/${peak.id}` : `/peaks/${peak.id}`}
              state={{ peak }}
              onClick={() =>
                !user &&
                toast.message("Zaloguj się, aby zapisać zdobycie szczytu")
              }
              className="flex items-baseline justify-between gap-4 border-b px-4 py-3 outline-none last:border-0 hover:bg-accent focus-visible:bg-accent"
            >
              <span>
                <span className="block font-medium">{peak.name}</span>
                <span className="text-sm text-muted-foreground">
                  {peak.region || "Nieznany region"}
                </span>
              </span>
              <span className="whitespace-nowrap tabular-nums">
                {peak.elevation} m
              </span>
            </Link>
          ))}
          {!peaks?.length && (
            <p className="px-4 py-3 text-muted-foreground">
              {isError
                ? "Wyszukiwarka chwilowo nie działa. Spróbuj za moment."
                : "Nie znamy takiego szczytu. Sprawdź pisownię."}
            </p>
          )}
        </div>
      )}
    </search>
  );
};

export default PeakSearch;
