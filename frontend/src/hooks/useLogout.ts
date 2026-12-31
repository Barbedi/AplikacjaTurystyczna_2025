import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import authenticationService from "../services/authentication.service";
import { clearSession } from "./useAuth";

const useLogout = () => {
  const navigate = useNavigate();

  return useCallback(async () => {
    try {
      await authenticationService.logout();
      // Najpierw wyjście z panelu, bo strażnik przeniósłby na logowanie.
      await navigate("/", { flushSync: true });
      clearSession();
    } catch {
      toast.error("Nie udało się wylogować. Spróbuj ponownie.");
    }
  }, [navigate]);
};

export default useLogout;
