import { useMemo } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { toast } from "sonner";
import { ToastProps } from "@/assets/Data";
import { Toaster } from "@/components/ui/sonner";
import ToastModalContext from "./toast-modal-context";

const methods = {
  primary: toast.success,
  alt: toast.message,
  warning: toast.warning,
  danger: toast.error,
};

/** createToast dla starszych ekranów; nowe używają wprost toast z „sonner”. */
const ToastModalProvider = ({ children }: { children: React.ReactNode }) => {
  const value = useMemo(
    () => ({
      createToast: ({
        message,
        type = "primary",
        icon,
        action,
        timeout,
        onClose,
      }: ToastProps) => {
        methods[type](message, {
          icon: icon && <FontAwesomeIcon icon={icon} />,
          action,
          duration: timeout,
          onDismiss: onClose,
          onAutoClose: onClose,
        });
      },
    }),
    [],
  );

  return (
    <ToastModalContext.Provider value={value}>
      {children}
      <Toaster position="top-center" />
    </ToastModalContext.Provider>
  );
};

export default ToastModalProvider;
