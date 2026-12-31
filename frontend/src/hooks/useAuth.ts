import { queryOptions, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { CurrentUser } from "../assets/Data";
import { queryClient, SESSION_KEY } from "../queryClient";
import authenticationService from "../services/authentication.service";
import usersService from "../services/user.service";

/** Zalogowany użytkownik z profilem albo null dla gościa. */
async function fetchSession(): Promise<CurrentUser | null> {
  try {
    const { id, role } = (await authenticationService.authenticate()).data.user;
    const profile = (await usersService.getById(id)).data.data[0];
    return { ...profile, role };
  } catch (error) {
    const status = isAxiosError(error) ? error.response?.status : undefined;
    if (status === 401 || status === 403) return null;
    throw error;
  }
}

const sessionQuery = queryOptions({
  queryKey: SESSION_KEY,
  queryFn: fetchSession,
  staleTime: 5 * 60_000,
});

/** Pobiera sesję na nowo, np. po zalogowaniu lub zmianie profilu. */
export const refreshSession = () =>
  queryClient.fetchQuery({ ...sessionQuery, staleTime: 0 });

/** Usuwa z pamięci sesję i dane poprzedniego użytkownika. */
export function clearSession() {
  queryClient.setQueryData(SESSION_KEY, null);
  queryClient.removeQueries({
    predicate: ({ queryKey }) => queryKey[0] !== SESSION_KEY[0],
  });
}

const useAuth = () => {
  const { data, isPending, isError, refetch } = useQuery(sessionQuery);
  return { user: data ?? undefined, isPending, isError, retry: refetch };
};

export default useAuth;
