#!/bin/sh
set -eu
cd "$(dirname "$0")"
python3 src/base.py
python3 src/export.py db press zip
python3 src/qa.py
python3 src/finalcheck.py
node build/kit/Data-PWA/uji.mjs
cmp build/kit/Data-PWA/aplikasi/percobaan.json ../web/percobaan.json
cmp build/kit/Data-PWA/aplikasi/buku.json ../web/buku.json
cmp build/kit/Data-PWA/server/kunci.json ../server/kunci.json
cmp build/kit/Data-PWA/indeks.csv ../content/indeks.csv
