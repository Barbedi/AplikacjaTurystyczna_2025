import CrownProgress from "@/components/panel/CrownProgress";
import PageHeader from "@/components/panel/PageHeader";
import QueryView from "@/components/panel/QueryView";
import Stat from "@/components/panel/Stat";
import { useStatistics } from "@/hooks/queries";
import { formatDate } from "@/utils/format";

const Statistics = () => (
  <div className="space-y-6">
    <PageHeader
      title="Statystyki"
      description="Twój dorobek w górach w liczbach."
    />
    <QueryView query={useStatistics()}>
      {(data) => (
        <div className="space-y-6">
          <section className="grid gap-8 rounded-xl border bg-card p-6 md:grid-cols-2">
            {(
              [
                ["Korona Gór Polski", "crown-poland", data.crowns.kgp],
                ["Korona Beskidu Sądeckiego", "crown-beskid", data.crowns.kbs],
              ] as const
            ).map(([title, path, crown]) => (
              <div key={path}>
                <p className="mb-3 font-lora text-5xl font-semibold tabular-nums">
                  {Math.round(crown.percent ?? 0)}%
                </p>
                <CrownProgress
                  title={title}
                  to={`/dashboard/crown-peaks/${path}`}
                  crown={crown}
                />
              </div>
            ))}
          </section>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Stat label="Zdobyte szczyty" value={data.allUserPeaks} />
            <Stat label="Utworzone trasy" value={data.allUserTrails} />
            <Stat label="Udostępnione trasy" value={data.allUserTrailsShared} />
            <Stat
              label="Najdłuższa trasa"
              value={
                data.longestTrail ? `${data.longestTrail.length_km} km` : "—"
              }
              detail={data.longestTrail?.name}
            />
            <Stat
              label="Najwyższy szczyt"
              value={
                data.highestPeak
                  ? `${data.highestPeak.elevation} m n.p.m.`
                  : "—"
              }
              detail={data.highestPeak?.name}
            />
            <Stat
              label="Ostatni szczyt"
              value={data.lastPeak?.name ?? "—"}
              detail={
                data.lastPeak?.created_at &&
                formatDate(data.lastPeak.created_at)
              }
            />
          </dl>
        </div>
      )}
    </QueryView>
  </div>
);

export default Statistics;
