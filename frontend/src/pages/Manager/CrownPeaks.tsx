import { Link } from "react-router-dom";
import PageHeader from "@/components/panel/PageHeader";
import { Progress } from "@/components/ui/progress";
import { useStatistics } from "@/hooks/queries";

const crowns = [
  {
    key: "kgp",
    path: "crown-poland",
    title: "Korona Gór Polski",
    description: "28 szczytów, po jednym z każdego pasma.",
    image: "/assets/img/panel/crown-poland.webp",
  },
  {
    key: "kbs",
    path: "crown-beskid",
    title: "Korona Beskidu Sądeckiego",
    description: "Najpiękniejsze szczyty nad Popradem i Dunajcem.",
    image: "/assets/img/panel/crown-beskid.webp",
  },
] as const;

const CrownPeaks = () => {
  const { data: statistics } = useStatistics();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Korony Gór"
        description="Zdobywaj szczyty i potwierdzaj je zdjęciem z lokalizacją."
      />
      <div className="grid gap-5 md:grid-cols-2">
        {crowns.map(({ key, path, title, description, image }) => {
          const crown = statistics?.crowns[key];
          return (
            <article
              key={key}
              className="relative overflow-hidden rounded-xl border bg-card transition-colors hover:border-ring"
            >
              <img src={image} alt="" className="h-64 w-full object-cover" />
              <div className="space-y-3 p-5">
                <h2 className="font-lora text-xl font-semibold">
                  <Link
                    to={path}
                    className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-ring"
                  >
                    {title}
                  </Link>
                </h2>
                <p className="text-muted-foreground">{description}</p>
                <Progress value={crown?.percent ?? 0} aria-label={title} />
                <p className="text-sm text-muted-foreground tabular-nums">
                  Zdobyte: {crown?.visited ?? 0} z {crown?.all ?? "—"}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default CrownPeaks;
