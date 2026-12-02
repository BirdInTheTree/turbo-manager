import { describe, expect, it } from "vitest";
import { chaptersAreValid, composeScore, parseChapters, scoreDescription, scoreTitle, tagsScore } from "./index";

const longDescription = [
  "Turbozaury wracają z nowymi przygodami. Bajka dla dzieci o dinozaurach.",
  "00:00 - Syrena",
  "05:33 - Zamek z piasku",
  "11:04 - Rurowe tarapaty",
].join("\n");

describe("описание", () => {
  it("даёт максимум за три проверки на длинном ролике", () => {
    const result = scoreDescription({
      description: longDescription,
      tags: ["bajka"],
      durationSeconds: 600,
      isShort: false,
    });
    expect(result.score).toBe(99.99);
    expect(result.checks.map((check) => check.points)).toEqual([1, 1, 1]);
  });

  it("теряет треть без валидных глав", () => {
    const result = scoreDescription({
      description: "Bajka dla dzieci bez таймкодов",
      tags: ["bajka"],
      durationSeconds: 600,
      isShort: false,
    });
    expect(result.score).toBe(66.66);
  });

  it("на коротком ролике считает две половины", () => {
    const result = scoreDescription({
      description: "Krótka bajka dla dzieci",
      tags: ["bajka"],
      durationSeconds: 20,
      isShort: true,
    });
    expect(result.score).toBe(100);
    expect(result.checks).toHaveLength(2);
  });

  it("требует первую главу с нуля", () => {
    const stamps = parseChapters("00:10 - Start\n00:30 - Dalej\n01:00 - Koniec");
    expect(stamps).toEqual([10, 30, 60]);
    expect(chaptersAreValid(stamps).valid).toBe(false);
  });

  it("отклоняет главы ближе десяти секунд", () => {
    const stamps = parseChapters("00:00 - A\n00:05 - B\n00:30 - C");
    expect(chaptersAreValid(stamps).valid).toBe(false);
  });

  it("ограничивает балл тегов сотней", () => {
    expect(tagsScore(Array.from({ length: 15 }, (_, index) => `tag${index}`))).toBe(100);
    expect(tagsScore(["a", "b"])).toBe(20);
  });
});

describe("заголовок", () => {
  it("ловит пустой заголовок", () => {
    const result = scoreTitle({ title: "   ", tags: [], isShort: false });
    expect(result.score).toBe(0);
    expect(result.errors.length).toBeGreaterThan(0);
  });

  it("ловит превышение лимита", () => {
    const result = scoreTitle({ title: "a".repeat(101), tags: [], isShort: false });
    expect(result.errors[0]).toContain("100");
  });

  it("начисляет баллы за эмоцию и ключевые слова", () => {
    const result = scoreTitle({ title: "Tajemnica dinozaurów! 🦖", tags: ["dinozaurów"], isShort: false });
    const emotion = result.checks.find((check) => check.id === "emotion");
    const keywords = result.checks.find((check) => check.id === "keywords");
    expect(emotion?.points).toBeGreaterThan(0);
    expect(keywords?.points).toBe(7);
  });
});

describe("композит", () => {
  it("пересчитывает по присутствующим частям", () => {
    expect(composeScore({ title: 80 })).toBe(80);
    expect(composeScore({ title: 80, description: 0 })).toBeCloseTo(76, 0);
  });

  it("возвращает null без данных", () => {
    expect(composeScore({})).toBeNull();
  });
});
