import { Link } from "react-router-dom";
import PageMessage from "../components/PageMessage";

const NotFound = () => (
  <PageMessage>
    <h1 className="text-7xl font-bold">404</h1>
    <p>Nie ma takiej strony.</p>
    <Link
      to="/"
      className="px-6 py-3 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors"
    >
      Wróć na stronę główną
    </Link>
  </PageMessage>
);

export default NotFound;
