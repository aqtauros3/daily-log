# 日々の記録

Design: 候補A「和紙ノート」 (日の記録 / カレンダー / 目の周りの痒み入力). メモ・グラフ・設定タブは同じ見た目で追加。

```bash
npm install
npm run dev
```

- Data is stored only in this browser's localStorage (`daily-log:records:v1`).
- `?sample=1` shows the design's example data (2026-12-01…03) in memory without overwriting saved records.
- `?view=day|calendar|itch|memo|graph|settings` and `?date=YYYY-MM-DD` open a screen directly.
