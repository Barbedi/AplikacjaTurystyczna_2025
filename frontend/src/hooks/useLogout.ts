import { useCallback, useContext } from "react";
import { faCircleExclamation } from "@fortawesome/free-solid-svg-icons";
import { useNavigate } from "react-router-dom";
import ToastModalContext from "../store/toast-modal-context";
import authenticationService from "../services/authentication.service";
import { clearSession } from "./useAuth";

const useLogout = () => {
  const navigate = useNavigate();
  const { createToast } = useContext(ToastModalContext);

  return useCallback(async () => {
    try {
      await authenticationService.logout();
      // Najpierw wyjście z panelu, bo strażnik przeniósłby na logowanie.
      await navigate("/", { flushSync: true });
      clearSession();
    } catch {
      createToast({
        message: "Nie udało się wylogować. Spróbuj ponownie.",
        icon: faCircleExclamation,
        type: "danger",
      });
    }
  }, [navigate, createToast]);
};

export default useLogout;
