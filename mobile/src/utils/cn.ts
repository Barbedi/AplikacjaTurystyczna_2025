import { twMerge } from "tailwind-merge";

/** Łączy klasy; przy konflikcie wygrywa ostatnia. */
export const cn = (...classes: (string | false | null | undefined)[]) =>
  twMerge(classes.filter(Boolean).join(" "));
