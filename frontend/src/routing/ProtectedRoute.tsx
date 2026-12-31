import { Navigate, useLocation } from "react-router-dom";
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
        <button
          type="button"
          onClick={() => retry()}
          className="px-6 py-3 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
        >
          Spróbuj ponownie
        </button>
      </PageMessage>
    );
  }
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (role && user.role !== role) return <Navigate to="/dashboard" replace />;
  return children;
};

export default ProtectedRoute;
