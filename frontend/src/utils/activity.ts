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
  like: { icon: ThumbsUp, label: "Polubiony wątek" },
  comment: { icon: MessageSquare, label: "Komentarz w społeczności" },
  peak: { icon: Mountain, label: "Zdobyty szczyt" },
  trail: { icon: Route, label: "Nowa trasa" },
  share: { icon: Share2, label: "Trasa udostępniona społeczności" },
  post: { icon: MessageSquare, label: "Nowy wątek" },
};

export const getActivity = (type: string) =>
  activities[type] ?? { icon: Route, label: "Aktywność" };
