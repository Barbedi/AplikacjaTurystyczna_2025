import { createContext } from "react";
import { ToastProps } from "../assets/Data";

interface ToastModalContextProps {
  createToast: (props: ToastProps) => void;
}

const ToastModalContext = createContext({} as ToastModalContextProps);

export default ToastModalContext;
