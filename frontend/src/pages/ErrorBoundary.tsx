import { Link, useRouteError } from "react-router-dom";
import PageMessage from "@/components/PageMessage";
import { Button } from "@/components/ui/button";

const ErrorBoundary = () => {
  const error = useRouteError();
  console.error("Błąd aplikacji:", error);

  return (
    <PageMessage>
      <h1 className="font-lora text-4xl font-semibold">Coś poszło nie tak</h1>
      <p>Odśwież stronę albo wróć na początek.</p>
      <Button asChild size="lg">
        <Link to="/">Wróć na stronę główną</Link>
      </Button>
      {import.meta.env.DEV && error instanceof Error && (
        <pre className="max-w-full overflow-x-auto rounded-lg bg-muted p-4 text-left text-sm">
          {error.stack}
        </pre>
      )}
    </PageMessage>
  );
};

export default ErrorBoundary;
