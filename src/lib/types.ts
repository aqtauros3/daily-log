export type ItchLevel = 0 | 1 | 2 | 3;

export const ITCH_LEVEL_LABELS = ['なし', '軽い', '中くらい', '強い'] as const;

export const SKIN_STATES = ['問題なし', '赤い', '腫れ', '荒れ'] as const;
export type SkinState = (typeof SKIN_STATES)[number];

export interface ItchRecord {
  level: ItchLevel;
  skin: SkinState[];
  comment: string;
}

export interface Workout {
  pushups?: number;
  situps?: number;
  squats?: number;
}

export const MEALS = [
  { key: 'breakfast', label: '朝' },
  { key: 'lunch', label: '昼' },
  { key: 'dinner', label: '晩' },
  { key: 'snack', label: '間食' },
] as const;
export type MealKey = (typeof MEALS)[number]['key'];

export interface Memo {
  id: string;
  tag: string;
  text: string;
}

/** One day's record. Every field is optional: an empty day is `{}`. */
export interface DayRecord {
  weight?: number;
  condition?: string;
  itch?: ItchRecord;
  workout?: Workout;
  meals?: Partial<Record<MealKey, string>>;
  diary?: string;
  memos?: Memo[];
}

/** Keyed by ISO date, "YYYY-MM-DD". */
export type Records = Record<string, DayRecord>;

export const ACCENTS = [
  { value: '#B5482F', name: '朱' },
  { value: '#3E6B5A', name: '常磐' },
  { value: '#3A4F7A', name: '藍' },
] as const;
