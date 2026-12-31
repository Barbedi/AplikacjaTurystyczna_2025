import {
  Heart,
  LucideIcon,
  MessageSquare,
  Mountain,
  Route,
  Share2,
  ThumbsUp,
} from "lucide-react";

const activities: Record<string, { icon: LucideIcon; label: string }> = {
  favorite: { icon: Heart, label: "Trasa dodana do ulubionych" },
  like: { icon: ThumbsUp, label: "Polubiona trasa" },
  comment: { icon: MessageSquare, label: "Komentarz do trasy" },
  peak: { icon: Mountain, label: "Zdobyty szczyt" },
  trail: { icon: Route, label: "Nowa trasa" },
  share: { icon: Share2, label: "Trasa udostępniona społeczności" },
};

export const getActivity = (type: string) =>
  activities[type] ?? { icon: Route, label: "Aktywność" };
