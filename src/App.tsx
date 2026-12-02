import { useEffect, useMemo, useState } from "react";
import { band, composeScore, scoreDescription, scoreTitle, tagsScore } from "./score";
import type { Check } from "./score";
import "./App.css";

const DRAFT_KEY = "turbo-manager-draft";

type Draft = {
  title: string;
  description: string;
  tags: string;
  duration: string;
  isShort: boolean;
};

const EMPTY: Draft = { title: "", description: "", tags: "", duration: "600", isShort: false };

function readDraft(): Draft {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    return raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Draft>) } : EMPTY;
  } catch {
    return EMPTY;
  }
}

function splitTags(value: string): string[] {
  return value
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function ScoreCard({ heading, score, checks, errors }: { heading: string; score: number; checks: Check[]; errors: string[] }) {
  const tone = band(score);
  return (
    <section className="card">
      <header className="card-head">
        <h2>{heading}</h2>
        <div className={`score ${tone.className}`}>
          <span className="score-value">{score}</span>
          <span className="score-band">{tone.label}</span>
        </div>
      </header>
      <ul className="checks">
        {checks.map((check) => (
          <li key={check.id} className={check.points >= check.max / 2 ? "check ok" : "check weak"}>
            <span className="check-label">{check.label}</span>
            <span className="check-points">
              {check.points} / {check.max}
            </span>
            <span className="check-note">{check.note}</span>
          </li>
        ))}
      </ul>
      {errors.length > 0 && (
        <ul className="errors">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function App() {
  const [draft, setDraft] = useState<Draft>(readDraft);

  useEffect(() => {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [draft]);

  const tags = useMemo(() => splitTags(draft.tags), [draft.tags]);
  const duration = Number(draft.duration) || 0;

  const title = useMemo(() => scoreTitle({ title: draft.title, tags, isShort: draft.isShort }), [draft.title, tags, draft.isShort]);
  const description = useMemo(
    () => scoreDescription({ description: draft.description, tags, durationSeconds: duration, isShort: draft.isShort }),
    [draft.description, tags, duration, draft.isShort],
  );
  const tagsValue = tagsScore(tags);
  const composite = composeScore({ title: title.score, description: description.score, tags: tagsValue });

  const update = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }));

  return (
    <main className="page">
      <header className="top">
        <h1>Turbo Manager</h1>
        <p className="subtitle">Оценка упаковки: заголовок, описание, теги</p>
      </header>

      <section className="card inputs">
        <label>
          <span>Заголовок</span>
          <textarea
            value={draft.title}
            onChange={(event) => update({ title: event.target.value })}
            rows={2}
            placeholder="Вставь заголовок ролика"
          />
        </label>
        <label>
          <span>Описание</span>
          <textarea
            value={draft.description}
            onChange={(event) => update({ description: event.target.value })}
            rows={7}
            placeholder="Описание с тегами и таймкодами"
          />
        </label>
        <label>
          <span>Теги через запятую</span>
          <input value={draft.tags} onChange={(event) => update({ tags: event.target.value })} placeholder="dinozaury, bajka, dla dzieci" />
        </label>
        <div className="row">
          <label className="inline">
            <span>Длительность, сек</span>
            <input
              type="number"
              min={0}
              value={draft.duration}
              onChange={(event) => update({ duration: event.target.value })}
              inputMode="numeric"
            />
          </label>
          <label className="inline toggle">
            <input type="checkbox" checked={draft.isShort} onChange={(event) => update({ isShort: event.target.checked })} />
            <span>Shorts</span>
          </label>
        </div>
      </section>

      <section className="card preview">
        <h2>Как выглядит в ленте</h2>
        <div className="preview-body">
          <div className="preview-thumb" aria-hidden="true" />
          <div>
            <p className="preview-title">{draft.title || "Заголовок появится здесь"}</p>
            <p className="preview-meta">Turbozaury · сейчас</p>
          </div>
        </div>
        <p className="hint">На телефоне видно примерно 60 символов в две строки. Длиннее 100 символов YouTube не примет.</p>
      </section>

      <ScoreCard heading="Заголовок" score={title.score} checks={title.checks} errors={title.errors} />

      <section className="card">
        <header className="card-head">
          <h2>Теги</h2>
          <div className={`score ${band(tagsValue).className}`}>
            <span className="score-value">{tagsValue}</span>
            <span className="score-band">{band(tagsValue).label}</span>
          </div>
        </header>
        <p className="hint">{tags.length} шт. Десять тегов закрывают шкалу, каждый тег даёт 10.</p>
      </section>

      <ScoreCard heading="Описание" score={description.score} checks={description.checks} errors={description.errors} />

      <section className="card total">
        <h2>Упаковка</h2>
        <div className={`score big ${band(composite).className}`}>
          <span className="score-value">{composite ?? "—"}</span>
          <span className="score-band">{band(composite).label}</span>
        </div>
        <p className="hint">
          Веса как у vidIQ: заголовок 0.48, обложка 0.48, описание 0.025, теги 0.01. Обложка появится на следующей фазе, пока сумма
          пересчитывается по присутствующим частям.
        </p>
      </section>

      <footer className="foot">
        <button type="button" onClick={() => setDraft(EMPTY)}>
          Очистить
        </button>
        <p>Своя оценка по восстановленным правилам. Числа vidIQ не воспроизводятся.</p>
      </footer>
    </main>
  );
}
