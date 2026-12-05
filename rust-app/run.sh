#!/bin/sh
# Builds the v2 screens into web/index.html, then starts the server on http://127.0.0.1:4000
set -e
cd "$(dirname "$0")"
( cd ../artifacts/prototypes/v2-hub && python3 -I src/build.py prototype >/dev/null )
mkdir -p web
( echo '<!DOCTYPE html>'; cat ../artifacts/prototypes/v2-hub/src/out/prototype.html ) > web/index.html
exec cargo run --release
