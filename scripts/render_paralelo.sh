#!/bin/bash
# Render completo em 4 navegadores ao mesmo tempo (um só usa ~1 processador): 52 s de vídeo em 42 min, contra ~2 h do jeito antigo.
# Uso: scripts/render_paralelo.sh <Comp> <pasta> <total de quadros> [quadros por trecho=130] [navegadores=4]
# Sai em <pasta>/seg_a-b.mp4 (sem som). Trecho pronto não é refeito: se cair, rode a mesma linha de novo.
# Para refazer só um conserto: node scripts/render_trechos.mjs <Comp> <pasta nova> <a-b,a-b>. Depois junte com scripts/junta_trechos.py.
cd "$(dirname "$0")/.." || exit 1
COMP=$1 D=$2 TOT=$3 PASSO=${4:-130} N=${5:-4}
[ -n "$TOT" ] || { sed -n 2,6p "$0"; exit 1; }
mkdir -p "$D" .rtmp
export TMPDIR=$PWD/.rtmp GL=${GL:-swangle} CONC=1
export CHROME=${CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}
declare -a R; k=0
for ((a = 0; a < TOT; a += PASSO)); do
  b=$((a + PASSO - 1)); ((b >= TOT)) && b=$((TOT - 1))
  [ -s "$D/seg_$a-$b.mp4" ] || { R[k % N]+="$a-$b,"; k=$((k + 1)); }
done
echo "$k trechos para fazer em $N navegadores"
for ((i = 0; i < N; i++)); do
  [ -n "${R[i]}" ] || continue
  REMOTION_TMP=$PWD/.rtmp/p_$i node scripts/render_trechos.mjs "$COMP" "$D" "${R[i]%,}" > "$D/log_$i.txt" 2>&1 &
  sleep 7 # largada escalonada: juntos, brigam pelo cache do webpack e um cai
done
wait
falta=0
for ((a = 0; a < TOT; a += PASSO)); do b=$((a + PASSO - 1)); ((b >= TOT)) && b=$((TOT - 1)); [ -s "$D/seg_$a-$b.mp4" ] || { echo "FALTOU $a-$b"; falta=1; }; done
[ $falta = 0 ] && echo "RENDER COMPLETO em $D"; exit $falta
