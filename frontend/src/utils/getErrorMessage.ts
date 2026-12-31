/** Komunikat z serwera dla błędów danych, a dla awarii tekst zastępczy. */
export function getErrorMessage(error: unknown, fallback: string): string {
  const response = (
    error as { response?: { status?: number; data?: { message?: string } } }
  )?.response;
  const isUserError =
    response?.status !== undefined &&
    response.status >= 400 &&
    response.status < 500;
  return (isUserError && response.data?.message) || fallback;
}
