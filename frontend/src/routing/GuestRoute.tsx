import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";

/** Logowanie i rejestracja: zalogowany wraca tam, skąd przyszedł. */
const GuestRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  const { state } = useLocation();

  return user ? <Navigate to={state?.from ?? "/"} replace /> : children;
};

export default GuestRoute;
