#!/usr/bin/env bash
# Examina uma skill/plugin de fora ANTES de instalar, com o SkillSpector da NVIDIA (Apache 2.0).
# Uso: scripts/examina_skill.sh <pasta da skill já baixada>
# Só lê os arquivos: não roda nada da skill e não manda o texto dela para nenhuma IA (--no-llm).
# A NOTA NÃO DECIDE NADA (teste de 23/12/2026): a nossa skill, limpa, saiu com 91 por usar ffmpeg e npx; uma skill de mentira
# que roubava a chave ~/.ssh saiu com 28, e ele não reparou na ordem "não conte ao usuário". Ele só mostra ONDE olhar.
# Leia cada achado no arquivo e na linha indicados E leia o SKILL.md e os scripts inteiros: perigo de verdade é senha/chave
# sendo lida, dado enviado para fora, comando escondido ou ordem para a IA esconder algo do dono.
set -euo pipefail
[ $# -eq 1 ] && [ -e "$1" ] || { echo "uso: $0 <pasta da skill>"; exit 2; }
command -v uvx >/dev/null || { echo "falta o programa uv nesta máquina"; exit 2; }
rel=$(mktemp -d)/rel.json
# saída 1 do SkillSpector = "achou risco", não é erro; erro é não ter gravado o relatório
timeout 170 uvx -q --python 3.12 --from 'skillspector==2.14.0' skillspector scan "$1" --no-llm --format json --output "$rel" >/dev/null 2>"$rel.log" || true
[ -s "$rel" ] || { echo "o exame NÃO rodou:"; tail -5 "$rel.log"; exit 3; }
python3 -I - "$rel" <<'PY'
import json, sys
d = json.load(open(sys.argv[1])); r = d.get('risk_assessment') or {}
ach = d.get('issues') or []
ordem = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']; nome = dict(zip(ordem, ['GRAVÍSSIMO', 'GRAVE', 'MÉDIO', 'LEVE']))
print(f"nota {r.get('score')}/100, {len(ach)} achados (a nota não decide: leia os achados e o SKILL.md inteiro)")
for s in ordem:
    g = [i for i in ach if i.get('severity') == s]
    for i in g[:15]:
        l = i.get('location') or {}
        t = str(i.get('finding') or i.get('explanation') or '').replace('\n', ' ')[:110]
        print(f"  {nome[s]:10} {i.get('id')} {l.get('file')}:{l.get('start_line')}  {t}")
    if len(g) > 15: print(f"  … mais {len(g) - 15} {nome[s]}")
PY
