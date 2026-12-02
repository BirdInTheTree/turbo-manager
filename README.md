# Turbo Manager

Local scoring for YouTube packaging: title, description, tags. Runs as a PWA and installs to the iPhone home screen.

## What it does

- Title rubric: length, emotion, clarity, readability, keyword overlap. Every check returns points, a maximum and a plain-language note.
- Description rubric with the exact vidIQ rule set: description present, tag inside the first 200 characters, valid chapters (three or more, first at 0:00, gaps of at least 10 seconds, first three ascending). Long videos use three checks at 33.33, shorts use two at 50.
- Tags score: ten points per tag, capped at 100.
- Composite score with vidIQ weights (title 0.48, thumbnail 0.48, description 0.025, tags 0.01), renormalised over the parts that exist.

Scores are our own. vidIQ server-side models are not reproduced, and their numbers will differ.

## Run

```sh
npm install
npm run dev
npm test
npm run build
```

The app is served under `/turbo-manager/` because GitHub Pages hosts it from a project subpath.

## Deploy

```sh
npm run deploy
```

The script builds and force-pushes `dist` to the `gh-pages` branch, which Pages serves. GitHub Actions is not used: the account is locked for Actions because of a billing issue, so a workflow run fails before it starts.

## Layout

- `src/score/title.ts` deterministic title rubric
- `src/score/description.ts` description and chapter rules
- `src/score/index.ts` weights, composite, score bands
- `src/score/score.test.ts` unit tests for the rules above
- `src/App.tsx` single screen with live scoring, draft kept in localStorage
