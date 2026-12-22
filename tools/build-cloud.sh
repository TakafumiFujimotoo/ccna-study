#!/usr/bin/env bash
# クラウド版のファイルを dist/ に作る（入り口＋サイト本体）
set -euo pipefail
cd "$(dirname "$0")/.."
node tools/make-recap.js && node tools/check-quiz.js --write
rm -rf dist && mkdir -p dist/site/assets
cp cloud/index.html dist/index.html
cp ./*.html dist/site/
cp -r chapters data guide brand dist/site/
rm -f dist/site/brand/README.md
cp -r assets/css assets/js dist/site/assets/
# 同梱フォント（120ファイル）の代わりに、Google Fonts の同じ書体を使う
sed -i '1s#.*#@import url("https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400..800\&display=swap");#' dist/site/assets/css/style.css
sed -i 's/"Noto Sans JP Site"/"Noto Sans JP"/g' dist/site/brand/brand.css
echo "dist/ に $(find dist -type f | wc -l) ファイルを作りました"
