# 名古屋店ふゆまつり2026 ガイド（Webアプリ）

HTML / CSS / Vanilla JS のみ。ビルド不要で、フォルダごと GitHub Pages 等に置けば動きます。

## ファイル構成
- `index.html` … 画面の骨組み
- `css/style.css` … デザイン（先頭の `:root` で配色を一括変更）
- `js/data.js` … イベントデータ（**情報の更新はこのファイルだけ**）
- `js/app.js` … 表示処理
- `assets/keyvisual.jpg` … 公式キービジュアル（※未同梱。無い間は公式サイト上の画像を直接表示）

## 公開前にやること
1. 公式画像を保存して `assets/keyvisual.jpg` として配置（推奨）
   https://realdgame.jp/shop/nagoya/wp-content/uploads/2025/11/TT_2026_v4.png
   置かなくても公式サイト上の画像を表示しますが、公式側で差し替え・削除されると
   テキストのヘッダーに切り替わります。
2. `js/data.js` の内容を公式ページと最終照合
3. 実機の Safari / Chrome で全機能を確認

## 動作確認のコツ
URL の末尾に `?now=2026-12-21T15:20` を付けると、その時刻として
現在時刻ライン・終了済みイベントの表示を確認できます。

## GitHub Pages で公開
リポジトリにこのフォルダの中身を push →
Settings › Pages › Branch: main / root を選択 → 発行されたURLをQRコード化。
