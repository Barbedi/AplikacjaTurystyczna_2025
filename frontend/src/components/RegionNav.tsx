import { NavLink } from "react-router-dom";
import { Button } from "@/components/ui/button";

const links = [
  ["/discover", "Wszystkie"],
  ["/discover/Tatry", "Tatry"],
  ["/discover/Beskid Sądecki", "Beskid Sądecki"],
  ["/discover/Beskid Wyspowy", "Beskid Wyspowy"],
];

const RegionNav = () => (
  <nav aria-label="Regiony" className="flex flex-wrap gap-2">
    {links.map(([path, label]) => (
      <Button
        key={path}
        asChild
        variant="outline"
        className="aria-[current=page]:border-primary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground dark:aria-[current=page]:border-primary dark:aria-[current=page]:bg-primary"
      >
        <NavLink to={path} end>
          {label}
        </NavLink>
      </Button>
    ))}
  </nav>
);

export default RegionNav;
