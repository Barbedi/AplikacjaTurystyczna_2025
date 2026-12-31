/** Adres API bez końcowego ukośnika. Bez ustawienia: ten sam serwer, port 6868. */
export const API_URL = (
  import.meta.env.VITE_CLIENT_API_URL ||
  `${window.location.protocol}//${window.location.hostname}:6868`
).replace(/\/+$/, "");

// Klucz map jest z natury widoczny w przeglądarce.
export const MAP_TILES_URL =
  "https://api.maptiler.com/maps/outdoor-v2/{z}/{x}/{y}.png?key=DdJo20VMMy7tFRXLTfO6";
export const MAP_ATTRIBUTION =
  '&copy; <a href="https://www.maptiler.com/">MapTiler</a>';
