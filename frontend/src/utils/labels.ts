export const routeTypeLabels: Record<string, string> = {
  "one-way": "W jedną stronę",
  loop: "Pętla",
  "back-and-forth": "Tam i z powrotem",
};

export const experienceLabels: Record<string, string> = {
  beginner: "Początkujący",
  intermediate: "Średniozaawansowany",
  advanced: "Zaawansowany",
  expert: "Ekspert",
  pro: "Profesjonalista",
};

export const fitnessLabels: Record<string, string> = {
  beginner: "Brak aktywności",
  intermediate: "1–2 razy w tygodniu",
  advanced: "3–4 razy w tygodniu",
  expert: "5–6 razy w tygodniu",
  pro: "Codziennie",
};

/** Polska odmiana: plural(5, "trasa", "trasy", "tras") → "tras". */
export const plural = (
  count: number,
  one: string,
  few: string,
  many: string,
) => {
  if (count === 1) return one;
  const isFew =
    count % 10 >= 2 &&
    count % 10 <= 4 &&
    (count % 100 < 12 || count % 100 > 14);
  return isFew ? few : many;
};
