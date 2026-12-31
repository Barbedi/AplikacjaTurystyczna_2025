import { Trails } from "@/assets/Data";
import { Badge } from "@/components/ui/badge";

/** Opis i cechy szlaku. */
const TrailAbout = ({ trail }: { trail: Trails }) => (
  <>
    {(trail.description || !!trail.features?.length) && (
      <section className="space-y-3">
        <h2 className="font-lora text-xl font-semibold">O trasie</h2>
        {trail.description && (
          <p className="max-w-prose break-words whitespace-pre-line">
            {trail.description}
          </p>
        )}
        {!!trail.features?.length && (
          <ul className="flex flex-wrap gap-2">
            {trail.features.map((feature) => (
              <li key={feature.id}>
                <Badge variant="secondary">{feature.name}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    )}
  </>
);

export default TrailAbout;
