import L from "leaflet";

const icon = (path: string, size: number, anchor?: [number, number]) =>
  L.icon({
    iconUrl: `https://cdn-icons-png.flaticon.com/512/${path}.png`,
    iconSize: [size, size],
    iconAnchor: anchor,
  });

export const startIcon = icon("2107/2107961", 30, [2.5, 30]);
export const endIcon = icon("16982/16982672", 30, [2.5, 30]);
export const middleIcon = icon("17116/17116302", 30, [15, 30]);
export const hoverIcon = icon("684/684908", 25, [12.5, 25]);
export const shelterIcon = icon("16935/16935893", 20, [10, 20]);

/** Ikona punktu trasy: start, meta albo punkt pośredni. */
export const pointIcon = (index: number, count: number) => {
  if (index === 0) return startIcon;
  return index === count - 1 ? endIcon : middleIcon;
};

export const routeStyle = { color: "#9333ea", weight: 4, dashArray: "5, 5" };
