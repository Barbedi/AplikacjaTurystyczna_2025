export function calculateDifficulty(
  distance: number,
  elevationGain: number,
  duration: number,
  selectedFeatures: number[],
  features: { id: number; weight: number }[],
): string {
  let score = 0;

  if (distance > 20) score += 3;
  else if (distance > 15) score += 2;
  else if (distance > 10) score += 1;

  if (elevationGain > 1500) score += 3;
  else if (elevationGain > 1000) score += 2;
  else if (elevationGain > 500) score += 1;

  if (duration > 8) score += 2;
  else if (duration > 5) score += 1;

  for (const { id, weight } of features) {
    if (selectedFeatures.includes(id)) score += weight;
  }

  if (score >= 10) return "Bardzo trudna";
  if (score >= 7) return "Trudna";
  if (score >= 4) return "Średnia";
  if (score >= 2) return "Łatwa";
  return "Bardzo łatwa";
}
