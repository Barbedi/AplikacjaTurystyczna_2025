/** Komunikat na cały ekran: ładowanie, brak strony, błąd. */
const PageMessage = ({ children }: { children: React.ReactNode }) => (
  <div
    role="status"
    className="flex min-h-svh flex-col items-center justify-center gap-4 px-4 text-center text-lg"
  >
    {children}
  </div>
);

export default PageMessage;
