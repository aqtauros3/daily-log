export type ItchLevel = 0 | 1 | 2 | 3;

export const ITCH_LEVEL_LABELS = ['なし', '軽い', '中くらい', '強い'] as const;

export const SKIN_STATES = ['問題なし', '赤い', '腫れ', '荒れ'] as const;
export type SkinState = (typeof SKIN_STATES)[number];

export interface ItchRecord {
  level: ItchLevel;
  skin: SkinState[];
  comment: string;
}

export const ITCH_SLOTS = [
  { key: 'morning', label: '朝' },
  { key: 'noon', label: '昼' },
  { key: 'night', label: '晩' },
] as const;
export type ItchSlot = (typeof ITCH_SLOTS)[number]['key'];

/**
 * One day's itch records by time of day. `unspecified` holds records made
 * before time slots existed (time unknown); the user can move it to a slot.
 */
export type ItchDay = Partial<Record<ItchSlot | 'unspecified', ItchRecord>>;
export const ITCH_SLOT_LABEL: Record<ItchSlot | 'unspecified', string> = {
  morning: '朝', noon: '昼', night: '晩', unspecified: '時間帯なし',
};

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
  /** When the weight was measured, "HH:MM". */
  weightTime?: string;
  condition?: string;
  itch?: ItchDay;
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
