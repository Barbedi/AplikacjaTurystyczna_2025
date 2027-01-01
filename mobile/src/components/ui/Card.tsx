import { View, ViewProps } from "react-native";
import { cn } from "@/src/utils/cn";

export const Card = ({ className, ...props }: ViewProps) => (
  <View
    className={cn("rounded-xl border border-border bg-card p-5", className)}
    {...props}
  />
);

/** Miejsce na treść, która się jeszcze wczytuje. */
export const Skeleton = ({ className }: { className?: string }) => (
  <View
    accessibilityLabel="Ładowanie"
    className={cn("rounded-xl bg-muted", className)}
  />
);
