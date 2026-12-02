#!/bin/sh
# Publish dist to the gh-pages branch. GitHub Actions is unavailable on this
# account (billing lock), so Pages is served from the branch instead.
set -eu

cd "$(dirname "$0")/.."
remote=$(git remote get-url origin)

npm run build

tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp -R dist/. "$tmp"/
cd "$tmp"
git init -q
git add -A
git -c user.email="51715433+BirdInTheTree@users.noreply.github.com" \
    -c user.name="Nataliia" \
    -c commit.gpgsign=false \
    commit -q -m "Deploy build"
git push -f "$remote" HEAD:gh-pages
echo "Deployed to https://birdinthetree.github.io/turbo-manager/"
