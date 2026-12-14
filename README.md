# 日々の記録

Design: 候補A「和紙ノート」 (日の記録 / カレンダー / 目の周りの痒み入力). メモ・グラフ・設定タブは同じ見た目で追加。

公開先: https://aqtauros3.github.io/daily-log/ （`main` への push で GitHub Actions が自動デプロイ）

## iPhone で使う

1. Safari で上の URL を開く
2. 共有ボタン →「ホーム画面に追加」
3. ホーム画面のアイコンから起動する（全画面で開き、オフラインでも動く）

記録はその端末のブラウザ（localStorage）にだけ保存され、サーバーには送られません。
Safari のタブで使うと、7 日間開かないとデータが消されることがあるため、ホーム画面から使ってください。

## バックアップ

設定タブの「JSON に書き出す」で `daily-log-YYYY-MM-DD.json` を保存できます（iPhone では共有シートから「ファイル」に保存）。
「ファイルから読み込む」で、今の記録に追加するか、置き換えるかを選べます。

書き出したファイルは個人の記録です。リポジトリには入れないでください。
`.gitignore` で除外しているうえ、万一コミットされた場合はデプロイのワークフローが止まります。

## 開発

```bash
npm install
npm run dev
```

- `?sample=1` でデザインの例（2026-12-01…03）を表示（開発時のみ。本番ビルドには含まれない）
- `?view=day|calendar|itch|memo|graph|settings` と `?date=YYYY-MM-DD` で画面を直接開ける
- `npm run build && npx vite preview` で本番と同じ `/daily-log/` 配下を確認できる
