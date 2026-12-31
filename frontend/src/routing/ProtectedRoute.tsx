import { Navigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import PageMessage from "../components/PageMessage";
import useAuth from "../hooks/useAuth";

interface ProtectedRouteProps {
  children: React.ReactNode;
  role?: "admin";
}

/** Wpuszcza tylko zalogowanych; po zalogowaniu wracają na tę samą stronę. */
const ProtectedRoute = ({ children, role }: ProtectedRouteProps) => {
  const { user, isPending, isError, retry } = useAuth();
  const location = useLocation();

  if (isPending) return <PageMessage>Ładowanie...</PageMessage>;
  if (isError && !user) {
    return (
      <PageMessage>
        <p>Brak połączenia z serwerem.</p>
        <Button onClick={() => retry()}>Spróbuj ponownie</Button>
      </PageMessage>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (role && user.role !== role) return <Navigate to="/dashboard" replace />;
  return children;
};

export default ProtectedRoute;
