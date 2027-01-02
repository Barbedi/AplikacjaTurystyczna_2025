import Constants, { ExecutionEnvironment } from "expo-constants";

/** Expo Go nie zawiera natywnego kodu, którego nie ma w pakietach Expo. */
export const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
