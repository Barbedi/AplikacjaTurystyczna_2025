import { NextFunction, Request, Response } from "express";
import { Err } from "../Types";

/** Błędy bazy wynikające ze złych danych, a nie z awarii serwera. */
const DATABASE_ERRORS: Record<string, [number, string]> = {
  "22P02": [400, "Nieprawidłowy format danych"],
  "22003": [400, "Liczba poza zakresem"],
  "22001": [400, "Tekst jest za długi"],
  "23502": [400, "Brakuje wymaganych danych"],
  "23514": [400, "Nieprawidłowe dane"],
  "23503": [404, "Powiązany element nie istnieje"],
  "23505": [409, "Taki wpis już istnieje"],
};

export function errorHandler(
  error: any,
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  if (res.headersSent) return next(error);

  const databaseError = DATABASE_ERRORS[error?.code];
  if (databaseError) {
    const [status, message] = databaseError;
    res.status(status).json({ message });
    return;
  }

  const status = error?.statusCode || 500;
  if (status >= 500) console.error(error?.stack ?? error);

  // Treść nieoczekiwanego błędu mogłaby zdradzić szczegóły serwera.
  const isExpected = error instanceof Err || status < 500;
  res
    .status(status)
    .json({ message: isExpected ? error.message : "Internal Server Error" });
}
