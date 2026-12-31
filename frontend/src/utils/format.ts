import { plural } from "./labels";

export const formatTime = (timestamp: number): string =>
  new Date(timestamp * 1000).toLocaleTimeString("pl-PL", {
    hour: "2-digit",
    minute: "2-digit",
  });

export const formatDate = (dateString: string): string =>
  new Date(dateString).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export const timeAgo = (dateString: string): string => {
  const seconds = (Date.now() - new Date(dateString).getTime()) / 1000;
  if (seconds < 60) return "przed chwilą";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60)
    return `${minutes} ${plural(minutes, "minutę", "minuty", "minut")} temu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24)
    return `${hours} ${plural(hours, "godzinę", "godziny", "godzin")} temu`;
  const days = Math.floor(hours / 24);
  if (days > 30) return formatDate(dateString);
  return `${days} ${plural(days, "dzień", "dni", "dni")} temu`;
};

/** 135 → "2 h 15 min" */
export const formatMinutes = (total: number | null | undefined): string => {
  if (!total) return "—";
  const hours = Math.floor(total / 60);
  const minutes = Math.round(total % 60);
  return [hours && `${hours} h`, minutes && `${minutes} min`]
    .filter(Boolean)
    .join(" ");
};
