import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import App from "./App.tsx";
import "./index.css";
import { ThemeProvider } from "next-themes";
import { queryClient } from "./queryClient";
import ToastModalProvider from "./store/ToastModalProvider.tsx";

// Po wdrożeniu stare pliki znikają z serwera, więc otwarta karta musi się
// odświeżyć. Najwyżej raz na minutę, żeby nie zapętlić strony.
window.addEventListener("vite:preloadError", (event) => {
  const lastReload = Number(sessionStorage.getItem("chunkReload"));
  if (Date.now() - lastReload < 60_000) return;
  event.preventDefault();
  sessionStorage.setItem("chunkReload", String(Date.now()));
  window.location.reload();
});

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {/* Motyw dotyczy panelu; strony publiczne mają własny, stały wygląd. */}
    <ThemeProvider attribute="class" enableColorScheme={false}>
      <QueryClientProvider client={queryClient}>
        <ToastModalProvider>
          <App />
        </ToastModalProvider>
      </QueryClientProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
