import { QueryKey, useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { toast } from "sonner";

interface ActionOptions<Input, Result> {
  success?: string | ((result: Result, input: Input) => string);
  error: string | ((status?: number) => string);
  /** Dane do ponownego pobrania po udanej zmianie. */
  invalidate?: QueryKey[];
  onSuccess?: (result: Result, input: Input) => void;
}

/** Zmiana danych na serwerze: komunikat i odświeżenie list w jednym miejscu. */
const useAction = <Input = void, Result = unknown>(
  mutationFn: (input: Input) => Promise<Result>,
  { success, error, invalidate = [], onSuccess }: ActionOptions<Input, Result>,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: (result, input) => {
      for (const queryKey of invalidate) {
        queryClient.invalidateQueries({ queryKey });
      }
      if (success) {
        toast.success(
          typeof success === "function" ? success(result, input) : success,
        );
      }
      onSuccess?.(result, input);
    },
    onError: (cause) => {
      const response = isAxiosError(cause) ? cause.response : undefined;
      const fallback =
        typeof error === "function" ? error(response?.status) : error;
      // Tylko błędy danych (400) mają komunikaty pisane dla użytkownika.
      toast.error(
        (response?.status === 400 && response.data?.message) || fallback,
      );
    },
  });
};

export default useAction;
