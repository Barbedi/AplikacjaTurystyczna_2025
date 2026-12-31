import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

export const SESSION_KEY = ["session"];

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      // Błędów danych (4xx) nie ma sensu ponawiać.
      retry: (failures, error) =>
        failures < 1 &&
        !(isAxiosError(error) && error.response && error.response.status < 500),
    },
  },
});
