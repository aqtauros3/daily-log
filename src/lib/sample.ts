import type { Records } from './types';

/**
 * The example content shown in the design artboards (2026-12-01 … 12-03).
 * Loaded only when the app is opened with `?sample=1`; never written over real data.
 */
export const SAMPLE_RECORDS: Records = {
  '2026-12-01': { weight: 62.8, diary: '早起きできた。', workout: { pushups: 20, situps: 30, squats: 40 } },
  '2026-12-02': { weight: 62.7, memos: [{ id: 's1', tag: 'もやもや', text: '会議の進め方について' }], itch: { night: { level: 2, skin: ['赤い'], comment: '' } } },
  '2026-12-03': {
    weight: 62.4,
    condition: '夕方に軽い頭痛',
    itch: {
      morning: { level: 2, skin: ['赤い', '荒れ'], comment: '朝起きたときが一番かゆい' },
      noon: { level: 1, skin: ['赤い'], comment: '' },
    },
    workout: { pushups: 30, situps: 40, squats: 50 },
    meals: { breakfast: '納豆ご飯', lunch: 'かけそば', dinner: '鍋' },
    diary: '朝の散歩で霜柱を見つけた。午後は集中できず、早めに切り上げて本を読んだ。',
    memos: [
      { id: 's2', tag: '読書', text: '『センスの哲学』3章まで' },
      { id: 's3', tag: '麻雀', text: '東風戦 2着 +12' },
    ],
  },
};
