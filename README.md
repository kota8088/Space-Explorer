# SPACE MAP

GitHub Pagesで地球・月・火星の地図を表示するWebサイトです。

## 公開設定

1. Cesium ionで公開用のクライアントトークンを作成します。必要なアセットだけに制限し、秘密用途のトークンや `assets:source` 権限を持つトークンを公開サイトに使わないでください。
2. GitHubリポジトリの **Settings → Secrets and variables → Actions** で、`CESIUM_ION_TOKEN` というRepository secretを追加します。
3. **Settings → Pages → Build and deployment → Source** を **GitHub Actions** にします。
4. `main` ブランチへpushするか、Actionsから **Publish GitHub Pages** を手動実行します。

GitHub Pagesは静的ホスティングです。Actions Secretはソース管理へコミットされませんが、Cesiumをブラウザーで動かすため、ビルドで生成されたクライアントトークンは公開ページのソースと通信から閲覧できます。`.env` はGitへの誤コミットを防ぐもので、ブラウザー上の値を秘密にはしません。権限を限定した公開用トークンを必ず使ってください。

## ローカルでビルド・確認

```sh
cp .env.example .env
# .env の CESIUM_ION_TOKEN に公開用トークンを設定
node scripts/build-pages.mjs
python3 -m http.server 8000 --directory dist
```

その後、`http://localhost:8000` を開きます。`.env` と生成物は `.gitignore` 対象です。

## ガイド

サイト上部の **使い方** から、地図を操作しながら [guide.md](./guide.md) を確認できます。