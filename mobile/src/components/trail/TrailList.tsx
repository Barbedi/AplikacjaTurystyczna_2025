import { useState } from "react";
import { FlatList, RefreshControl, View } from "react-native";
import { Skeleton } from "@/src/components/ui/Card";
import { ErrorState } from "@/src/components/ui/ErrorState";
import { useTheme } from "@/src/theme";
import { Trails } from "@/src/types";
import TrailCard from "./TrailCard";

interface TrailListProps {
  /** Zapytanie z hooks/queries. */
  query: {
    data?: Trails[];
    isError: boolean;
    refetch: () => Promise<unknown>;
  };
  /** Widoczne, gdy nie ma żadnej trasy. */
  empty: React.ReactElement;
  header?: React.ReactElement;
  renderAction?: (trail: Trails) => React.ReactNode;
}

/** Ekran z listą tras: ładowanie, błąd, pusta lista i odświeżanie. */
const TrailList = ({ query, empty, header, renderAction }: TrailListProps) => {
  const { colors } = useTheme();
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await query.refetch();
    setRefreshing(false);
  };

  let placeholder = empty;
  if (!query.data) {
    placeholder = query.isError ? (
      <ErrorState title="Nie udało się wczytać tras" onRetry={query.refetch} />
    ) : (
      <View className="gap-4">
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </View>
    );
  }

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: 20, paddingBottom: 40, gap: 16 }}
      data={query.data ?? []}
      keyExtractor={(trail) => String(trail.id)}
      renderItem={({ item }) => (
        <TrailCard trail={item} action={renderAction?.(item)} />
      )}
      ListHeaderComponent={header}
      ListEmptyComponent={placeholder}
      initialNumToRender={6}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={refresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
    />
  );
};

export default TrailList;
