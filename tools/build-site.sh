#!/bin/bash
# Prepara in dist/ il gioco da pubblicare, con il codice offuscato. È il comando di build di Cloudflare Pages.
# --prova: come sopra in dist-prova/, più nomi-prova.json con i nomi interni per il bot di collaudo.
cd "$(dirname "$(readlink -f "$0")")/.." || exit 1
D=dist; [ "$1" = --prova ] && D=dist-prova
[ -d node_modules/javascript-obfuscator ] && [ -d node_modules/@babel/core ] || npm ci --ignore-scripts --no-audit --no-fund || exit 1
rm -rf "$D" && mkdir -p "$D/icons" || exit 1
cp index.html style.css manifest.webmanifest _headers 404.html robots.txt "$D/" || exit 1
cp -r js assets "$D/" && cp icons/*.png "$D/icons/" || exit 1
rm -rf "$D"/assets/raw "$D"/assets/*/raw "$D"/assets/flux
grep -v '^ *//' sw.js > "$D/sw.js" || exit 1
M=(); [ "$D" = dist-prova ] && M=(--mappa=nomi-prova.json)
node tools/pubblica/offusca.mjs "$D" "${M[@]}" || exit 1
node tools/pubblica/controlla.mjs "$D" || exit 1
