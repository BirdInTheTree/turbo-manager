export { scoreTitle } from "./title";
export { scoreDescription, tagsScore, parseChapters, chaptersAreValid } from "./description";
export type { Check, ScoreResult, TitleInput, DescriptionInput } from "./types";

export const WEIGHTS = {
  title: 0.48,
  thumbnail: 0.48,
  description: 0.025,
  tags: 0.01,
  schedule: 0.005,
} as const;

type Parts = Partial<Record<keyof typeof WEIGHTS, number>>;

export function composeScore(parts: Parts): number | null {
  let sum = 0;
  let weight = 0;
  for (const [key, value] of Object.entries(parts) as [keyof typeof WEIGHTS, number | undefined][]) {
    if (typeof value !== "number" || Number.isNaN(value)) {
      continue;
    }
    sum += WEIGHTS[key] * value;
    weight += WEIGHTS[key];
  }
  if (weight === 0) {
    return null;
  }
  return Math.round((sum / weight) * 10) / 10;
}

export type Band = { label: string; className: string };

export function band(score: number | null): Band {
  if (score === null) {
    return { label: "нет данных", className: "band-empty" };
  }
  if (score >= 80) {
    return { label: "сильно", className: "band-good" };
  }
  if (score >= 60) {
    return { label: "средне", className: "band-mid" };
  }
  if (score >= 40) {
    return { label: "слабо", className: "band-low" };
  }
  return { label: "мало", className: "band-bad" };
}
