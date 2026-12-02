export type Check = {
  id: string;
  label: string;
  points: number;
  max: number;
  note: string;
};

export type ScoreResult = {
  score: number;
  checks: Check[];
  errors: string[];
};

export type TitleInput = {
  title: string;
  tags: string[];
  isShort: boolean;
};

export type DescriptionInput = {
  description: string;
  tags: string[];
  durationSeconds: number;
  isShort: boolean;
};
