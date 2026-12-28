#!/bin/bash
# Quadros de teste em até 4 processos (~10-14 s por quadro; não passe de 4 listas nem rode junto com o render completo).
# Uso: scripts/quadros_teste.sh <Comp> <pasta de saída> <lista> [lista...]   cada lista = números separados por vírgula, ex.: 120,165,171
# Sai em <pasta>/q_<quadro>.jpg (540x960).
[ -n "$3" ] || { sed -n 2,4p "$0"; exit 1; }
cd "$(dirname "$0")/.." || exit 1
export COMP=$1 GL=${GL:-swangle} CHROME=${CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
O=$2; shift 2; mkdir -p "$O"; i=0
for l in "$@"; do
  ( export REMOTION_TMP=$PWD/.rtmp/qt$i TMPDIR=$PWD/.rtmp/qt$i; mkdir -p "$TMPDIR"; node scripts/bridge-stills.mjs "$O/q_" "$l" 0.5 > "$O/log$i.txt" 2>&1 || echo "FALHOU $l" ) &
  i=$((i + 1)); sleep 9
done
wait; ls "$O"/q_*.jpg | wc -l
