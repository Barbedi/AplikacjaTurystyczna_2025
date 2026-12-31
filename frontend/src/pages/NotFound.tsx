import { Link } from "react-router-dom";
import PageMessage from "@/components/PageMessage";
import { Button } from "@/components/ui/button";

const NotFound = () => (
  <PageMessage>
    <h1 className="font-lora text-7xl font-semibold">404</h1>
    <p>Nie ma takiej strony.</p>
    <Button asChild size="lg">
      <Link to="/">Wróć na stronę główną</Link>
    </Button>
  </PageMessage>
);

export default NotFound;
