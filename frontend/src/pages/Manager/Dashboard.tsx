import { ExternalLink, MapPlus, Route } from "lucide-react";
import { Link } from "react-router-dom";
import CrownProgress from "@/components/panel/CrownProgress";
import EmptyState from "@/components/panel/EmptyState";
import PageHeader from "@/components/panel/PageHeader";
import QueryView from "@/components/panel/QueryView";
import Stat from "@/components/panel/Stat";
import TrailCard from "@/components/panel/TrailCard";
import WeatherCard from "@/components/panel/WeatherCard";
import { Button } from "@/components/ui/button";
import { useMyTrails, useStatistics } from "@/hooks/queries";
import useAuth from "@/hooks/useAuth";

const tickets = [
  {
    href: "https://tpn.gov.pl/parkingi-morskie-oko",
    label: "Parking przy Morskim Oku",
  },
  {
    href: "https://tpn.gov.pl/wstep-do-parku",
    label: "Wstęp do Tatrzańskiego Parku Narodowego",
  },
];

const Dashboard = () => {
  const { user } = useAuth();
  const trails = useMyTrails();
  const { data: statistics } = useStatistics();

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Cześć, ${user?.name}`}
        description="Sprawdź pogodę i zaplanuj następne wyjście w góry."
      >
        <Button asChild size="lg">
          <Link to="/dashboard/plan-route">
            <MapPlus /> Zaplanuj trasę
          </Link>
        </Button>
      </PageHeader>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <WeatherCard />
        </div>
        <section className="space-y-5 rounded-xl border bg-card p-5">
          <h2 className="font-lora text-lg font-semibold">Korony gór</h2>
          <CrownProgress
            title="Korona Gór Polski"
            to="/dashboard/crown-peaks/crown-poland"
            crown={statistics?.crowns.kgp}
          />
          <CrownProgress
            title="Korona Beskidu Sądeckiego"
            to="/dashboard/crown-peaks/crown-beskid"
            crown={statistics?.crowns.kbs}
          />
        </section>
      </div>

      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Zdobyte szczyty" value={statistics?.allUserPeaks ?? "—"} />
        <Stat
          label="Utworzone trasy"
          value={statistics?.allUserTrails ?? "—"}
        />
        <Stat
          label="Najdłuższa trasa"
          value={
            statistics?.longestTrail
              ? `${statistics.longestTrail.length_km} km`
              : "—"
          }
          detail={statistics?.longestTrail?.name}
        />
        <Stat
          label="Najwyższy szczyt"
          value={
            statistics?.highestPeak
              ? `${statistics.highestPeak.elevation} m`
              : "—"
          }
          detail={statistics?.highestPeak?.name}
        />
      </dl>

      <section className="space-y-3">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-lora text-xl font-semibold">Ostatnie trasy</h2>
          <Button asChild variant="link" className="px-0">
            <Link to="/dashboard/my-routes">Wszystkie trasy</Link>
          </Button>
        </div>
        <QueryView
          query={trails}
          empty={
            <EmptyState
              icon={Route}
              title="Nie masz jeszcze żadnej trasy"
              description="Zaznacz na mapie start i metę, a szlak wyznaczymy za Ciebie."
            />
          }
        >
          {({ data }) => (
            <div className="space-y-3">
              {data.slice(0, 3).map((trail) => (
                <TrailCard
                  key={trail.id}
                  trail={trail}
                  to={`/dashboard/my-routes/${trail.id}`}
                />
              ))}
            </div>
          )}
        </QueryView>
      </section>

      <section className="space-y-3">
        <h2 className="font-lora text-xl font-semibold">Bilety w Tatry</h2>
        <div className="flex flex-wrap gap-2">
          {tickets.map(({ href, label }) => (
            <Button key={href} asChild variant="outline">
              <a href={href} target="_blank" rel="noopener noreferrer">
                {label} <ExternalLink />
              </a>
            </Button>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
