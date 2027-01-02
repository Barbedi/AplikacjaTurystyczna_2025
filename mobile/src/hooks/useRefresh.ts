import { useState } from "react";

/** Kółko odświeżania kręci się tylko po przeciągnięciu, nie przy każdym pobraniu. */
export const useRefresh = (refetch: () => Promise<unknown>) => {
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };
  return { refreshing, onRefresh };
};
