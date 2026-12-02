import type { Check, DescriptionInput, ScoreResult } from "./types";

const CHAPTER_LINE = /^\s*\(?(\d{1,2}(?::\d{1,2}){1,2})\)?\s*(?:-\s*)?\S/;
const MIN_CHAPTERS = 3;
const MIN_GAP_SECONDS = 10;

const round = (value: number) => Math.round(value * 100) / 100;

function toSeconds(stamp: string): number {
  return stamp
    .split(":")
    .map(Number)
    .reduce((total, part) => total * 60 + part, 0);
}

export function parseChapters(description: string): number[] {
  return description
    .split("\n")
    .map((line) => line.match(CHAPTER_LINE))
    .filter((match): match is RegExpMatchArray => match !== null)
    .map((match) => toSeconds(match[1]));
}

export function chaptersAreValid(stamps: number[]): { valid: boolean; reason?: string } {
  if (stamps.length < MIN_CHAPTERS) {
    return { valid: false, reason: `глав ${stamps.length}, нужно минимум ${MIN_CHAPTERS}` };
  }
  if (stamps[0] !== 0) {
    return { valid: false, reason: "первая глава не с 0:00" };
  }
  for (let index = 0; index < stamps.length - 1; index += 1) {
    if (stamps[index + 1] - stamps[index] < MIN_GAP_SECONDS) {
      return { valid: false, reason: `между главами меньше ${MIN_GAP_SECONDS} секунд` };
    }
  }
  const firstThree = stamps.slice(0, 3);
  const sorted = [...firstThree].sort((a, b) => a - b);
  if (firstThree.some((value, index) => value !== sorted[index])) {
    return { valid: false, reason: "первые главы идут не по возрастанию" };
  }
  return { valid: true };
}

export function tagsScore(tags: string[]): number {
  return Math.min(tags.length * 10, 100);
}

export function scoreDescription({ description, tags, durationSeconds, isShort }: DescriptionInput): ScoreResult {
  const text = description.trim();
  const errors: string[] = [];
  const hasDescription = text.length > 0;
  const head = text.slice(0, 200).toLowerCase();
  const matchedTags = tags.filter((tag) => head.includes(tag.toLowerCase()));
  const hasKeyword = matchedTags.length > 0;
  const stamps = parseChapters(text);
  const chapters = chaptersAreValid(stamps);
  const includeChapters = !isShort && durationSeconds > 30;

  if (!hasDescription) {
    errors.push("Описание пустое");
  }
  if (!includeChapters && stamps.length > 0 && !chapters.valid) {
    errors.push("Таймкоды найдены, но главы оформлены неверно");
  }

  const checks: Check[] = [
    {
      id: "description",
      label: "Описание заполнено",
      points: hasDescription ? 1 : 0,
      max: 1,
      note: hasDescription ? `${text.length} символов` : "пусто",
    },
    {
      id: "keywords",
      label: "Тег в первых 200 символах",
      points: hasKeyword ? 1 : 0,
      max: 1,
      note: tags.length === 0 ? "теги не заданы" : hasKeyword ? matchedTags.slice(0, 3).join(", ") : `проверено ${tags.length} тегов`,
    },
  ];

  if (includeChapters) {
    checks.push({
      id: "chapters",
      label: "Главы",
      points: chapters.valid ? 1 : 0,
      max: 1,
      note: chapters.valid ? `глав ${stamps.length}, первая с 0:00` : chapters.reason ?? "не найдены",
    });
  }

  const weight = includeChapters ? 33.33 : 50;
  const passed = checks.filter((check) => check.points === 1).length;
  const score = round(passed * weight);

  return { score, checks, errors };
}
