import type { Check, ScoreResult, TitleInput } from "./types";

const LIMIT = 100;
const VAGUE = ["nowy odcinek", "nowy film", "new video", "new episode", "новый выпуск", "новое видео", "nowe wideo"];
const EMOTION = [
  "tajemnic", "szok", "nieprawd", "sekret", "prawda", "błąd", "strach", "odwag", "zwycięstw", "najlepsz", "nigdy",
  "secret", "truth", "shock", "never", "worst", "best", "amazing", "hidden", "impossible",
  "тайн", "шок", "невероят", "секрет", "правд", "страх", "смел", "побед", "лучш", "никогда",
  "geheim", "schock", "wahrheit", "niemals", "schlimm", "beste",
  "secreto", "verdad", "increíble", "nunca", "peor", "mejor",
  "secret", "vérité", "incroyable", "jamais", "pire", "meilleur",
  "таємниц", "неймовір", "секрет", "правд", "страх", "перемог",
];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const round = (value: number) => Math.round(value * 10) / 10;

const words = (text: string) => text.trim().split(/\s+/).filter(Boolean);
const letters = (text: string) => text.replace(/[^\p{L}]/gu, "").length;
const hasEmoji = (text: string) => /\p{Extended_Pictographic}/u.test(text);
const hasCapsWord = (text: string) => /\b[\p{Lu}]{3,}\b/u.test(text);

function emotionPoints(title: string): { points: number; parts: string[] } {
  const lower = title.toLowerCase();
  const parts: string[] = [];
  let points = 0;
  if (hasEmoji(title)) {
    points += 6;
    parts.push("эмодзи +6");
  }
  if (/[!?]/.test(title)) {
    points += 4;
    parts.push("знак вопроса или восклицания +4");
  }
  if (EMOTION.some((stem) => lower.includes(stem))) {
    points += 6;
    parts.push("эмоциональное слово +6");
  }
  if (hasCapsWord(title)) {
    points += 4;
    parts.push("слово капсом +4");
  }
  return { points: clamp(points, 0, 20), parts };
}

function clarityPoints(title: string): { points: number; parts: string[] } {
  const lower = title.toLowerCase().trim();
  const parts: string[] = [];
  let points = 12;
  if (/\d/.test(title)) {
    points += 4;
    parts.push("есть число +4");
  }
  if (VAGUE.some((phrase) => lower === phrase || (lower.length <= 24 && lower.includes(phrase)))) {
    points -= 8;
    parts.push("общая формулировка без темы −8");
  }
  const hashtags = (title.match(/#\p{L}/gu) ?? []).length;
  if (hashtags > 3) {
    points -= 4;
    parts.push(`хэштегов ${hashtags}, это шум −4`);
  }
  if (words(title).length < 3) {
    points -= 4;
    parts.push("меньше трёх слов −4");
  }
  return { points: clamp(points, 0, 20), parts };
}

function readabilityPoints(title: string): { points: number; parts: string[] } {
  const list = words(title);
  const parts: string[] = [];
  if (list.length === 0) {
    return { points: 0, parts: ["слов нет"] };
  }
  const average = list.reduce((sum, word) => sum + letters(word), 0) / list.length;
  const longest = Math.max(...list.map(letters));
  let points = average <= 7 ? 12 : average <= 9 ? 8 : 4;
  parts.push(`средняя длина слова ${round(average)}`);
  if (longest <= 12) {
    points += 4;
    parts.push("нет слов длиннее 12 букв +4");
  }
  if (list.length <= 12) {
    points += 4;
    parts.push("не длиннее 12 слов +4");
  }
  return { points: clamp(points, 0, 20), parts };
}

function keywordPoints(title: string, tags: string[]): { points: number; parts: string[] } {
  if (tags.length === 0) {
    return { points: 0, parts: ["теги не заданы"] };
  }
  const lower = title.toLowerCase();
  const matched = tags.filter((tag) => lower.includes(tag.toLowerCase()));
  if (matched.length === 0) {
    return { points: 0, parts: ["ни один тег не вошёл в заголовок"] };
  }
  return {
    points: clamp(matched.length * 7, 0, 20),
    parts: [`тегов в заголовке ${matched.length}: ${matched.slice(0, 3).join(", ")}`],
  };
}

export function scoreTitle({ title, tags, isShort }: TitleInput): ScoreResult {
  const clean = title.trim();
  const errors: string[] = [];
  const length = clean.length;

  if (length === 0) {
    errors.push("Заголовок пустой");
    return {
      score: 0,
      checks: [
        { id: "length", label: "Длина", points: 0, max: 20, note: "0 символов" },
        { id: "emotion", label: "Эмоция", points: 0, max: 20, note: "текста нет" },
        { id: "clarity", label: "Ясность", points: 0, max: 20, note: "текста нет" },
        { id: "readability", label: "Читаемость", points: 0, max: 20, note: "текста нет" },
        { id: "keywords", label: "Ключевые слова", points: 0, max: 20, note: "текста нет" },
      ],
      errors,
    };
  }
  if (length > LIMIT) {
    errors.push(`Заголовок длиннее ${LIMIT} символов`);
  }

  const lengthPoints = length === 0 || length > LIMIT ? 0 : length < 25 || length > 70 ? (length < 15 ? 6 : 12) : 20;
  const emotion = emotionPoints(clean);
  const clarity = clarityPoints(clean);
  const read = readabilityPoints(clean);
  const keywords = keywordPoints(clean, tags);

  const checks: Check[] = [
    {
      id: "length",
      label: "Длина",
      points: lengthPoints,
      max: 20,
      note: `${length} символов${isShort ? ", Shorts" : ""}`,
    },
    { id: "emotion", label: "Эмоция", points: emotion.points, max: 20, note: emotion.parts.join(", ") || "признаков нет" },
    { id: "clarity", label: "Ясность", points: clarity.points, max: 20, note: clarity.parts.join(", ") || "тема читается" },
    { id: "readability", label: "Читаемость", points: read.points, max: 20, note: read.parts.join(", ") },
    { id: "keywords", label: "Ключевые слова", points: keywords.points, max: 20, note: keywords.parts.join(", ") },
  ];

  const score = round(checks.reduce((sum, check) => sum + check.points, 0));
  return { score, checks, errors };
}
