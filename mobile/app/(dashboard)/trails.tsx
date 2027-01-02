import {
  Compass,
  Footprints,
  Heart,
  MapPlus,
  Route,
} from "lucide-react-native";
import Discover from "@/src/components/home/Discover";
import { MenuItem, MenuList } from "@/src/components/ui/MenuList";
import { Screen } from "@/src/components/ui/Screen";
import { Heading } from "@/src/components/ui/Text";

const items: MenuItem[] = [
  { label: "Zaplanuj trasę", icon: MapPlus, href: "/(screen)/map" },
  { label: "Moje trasy", icon: Route, href: "/(screen)/myRoutes" },
  { label: "Ulubione trasy", icon: Heart, href: "/(screen)/favourites" },
  { label: "Proponowane trasy", icon: Compass, href: "/(screen)/proposed" },
  { label: "Moje aktywności", icon: Footprints, href: "/(screen)/activity" },
];

export default function TrailsTab() {
  return (
    <Screen>
      <Heading className="text-3xl">Trasy</Heading>
      <MenuList items={items} />
      <Discover />
    </Screen>
  );
}
