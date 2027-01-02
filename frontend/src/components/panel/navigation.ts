import {
  ChartNoAxesColumn,
  ClipboardCheck,
  Compass,
  Crown,
  Heart,
  House,
  LucideIcon,
  MapPlus,
  MessagesSquare,
  MessageSquareText,
  Mountain,
  Route,
  Users,
} from "lucide-react";

interface NavigationItem {
  path: string;
  label: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

export const navigation: { label?: string; items: NavigationItem[] }[] = [
  {
    items: [
      { path: "", label: "Panel", icon: House },
      { path: "plan-route", label: "Zaplanuj trasę", icon: MapPlus },
    ],
  },
  {
    label: "Trasy",
    items: [
      { path: "my-routes", label: "Moje trasy", icon: Route },
      { path: "favorite-routes", label: "Ulubione trasy", icon: Heart },
      { path: "recommended", label: "Proponowane trasy", icon: Compass },
    ],
  },
  {
    label: "Szczyty",
    items: [
      { path: "my-peaks", label: "Moje szczyty", icon: Mountain },
      { path: "crown-peaks", label: "Korony Gór", icon: Crown },
      { path: "statistics", label: "Statystyki", icon: ChartNoAxesColumn },
    ],
  },
  {
    label: "Społeczność",
    items: [
      { path: "community-trails", label: "Społeczność", icon: MessagesSquare },
      { path: "groups", label: "Grupy", icon: Users },
      { path: "my-reviews", label: "Moje opinie", icon: MessageSquareText },
      {
        path: "moderation",
        label: "Zgłoszone trasy",
        icon: ClipboardCheck,
        adminOnly: true,
      },
    ],
  },
];

/** Nazwy w ścieżce nad treścią. */
export const pathLabels: Record<string, string> = {
  ...Object.fromEntries(
    navigation.flatMap(({ items }) =>
      items.map(({ path, label }) => [path || "dashboard", label]),
    ),
  ),
  "my-profile": "Mój profil",
  "edit-route": "Edycja trasy",
  "crown-poland": "Korona Gór Polski",
  "crown-beskid": "Korona Beskidu Sądeckiego",
};
