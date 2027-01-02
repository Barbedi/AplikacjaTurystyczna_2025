import { ChartNoAxesColumn, Crown, Mountain } from "lucide-react-native";
import { MenuItem, MenuList } from "@/src/components/ui/MenuList";
import { Screen } from "@/src/components/ui/Screen";
import { Heading } from "@/src/components/ui/Text";

const items: MenuItem[] = [
  { label: "Moje szczyty", icon: Mountain, href: "/(screen)/peaks" },
  { label: "Korony Gór", icon: Crown, href: "/(screen)/crown" },
  { label: "Statystyki", icon: ChartNoAxesColumn, href: "/(screen)/stats" },
];

export default function SummitsTab() {
  return (
    <Screen>
      <Heading className="text-3xl">Szczyty</Heading>
      <MenuList items={items} />
    </Screen>
  );
}
